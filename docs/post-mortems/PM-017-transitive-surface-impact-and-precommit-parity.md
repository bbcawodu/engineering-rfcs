<div align="center">

# PM-017 — Transitive Surface Impact Blindspot & Pre-Commit `check-changeset` Parity Gap (`PR #447`)

**Blameless CI-Blind Escape & Goodhart's Law audit (`RFC-004 §4.5`): analyzing how `PR #447` passed local pre-commit checks and leaf unit tests while leaving downstream player surfaces unverified.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Prior Audit: PM-016](https://img.shields.io/badge/Prior%20Audit-PM--016-22c55e.svg)](./PM-016-abstraction-tangling-and-zombie-deprecations.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#4-process-upgrades-4-pillar-synchronization)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-017` |
| **Date** | `2027-01-01` |
| **Trigger Type** | `CI-Blind Escape` (`PR #447` pre-commit blindspot + transitive player-impact gap) |
| **Severity** | `P1` (downstream player surface regression + local-vs-CI parity skew) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient`, `build-once-spa-platform`, `best-media-software-system-ever`, `engineering-rfcs` |
| **Detection Latency** | Caught during PR `#447` review / post-push CI rather than local pre-commit |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#240`](https://github.com/bbcawodu/engineering-rfcs/issues/240)) |

### Executive Summary (Plain English)

- **What real users and reviewers experienced:** `PR #447` modified shared player/media modules without running downstream player surface regressions or attaching surface-matched Before & After screenshots for the transitively impacted player surface, and an unverified `"No visual change"` claim masked a rendering-affecting diff.
- **What automated local checks reported:** Local pre-commit `check-changeset` and leaf-package unit tests reported `PASS` because `check-changeset` did not inspect staged/unstaged working-tree diffs and no reverse workspace dependency-graph check mapped the edited shared module to downstream player regression suites or visual evidence.
- **Core structural lesson:** Local pre-commit checks must mirror hosted CI `1:1` across staged/unstaged working-tree diffs, and shared-package edits must propagate along the reverse workspace dependency graph to require mapped regression execution and surface-matched `https://` Before & After visual proof (`RFC-005 §3.5`).

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `T+0` | Shared player/media module edited in `PR #447` | Local unit tests & pre-commit `check-changeset` (`green`) | Baseline `T+0` — working-tree diffs not scanned by `check-changeset`; leaf tests only |
| `T+1` | Branch pushed and PR `#447` opened | Hosted CI / review | **Detection Latency:** Transitive player surface impact and missing surface-matched visual evidence surfaced only after push |
| `2027-01-01` | Root cause codified in `RFC-005 §3.5` (`v2.86`) | `engineering-rfcs#240` | Added `RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF` (`MUST`, `hybrid`) |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did `PR #447` reach push/review without downstream player regression results or player-surface screenshots?**
   - Local checks only ran leaf-package tests and did not enumerate or execute regression suites for transitively impacted UI/runtime surfaces.
2. **Why did local `check-changeset` pass before commit when hosted CI flagged policy/evidence gaps?**
   - Local `check-changeset` evaluated committed branch diffs rather than staged and unstaged working-tree diffs, creating a local-vs-CI parity blindspot.
3. **Why was a text-only `"No visual change"` claim accepted on a rendering-affecting diff?**
   - Visual-evidence checks lacked a requirement for `0.00%` pixel-diff proof or an explicit human exemption label (`chore:no-ui-visual-change`) on direct surface rendering diffs.
4. **Why did shared-module edits not automatically trigger downstream surface checks?**
   - There was no reverse workspace dependency-graph propagation step mapping changed packages/modules to every affected UI/runtime surface and its registered regression suite.
5. **Why was this gap not prevented by earlier `PM-003` / `PM-010` rules?**
   - `RFC-005-PR-VISUAL-EVIDENCE` and `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS` scoped to direct UI globs and `package.json`/lockfile bumps, leaving intra-workspace transitive module-to-surface propagation and local working-tree parity uncodified.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Leaf-package unit tests `PASS` | Downstream player surface regressed silently across workspace boundary | Every regression suite mapped to every transitively impacted surface passes pre-push | `RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF` (`engineering-rfcs#240`) |
| **2** | Local `check-changeset` `PASS` on committed HEAD | Staged/unstaged working-tree diffs bypassed pre-commit policy gate | Local `check-changeset` inspects staged + unstaged diffs (`1:1` with hosted CI) | `RFC-005 §3.5` (`engineering-rfcs#240`) |
| **3** | Unverified `"No visual change"` text | Direct rendering diff shipped without screenshots or pixel-diff proof | Hosted `https://` Before & After evidence per impacted surface (or `0.00%` diff / human label) | `RFC-005 §3.5` (`engineering-rfcs#240`) |

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Added [`RFC-005 §3.5` (`RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF`, `MUST`, `hybrid`)](../../rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md#35-transitive-surface-impact-propagation-mapped-regression-execution--surface-matched-visual-proof-must--rfc-005-transitive-surface-impact-and-visual-proof) in manifest `v2.86`.
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/governance`):** Reverse workspace dependency-graph propagation, surface-to-regression-suite mapping, and working-tree `check-changeset` parity.
- **Pillar 3 — Automated Verification Gate (CI / E2E / AST):** Fail-closed pre-commit and CI enforcement requiring mapped regression execution and surface-matched `https://` Before & After visual evidence (or `0.00%` pixel-diff proof / human exemption label).
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `GEMINI.md`):** Surface transitive impact propagation and working-tree `check-changeset` parity in pre-commit checklists.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS` | `MUST` | `2+` (`PM-010`, `PR #447` class) | `Keep` | Complements `RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF` for external lockfile bumps |
