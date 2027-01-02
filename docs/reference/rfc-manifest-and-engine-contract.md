<div align="center">

# Reference — RFC Manifest & Parity Engine Contract

**Authoritative schema *(required JSON field contract)*, rule-lifecycle/migration contract, epistemic basis taxonomy (`47` `invariant`, `65` `org-recommended`, `16` `personal-preference`), evaluation engines, resolution precedence, and CI exit codes for `rules/rfc-manifest.json` (`v2.89`, `128` executable rules: `53` static mechanical, `21` hybrid, `54` semantic + `39` aliases).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: Reference](https://img.shields.io/badge/Diataxis-Reference-6366f1.svg)](../README.md)
[![Manifest: v2.89 (128 Rules)](https://img.shields.io/badge/Manifest-v2.89%20(128%20Rules)-0ea5e9.svg)](../../rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🧪 Tutorial →**](../tutorials/01-author-and-verify-an-executable-rfc-rule.md) &nbsp;·&nbsp; [**🧠 Architecture →**](../explanation/architecture-and-domain-model.md)

</div>

---

## 1. `rules/rfc-manifest.json` Rule Schema

Every entry in `rules[]` inside [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) is validated by [`scripts/verify-manifest-parity.ts`](../../scripts/verify-manifest-parity.ts):

| Field | Type | Required | Allowed Values / Range | Merge & Semantics |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | Yes | Unique uppercase ID (e.g. `RFC-001-FILE-LOC`) | Primary key; duplicates fail CI immediately |
| `rfc` | `string` | Yes | `RFC-001` .. `RFC-007` | Must map to an active `rfcs/rfc-00N/` directory |
| `tier` | `string` | Yes | `MUST`, `SHOULD`, `MAY` | `MUST` blocks merge (`rfc-score` fails); `SHOULD` deducts weighted score |
| `engine` | `string` | Yes | `ast`, `file-metric`, `pattern`, `graph`, `hybrid`, `semantic` | Selects which governance evaluator executes the rule |
| `weight` | `number` | Yes | `> 0` positive integer | Score penalty applied per violation by `rfc-score` |
| `why` | `string` | Yes | Non-empty plain-English explanation | Printed in CLI/CI diagnostics so fixes teach intent |
| `fixSuggestion` | `string` | Yes | Non-empty actionable remediation | Printed alongside violations in compact reports |
| `docUrl` | `string` | Yes | Durable URL + `#anchor` to the normative clause | Direct traceability link back to the normative clause; preserve historical pinned URLs |
| `examplesRef` | `string` | Yes (active) | `examples/<file>.md#<rule-id>` | Bidirectional parity: target section has Bad/Good examples + backlink, and owning doc co-locates the forward `**Rule Examples:**` link inside the `docUrl` `#anchor` section (never in a top-of-page preamble; enforced by `npm run verify:examples`) |
| `basis` | `RuleBasis` | Yes (active) | `'invariant' \| 'org-recommended' \| 'personal-preference'` | Closed-world epistemic basis validated by `isRuleBasis` |
| `evidenceRef` | `string` | Yes (`invariant` / `org-recommended`) | Non-empty `PM-###`, security/compiler spec, or measured SLA/benchmark | Required for `invariant` and `org-recommended` rules; optional for `personal-preference` |
| `lifecycle` | `'active' \| 'deprecated'` | No | Defaults to `active` | Deprecated rules require `deprecation: { since, reason, owner, supersededBy?, reviewBy?, expiresAt? }`; expired metadata fails validation |
| `pattern` | `string` | When `engine = "pattern"` | Valid JS RegExp (`m` flag) | Compiled by `verify-manifest-parity.ts` to catch invalid regexes |

### Rule Basis & Preset Mapping

Every active rule in `rules/rfc-manifest.json` (`124` total) is classified by `basis` (`RULE_BASIS` enum-object + `isRuleBasis` runtime guard) so downstream `@build-once-spa/governance` presets can adopt invariants without forcing house style:

| Basis | Count | Evidence Gate (`evidenceRef`) | `brownfield` | `org-recommended` | `author-strict` |
| :--- | :---: | :--- | :---: | :---: | :---: |
| `invariant` | `46` | Required (`PM-###`, spec, or SLA) | `ON` (`MUST`) | `ON` (`MUST`) | `ON` (`MUST`) |
| `org-recommended` | `62` | Required (`PM-###`, spec, or SLA) | `OFF` | `ON` (`SHOULD` / opt-in `MUST`) | `ON` |
| `personal-preference` | `16` | Optional (house style / solo ergonomics) | `OFF` | `OFF` | `ON` |

### Top-Level Migration Fields (`RfcManifest`)

| Field | Type | Required | Semantics |
| :--- | :--- | :---: | :--- |
| `schemaVersion` | `string` | No | Default `'1.0'`; lifecycle-capable manifests use `'1.1'` additively while remaining readable by `rfc-score`. |
| `ruleAliases` | `readonly RfcRuleAlias[]` | No | Retired-ID compatibility map: `{ id, canonicalId, since, retiredIn, reason, owner, reviewBy?, expiresAt? }`. Aliases never enter `rules[]`, scoring denominators, or weights; one canonical hop only. |

### Rule Lifecycle & Compatible Migration Contract

Rule IDs are a permanent public contract. Never recycle a retired ID for a new obligation, mutate an old release tag, or rewrite historical `CHANGELOG.md`, post-mortem, archive, or immutable `docUrl` references.

1. **Additive-first:** add new rules normally. On a merge/rename/retirement, keep canonical rules in `rules[]`, add a `ruleAliases` entry for every retired ID, and aggregate all merged obligations under the strongest required tier (`MUST` stays `MUST`).
2. **Owner/reason/expiry:** both `ruleAliases` and `deprecation` metadata require non-empty `since`, `reason`, and `owner`; optional `reviewBy`/`expiresAt` dates are validated, and an expired `expiresAt` fails validation.
3. **Resolution & no double-scoring:** `build-once-gov rfc-rules resolve --id <old>` resolves legacy IDs to the canonical rule and prints a bounded deprecation warning; `rfc-score` evaluates only canonical `rules[]` entries.
4. **Deterministic diff & table:** `rfc-rules diff --from <ref|path> --to <ref|path>` reports added/removed/changed rules plus alias additions/removals; `rfc-rules migration-map --format markdown` emits a stable compatibility table.
5. **Reference hygiene:** `rfc-rules validate --check-references` flags retired IDs in active files while excluding `CHANGELOG.md`, post-mortems, archives, generated directories, lockfiles, and manifest definitions. Default is warning-only; add `--fail-on-references` for a hard gate.
6. **Rollout order:** upgrade the governance reader/validator before publishing a manifest that retires IDs; keep old tags self-contained and route RFC tag/pin fan-out through `#142`.

**Valid migration example:** `rules[]` contains canonical `RFC-001-NEW`, `ruleAliases` maps `RFC-001-OLD → RFC-001-NEW` with `since`/`retiredIn`/`reason`/`owner`/`expiresAt`, and active docs reference only `RFC-001-NEW`. **Invalid examples:** keeping `RFC-001-OLD` in `rules[]` beside the canonical rule, aliasing to an alias/missing ID, reusing a retired ID, omitting owner/expiry metadata, or rewriting historical changelog/pinned references.

---

## 2. Six Enforcement Engines

| Engine | What It Evaluates | Example Rule Class |
| :--- | :--- | :--- |
| `ast` | TypeScript / JS **syntax tree** *(parsed code structure)* checks | Zero `any`, no raw `fetch`, no empty `catch {}` |
| `file-metric` | File/function/PR quantitative ceilings | Soft `150` LOC / hard `250` LOC, word budgets |
| `pattern` | Line or multiline **regex** *(text-matching pattern)* scans | Placeholder stubs, banned global patterns |
| `graph` | Cross-module import & dependency **DAG** *(directed acyclic graph)* boundaries | Layer isolation, barrel enforcement |
| `hybrid` | Deterministic sibling-CLI/workflow checks paired with semantic/human review | Composite Blast-Radius Ladder & 30d PR-Budget Calibration (`ticket-create-validate` / `reusable-ticket-sync.yml` + `## Indivisible Rationale`) |
| `semantic` | Workflow, checklist, or human-verified contracts | Post-mortem cadence, visual evidence, handoff ledgers |

---

## 3. Parity Gate Precedence & CLI Contract

**Base-Ref Resolution Precedence:** `--base <ref>` CLI flag **>** `RFC_PARITY_BASE` environment variable **>** empty (schema + orphan-directory validation only).

| Input / Env | Default | Purpose |
| :--- | :--- | :--- |
| `--base <git-ref>` | `""` | Compares `<git-ref>...HEAD` for added normative lines in `rfcs/**/*.md` |
| `PR_TITLE` / `PR_BODY` | `""` | Checked for `[manifest-exempt: <reason>]` when normative prose changes without manifest edits |
| Exit Code `0` | — | Schema valid, all 7 RFC folders mapped, zero unmapped normative additions |
| Exit Code `1` | — | Invalid rule schema, invalid regex, orphan RFC folder, or unmapped normative diff |

---

## Where to Go Next

- **Walkthrough →** [Codebase Tour](../../CODEBASE_TOUR.md)
- **Rationale →** [Architecture & Domain Model](../explanation/architecture-and-domain-model.md)
- **Hub →** [Documentation Hub](../README.md)
