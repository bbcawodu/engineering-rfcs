import path from 'node:path';
import { isRecord } from './manifestSchema.ts';

/** Inputs for evaluating `examplesRef` parity against `rules/rfc-manifest.json`. */
export interface ExamplesParityInput {
  readonly manifest: unknown;
  readonly requireAll: boolean;
  readonly readFile: (relPath: string) => string | null;
}

/** Deterministic outcome returned by `evaluateExamplesParity`. */
export interface ExamplesParityResult {
  readonly ok: boolean;
  readonly checkedCount: number;
  readonly totalActiveCount: number;
  readonly errors: readonly string[];
}

const EXAMPLES_REF_RE = /^(examples\/[a-z0-9/_-]+\.md)#([a-z0-9-]+)$/i;
const DOC_URL_RE =
  /^https:\/\/github\.com\/bbcawodu\/engineering-rfcs\/blob\/[^/]+\/((?:rfcs|docs)\/[^#\s]+\.md)(?:#[^\s]*)?$/i;
const COUNTER_EXAMPLE_RE = /\*\*Counter-Example\s*\(Bad\):?\*\*/i;
const GOOD_EXAMPLE_RE = /\*\*Example\s*\(Good\):?\*\*/i;
const BUNDLED_RULE_EXAMPLES_RE = /^\*\*Rule Examples:\*\*/m;
const INLINE_LINK_WINDOW_LINES = 8;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toHeadingSlug(headingText: string): string {
  return headingText
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
}

function extractAnchorSection(markdown: string, anchor: string): string | null {
  const lines = markdown.split('\n');
  const targetSlug = anchor.toLowerCase();
  let startIdx = -1;
  let headingLevel = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const match = /^(#{1,6})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const hashes = match[1] ?? '';
    const title = match[2] ?? '';
    if (toHeadingSlug(title) === targetSlug) {
      startIdx = i + 1;
      headingLevel = hashes.length;
      break;
    }
  }

  if (startIdx < 0) return null;

  let endIdx = lines.length;
  for (let i = startIdx; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const match = /^(#{1,6})\s+/.exec(line.trim());
    if (match && (match[1]?.length ?? 7) <= headingLevel) {
      endIdx = i;
      break;
    }
  }

  return lines.slice(startIdx, endIdx).join('\n');
}

/** Validates `examplesRef` entries and bidirectional doc links in `rules/rfc-manifest.json`. */
export function evaluateExamplesParity(input: ExamplesParityInput): ExamplesParityResult {
  if (!isRecord(input.manifest) || !Array.isArray(input.manifest['rules'])) {
    return {
      ok: false,
      checkedCount: 0,
      totalActiveCount: 0,
      errors: ['Manifest must declare a rules[] array.'],
    };
  }

  const errors: string[] = [];
  const fileCache = new Map<string, string | null>();
  const getCachedFile = (relPath: string): string | null => {
    let cached = fileCache.get(relPath);
    if (cached === undefined) {
      cached = input.readFile(relPath);
      fileCache.set(relPath, cached);
    }
    return cached;
  };

  let checkedCount = 0;
  let totalActiveCount = 0;

  for (const rule of input.manifest['rules']) {
    if (!isRecord(rule)) continue;
    const id = typeof rule['id'] === 'string' ? rule['id'] : '(unknown)';
    const lifecycle = rule['lifecycle'];
    if (lifecycle === 'deprecated') continue;

    totalActiveCount += 1;
    const rawRef = rule['examplesRef'];
    if (rawRef === undefined) {
      if (input.requireAll) {
        errors.push(`${id}: missing required examplesRef.`);
      }
      continue;
    }

    if (typeof rawRef !== 'string' || rawRef.trim().length === 0) {
      errors.push(`${id}: examplesRef must be a non-empty string.`);
      continue;
    }

    const refMatch = EXAMPLES_REF_RE.exec(rawRef);
    if (!refMatch) {
      errors.push(`${id}: invalid examplesRef "${rawRef}" (expected "examples/<file>.md#<anchor>").`);
      continue;
    }

    checkedCount += 1;
    const relPath = refMatch[1] ?? '';
    const anchor = refMatch[2] ?? '';

    const content = getCachedFile(relPath);
    if (content === null) {
      errors.push(`${id}: examplesRef target "${relPath}" does not exist.`);
      continue;
    }

    const section = extractAnchorSection(content, anchor);
    if (section === null) {
      errors.push(`${id}: anchor "#${anchor}" not found in "${relPath}".`);
      continue;
    }

    if (!COUNTER_EXAMPLE_RE.test(section)) {
      errors.push(`${id}: section "#${anchor}" in "${relPath}" is missing Counter-Example (Bad).`);
    }
    if (!GOOD_EXAMPLE_RE.test(section)) {
      errors.push(`${id}: section "#${anchor}" in "${relPath}" is missing Example (Good).`);
    }

    const rawDocUrl = rule['docUrl'];
    const docMatch = typeof rawDocUrl === 'string' ? DOC_URL_RE.exec(rawDocUrl) : null;
    if (!docMatch) {
      errors.push(
        `${id}: invalid or missing docUrl "${String(rawDocUrl ?? '')}" (expected GitHub blob URL under rfcs/ or docs/).`,
      );
      continue;
    }

    const owningDocPath = docMatch[1] ?? '';
    const owningDocContent = getCachedFile(owningDocPath);
    if (owningDocContent === null) {
      errors.push(`${id}: docUrl target "${owningDocPath}" does not exist.`);
      continue;
    }

    const expectedBacklinkPath = path.posix.relative(path.posix.dirname(relPath), owningDocPath);
    const backlinkRe = new RegExp(
      `\\]\\(${escapeRegExp(expectedBacklinkPath)}(?:#[^)\\s]+)?\\)`,
      'i',
    );
    if (!backlinkRe.test(section)) {
      errors.push(
        `${id}: section "#${anchor}" in "${relPath}" is missing relative backlink to "${expectedBacklinkPath}".`,
      );
    }

    const expectedForwardPath = path.posix.relative(path.posix.dirname(owningDocPath), relPath);
    const expectedForwardRef = `${expectedForwardPath}#${anchor}`;
    const forwardRe = new RegExp(`\\]\\(${escapeRegExp(expectedForwardRef)}\\)`, 'i');

    if (BUNDLED_RULE_EXAMPLES_RE.test(owningDocContent)) {
      errors.push(
        `${id}: owning doc "${owningDocPath}" contains a bundled "**Rule Examples:**" strip; move each example link inline within ${INLINE_LINK_WINDOW_LINES} lines of its rule heading.`,
      );
    }

    const owningLines = owningDocContent.split('\n');
    const ruleHeadingRe = new RegExp(`^#{1,6}\\s+.*\\b${escapeRegExp(id)}\\b`);
    const headingLineIdx = owningLines.findIndex((line) => ruleHeadingRe.test(line));
    if (headingLineIdx < 0) {
      errors.push(
        `${id}: owning doc "${owningDocPath}" is missing rule ID "${id}" inside a Markdown heading.`,
      );
    } else {
      const windowEnd = Math.min(owningLines.length, headingLineIdx + 1 + INLINE_LINK_WINDOW_LINES);
      const inlineWindow = owningLines.slice(headingLineIdx + 1, windowEnd).join('\n');
      if (!forwardRe.test(inlineWindow)) {
        errors.push(
          `${id}: owning doc "${owningDocPath}" must include inline forward link to "${expectedForwardRef}" within ${INLINE_LINK_WINDOW_LINES} lines of its rule heading.`,
        );
      }
    }

    if (!forwardRe.test(owningDocContent)) {
      errors.push(
        `${id}: owning doc "${owningDocPath}" is missing forward link to "${expectedForwardRef}".`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    checkedCount,
    totalActiveCount,
    errors,
  };
}
