<div align="center">

# PM-015 — Ouroboros Template Drift, Generator-Validator Skew & Stale-Context Cascade

**Blameless meta-governance post-mortem & Goodhart's Law audit (`RFC-004 §4.5`): analyzing three distinct meta-governance failure modes not covered by [PM-014](./PM-014-intuition-to-mechanical-enforcement-loop.md) — Ouroboros self-violation (`C_old` vs. Stage-2 `C_new`), generator-vs-validator contract drift (`PULL_REQUEST_TEMPLATE.md` vs. `operationalChecklistRules.ts`), and stale-context / stale-base cascades prior to post-wave context refresh.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Prior Audit: PM-014](https://img.shields.io/badge/Prior%20Audit-PM--014-22c55e.svg)](./PM-014-intuition-to-mechanical-enforcement-loop.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-015` |
| **Date** | `2026-12-31` |
| **Trigger Type** | `3-Strike Error Class` / `CI-Blind Escape` (meta-governance bootstrap & context-propagation wave) |
| **Severity** | `P1` (cross-repo governance drift & pass-1 agent rule violations) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `Build-Once-SPA-Platform`, `engineering-rfcs`, `openwebclient`, `best-media-software-system-ever` |
| **Detection Latency** | `1–2` waves after `C_old` merge (caught during Stage-2 self-check and downstream PR submission) |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#220`](https://github.com/bbcawodu/engineering-rfcs/issues/220)) |

### Executive Summary (Plain English)

- **What real contributors and agents experienced:** After governance and RFC waves landed, new PRs failed PR-policy checks against `PULL_REQUEST_TEMPLATE.md`, governance self-checks passed under the old compiler (`C_old`) while failing under the newly published Stage-2 compiler (`C_new`), and fresh agent sessions violated newly merged invariants on pass 1 because local and checked-in context adapters still pinned the prior manifest/package version.
- **What automated CI/dashboards reported:** Pre-merge CI on the governance PRs reported green because CI ran `C_old` (not `C_new`), template generators were never tested in a round-trip fixed point against `operationalChecklistRules.ts`, and context-hub sync was treated as an optional manual tail step rather than a `MUST` post-wave gate.
- **Core structural lesson:** Meta-governance tools must validate themselves with Stage-2 (`C_new`) outputs, enforce generator-vs-validator fixed-point parity in unit tests, and treat post-wave context-hub bump + sync + `repo sync` as a mandatory `MUST` invariant (`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`).

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `T+0` | Governance/RFC wave PRs pass CI under `C_old` and merge | Pre-merge CI (`green`) | Baseline `T+0` — `C_old` could not see `C_new` rules |
| `T+1` | Zone 1 publish promotes `C_new` and updated PR checklist rules | npm publish / Stage-2 run | **Ouroboros & Template Drift exposed:** `PULL_REQUEST_TEMPLATE.md` output diverged from `operationalChecklistRules.ts` |
| `T+2` | Subsequent agent waves start from unrefreshed context hub & stale feature bases | Downstream PR failures | **Stale-Context Cascade:** Agents emitted superseded manifest counts/patterns on pass 1 |
| `2026-12-31` | Root causes isolated into 3 distinct meta-governance classes; `#220` filed | Audit / triage | Codified `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` (`MUST`, `hybrid`, `v2.81`) |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did freshly generated PRs and governance self-checks fail immediately after a green wave?**
   - Three distinct meta-governance gaps collided: (a) governance PRs were gated by `C_old` rather than Stage-2 `C_new`; (b) `PULL_REQUEST_TEMPLATE.md` generation drifted from `operationalChecklistRules.ts` validation; and (c) the context hub and downstream repos remained pinned to pre-wave manifest/package versions.
2. **Why did Ouroboros self-violation (`C_old` vs. Stage-2 `C_new`) pass pre-merge CI?**
   - CI ran the previously published governance binary (`C_old`) against the PR modifying the governance package itself, so any new rule or tightened predicate in `C_new` was never executed against the repo's own tree before publish.
3. **Why did `PULL_REQUEST_TEMPLATE.md` and `operationalChecklistRules.ts` drift apart?**
   - Generator logic and validator logic (`operationalChecklistRules.ts`) evolved independently without an automated round-trip fixed-point test asserting that a freshly rendered template passes the validator with zero edits.
