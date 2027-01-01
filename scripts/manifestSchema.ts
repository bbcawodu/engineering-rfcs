import { isRuleBasis, RULE_BASIS } from './types.ts';

const VALID_ENGINES = new Set(['ast', 'file-metric', 'pattern', 'graph', 'hybrid', 'semantic']);
const VALID_TIERS = new Set(['MUST', 'SHOULD', 'MAY']);

/** Closed-world lifecycle status values for manifest rules. */
export const RULE_STATUS = /*#__PURE__*/ Object.freeze({
  ACTIVE: 'active',
  DEPRECATED: 'deprecated',
} as const);

/** Ordered tuple of all valid `RuleStatus` values. */
export const RULE_STATUSES = /*#__PURE__*/ Object.freeze(Object.values(RULE_STATUS));

/** Lifecycle status value for a manifest rule. */
export type RuleStatus = (typeof RULE_STATUS)[keyof typeof RULE_STATUS];

/** Runtime type guard for `RuleStatus`. */
export function isRuleStatus(value: unknown): value is RuleStatus {
  return typeof value === 'string' && (RULE_STATUSES as readonly string[]).includes(value);
}

/** Structural plain-object record with unknown property values. */
export type UnknownRecord = { readonly [key: string]: unknown };

/** Narrows an unknown value to a plain non-array object record. */
export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNonEmptyString(record: UnknownRecord, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function validateLifecycleMeta(kind: string, id: string, meta: unknown, today: string): string[] {
  if (!isRecord(meta)) return [`${kind} "${id}" is missing lifecycle metadata.`];

  const out: string[] = [];
  for (const field of ['since', 'reason', 'owner']) {
    if (!readNonEmptyString(meta, field)) out.push(`${kind} "${id}" requires non-empty ${field}.`);
  }

  for (const field of ['reviewBy', 'expiresAt']) {
    const value = meta[field];
    if (value === undefined) continue;

    if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
      out.push(`${kind} "${id}" has invalid ${field} date.`);
    } else if (field === 'expiresAt' && value.slice(0, 10) < today) {
      out.push(`${kind} "${id}" expired on ${value}; retire, refresh, or remove it.`);
    }
  }

  return out;
}

