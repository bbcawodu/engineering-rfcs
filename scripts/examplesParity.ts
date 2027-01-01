import path from 'node:path';
import {
  extractAnchorSection,
  findRuleExamplesLinkWalls,
  hasPreambleRuleExamples,
  hasRelativeBacklink,
  validateForwardLinkPlacement,
} from './examplesPlacement.ts';
import { isRecord, RULE_STATUS } from './manifestSchema.ts';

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
  /^https:\/\/github\.com\/bbcawodu\/engineering-rfcs\/blob\/([^/]+)\/((?:rfcs|docs)\/[^#\s]+\.md)(?:#([^\s]*))?$/i;
const COUNTER_EXAMPLE_RE = /\*\*Counter-Example\s*\(Bad\):?\*\*/i;
const GOOD_EXAMPLE_RE = /\*\*Example\s*\(Good\):?\*\*/i;

function buildRuleAliasMap(manifest: Record<string, unknown>): ReadonlyMap<string, readonly string[]> {
  const aliasMap = new Map<string, string[]>();
  const rawAliases = manifest['ruleAliases'];
  if (!Array.isArray(rawAliases)) return aliasMap;

  for (const entry of rawAliases) {
    if (!isRecord(entry)) continue;

    const aliasId = typeof entry['id'] === 'string' ? entry['id'] : '';
    const canonicalId = typeof entry['canonicalId'] === 'string' ? entry['canonicalId'] : '';
    if (!aliasId || !canonicalId) continue;

    const list = aliasMap.get(canonicalId) ?? [];
    list.push(aliasId);
    aliasMap.set(canonicalId, list);
  }

  return aliasMap;
}

/** Validates `examplesRef` entries and co-located bidirectional doc links in `rules/rfc-manifest.json`. */
export function evaluateExamplesParity(input: ExamplesParityInput): ExamplesParityResult {
  if (!isRecord(input.manifest) || !Array.isArray(input.manifest['rules'])) {
    return { ok: false, checkedCount: 0, totalActiveCount: 0, errors: ['Manifest must declare a rules[] array.'] };
  }

  const errors: string[] = [];
  const aliasMap = buildRuleAliasMap(input.manifest);
  const fileCache = new Map<string, string | null>();
  const checkedOwningDocs = new Set<string>();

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
    if (rule['lifecycle'] === RULE_STATUS.DEPRECATED) continue;

    totalActiveCount += 1;
    const rawRef = rule['examplesRef'];
    if (rawRef === undefined) {
      if (input.requireAll) errors.push(`${id}: missing required examplesRef.`);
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
      errors.push(`${id}: invalid or missing docUrl "${String(rawDocUrl ?? '')}" (expected GitHub blob URL under rfcs/ or docs/).`);
      continue;
    }

    const blobRef = docMatch[1] ?? '';
    const owningDocPath = docMatch[2] ?? '';
    const docAnchor = docMatch[3] ?? null;
    const owningDocContent = getCachedFile(owningDocPath);
    if (owningDocContent === null) {
      errors.push(`${id}: docUrl target "${owningDocPath}" does not exist.`);
      continue;
    }

    if (!checkedOwningDocs.has(owningDocPath)) {
      checkedOwningDocs.add(owningDocPath);
      if (hasPreambleRuleExamples(owningDocContent)) {
        errors.push(`${owningDocPath}: top-of-page "**Rule Examples:**" block before the first section heading is forbidden; co-locate each example link inside its owning rule section.`);
      }
      for (const wall of findRuleExamplesLinkWalls(owningDocContent)) {
        errors.push(`${owningDocPath}:${wall.lineNumber}: "**Rule Examples:**" line contains ${wall.linkCount} links (max 2 allowed; place links inline on their respective clauses).`);
      }
    }

    const expectedBacklinkPath = path.posix.relative(path.posix.dirname(relPath), owningDocPath);
    if (!hasRelativeBacklink(section, expectedBacklinkPath)) {
      errors.push(`${id}: section "#${anchor}" in "${relPath}" is missing relative backlink to "${expectedBacklinkPath}".`);
    }

    const expectedForwardPath = path.posix.relative(path.posix.dirname(owningDocPath), relPath);
    const placementError = validateForwardLinkPlacement({
      id,
      ruleAliases: aliasMap.get(id) ?? [],
      owningDocPath,
      owningDocContent,
      docAnchor,
      exactAnchorMatch: blobRef.toLowerCase() === 'main',
      expectedForwardRef: `${expectedForwardPath}#${anchor}`,
    });
    if (placementError) errors.push(placementError);
  }

  return { ok: errors.length === 0, checkedCount, totalActiveCount, errors };
}
