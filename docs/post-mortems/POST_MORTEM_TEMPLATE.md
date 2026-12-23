<div align="center">

# Post-Mortem & Goodhart's Law Invariant Audit Template

**Reusable blameless template for analyzing CI-Blind Escapes, recurring 3-strike defects, and P0/P1 regressions — auditing both gamed green proxies (false negatives) and dead-weight rules (false positives).**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Example: PM-006](https://img.shields.io/badge/Example-PM--006-22c55e.svg)](./PM-006-downstream-shell-drift-and-custom-domain-www-acme-window.md)
[![Example: PM-005](https://img.shields.io/badge/Example-PM--005-22c55e.svg)](./PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md)
[![Example: PM-004](https://img.shields.io/badge/Example-PM--004-22c55e.svg)](./PM-004-canonical-root-mirror-and-repo-hygiene-drift.md)
[![Example: PM-003](https://img.shields.io/badge/Example-PM--003-22c55e.svg)](./PM-003-multi-endpoint-pr-visual-evidence-escape.md)
[![Example: PM-002](https://img.shields.io/badge/Example-PM--002-22c55e.svg)](./PM-002-model-switch-context-loss.md)
[![Example: PM-001](https://img.shields.io/badge/Inaugural%20Audit-PM--001-22c55e.svg)](./PM-001-ui-styling-and-slider-regression-wave.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Section 4.5 →**](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) &nbsp;·&nbsp; [**📋 Example: PM-001 →**](./PM-001-ui-styling-and-slider-regression-wave.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

> [!TIP]
> **How to Use This Template:** Copy this file to `docs/post-mortems/PM-NNN-<short-slug>.md` whenever any of the adaptive triggers in [RFC-004 Section 4.5 — Post-Mortem & Goodhart's Law Invariant Audit](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) fires:
> 1. A user-reported live regression that passed green CI (**CI-Blind Escape**),
> 2. A **3-strike recurring error class** ([RFC-001 Section 14.1 C](../../rfcs/rfc-001/README.md#c-design-shift-detection--automatic-amendment-triggers)),
> 3. A **P0/P1 outage** or `delivery:verification-failed` issue reopen, or
> 4. A throughput/milestone boundary (`~10–15` merged PRs) or signal-gated monthly safety-net audit issue.
>
> Keep every section blameless, concrete, and grounded in measured facts—never fabricate numbers (`Est. Pending Benchmark` if unmeasured).

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-NNN` |
| **Date** | `YYYY-MM-DD` |
| **Trigger Type** | `CI-Blind Escape` / `3-Strike Error Class` / `P0-P1 Outage` / `delivery:verification-failed Reopen` / `Milestone / Signal-Gated Audit` |
| **Severity** | `P0` / `P1` / `P2` |
| **Author / Facilitator** | `<Name>` |
| **Affected Repositories** | `<org/repo-a>`, `<org/repo-b>` |
| **Detection Latency** | `<e.g., 4 hours after green merge — caught manually instead of CI>` |
| **Status** | `Draft` / `Active Remediation` / `Verified Closed` |

### Executive Summary (Plain English)

- **What real users experienced:** `<1–2 sentences describing the visible failure in everyday language, with zero unexplained jargon.>`
- **What automated CI/dashboards reported:** `<1–2 sentences describing which checks were green and why they missed the real outcome.>`
- **Core structural lesson:** `<1 sentence naming the proxy-vs-reality gap (Goodhart's Law) fixed by this audit.>`

---

## 1. Timeline & Detection Latency

*Measure the gap between **when the defect shipped**, **when automated checks ran**, and **when the defect was actually detected and fixed**.*

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `YYYY-MM-DD HH:MM` | Change merged to `main` | PR Merge Gate (`green`) | Baseline `T+0` |
| `YYYY-MM-DD HH:MM` | Deployed / published | Post-deploy / npm CI | `T+<N>m` — automated checks reported PASS |
| `YYYY-MM-DD HH:MM` | Defect observed | Human review / user report / canary | **Detection Latency: `T+<N>h`** (CI-blind window) |
| `YYYY-MM-DD HH:MM` | Root cause isolated & issues filed | Audit / triage | `T+<N>h` |
| `YYYY-MM-DD HH:MM` | Structural fix verified live | `delivery:live-verified` | **MTTR: `T+<N>h`** |

---

## 2. 5-Whys Root-Cause Analysis

*Walk past the surface bug down to the missing structural invariant, shared primitive, or test oracle.*

1. **Why did the user encounter the failure?**
   - `<Direct observable symptom.>`
2. **Why did the faulty behavior reach production?**
   - `<Why existing unit/E2E/lint gates passed despite the defect.>`
3. **Why did the check measure the wrong proxy instead of the real user outcome?**
   - `<Synthetic event vs. real user gesture, isolated test vs. cross-feature transition, etc.>`
4. **Why was the defective pattern able to exist across multiple components or repos?**
   - `<Missing canonical primitive, duplicated code, missing AST/token/boundary guard, etc.>`
5. **Why did our governance process not catch this class of failure earlier?**
   - `<Systemic process or feedback-loop gap resolved in Section 4.>`

---

## 3. Goodhart's Law Audit Table

> **Goodhart's Law (Plain English):** *"When a measure becomes a target, it ceases to be a good measure."* A `100/100` score or `0` console errors only matters if it actually reflects working software for a real human.

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `<e.g., Synthetic event test PASS>` | `<How real users still broke>` | `<Real interaction / state / contrast invariant>` | `<Shared fix + test gate (repo#NN)>` |
| **2** | `<e.g., Lint / coverage 95%>` | `<Structural anti-pattern hidden behind score>` | `<Outcome-level AST / runtime invariant>` | `<Remediation (repo#NN)>` |

### Linked Tracking Issues

*Keep full clickable URLs in a bullet list below the table for clean copy-paste hygiene:*

- `org/repo#NN` — `<One-line summary>`: `https://github.com/org/repo/issues/NN`

---

## 4. Process Upgrades (4-Pillar Synchronization)

*List concrete, structural upgrades across RFC specs, shared platform/UI packages, CI/E2E gates, and AI operating contracts—avoiding one-off band-aid patches.*

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** `<Invariant added/tightened + manifest rule ID>`
- **Pillar 2 — Shared Primitives / Libraries (`@openwebclient/*`, `@build-once-spa/*`):** `<Canonical base class, token, or component eliminating duplication>`
- **Pillar 3 — Automated Verification Gate (CI / E2E / AST):** `<Real-world outcome check replacing the gamed proxy>`
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `GEMINI.md`, templates):** `<Updated guidance preventing recurrence>`

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

*Goodhart's Law cuts both ways: just as weak proxies let bugs slip through (false negatives), ceremonial rules that catch nothing waste contributor time and trigger checkbox fatigue (false positives). Every audit MUST evaluate rules for downgrade or deletion.*

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `<Rule ID or workflow>` | `MUST` / `SHOULD` | `0` | `Downgrade` / `Prune` / `Keep` | `<Evidence justifying retention or removal>` |

---

## Where to Go Next

- **Status:** You have reviewed the reusable **Post-Mortem & Goodhart's Law Invariant Audit Template**.
- **See a Completed Real-World Example:** [**PM-001 — UI Styling, Slider & Cross-Feature Regression Wave →**](./PM-001-ui-styling-and-slider-regression-wave.md)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Section 4.5 (Goodhart Audit Standard) →**](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) &nbsp;·&nbsp; [**🎯 RFC-005 (Product & Display Matrix Contracts) →**](../../rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
