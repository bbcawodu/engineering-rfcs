<div align="center">

# PM-004 — Canonical Root-Domain Mirror Lag & Auxiliary Repo Hygiene Drift

**Blameless post-mortem & Goodhart's Law audit: `bbcawodu/portfolio` passed green post-deploy CI on `/portfolio/` while canonical root `https://bbcawodu.github.io/` stayed `~4 hours` stale on GitHub's throttled cron, and `3/9` auxiliary repos drifted on `delete_branch_on_merge=false` (leaving merged PR branches orphaned).**

[![Governing Spec: RFC-004 v1.3](https://img.shields.io/badge/RFC--004-v1.3%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Delivery Gate: RFC-001 §10.12](https://img.shields.io/badge/RFC--001-Sections%2010.4%20%26%2010.12-22c55e.svg)](../../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-004` |
| **Date** | `2026-12-21` |
| **Trigger Type** | `CI-Blind Escape` (user observed stale prod root domain `https://bbcawodu.github.io/` and non-deleted merged PR branch on `bbcawodu/bbcawodu.github.io#1` despite green CI) |
| **Severity** | `P2` (canonical root portfolio served stale SHA `a54e060e` for `~4 hours`; `3/9` repos had `delete_branch_on_merge=false`) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `bbcawodu/portfolio`, `bbcawodu/bbcawodu.github.io`, `bbcawodu/ComputerScienceGuide`, `bbcawodu/ai-context`, `build-once-spa/Build-Once-SPA-Platform`, `bbcawodu/engineering-rfcs` |
| **Detection Latency** | `~30 minutes` after `portfolio#49` merge — caught by human inspection while `portfolio` `pages.yml` was green |
| **Status** | `Verified Closed` (`8/8` live origins verified at latest SHAs; `9/9` repos `delete_branch_on_merge=true`; `8/8` public repos locked with `Protect main` rulesets; `audit-repo-hygiene` CLI added) |

### Executive Summary (Plain English)

- **What real users experienced:** After `bbcawodu/portfolio#49` merged and passed CI, visitors opening the canonical root domain (`https://bbcawodu.github.io/`) still saw the old pre-Wave-3 build (`a54e060e`) instead of the merged update (`6c2811a7`), and merging the root-mirror fix PR (`bbcawodu/bbcawodu.github.io#1`) left its feature branch undeleted.
- **What automated CI reported:** `bbcawodu/portfolio`'s `Deploy Portfolio to GitHub Pages` (`50934067238`) reported **100% green** because it only deployed and verified the subpath `https://bbcawodu.github.io/portfolio/`, never dispatching or checking `https://bbcawodu.github.io/`. Meanwhile, no automated check audited `delete_branch_on_merge` or `Protect main` rulesets across newly created or auxiliary repositories.
- **Core structural lesson:** Verifying a subpath preview or relying on throttled `schedule: cron` polling is a weak proxy; **push-driven mirror dispatch (`repository_dispatch`) + all-canonical-origin verification** and **automated `audit-repo-hygiene` across every repo (including mirrors and docs)** are the true outcomes.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-21 21:13` | Last scheduled `cron: "*/30 * * * *"` run on `bbcawodu/bbcawodu.github.io` | GitHub Actions (`schedule`) | GitHub throttled subsequent cron triggers for `~4 hours` |
| `2026-12-22 00:21` | `bbcawodu/portfolio#49` merged (`6c2811a7`); `pages.yml` deployed & verified `/portfolio/` | `Deploy Portfolio to GitHub Pages` (`green`) | Baseline `T+0`; canonical root `/` still on `a54e060e` |
| `2026-12-22 00:51` | Owner observed `https://bbcawodu.github.io/` had not updated | Human inspection | **Detection Latency: `T+30m`** (CI-blind subpath proxy) |
| `2026-12-22 01:02` | `bbcawodu/bbcawodu.github.io#1` & `bbcawodu/portfolio#50` merged; `repository_dispatch` (`portfolio-updated`) fired automatically (`50941178528`) | GitHub Actions (`push` + `repository_dispatch`) | Concurrent `pages-root` run pushed `sync-root-domain` slightly past its `120s` retry window; owner also spotted `#1` branch did not auto-delete |
| `2026-12-22 01:07` | `verify_live_origins.ts` passed **`8/8` canonical origins** at latest SHAs (`https://bbcawodu.github.io/` @ `04e580ed`, `0px` overflow) | Live Chromium regression (`8/8` PASS) | **MTTR: `T+46m`** |
| `2026-12-22 01:51` | Owner approved repo hygiene settings: `9/9` repos set `delete_branch_on_merge=true`, `8/8` public repos locked with `Protect main` rulesets | GitHub REST API + `audit-repo-hygiene` | Closed permanently across all 9 repos |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did `https://bbcawodu.github.io/` stay stale for `~4 hours` after `bbcawodu/portfolio#49` merged?**
   - `bbcawodu/portfolio/.github/workflows/pages.yml` only deployed to `/portfolio/` and had no step notifying `bbcawodu/bbcawodu.github.io`, which relied on `schedule: cron: "*/30 * * * *"`.
2. **Why did `schedule: cron: "*/30 * * * *"` not fire within 30 minutes?**
   - GitHub Actions aggressively throttles scheduled cron workflows on public repositories under load, delaying runs by `3–9 hours`—making `cron` unsuitable as a primary production deployment trigger.
3. **Why did `bbcawodu/portfolio`'s `post-deploy-regression` job pass green despite stale root production?**
   - It only checked `https://bbcawodu.github.io/portfolio/version.json`, using the subpath origin as a proxy for the user-facing canonical root domain `https://bbcawodu.github.io/`.
4. **Why did `sync-root-domain` hit a `120s` retry timeout when PR `#1` and PR `#50` merged back-to-back?**
   - Because `bbcawodu/bbcawodu.github.io` uses `concurrency: { group: pages-root, cancel-in-progress: false }`, a queued `repository_dispatch` deploy takes `~130–180s` end-to-end when another deploy is already running, exceeding `--retry-attempts 24` (`120s`).
5. **Why did `bbcawodu/bbcawodu.github.io#1`'s branch not auto-delete, and why did `3/9` repos drift on repo settings?**
   - Auxiliary and newly created repos (`bbcawodu.github.io`, `ComputerScienceGuide`, `ai-context`) inherited GitHub's default `delete_branch_on_merge=false`, and our governance suite had no mechanical `audit-repo-hygiene` CLI verifying `delete_branch_on_merge` and `Protect main` rulesets across every repo in the portfolio.

---

## 3. Goodhart's Law Audit Table

> **Goodhart's Law (Plain English):** *"When a measure becomes a target, it ceases to be a good measure."* A green `/portfolio/` check or `6/9` configured repos hides stale root production and drifting auxiliary repos.

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Subpath `/portfolio/` `post-deploy-regression` green | Canonical root `https://bbcawodu.github.io/` served `a54e060e` for `~4 hours` | **100% canonical origin SHA parity** across both subpath and root mirror within `< 3 min` of merge | Push-driven `repository_dispatch` (`portfolio-updated`) + dual-origin verification (`48 × 5s = 240s` ceiling) |
| **2** | `schedule: cron: "*/30 * * * *"` exists in mirror workflow | Public-repo cron throttling delayed sync by `3–9 hours` | **Event-driven push sync** (`cron` strictly backup-only) | Codified in `RFC-001 §10.12` + `scripts/dispatch-root-deploy.ts` |
| **3** | Core 6 repos configured with `delete_branch_on_merge=true` & rulesets | `3/9` auxiliary/newer repos (`bbcawodu.github.io`, `ComputerScienceGuide`, `ai-context`) drifted to `false` / missing ruleset | **100% managed-repo hygiene parity** (`delete_branch_on_merge=true` + active `Protect main` ruleset) | Added `build-once-gov audit-repo-hygiene` CLI + `RFC-001 §10.4` + `RFC-001-REPO-HYGIENE-AND-MIRROR-DISPATCH` |

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`bbcawodu/engineering-rfcs`):** Published `PM-004`, tightened `RFC-001 §10.4` (uniform `delete_branch_on_merge=true` + `Protect main` ruleset across **every** managed repo including mirrors/docs/private repos), tightened `RFC-001 §10.12` (push-driven `repository_dispatch` for cross-repo mirrors + all-canonical-origin verification with `>= 240s` concurrency-tolerant polling), updated `docs/TECH_STACK_ONBOARDING.md`, and registered `RFC-001-REPO-HYGIENE-AND-MIRROR-DISPATCH` in `rules/rfc-manifest.json` (`64` rules).
- **Pillar 2 — Shared Governance Package (`@build-once-spa/governance`):** Added `auditRepoHygiene` + `build-once-gov audit-repo-hygiene --repos <csv>` verifying `delete_branch_on_merge === true` and active `Protect main` rulesets (with graceful `private-plan-hook-fallback` on GitHub Free private repos).
- **Pillar 3 — Automated Verification Gate (`bbcawodu/portfolio` + `bbcawodu/bbcawodu.github.io`):** Enabled `repository_dispatch: types: [portfolio-updated]` + `post-deploy-regression` in `bbcawodu/bbcawodu.github.io`, wired `sync-root-domain` in `bbcawodu/portfolio`, and increased retry headroom to `48 × 5s` (`240s`) for concurrent Pages runs.
- **Pillar 4 — AI Operating Contracts (`bbcawodu/ai-context`):** Codified uniform repo-hygiene parity (`audit-repo-hygiene`) and push-driven cross-repo mirror verification in `.ai/core.md`, `.ai/modules/engineering-baseline.md`, `workspace/modules/workspace-rules.md`, and `provenance/prompt-corrections.md`.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `schedule: cron: "*/30 * * * *"` as primary cross-repo mirror sync | n/a | `0` timely syncs under GitHub throttling | **`Downgrade`** to backup safety-net only | Replaced by push-driven `repository_dispatch` (`portfolio-updated`) |
| Manual post-merge branch deletion | n/a | Recurring manual cleanup on auxiliary repos | **`Prune`** | Replaced by `delete_branch_on_merge = true` across `9/9` repos + `audit-repo-hygiene` |
| Subpath-only post-deploy check when a root mirror exists | `MUST` | Missed `~4h` root staleness on `bbcawodu.github.io` | **`Replace`** with all-canonical-origin check | Verifies both `/portfolio/` and `/` (`>= 240s` concurrency-tolerant polling) |

---

## Where to Go Next

- **Status:** You have reviewed **PM-004 — Canonical Root-Domain Mirror Lag & Auxiliary Repo Hygiene Drift**.
- **Previous Post-Mortem:** [**PM-003 — Multi-Endpoint UI PR Visual Evidence Escape →**](./PM-003-multi-endpoint-pr-visual-evidence-escape.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001 Section 10.4 →**](../../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must) &nbsp;·&nbsp; [**🚀 RFC-001 Section 10.12 →**](../../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
