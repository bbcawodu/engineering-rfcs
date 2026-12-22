<div align="center">

# PM-002 — Model-Switch Context Loss (Truncated Rules, Stale Pins, Lost Session State)

**Blameless post-mortem: when the active model changed, `38.7%` of the global rules never loaded, `4/5` downstream contracts pinned stale RFC versions, and live session state existed only in chat summaries.**

[![Governing Spec: RFC-006 v1.0](https://img.shields.io/badge/RFC--006-v1.0-0ea5e9.svg)](../../rfcs/rfc-006/README.md)
[![Template: RFC-004 v1.3](https://img.shields.io/badge/RFC--004-v1.3%20Section%204.5-22c55e.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**✂️ Pruning →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-002` |
| **Date** | `Est. Pending Benchmark` (recorded at RFC-006 PR time) |
| **Trigger Type** | `3-Strike Error Class` (stale derived artifacts + context loss) and `Milestone / Signal-Gated Audit` |
| **Severity** | `P2` (no user-facing outage; high rework and attention cost) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `engineering-rfcs`, `build-once-spa-platform`, `shared-browser-client-components`, `openclient-security-plane`, `best-media-software-system-ever` |
| **Detection Latency** | Not caught by any gate; found by manual inspection after a model switch |
| **Status** | `Active Remediation` (RFC-006 + `context check` tooling) |

### Executive Summary (Plain English)

- **What users experienced:** after switching AI models, the new model silently followed only part of the project's rules and had no record of open PRs, decisions, or known failures.
- **What dashboards reported:** every repository had an `AGENTS.md`, and CI was green; nothing measures whether rules are *delivered* to the model.
- **Core structural lesson:** "the rule exists in a file" is a proxy; "the rule reached every model" is the outcome.

---

## 1. Timeline & Detection Latency

| Order | Event | Signal Source | Latency / Gap Note |
| :-: | :--- | :--- | :--- |
| `T0` | Rules grew to `37,488` bytes across sections | Edits; no size gate | Baseline |
| `T1` | Session ran on a different model; host cut the rules with `<truncated 14490 bytes>` | Visible marker in the loaded text only | `38.7%` of rules undelivered, no CI signal |
| `T2` | Manual audit found `4/5` downstream `AGENTS.md` and the workspace file pinning old RFC versions | Human inspection | Detection latency: `Est. Pending Benchmark` (weeks, not measured) |
| `T3` | Session state (PRs, branches, IDs, decisions, failures) found only in chat summaries across `3+` compactions | Human observation | Recurring |
| `T4` | RFC-006, six `SHOULD` rules, and `context check` tooling specified | This PR | MTTR: pending verification |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did the model miss rules?** The always-loaded file exceeded what the host delivered, and the tail was cut.
2. **Why was an oversized file allowed?** Nothing measures bytes of always-loaded text; adding rules was free.
3. **Why did the check measure the wrong proxy?** The only check was "file exists", not "content delivered".
4. **Why did the pattern exist across repos?** Contracts were hand-copied (`3` overlapping copies) with hand-typed RFC versions, so every RFC bump left stale pins.
5. **Why did governance not catch this class earlier?** `RFC-004 Section 4.2` required an `AGENTS.md` but not a generated single source, a byte budget, or a session-state protocol.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | "The rule is in the global rules file" | `38.7%` truncated for another model | **% of L0 rules delivered to every model** | `RFC-006-CONTEXT-BUDGET` (`<= 16,384` B) + `context check` |
| **2** | "`AGENTS.md` exists in every repo" | `4/5` pin stale RFC versions | **Pinned RFC version equals manifest version** | Generated adapters + `RFC-006-RFC-VERSION-PIN` |
| **3** | "A summary carried over" | PR numbers, branch names, IDs, decisions, failures, and scripts lost | **Facts recoverable by a new model without asking** | `RFC-006-HANDOFF-LEDGER` (7 sections) |

### Linked Tracking Issues

- `bbcawodu/engineering-rfcs#33` — RFC-006 + RFC-004 v1.3: `https://github.com/bbcawodu/engineering-rfcs/issues/33`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification:** [`RFC-006`](../../rfcs/rfc-006/README.md) with `RFC-006-CONTEXT-BUDGET`, `-SINGLE-SOURCE-ADAPTERS`, `-RFC-VERSION-PIN`, `-HANDOFF-LEDGER`, `-COST-LEDGER`, `-COLLAB-CLAIMS`; `RFC-004` `v1.3` (`FM-AI-7`, `FM-AI-8`, `FM-AI-9`).
- **Pillar 2 — Shared Primitives:** `@build-once-spa/governance` `context init|sync|check|handoff` (follow-up PR in the platform repo).
- **Pillar 3 — Automated Verification Gate:** `context check` (budget, adapter drift, pins, absolute paths, stale environment facts as warnings).
- **Pillar 4 — AI Operating Contracts:** `AGENTS.md` generated from a single source with manifest-pinned versions.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| Hand-maintained RFC pin lines in `AGENTS.md` | n/a | `0` (drifted instead) | `Prune` (replace with generated pins) | Zero catches; `4/5` stale |
| `RFC-004 Section 4.4` prose body | `SHOULD` | `Est. Pending Benchmark` | `Downgrade` to a 2-line pointer | Superseded by `RFC-006 Section 3` |
| Verbose duplicated global rules across `3` copies | n/a | `0` | `Prune` candidate after adoption | Replaced by one source + adapters |
| `RFC-006-*` rules | `SHOULD` | `0` (new) | `Keep`; review for `MUST` promotion at `v2.22` | Re-evaluate after ecosystem adoption |

---

## Where to Go Next

- **Status:** You have reviewed **PM-002**.
- **Read the standard:** [**RFC-006 →**](../../rfcs/rfc-006/README.md) · [**Next: PM-003 →**](./PM-003-multi-endpoint-pr-visual-evidence-escape.md) · [**Template →**](./POST_MORTEM_TEMPLATE.md) · [**PM-001 →**](./PM-001-ui-styling-and-slider-regression-wave.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 →**](../../rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
