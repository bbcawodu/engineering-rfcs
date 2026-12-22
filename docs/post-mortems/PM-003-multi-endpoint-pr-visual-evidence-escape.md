<div align="center">

# PM-003 — Multi-Endpoint UI PR Visual Evidence CI-Blind Escape

**Blameless post-mortem & Goodhart's Law audit: `Build-Once-SPA-Platform#83` modified `examples/shared/**` and all 4 deployed demo websites (`/`, `/defense/`, `/finance/`, `/bio/`), passed `7/7` green CI checks, and merged with screenshots covering only `1/4` endpoints (`25%` surface coverage).**

[![Governing Spec: RFC-004 v1.3](https://img.shields.io/badge/RFC--004-v1.3%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Visual Gate: RFC-005 §2.6](https://img.shields.io/badge/RFC--005-Section%202.6-22c55e.svg)](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-003` |
| **Date** | `2026-12-21` |
| **Trigger Type** | `CI-Blind Escape` (human reviewer spotted missing per-endpoint visual evidence after green CI merge) |
| **Severity** | `P2` (no production outage; `75%` of affected UI endpoints lacked PR visual proof before merge) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `build-once-spa/Build-Once-SPA-Platform`, `bbcawodu/engineering-rfcs`, `bbcawodu/ai-context` |
| **Detection Latency** | `~4 minutes` after merge — caught manually by human reviewer while `7/7` CI checks were green |
| **Status** | `Active Remediation` (4-endpoint backfill on PR `#83` + 4-pillar mechanical CI ratchet) |

### Executive Summary (Plain English)

- **What real reviewers experienced:** `Build-Once-SPA-Platform#83` updated shared UI code (`examples/shared/**`) and all 4 deployed demo websites (`/` Clinical Portal, `/defense/` Defense FMV, `/finance/` Finance PnL, and `/bio/` WebGL Bio-Imaging), yet the PR's `## Before & After Visual Evidence` section only showed screenshots for Clinical Portal (`/`), leaving the other 3 deployed endpoints visually unverified during review.
- **What automated CI reported:** All `7/7` PR checks—including `@build-once-spa/governance`'s `visualEvidenceCheck`—reported **green** because the check only verified `hostedImages >= 2` across the entire PR (`6 >= 2`).
- **Core structural lesson:** Counting `"at least 2 images somewhere in the PR"` is a weak proxy; the true outcome metric is **100% affected-surface coverage** (`>= 2` Before + After screenshots **per affected deployed endpoint/surface**, including shared-UI fan-out).

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-22 00:25` | `Build-Once-SPA-Platform#83` opened with `6` Clinical Portal (`/`) PNGs and `0` PNGs for `/defense/`, `/finance/`, `/bio/` | `check-pr` (`7/7` CI checks green) | `visualEvidenceCheck` passed (`6 >= 2`) despite `3/4` endpoints missing |
| `2026-12-22 00:28` | PR `#83` merged to `main` (`3dd53c50`) and deployed to all 4 GitHub Pages endpoints | GitHub Actions (`success`) | Baseline `T+0` |
| `2026-12-22 00:31` | Live headless-Chrome post-deploy regression passed `4/4` endpoints | Post-deploy live check (`4/4` PASS) | Runtime worked, but PR review evidence remained incomplete |
| `2026-12-22 00:32` | Owner inspected PR `#83` and flagged missing verification images for `/defense/`, `/finance/`, and `/bio/` | Human review | **Detection Latency: `T+4m`** (CI-blind green proxy) |
| `2026-12-22 00:35` | Backfilled authentic Before (`ca4e7c5`) & After (`3dd53c50`) screenshots for all 4 endpoints on PR `#83` + initiated 4-pillar ratchet | This audit & follow-up PRs | **MTTR: `< 15m`** for backfill; mechanical CI gate upgraded in `@build-once-spa/governance` |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did `3/4` affected endpoints (`/defense/`, `/finance/`, `/bio/`) lack screenshots in PR `#83`?**
   - The authoring agent captured Before & After screenshots only for the primary Clinical Portal (`/`) endpoint and stopped once it had `6` hosted images in the PR body.
2. **Why did `@build-once-spa/governance check-pr` pass `7/7` checks despite missing `75%` of affected surfaces?**
   - `packages/governance/src/pr/visualEvidenceCheck.ts` enforced only a flat PR-wide floor (`hostedCount >= 2`), so `6` screenshots of `1` site satisfied the check identically to `2` screenshots across `3` sites.
3. **Why did `visualEvidenceCheck.ts` not know that `4` deployed websites were affected?**
   - `VisualEvidencePolicyConfig` only accepted flat `uiGlobs` without a `surfaces` map (`id`, `label`, `endpoint`, `globs`) or `sharedUiGlobs` fan-out (`examples/shared/**` -> all 4 consumer apps).
4. **Why did the authoring subagent not enumerate all 4 endpoints on its own?**
   - Both `RFC-005 §2.6` and the delegated prompt asked generically for *"Before & After screenshots"* rather than explicitly requiring `2 × N` per-endpoint visual proof covering every modified app/endpoint.
5. **Why did our governance process not catch this class of failure earlier?**
   - Prior UI PRs mostly modified a single SPA (`portfolio` or `workbench`), where `N = 1` made `"hostedCount >= 2"` and `"2 per affected surface"` numerically identical—masking the Goodhart gap until a 4-endpoint monorepo PR landed.

---

## 3. Goodhart's Law Audit Table

> **Goodhart's Law (Plain English):** *"When a measure becomes a target, it ceases to be a good measure."* A PR with `6` screenshots of one page passes `>= 2 images`, yet leaves `3` other deployed websites unreviewed.

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Flat PR-wide `hostedCount >= 2` (`6 >= 2` PASS) | `1/4` endpoints (`25%`) had images while `/defense/`, `/finance/`, and `/bio/` had `0` | **100% affected-surface coverage:** `>= 2` (Before + After) hosted images **per affected surface** (`2 × N`) plus explicit surface/endpoint headings | Upgrade `evaluateVisualEvidence` in `@build-once-spa/governance` + `RFC-005 §2.6` |
| **2** | Per-file `uiGlobs` matching without shared-UI fan-out | Editing `examples/shared/**` visually alters all 4 downstream demos, but flat glob matching treats it as an undifferentiated UI diff | **Shared-UI fan-out coverage:** touching `sharedUiGlobs` marks all configured downstream `surfaces` affected | Add `surfaces` + `sharedUiGlobs` to `VisualEvidencePolicyConfig` & `build-once-spa.config.ts` |
| **3** | Generic agent prompt (*"attach Before & After PNGs"*) | Agent sampled one representative app instead of verifying every modified endpoint | **Explicit per-endpoint checklist** in `ai-context` L0/modules and delegated UI briefs | Ratchet `.ai/core.md` + `.ai/modules/engineering-baseline.md` |

### Linked Tracking References

- `build-once-spa/Build-Once-SPA-Platform#83` — Wave 3 4-endpoint demo PR (backfilled with all 4 endpoints): `https://github.com/build-once-spa/Build-Once-SPA-Platform/pull/83`
- `build-once-spa/Build-Once-SPA-Platform#73` — Clinical Portal tabs & Wave 3 demo invariants: `https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/73`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`bbcawodu/engineering-rfcs`):** Published this post-mortem (`PM-003`) and tightened [RFC-005 Section 2.6](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped) + `RFC-005-PR-VISUAL-EVIDENCE` in `rules/rfc-manifest.json` to require `>= 2` Before & After screenshots **per affected endpoint/surface** (`2 × N`) including shared-UI fan-out.
- **Pillar 2 — Shared Governance Package (`@build-once-spa/governance`):** Added additive `surfaces` and `sharedUiGlobs` config fields plus zero-config `examples/<dir>/` / `apps/<dir>/` auto-detection to `evaluateVisualEvidence`, verifying both `hostedCount >= 2 * N` and per-surface mention in `## Before & After Visual Evidence`.
- **Pillar 3 — Automated Verification Gate (`build-once-spa/Build-Once-SPA-Platform`):** Declared all 4 deployed demo surfaces (`/`, `/defense/`, `/finance/`, `/bio/`) and `sharedUiGlobs: ['examples/shared/**']` in `build-once-spa.config.ts`, backed by regression unit tests proving the original 1-endpoint `PR #83` body now fails CI immediately.
- **Pillar 4 — AI Operating Contracts (`bbcawodu/ai-context`):** Updated `.ai/core.md`, `.ai/modules/engineering-baseline.md`, and `provenance/prompt-corrections.md` so every AI agent enumerates and captures Before & After evidence for every affected deployed endpoint.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| Flat PR-wide `hostedCount >= 2` threshold alone | `MUST` (UI PRs) | `0` multi-endpoint escapes caught | **`Prune / Replace`** | Replaced by surface-aware `2 × affectedSurfaces.length` + per-surface mention check (reduces to `>= 2` for `1`-surface repos) |
| Non-UI PR exemption (`uiGlobs` diff scoping) | `MUST` | `0` false positives across CLI/docs/governance PRs | **`Keep`** | Eliminates screenshot ceremony on non-UI PRs |
| `No visual change: <reason>` / `chore:no-ui-visual-change` escape hatch | `MUST` | Prevents wasted captures on type/refactor-only UI PRs | **`Keep`** | Extended to allow per-surface `No visual change (<surface>): <reason>` so unaffected surfaces never require fake screenshots |

---

## Where to Go Next

- **Status:** You have reviewed **PM-003 — Multi-Endpoint UI PR Visual Evidence CI-Blind Escape**.
- **Previous Post-Mortem:** [**PM-002 — Model-Switch Context Loss →**](./PM-002-model-switch-context-loss.md) · **Next:** [**PM-004 — Root-Domain Mirror Lag & Repo Hygiene →**](./PM-004-canonical-root-mirror-and-repo-hygiene-drift.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🎯 RFC-005 Section 2.6 →**](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped) &nbsp;·&nbsp; [**🤖 RFC-004 Section 4.5 →**](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
