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
const COUNTER_EXAMPLE_RE = /\*\*Counter-Example\s*\(Bad\):?\*\*/i;
const GOOD_EXAMPLE_RE = /\*\*Example\s*\(Good\):?\*\*/i;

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

/** Validates `examplesRef` entries in `rules/rfc-manifest.json` against markdown files. */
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

    let content = fileCache.get(relPath);
    if (content === undefined) {
      content = input.readFile(relPath);
      fileCache.set(relPath, content);
    }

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
  }

  return {
    ok: errors.length === 0,
    checkedCount,
    totalActiveCount,
    errors,
  };
}
