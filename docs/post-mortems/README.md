<div align="center">

# Post-Mortem & Goodhart Audit Directory

**Blameless incident analyses and CI-blind escape remediations (`RFC-004 §4.5`) tracing green-proxy gaps to upstream invariant fixes.**

[![RFC-004 §4.5](https://img.shields.io/badge/RFC--004-Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Template](https://img.shields.io/badge/Template-POST__MORTEM-6366f1.svg)](./POST_MORTEM_TEMPLATE.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📄 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**📑 Index →**](#recorded-post-mortems) &nbsp;·&nbsp; [**🤖 RFC-004 →**](../../rfcs/rfc-004/README.md)

</div>

---

## Recorded Post-Mortems

| ID | Summary | Source |
| :--- | :--- | :--- |
| **Template** | Standard blameless Goodhart & CI-blind escape template | [POST_MORTEM_TEMPLATE.md](./POST_MORTEM_TEMPLATE.md) |
| **PM-001** | UI styling & slider regression wave | [PM-001](./PM-001-ui-styling-and-slider-regression-wave.md) |
| **PM-002** | Model-switch context loss & truncation | [PM-002](./PM-002-model-switch-context-loss.md) |
| **PM-003** | Multi-endpoint PR visual-evidence escape | [PM-003](./PM-003-multi-endpoint-pr-visual-evidence-escape.md) |
| **PM-004** | Canonical root mirror & repo hygiene drift | [PM-004](./PM-004-canonical-root-mirror-and-repo-hygiene-drift.md) |
| **PM-005** | Authenticated SaaS UI drift & CDN negative cache | [PM-005](./PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md) |
| **PM-006** | Downstream shell drift & custom-domain ACME window | [PM-006](./PM-006-downstream-shell-drift-and-custom-domain-www-acme-window.md) |
| **PM-007** | Inferred merge consent & rollout gate bypass | [PM-007](./PM-007-inferred-merge-consent-and-rollout-gate-bypass.md) |
| **PM-008** | Ticketless PR drift & blanket exemption | [PM-008](./PM-008-ticketless-pr-drift-and-blanket-exemption.md) |
| **PM-009** | External identity claims, composition root & post-merge audit | [PM-009](./PM-009-external-identity-claims-composition-root-and-post-merge-audit.md) |
| **PM-010** | Recurring missing visual evidence on dependency bumps | [PM-010](./PM-010-recurring-missing-visual-evidence-dependency-bumps.md) |
| **PM-011** | Parallel agentic DAG velocity, quality & insight inflection | [PM-011](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md) |
| **PM-012** | Pre-inflection 48-hour baseline & bottleneck audit | [PM-012](./PM-012-pre-inflection-48h-baseline-and-bottleneck-audit.md) |
| **PM-013** | Incomplete handoff, synthetic-DOM Goodharting & literal `\n` PR-body gate escape | [PM-013](./PM-013-incomplete-handoff-goodhart-and-pr-body-gate-escape.md) |
| **PM-014** | Intuition-to-mechanical-enforcement loop & Wave 1 AST ratchets | [PM-014](./PM-014-intuition-to-mechanical-enforcement-loop.md) |
| **PM-015** | Ouroboros template drift, generator-validator skew & stale-context cascade | [PM-015](./PM-015-ouroboros-template-drift-and-stale-context-cascade.md) |
| **PM-016** | Abstraction tangling, zombie deprecations, tested-but-unwired primitives & pre-`await` shell mutation | [PM-016](./PM-016-abstraction-tangling-and-zombie-deprecations.md) |
| **PM-017** | Transitive surface impact blindspot, missing mapped regressions & pre-commit `check-changeset` parity (`PR #447`) | [PM-017](./PM-017-transitive-surface-impact-and-precommit-parity.md) |
| **PM-018** | Agentic strictness friction, 20+ min stall loops & high-fan-out release/ruleset propagation (`#250`) | [PM-018](./PM-018-agentic-strictness-stall-loops-and-release-propagation.md) |

---

## Where to Go Next

- **Goodhart & Post-Mortem Audit Status (`#44`, `v2.63`):** `PM-001`..`PM-010` codified; `PM-012` historical (`48h` baseline); `PM-011` promoted into `RFC-001 §10.4.1`, `RFC-004 §4.8`, and `RFC-004 §4.12` (see 1-page [**CS-001 Case Study →**](../case-studies/CS-001-parallel-agentic-dag-velocity-quality-inflection.md)); dead contradictory rule `RFC-001-BARREL-EXPORTS` retired via `ruleAliases` into `RFC-001-NO-INTERNAL-BARRELS`.
- **Author a New Post-Mortem:** Start from [POST_MORTEM_TEMPLATE.md](./POST_MORTEM_TEMPLATE.md).
- **Review Invariant Policy:** Read [RFC-004 §4.5](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence).
