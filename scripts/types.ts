/** Supported RFC 2119 normative requirement tiers in `rules/rfc-manifest.json`. */
export type RfcRuleTier = 'MUST' | 'SHOULD' | 'MAY';

/** Supported evaluation engine identifiers declared by manifest rules. */
export type RfcRuleEngine = 'ast' | 'file-metric' | 'pattern' | 'graph' | 'hybrid' | 'semantic';

/** Lifecycle state of a manifest rule entry. */
export type RuleLifecycle = 'active' | 'deprecated';

/** Closed-world epistemic basis classification for manifest rules. */
export const RULE_BASIS = /*#__PURE__*/ Object.freeze({
  INVARIANT: 'invariant',
  ORG_RECOMMENDED: 'org-recommended',
  PERSONAL_PREFERENCE: 'personal-preference',
} as const);

/** Ordered tuple of all valid `RuleBasis` values. */
export const RULE_BASES = /*#__PURE__*/ Object.freeze(Object.values(RULE_BASIS));

/** Epistemic basis classification for a manifest rule. */
export type RuleBasis = (typeof RULE_BASIS)[keyof typeof RULE_BASIS];

/** Runtime type guard for `RuleBasis`. */
export function isRuleBasis(value: unknown): value is RuleBasis {
  return typeof value === 'string' && (RULE_BASES as readonly string[]).includes(value);
}

/** Required audit metadata for deprecated rules and retired rule aliases. */
export interface LifecycleMetadata {
  readonly since: string;
  readonly reason: string;
  readonly owner: string;
  readonly reviewBy?: string;
  readonly expiresAt?: string;
}

/** Deprecation record attached to a deprecated rule entry. */
export interface RuleDeprecation extends LifecycleMetadata {
  readonly supersededBy?: string;
}

/** One-hop compatibility alias mapping a retired rule ID to a canonical active rule. */
export interface RuleAlias extends LifecycleMetadata {
  readonly id: string;
  readonly canonicalId: string;
  readonly retiredIn: string;
}

/** Minimal parsed rule shape checked by the manifest parity gate. */
export interface RfcRule {
  readonly id: string;
  readonly rfc: string;
  readonly tier: RfcRuleTier;
  readonly engine: RfcRuleEngine;
  readonly weight: number;
  readonly why: string;
  readonly fixSuggestion: string;
  readonly docUrl: string;
  readonly basis?: RuleBasis;
  readonly evidenceRef?: string;
  readonly examplesRef?: string;
  readonly lifecycle?: RuleLifecycle;
  readonly deprecation?: RuleDeprecation;
  readonly pattern?: string;
}

/** Minimal parsed manifest root shape checked by the manifest parity gate. */
export interface RfcManifest {
  readonly rules: readonly RfcRule[];
  readonly ruleAliases?: readonly RuleAlias[];
}

/** Inputs required to evaluate RFC-to-manifest parity without side effects. */
export interface ParityCheckInput {
  readonly manifest: unknown;
  readonly rfcFolders: readonly string[];
  readonly changedFiles: readonly string[];
  readonly addedNormativeLines: readonly string[];
  readonly prTitle?: string;
  readonly prBody?: string;
  readonly today?: string;
}

/** Deterministic outcome returned by `evaluateManifestParity`. */
export interface ParityCheckResult {
  readonly ok: boolean;
  readonly ruleCount: number;
  readonly rfcCount: number;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}
