<div align="center">

# PM-010 — Recurring Missing Before/After Visual Evidence on Dependency-Bump UI PRs

**Blameless post-mortem & Goodhart's Law audit: `openwebclient/best-media-software-system-ever#53` bumped UI/player packages (`shared-browser-client-components ^0.1.20 → ^0.1.21`, `ui-player 0.1.13 → 0.1.14`) with green CI and no `## Before & After Visual Evidence`—caught by the human reviewer pre-merge, at least the second occurrence of this rule being missed on an agent-authored PR.**

[![Governing Spec: RFC-005 v1.6](https://img.shields.io/badge/RFC--005-v1.6%20Section%202.6-0ea5e9.svg)](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)
[![Prior Class: PM-003](https://img.shields.io/badge/PM--003-Visual%20Evidence%20Escape-22c55e.svg)](./PM-003-multi-endpoint-pr-visual-evidence-escape.md)
[![Manifest: v2.34](https://img.shields.io/badge/Manifest-v2.34%20(82%20Rules)-22c55e.svg)](../../rules/rfc-manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-010` |
| **Date** | `2026-12-24` |
| **Trigger Type** | `CI-Blind Escape` + recurring error class (`>= 2` visual-evidence misses; prior `PM-003`) |
| **Severity** | `P2` (caught pre-merge; no production outage, but an agent-authored UI-affecting PR reached green review-ready state without visual proof) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/best-media-software-system-ever`, `openwebclient/openwebclient`, `build-once-spa/Build-Once-SPA-Platform`, `bbcawodu/engineering-rfcs`, `bbcawodu/ai-context` |
| **Detection Latency** | Caught during human review of PR `#53` before merge (`~45m` after PR open; `0` automated checks flagged it) |
| **Status** | `Active Remediation` (RFC-005 `v1.6`, manifest `v2.34` staged; governance dependency-bump detection + context updates tracked in this rollout) |

### Executive Summary (Plain English)

- **What real reviewers experienced:** Composer PR `#53` only changed `package.json` and `package-lock.json`, yet it upgraded the player/UI dependency chain (`shared-browser-client-components@0.1.21`, `@openwebclient/ui-player@0.1.14`, `@openwebclient/media-core@0.1.9`, `@openwebclient/media-shaka@0.1.11`) that controls the live `Loading stream…` overlay and DVR scrub clamping. The PR opened without Before/After screenshots until the human reviewer caught it.
- **What automated CI reported:** PR checks were green; `@build-once-spa/governance` `visualEvidenceCheck` only matched changed paths against `uiGlobs` (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, etc.). Dependency-only manifests matched none of those globs, so the gate classified the PR as non-UI and emitted zero findings.
- **Core structural lesson:** The visual trigger measured "did the diff touch UI source file paths?" instead of "can the rendered user-facing surface change?"—a dependency bump of UI/player packages is effectively UI-changing even with zero `src/**` diff. Local context repeated the rule, yet no PR-creation checklist step made it salient and no deterministic gate covered dependency bumps.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-24T13:23:44Z` | Commit `c8da8856` bumps composer dependency chain from `shared-browser-client-components ^0.1.20` to `^0.1.21` (`all 0.1.21`, `ui-player 0.1.14`, `media-core 0.1.9`, `media-shaka 0.1.11`) | Dependency diff (`package.json`, `package-lock.json`) | Baseline change — no application source diff |
| `2026-12-24T13:23:48Z` | PR [`best-media-software-system-ever#53`](https://github.com/openwebclient/best-media-software-system-ever/pull/53) opened without `## Before & After Visual Evidence` | `check-pr` / CI (`green`) | `visualEvidenceCheck` classified the diff as non-UI (0 findings) |
| `2026-12-24` (before merge) | Human reviewer caught the missing screenshots ("you forgot the pictures again") | Human review | **Detection Latency: `~45m`** pre-merge (CI-blind) |
| `2026-12-24` (pre-merge) | Captured live NHK World-Japan HLS renders in headless Chromium (desktop `1280×820`, mobile `390×844`): Before = live `main` `791778eb` (`0.1.20`), After = PR preview `064c3886` (`0.1.21`); attached 8 PNGs via unlisted Gist | Human + agent evidence capture | **MTTR: pre-merge backfill**; PNGs not committed |
| `2026-12-24T14:08:55Z` | PR `#53` merged as `2f9b8941`; post-merge live verification added `live-after-*` captures and issue `openwebclient/openwebclient#82` closed | GitHub merge + live origin check | Follow-through complete; invariant/tooling amendment pending |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did the PR ship without visual evidence?**
   - The agent opened a dependency-only bump PR with only `package.json`/`package-lock.json` changes and did not add a `## Before & After Visual Evidence` section.
2. **Why didn't the existing rule prevent that?**
   - RFC-005 §2.6 was in local/global context (`ai-context` rules, workspace dev-loop, `shared-browser-client-components/docs/agent-setup.md`), but the new agent session did not apply it at PR creation, and no pre-PR checklist or local hook surfaced the missing section for this change.
3. **Why didn't the deterministic `visualEvidenceCheck` catch it?**
   - The check triggers only when `changedPaths` match `uiGlobs` (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**`). Package manifests and lockfiles are not in those globs, and the check never inspected which dependency names/versions changed.
4. **Why did the rule scope assume file paths are the right trigger?**
   - Prior `PM-003` tightened per-endpoint coverage (`2×N` screenshots) for multi-endpoint UI source changes but kept the original diff-path trigger; no invariant covered **effectively UI-changing dependency bumps** or shared-workflow changes that alter rendered consumer surfaces.
5. **Why is this recurring at least twice?**
   - The rule lived as advisory prose in context without a high-salience "before opening PR" gate, and the mechanical check could be bypassed by a semantically visual change that touched only dependency manifests; feedback loop stopped at prose instead of promoting the failure class into RFC + tooling + generated context.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `check-pr` passed `visualEvidenceCheck` with `0` findings | Dependency-only bump changed player loading overlay + DVR scrub UI without matching `uiGlobs` | Before/After rendered screenshots for every effectively UI-changing PR, including UI/player package version bumps | Amend RFC-005 §2.6 (`effectively UI-changing PRs`) + `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`; extend `visualEvidenceCheck` to inspect dependency diffs |
| **2** | PR diff was tiny (`package.json`/`package-lock.json` only) and CI green | Small manifest diff hid behavioral/UI impact in transitive shared components | Version-chain provenance + rendered surface proof on preview/live origin (desktop + mobile where relevant) | Record before/after package versions + commit SHAs in evidence (`PM-010`); new governance config detects UI dependency changes |
| **3** | Local context files contained the visual-evidence rule | A new agent session missed it; prose did not act as a gate | Rule surfaced at PR open/completion for every UI-affecting change with named unlisted-Gist workflow | Update `ai-context` `.ai/core.md`, modules, and skills; PR template reminder; keep `No visual change:` narrow |
| **4** | `No visual change:` / `chore:no-ui-visual-change` escape hatch existed | Could be applied silently to a dependency bump without verification | Explicit justification only for verified pixel-neutral changes; label remains human-applied | Clarify in RFC-005 §2.6 + governance message that UI/player dependency bumps require evidence unless verified non-visual with reason |

### Linked Tracking Issues

- `openwebclient/best-media-software-system-ever#53` — composer bump PR (evidence backfilled pre-merge): https://github.com/openwebclient/best-media-software-system-ever/pull/53
- `openwebclient/best-media-software-system-ever#52` — composer bump ticket: https://github.com/openwebclient/best-media-software-system-ever/issues/52
- `openwebclient/openwebclient#82` — tracker for player fixes, composer bump & live verification: https://github.com/openwebclient/openwebclient/issues/82
- `bbcawodu/engineering-rfcs#72` — PM-010 + invariant/tooling amendment ticket: https://github.com/bbcawodu/engineering-rfcs/issues/72
- Prior class: [`PM-003`](./PM-003-multi-endpoint-pr-visual-evidence-escape.md) — multi-endpoint visual-evidence escape

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Amend RFC-005 §2.6 (`v1.5 → v1.6`): trigger applies to **effectively UI-changing PRs**—direct UI source/glob changes **and** dependency/version/lockfile changes that bump UI/player/shared-component packages (`shared-browser-client-components`, `@openwebclient/*` UI/player/media packages, etc.) or shared workflow changes that alter rendered consumer surfaces. Keep `2×N` per-surface coverage; require rendered Before/After proof captured on preview and/or live origin, recording Before/After package versions + commit SHAs for dependency-only bumps; narrow `No visual change:` / `chore:no-ui-visual-change` to verified pixel-neutral refactors. Add manifest rule `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS` and update `RFC-005-PR-VISUAL-EVIDENCE`; bump manifest `v2.33 → v2.34` (`81 → 82` rules).
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/governance`):** Extend `visualEvidenceCheck` with additive config (`dependencyManifestGlobs`, `uiDependencyPatterns`, `uiWorkflowGlobs`) to inspect dependency manifest/lockfile patches and detect changes to UI/player package names (defaults cover `shared-browser-client-components` and `@openwebclient/*` UI/player/media patterns). Emit `MISSING_VISUAL_EVIDENCE` with the matched dependency names; keep non-UI dependency bumps ceremony-free. Add tests for `package.json` and lockfile patches.
- **Pillar 3 — Automated Verification Gate (CI / E2E):** Reuse existing `check-changeset`/`check-pr` gate rather than adding a new hook; require visual-evidence section (≥2 hosted `https://` images or narrow explicit `No visual change: <reason>`) when UI dependencies are bumped. No new blocking gate for pure backend/non-UI deps.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `ai-context`):** Make the Before/After visual-evidence step prominent at PR creation/completion for every UI-affecting change (including dependency bumps), name the unlisted-Gist workflow (API + git push for binary PNGs; verify raw URLs return HTTP 200 `image/png`; never commit PNGs), and keep PR body provenance (Before/After versions + SHAs + preview URL). Sync `.ai/core.md`, `ui-and-device-craft`/`cloud-ci-and-delivery` modules, workspace rules, and skills.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-005-PR-VISUAL-EVIDENCE` | `MUST` when UI-scoped | Caught UI source-diff evidence gaps; `0` catches on dependency-only bumps | `Keep` + extend trigger/rubric | Rule is real for source UI diffs; blind spot is dependency/workflow effects, not the rule itself |
| `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS` | `MUST` when effectively UI-scoped (new) | `1` observed escape (`#53`); `>= 2` recurring class with `PM-003` | `Keep` | Closes the manifest/lockfile blind spot using existing gate + dependency diff detection |
| `chore:no-ui-visual-change` label | Human-applied exemption | `0` legitimate dependency-bump exemptions | `Keep` narrow | Still valid for verified pixel-neutral UI refactors; do not allow as blanket shortcut for UI package bumps |
| New standalone local pre-PR hook for visual evidence | Not added | `0` (would duplicate `check-pr` + context prose) | `Prune` / defer | Reuse existing governance gate instead of adding a second parallel hook; revisit only on 3-strike recurrence |

---

## Where to Go Next

- **Status:** `Active Remediation` — RFC-005 `v1.6`, manifest `v2.34` (`82` rules), and governance dependency-bump detection staged in this rollout; `ai-context` sync follows the same wave.
- **Governing Spec:** [**RFC-005 Section 2.6 — Before & After Visual Evidence on UI Pull Requests →**](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔎 Prior Class: PM-003 →**](./PM-003-multi-endpoint-pr-visual-evidence-escape.md) &nbsp;·&nbsp; [**🔎 PM-009 →**](./PM-009-external-identity-claims-composition-root-and-post-merge-audit.md)
