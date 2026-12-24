<div align="center">

# Reference — RFC Manifest & Parity Engine Contract

**Authoritative schema, evaluation engines, resolution precedence, and CI exit codes for `rules/rfc-manifest.json` (`v2.32`, 77 rules).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: Reference](https://img.shields.io/badge/Diataxis-Reference-6366f1.svg)](../README.md)
[![Manifest: v2.32](https://img.shields.io/badge/Manifest-v2.32%20(77%20Rules)-0ea5e9.svg)](../../rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🧪 Tutorial →**](../tutorials/01-author-and-verify-an-executable-rfc-rule.md) &nbsp;·&nbsp; [**🧠 Architecture →**](../explanation/architecture-and-domain-model.md)

</div>

---

## 1. `rules/rfc-manifest.json` Rule Schema

Every entry in `rules[]` inside [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) is validated by [`scripts/verify-manifest-parity.mjs`](../../scripts/verify-manifest-parity.mjs):

| Field | Type | Required | Allowed Values / Range | Merge & Semantics |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `string` | Yes | Unique uppercase ID (e.g. `RFC-001-FILE-LOC`) | Primary key; duplicates fail CI immediately |
| `rfc` | `string` | Yes | `RFC-001` .. `RFC-007` | Must map to an active `rfcs/rfc-00N/` directory |
| `tier` | `string` | Yes | `MUST`, `SHOULD`, `MAY` | `MUST` blocks merge (`rfc-score` fails); `SHOULD` deducts weighted score |
| `engine` | `string` | Yes | `ast`, `file-metric`, `pattern`, `graph`, `semantic` | Selects which governance evaluator executes the rule |
| `weight` | `number` | Yes | `> 0` positive integer | Score penalty applied per violation by `rfc-score` |
| `why` | `string` | Yes | Non-empty plain-English explanation | Printed in CLI/CI diagnostics so fixes teach intent |
| `fixSuggestion` | `string` | Yes | Non-empty actionable remediation | Printed alongside violations in compact reports |
| `docUrl` | `string` | Yes | Relative path + `#anchor` inside `rfcs/` | Direct traceability link back to the normative clause |
| `pattern` | `string` | When `engine = "pattern"` | Valid JS RegExp (`m` flag) | Compiled by `verify-manifest-parity.mjs` to catch invalid regexes |

---

## 2. Five Enforcement Engines

| Engine | What It Evaluates | Example Rule Class |
| :--- | :--- | :--- |
| `ast` | TypeScript / JS syntax tree structures | Zero `any`, no raw `fetch`, no empty `catch {}` |
| `file-metric` | File/function/PR quantitative ceilings | Soft `150` LOC / hard `250` LOC, word budgets |
| `pattern` | Line or multiline regex scans | Placeholder stubs, banned global patterns |
| `graph` | Cross-module import & dependency boundaries | Layer isolation, barrel enforcement |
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