4. **Why did stale context and stale bases cascade across subsequent agent sessions?**
   - Context-hub pin bumps, `context sync` + `install:local`, and `repo sync` were not codified as a mandatory post-wave `MUST` gate (`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`), and long-lived branches lagged behind `origin/main`.
5. **Why did existing PM-014 ratchets not catch these three failure modes?**
   - `PM-014` focused on product-level AST ratchets (closed-world enums, L0 kernels, boot-tier deferred boundaries) rather than meta-governance bootstrap (`C_old` -> `C_new`), template-validator round-trip invariants, and post-wave context-hub propagation.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Pre-merge CI green using `C_old` published binary | Governance repo's own code/templates violated `C_new` immediately after publish (Ouroboros self-violation) | Stage-2 self-host check: freshly built `C_new` passes against the governance repo before release | Stage-2 self-invocation gate in governance CI |
| **2** | Separate unit tests for template renderer and `operationalChecklistRules.ts` | `PULL_REQUEST_TEMPLATE.md` drifted from `operationalChecklistRules.ts` regex/section expectations | Round-trip fixed-point test: `validate(generate(template)) === PASS` with `0` manual edits | Contract fixed-point test (`PULL_REQUEST_TEMPLATE.md` ↔ `operationalChecklistRules.ts`) |
| **3** | Wave PRs merged green on `main` | Subsequent agents still loaded stale manifest/governance pins from unrefreshed `ai-context` and stale branches | `0` pin drift across context hub, `~/.config/ai-context/`, and target repos before next wave starts | `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` (`bbcawodu/engineering-rfcs#220`) + `RFC-004-FREQUENT-BASE-REBASE` |

### Linked Tracking Issues

- `bbcawodu/engineering-rfcs#220` — `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` & `PM-015`: `https://github.com/bbcawodu/engineering-rfcs/issues/220`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Added [`RFC-004 §4.17` (`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`, `MUST`, `hybrid`)](../../rfcs/rfc-004/04d-pre-push-parity-gate.md#417-post-wave-context-hub--governance-package-sync-must--rfc-004-post-wave-context-and-gov-sync) in `v2.81` requiring context-hub pin bump, `context sync` + `install:local`, and `repo sync` after every governance/RFC wave merge and Zone 1 publish.
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/governance`, `@build-once-spa/agentic`):** Enforce Stage-2 (`C_new`) self-validation on governance changes and round-trip fixed-point parity between `PULL_REQUEST_TEMPLATE.md` generation and `operationalChecklistRules.ts`.
- **Pillar 3 — Automated Verification Gate (CI / Unit Tests):** Fail CI on generator-vs-validator drift (`validate(generate(template))`) and on stale context-hub / installed-adapter pins (`context:check`, `install:check`).
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `GEMINI.md`, `ai-context`):** Require post-wave context-hub refresh and `origin/main` rebase (`RFC-004-FREQUENT-BASE-REBASE`) before launching subsequent agent waves.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Meta-Governance Wave) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` | `MUST` | Prevents pass-1 stale-context cascade after wave merges | `Keep` | Eliminates manual-tail omissions between RFC/governance waves and agent execution |
| `RFC-004-FREQUENT-BASE-REBASE` | `SHOULD` | Prevents stale-base superseded literals | `Keep` | Complements post-wave context sync by keeping feature branches on latest `origin/main` |
| Unverified manual post-wave reminder notes | Legacy pattern | `0` mechanical enforcement; repeatedly skipped | `Prune` | Replaced by `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` (`MUST`, `hybrid`) |

---

## Where to Go Next

- **Status:** `Active Remediation` — tracked in [`bbcawodu/engineering-rfcs#220`](https://github.com/bbcawodu/engineering-rfcs/issues/220).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 §4.17 →**](../../rfcs/rfc-004/04d-pre-push-parity-gate.md#417-post-wave-context-hub--governance-package-sync-must--rfc-004-post-wave-context-and-gov-sync) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔁 PM-014 →**](./PM-014-intuition-to-mechanical-enforcement-loop.md)