function validateSingleRule(rule: unknown, seenIds: Set<string>, today: string): string[] {
  if (!isRecord(rule)) return ['Every rules[] entry must be an object.'];

  const errors: string[] = [];
  const id = readNonEmptyString(rule, 'id');
  if (!id || seenIds.has(id)) errors.push(`Duplicate or missing rule id: ${String(rule['id'])}`);

  const label = id ?? '(missing-id)';
  if (id) seenIds.add(id);

  if (!readNonEmptyString(rule, 'rfc')) errors.push(`${label}: missing rfc identifier (e.g. RFC-001)`);
  if (!VALID_TIERS.has(String(rule['tier']))) errors.push(`${label}: invalid tier "${String(rule['tier'])}"`);
  if (!VALID_ENGINES.has(String(rule['engine']))) errors.push(`${label}: invalid engine "${String(rule['engine'])}"`);
  if (typeof rule['weight'] !== 'number' || rule['weight'] <= 0) errors.push(`${label}: weight must be > 0`);

  if (!readNonEmptyString(rule, 'why') || !readNonEmptyString(rule, 'fixSuggestion') || !readNonEmptyString(rule, 'docUrl')) {
    errors.push(`${label}: must include why, fixSuggestion, and docUrl`);
  }

  const lifecycle = rule['lifecycle'];
  if (lifecycle !== undefined && !isRuleStatus(lifecycle)) {
    errors.push(`${label}: invalid lifecycle "${String(lifecycle)}"`);
  }

  if (lifecycle === RULE_STATUS.DEPRECATED) {
    errors.push(...validateLifecycleMeta('Deprecated rule', label, rule['deprecation'], today));
    if (isRecord(rule['deprecation']) && rule['deprecation']['supersededBy'] === id) {
      errors.push(`${label}: deprecated rule cannot supersede itself`);
    }
    if (rule['basis'] !== undefined && !isRuleBasis(rule['basis'])) {
      errors.push(`${label}: invalid basis "${String(rule['basis'])}"`);
    }
  } else {
    const basis = rule['basis'];
    if (!isRuleBasis(basis)) {
      errors.push(`${label}: active rule requires valid basis (${Object.values(RULE_BASIS).join(' | ')})`);
    } else if (
      (basis === RULE_BASIS.INVARIANT || basis === RULE_BASIS.ORG_RECOMMENDED) &&
      !readNonEmptyString(rule, 'evidenceRef')
    ) {
      errors.push(`${label}: ${basis} rule requires non-empty evidenceRef`);
    }
  }

  if (rule['engine'] === 'pattern') {
    try {
      new RegExp(String(rule['pattern'] ?? ''), 'm');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${label}: invalid regex pattern (${msg})`);
    }
  }

  return errors;
}

function validateAliasEntry(
  alias: unknown,
  seenIds: Set<string>,
  deprecatedIds: Set<string>,
  aliasIds: Set<string>,
  today: string,
): string[] {
  if (!isRecord(alias)) return ['Every ruleAliases entry must be an object.'];
  const id = readNonEmptyString(alias, 'id');
  const canonicalId = readNonEmptyString(alias, 'canonicalId');
  if (!id || !canonicalId) return ['Every ruleAliases entry requires non-empty id and canonicalId.'];

  const errors: string[] = [];
  if (aliasIds.has(id)) errors.push(`Duplicate rule alias id: ${id}`);
  aliasIds.add(id);

  if (seenIds.has(id)) errors.push(`Alias id "${id}" collides with an active rule id (retired IDs cannot be reused).`);
  if (id === canonicalId) errors.push(`Alias "${id}" cannot target itself.`);

  if (!seenIds.has(canonicalId)) {
    errors.push(`Alias "${id}" targets missing or non-canonical rule "${canonicalId}".`);
  } else if (deprecatedIds.has(canonicalId)) {
    errors.push(`Alias "${id}" must target an active rule, not deprecated "${canonicalId}".`);
  }

  if (!readNonEmptyString(alias, 'retiredIn')) errors.push(`Rule alias "${id}" requires non-empty retiredIn.`);
  errors.push(...validateLifecycleMeta('Rule alias', id, alias, today));
  return errors;
}

/** Validates `rules/rfc-manifest.json` structure, lifecycle dates, regex patterns, and aliases. */
export function validateManifestSchema(manifest: unknown, today = new Date().toISOString().slice(0, 10)): string[] {
  if (!isRecord(manifest)) return ['Manifest root must be a JSON object.'];
  const rawRules = manifest['rules'];
  if (!Array.isArray(rawRules) || rawRules.length === 0) return ['Manifest must declare a non-empty rules[] array.'];

  const errors: string[] = [];
  const seenIds = new Set<string>();
  const deprecatedIds = new Set<string>();

  for (const rule of rawRules) {
    errors.push(...validateSingleRule(rule, seenIds, today));
    if (isRecord(rule) && rule['lifecycle'] === RULE_STATUS.DEPRECATED) {
      const id = readNonEmptyString(rule, 'id');
      if (id) deprecatedIds.add(id);
    }
  }

  for (const rule of rawRules) {
    if (!isRecord(rule) || rule['lifecycle'] !== RULE_STATUS.DEPRECATED || !isRecord(rule['deprecation'])) continue;
    const sup = rule['deprecation']['supersededBy'];
    if (typeof sup === 'string' && sup.length > 0 && !seenIds.has(sup)) {
      errors.push(`${String(rule['id'])}: deprecated rule points to missing supersededBy "${sup}"`);
    }
  }

  const aliases = manifest['ruleAliases'];
  if (aliases !== undefined && !Array.isArray(aliases)) {
    errors.push('Manifest ruleAliases must be an array when present.');
    return errors;
  }

  const aliasIds = new Set<string>();
  for (const alias of aliases ?? []) {
    errors.push(...validateAliasEntry(alias, seenIds, deprecatedIds, aliasIds, today));
  }
  return errors;
}
