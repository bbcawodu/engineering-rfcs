/** Single rendered documentation input checked for manifest version and rule-count parity. */
export interface DocParityTarget {
  readonly path: string;
  readonly content: string;
}

/** Input payload for verifying doc badges and prose match the executable manifest. */
export interface DocParityInput {
  readonly manifestVersion: string;
  readonly manifestRuleCount: number;
  readonly targets: readonly DocParityTarget[];
}

/** Result returned by `evaluateDocParity`. */
export interface DocParityResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

const BADGE_RE = /Manifest[-:]\s*(v\d+\.\d+)(?:%20|\s*)\((\d+)\s*Rules\)/gi;
const VERSION_COUNT_RE = /(v\d+\.\d+)(?:\)`?[,:\s]+|\s*:\s*|`?\s+`?)(\d+)\s+(?:executable\s+|manifest\s+)?rules/gi;

/** Verifies every badge and version+rule-count summary in docs matches `rules/rfc-manifest.json`. */
export function evaluateDocParity(input: DocParityInput): DocParityResult {
  const errors: string[] = [];

  for (const target of input.targets) {
    for (const match of target.content.matchAll(BADGE_RE)) {
      const docVer = match[1];
      const docCount = Number(match[2]);
      if (docVer !== input.manifestVersion || docCount !== input.manifestRuleCount) {
        errors.push(
          `${target.path}: stale badge "${match[0]}" (expected ${input.manifestVersion} / ${input.manifestRuleCount} Rules).`,
        );
      }
    }

    for (const match of target.content.matchAll(VERSION_COUNT_RE)) {
      const docVer = match[1];
      const docCount = Number(match[2]);
      if (docVer !== input.manifestVersion || docCount !== input.manifestRuleCount) {
        errors.push(
          `${target.path}: stale manifest summary "${docVer}" / "${docCount} rules" (expected ${input.manifestVersion} / ${input.manifestRuleCount} rules).`,
        );
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
