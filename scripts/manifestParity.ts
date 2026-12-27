import { isRecord, validateManifestSchema } from './manifestSchema.ts';
import type { ParityCheckInput, ParityCheckResult } from './types.ts';

/** Resolves the git base reference from `--base <ref>` CLI args or `RFC_PARITY_BASE`. */
export function parseBaseRef(argv: readonly string[], envBase = ''): string {
  const idx = argv.indexOf('--base');
  const next = idx >= 0 ? argv[idx + 1] : undefined;
  return next && next.trim().length > 0 ? next : envBase;
}

/** Evaluates manifest schema, orphan RFC folders (FM-5), and normative PR diff parity. */
export function evaluateManifestParity(input: ParityCheckInput): ParityCheckResult {
  const errors = validateManifestSchema(input.manifest, input.today);
  const warnings: string[] = [];
  const rawRules = isRecord(input.manifest) && Array.isArray(input.manifest['rules']) ? input.manifest['rules'] : [];

  const mappedRfcs = new Set(rawRules.filter(isRecord).map((r) => String(r['rfc']).toUpperCase()));
  for (const rfcId of input.rfcFolders) {
    if (!mappedRfcs.has(rfcId)) {
      errors.push(
        `Orphan RFC directory "rfcs/${rfcId.toLowerCase()}/" has zero mapped rules in rules/rfc-manifest.json (RFC-001 §10.5 FM-5).`,
      );
    }
  }

  const touchedRfcDocs = input.changedFiles.filter((f) => f.startsWith('rfcs/') && f.endsWith('.md'));
  if (touchedRfcDocs.length > 0 && !input.changedFiles.includes('rules/rfc-manifest.json')) {
    const exempt = /\[manifest-exempt:\s*.+\]/i.test(`${input.prBody ?? ''}\n${input.prTitle ?? ''}`);

    if (input.addedNormativeLines.length > 0 && !exempt) {
      errors.push(
        `Detected ${input.addedNormativeLines.length} added normative line(s) in ${touchedRfcDocs.join(', ')} without updating rules/rfc-manifest.json. Map the rule into rules/rfc-manifest.json or document "[manifest-exempt: <reason>]" in the PR description.`,
      );
    } else if (input.addedNormativeLines.length === 0) {
      warnings.push(
        `::warning::RFC prose changed (${touchedRfcDocs.join(', ')}) without touching rules/rfc-manifest.json. Confirm no executable rule or rubric needs updating.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    ruleCount: rawRules.length,
    rfcCount: input.rfcFolders.length,
    errors,
    warnings,
  };
}
