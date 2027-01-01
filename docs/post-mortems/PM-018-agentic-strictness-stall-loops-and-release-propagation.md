<div align="center">

# PM-018 — Agentic Strictness Friction, Stall Loops & High-Fan-Out Release Propagation

**Blameless 3-strike & milestone audit (`RFC-004 §4.5`): analyzing closed-world strictness vs. workaround gravity, 20+ minute subagent stall loops, and cross-repo release/ruleset propagation bottlenecks under high-fan-out `agy` parallelism.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Prior Audit: PM-017](https://img.shields.io/badge/Prior%20Audit-PM--017-22c55e.svg)](./PM-017-transitive-surface-impact-and-precommit-parity.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**📊 Before → After →**](#0-verified-before--after-telemetry) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#4-process-upgrades-4-pillar-synchronization)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-018` |
| **Date** | `2027-01-01` |
| **Trigger Type** | `3-Strike Error Class` + `Milestone / Signal-Gated Audit` (`bbcawodu/engineering-rfcs#250`) |
| **Severity** | `P1` (cross-repo release propagation stall, 20+ min subagent stall loops, and ruleset/governance parity drift) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `build-once-spa-platform`, `openwebclient`, `best-media-software-system-ever`, `openclient-security-plane`, `portfolio`, `ComputerScienceGuide`, `engineering-rfcs`, `ai-context` |
| **Detection Latency** | Surfaced across 72h high-fan-out `agy` waves via blocked downstream consumption (`best-media#170`), 20+ min subagent hangs (`63fd2323`, `6ed1e60b`), and manual ticket/ruleset sweeps |
| **Status** | `Verified & Live` (`Platform#751`, `Platform#750`, and `ai-context#152` shipped; tracked in `bbcawodu/engineering-rfcs#250`) |

### Executive Summary (Plain English)

- **What real users and maintainers experienced:** High-fan-out parallel `agy` waves hit three recurring operational bottlenecks: (1) publishable `src/**` edits merged without a changeset (`openwebclient#457`), leaving `@openwebclient/app-kit` stuck at `0.4.0` on npm and blocking `best-media#170`; (2) two subagents stalled for `20+ minutes` (`63fd2323` burning `297` steps code-golfing `59 B` against a misaligned bundle budget, and `6ed1e60b` hanging on headless Chrome `test:e2e` inside a restricted sandbox); and (3) `4` repos drifted on stale `@build-once-spa/governance` pins and `.github/rulesets/*.json` check-context names while `68` `merged-pending-prod` tickets accumulated.
- **What automated CI/dashboards reported:** Individual PRs reported green CI even when publishable `src/**` changes lacked `.changeset/*.md`, when `.github/rulesets/*.json` pointed at stale workflow job names, or when subagents spun indefinitely inside local sandboxes.
- **Core structural lesson:** Strictness without mechanical propagation and circuit-breakers pushes agents toward workaround gravity or infinite retry loops; every release, ruleset-parity, and stall boundary must fail fast at the exact local/CI seam.

---

## 0. Verified Before → After Telemetry

### Pre-Ratchet Baseline vs. Post-Ratchet Cohort (`@build-once-spa/governance@0.50.0` + `ai-context#152`)

*Baseline window: `2026-12-29T19:53:35Z` – `2027-01-01T19:53:35Z` (`132` sampled merged PRs across 7 repos; `6` of `7` hit `--limit 20`, `ComputerScienceGuide` captured all `12` merges). Post-ratchet Step-3 window: `2027-01-01T20:11Z` – `21:12Z`.*

| Metric | Before (Pre-Ratchet Baseline) | After (Step-3 Ratchet Cohort) | Delta / Verification Note |
| :--- | :--- | :--- | :--- |
| **First-push single-commit merges** | `108 / 132` (`81.8%`); `24` multi-commit rescues (`55` commits; `openwebclient` lowest at `13/20` = `65.0%`) | `8 / 8` (`100%`) target PRs merged on 1 commit (`Platform#761`, `#763`; `openwebclient#472`, `#475`; `security-plane#121`; `portfolio#195`; `ComputerScienceGuide#41`; `engineering-rfcs#253`), plus `openwebclient#477` (1 commit, `MERGED`) | `+18.2 pp` on merged target PRs; honest catches on `openwebclient#476` (OPEN), `best-media#177` (OPEN), and `#477` initial `PR Policy` (see below) |
| **Silent non-publish / missing changeset** | `1` blocking miss (`openwebclient#457`, 2 commits, `@openwebclient/app-kit` stuck at `0.4.0`, blocking `best-media#170`) | `0` silent non-publishes (`openwebclient#472` + `#477` unblocked version propagation) | **Eliminated** via `Platform#751` (`check-changeset` `src/` guard, closed `20:19:31Z`) |
| **Stale `gov-cli` pins & ruleset drift** | `4` repositories (`ComputerScienceGuide#37` + 3 sibling repos) | `0` unflagged drift; `0.50.0` rolled out to `openwebclient#472`, `security-plane#121`, `portfolio#195`, `ComputerScienceGuide#41`, `best-media#177` | **Eliminated** via `Platform#750` (`check-quality` parity + drift check, closed `20:19:28Z`) |
| **Stale `merged-pending-prod` tickets** | `68` stale tickets swept (`65` initial + `3` same-day) | `0` newly accumulated stale tickets in Step-3 wave | Cleared via sweep and delivery lifecycle enforcement |
| **Subagent stall loops (`20+ min`)** | `2` incidents (`63fd2323`: `297` steps / `20+ min`; `6ed1e60b`: `20+ min` sandbox Chrome hang) | `0` `20+ min` stalls in Step-3 wave | **Eliminated** via `ai-context#152` (merged `20:11:26Z`, implementing `ai-context#151`) |

### Honest Accounting of Step-3 Lint & Template Catches

To avoid Goodharting the `100%` merged-PR figure, the Step-3 cohort also surfaced three real, non-hidden catches:

- **`openwebclient#476` (`OPEN`, 1 commit):** `Tests & Coverage`, `Build & Verify`, `RFC Gate`, and `PR Policy` passed, while `Checks / Typecheck & Lint` failed (`20:49:37Z`) and held the PR open for remediation.
- **`best-media#177` (`OPEN`, 2 commits):** Initial commit (`89d69a8a`) required a follow-up commit (`59dd9ed2`: `style(browse): add semantic blank line in syncRail (RFC-001 §7.5)`) to satisfy lint.
- **`openwebclient#477` (`MERGED`, 1 commit, `github-actions[bot]`):** Automated `chore(release): version packages` PR initially failed `pr-policy-gate / PR Policy` (`21:06:55Z`) due to bot PR-body template expectations before passing on retry/update (`21:11:29Z`).

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-29` – `2027-01-01 19:53` | Baseline 72h high-fan-out waves across 7 repos | `gh pr list --state merged --limit 20` + session logs | `108/132` (`81.8%`) first-push; `2` `20+ min` stalls; `4` stale `gov-cli` pins; `68` stale tickets; `openwebclient#457` non-publish |
| `2027-01-01 20:11:26` | `bbcawodu/ai-context#152` merged | GitHub PR merge | Ratchet 3 live: mechanical stall circuit-breaker & sandbox-Chrome E2E guard (`#151`) |
| `2027-01-01 20:19:28` | `Build-Once-SPA-Platform#750` closed | GitHub Issue / Release `@0.50.0` | Ratchet 2 live: `check-quality` ruleset-to-workflow parity & `gov-cli` version-drift check |
| `2027-01-01 20:19:31` | `Build-Once-SPA-Platform#751` closed | GitHub Issue / Release `@0.50.0` | Ratchet 1 live: `check-changeset` requires `.changeset/*.md` on publishable `src/` edits |
| `2027-01-01 20:41` – `21:12` | Step-3 rollout & verification wave | Cross-repo PRs (`#761`, `#763`, `#472`, `#475`, `#121`, `#195`, `#41`, `#253`, `#477`) | `8/8` target PRs merged in 1 commit; `#476` & `#177` held/rescued cleanly by lint gates |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did publishable package changes merge without releasing to npm, and why did subagents burn `20+ minutes` in stall loops?**
   - `openwebclient#457` merged `src/**` edits without a `.changeset/*.md` file, leaving `@openwebclient/app-kit` at `0.4.0`; meanwhile, subagent `63fd2323` spent `297` steps micro-optimizing `59 B` against a misaligned bundle budget, and `6ed1e60b` hung `20+ min` running headless Chrome inside a restricted sandbox.
2. **Why did CI and local pre-commit checks not block these failure modes immediately?**
   - `check-changeset` did not require `.changeset/*.md` when publishable package `src/**` changed, `check-quality` did not compare `.github/rulesets/*.json` job names or `gov-cli` pins, and agent hooks had no step/runtime circuit-breaker or sandbox-Chrome guard.
3. **Why did strictness pressure produce workaround gravity and multi-commit rescues (`18.2%` baseline)?**
   - When local checks diverge from hosted CI (`gov-cli` version skew, ruleset context drift) or when environment limits (sandboxed Chrome, monolithic bundle ceilings) are discovered late, agents either push rescue commits (`55` commits across `24` PRs) or loop locally.
4. **Why was drift able to persist across `4` repositories and `68` tickets?**
   - Governance upgrades and ticket-lifecycle transitions relied on manual cross-repo sweeps rather than automated version-drift and parity gates in `check-quality`.
5. **Why did earlier post-mortems (`PM-015`, `PM-017`) not close these gaps?**
   - `PM-015` addressed template/context skew and `PM-017` addressed working-tree `check-changeset` parity, but neither enforced publishable `src/**` changeset requirements, ruleset-to-workflow job-name parity, or mechanical subagent stall circuit-breakers.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `check-changeset` PASS on PRs editing publishable `src/**` | `openwebclient#457` merged without `.changeset/*.md`, leaving `@openwebclient/app-kit` at `0.4.0` and blocking `best-media#170` | Every publishable `src/**` diff carries a `.changeset/*.md` (or explicit exemption) before merge | **Verified & Live:** `Build-Once-SPA-Platform#751` (closed `2027-01-01T20:19:31Z`) |
| **2** | Green workflow runs + pinned `gov-cli` in CI | `4` repos ran stale `@build-once-spa/governance` pins and `.github/rulesets/*.json` drifted from workflow job names | `100%` ruleset-to-workflow job-name parity and zero stale `gov-cli` version pins | **Verified & Live:** `Build-Once-SPA-Platform#750` (closed `2027-01-01T20:19:28Z`) |
| **3** | Active subagent execution (no crash) | `63fd2323` burned `297` steps (`20+ min`) on `59 B` code-golf; `6ed1e60b` hung `20+ min` on sandboxed Chrome `test:e2e` | Bounded step/runtime budgets and fail-fast sandbox-Chrome preflight guard | **Verified & Live:** `bbcawodu/ai-context#152` (merged `2027-01-01T20:11:26Z`, tracking `#151`) |

### Linked Tracking Issues & Evidence PRs

- `bbcawodu/engineering-rfcs#250` — PM-018 tracking issue & frozen baseline: `https://github.com/bbcawodu/engineering-rfcs/issues/250`
- `build-once-spa/Build-Once-SPA-Platform#751` — Ratchet 1 (`check-changeset` publishable `src/` guard, `CLOSED`): `https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/751`
- `build-once-spa/Build-Once-SPA-Platform#750` — Ratchet 2 (`check-quality` ruleset parity & `gov-cli` drift, `CLOSED`): `https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/750`
- `bbcawodu/ai-context#151` & `#152` — Ratchet 3 (stall circuit-breaker & sandbox-Chrome E2E guard, `#152` `MERGED`): `https://github.com/bbcawodu/ai-context/pull/152`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Codified `PM-018` operational baseline and post-ratchet verification contract in `docs/post-mortems/PM-018-agentic-strictness-stall-loops-and-release-propagation.md` (`bbcawodu/engineering-rfcs#250`).
- **Pillar 2 — Shared Platform & Governance (`@build-once-spa/governance@0.50.0`):** Shipped `Platform#751` (`check-changeset` publishable `src/` changeset requirement) and `Platform#750` (`check-quality` ruleset-to-workflow job-name parity and `gov-cli` version-drift detection), rolled out across `openwebclient#472`, `security-plane#121`, `portfolio#195`, `ComputerScienceGuide#41`, and `best-media#177`.
- **Pillar 3 — Automated Verification & Release Propagation (`openwebclient`):** Fixed release workflow/versioning via `openwebclient#472` and `openwebclient#477`; lint and policy gates continue to catch pre-merge issues honestly (`openwebclient#476`, `best-media#177`).
- **Pillar 4 — AI Operating Contracts & Hooks (`ai-context#152`):** Added mechanical subagent step/runtime stall circuit-breaker and sandbox-Chrome E2E preflight guard (`ai-context#151` / `#152`), eliminating `20+ min` stall loops in the Step-3 wave.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Wave Window) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `check-changeset` publishable `src/` guard (`Platform#751`) | `MUST` | `1` blocking release miss (`openwebclient#457`) | `Keep` | Prevents silent non-publish of workspace packages |
| `check-quality` ruleset parity & `gov-cli` drift (`Platform#750`) | `MUST` | `4` stale-pin repos (`ComputerScienceGuide#37` + 3) | `Keep` | Eliminates local-vs-CI governance skew across all 7 repos |
| Subagent stall circuit-breaker & sandbox-Chrome guard (`ai-context#152`) | `MUST` | `2` `20+ min` stalls (`63fd2323`, `6ed1e60b`) | `Keep` | Caps wasted compute and surfaces environment blocks immediately |
| Unaligned monolithic bundle-size micro-budget (`59 B` overage) | `SHOULD` | `0` real regressions; `1` `297`-step stall (`63fd2323`) | `Downgrade` / Recalibrate | Monolithic bundle budgets without per-package headroom induce code-golfing loops |

---

## Where to Go Next

- **Status:** All three mechanical ratchets (`Platform#751`, `Platform#750`, `ai-context#152`) are **Verified & Live**; Step-3 metrics confirm `8/8` (`100%`) single-commit merges on targeted PRs and `0` `20+ min` stalls.
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📑 Post-Mortem Index →**](./README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Section 4.5 →**](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
