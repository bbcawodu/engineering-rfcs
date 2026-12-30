<div align="center">

# PM-012 — Pre-Inflection 48-Hour Baseline & Structural Bottleneck Audit

**Blameless baseline post-mortem & Goodhart's Law audit (`RFC-004 §4.5`): analyzing the 48-hour window immediately preceding `PM-011` (`154` merged PRs, `+194,263 / -73,380` LOC across `7` repositories) — how `12` rapid governance ratchets, topology migrations, and CI splits dismantled `5` structural bottlenecks to unlock `PM-011`'s `2.34x` velocity inflection.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Manifest: v2.49 to v2.60](https://img.shields.io/badge/Manifest-v2.49%E2%86%92v2.60-22c55e.svg)](../../rules/rfc-manifest.json)
[![Follow-On Inflection: PM-011](https://img.shields.io/badge/Follow--On-PM--011-0ea5e9.svg)](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**📊 48h vs PM-011 →**](#1-verified-48-hour-telemetry--pm-011-comparison) &nbsp;·&nbsp; [**🧱 5 Bottlenecks →**](#2-structural-bottlenecks--failure-patterns-in-the-48h-window) &nbsp;·&nbsp; [**🔍 5-Whys →**](#3-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#4-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#5-4-pillar-ratchets--transition-to-pm-011) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#6-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-012` |
| **Date** | `2026-12-30` |
| **Trigger Type** | `Milestone / Signal-Gated Audit` (pre-inflection `48`-hour baseline ending at the exact start of [`PM-011`](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md)) |
| **Severity** | `P2` (structural baseline & bottleneck remediation audit across `154` merged PRs) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | All `7` workspace repositories (`Build-Once-SPA-Platform`, `openwebclient`, `best-media-software-system-ever`, `openclient-security-plane`, `engineering-rfcs`, `portfolio`, `ComputerScienceGuide`) |
| **Detection Latency** | `0–6h` across live UX/CI escapes; `48h` aggregate baseline audit |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#157`](https://github.com/bbcawodu/engineering-rfcs/issues/157)) |

### Executive Summary (Plain English)

- **What happened in the 48-hour pre-inflection window:** Between `2026-12-27T12:31:00Z` and `2026-12-29T12:31:00Z`, the workspace merged `154` pull requests (`3.208 PRs/hr`, `+194,263 / -73,380` LOC, net `+120,883` LOC) while ratcheting manifest governance from `v2.49` through `v2.60`, migrating all SPAs to feature-first topology, banning wildcard `export *` barrels, and splitting `pr-policy.yml` into parallel Wave 0 CI.
- **Why throughput was capped at `3.21 PRs/hr` before `PM-011`:** Retroactive compliance backfills (`10k–45k` LOC per PR), sequential build-before-test CI ordering, barrel/skill duplication, and missing agentic pre-edit guards forced high churn per PR (`1,738` LOC churn/PR) and `18` sequential release-version PRs in `Build-Once-SPA-Platform` alone.
- **Core structural lesson:** The `2.34x` velocity jump in [`PM-011`](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md) (`7.50 PRs/hr`, `673` LOC churn/PR) did not happen by accident—it was unlocked by burning down these `5` structural bottlenecks and replacing prose guidelines with mechanical AST, bundle, and Wave-0 CI gates.

---

## 1. Verified 48-Hour Telemetry & `PM-011` Comparison

*All counts below are measured directly via `gh pr list --state merged` filtered strictly to `2026-12-27T12:31:00Z <= mergedAt < 2026-12-29T12:31:00Z` (`48h`), compared against `PM-011`'s `12h` window (`2026-12-29T12:31:00Z` to `2026-12-30T00:31:00Z`).*

| Repository | `PM-012` (48h) PRs | `PM-012` Rate | `PM-012` LOC (`+` / `-`) | `PM-011` (12h) PRs | `PM-011` Rate | Rate Delta |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `build-once-spa/Build-Once-SPA-Platform` | `64` | `1.333/hr` | `+83,917 / -24,348` | `35` | `2.917/hr` | `2.19x` |
| `openwebclient/openwebclient` | `36` | `0.750/hr` | `+76,214 / -30,319` | `22` | `1.833/hr` | `2.44x` |
| `openwebclient/best-media-software-system-ever` | `18` | `0.375/hr` | `+17,123 / -10,475` | `10` | `0.833/hr` | `2.22x` |
| `bbcawodu/engineering-rfcs` | `16` | `0.333/hr` | `+4,594 / -889` | `9` | `0.750/hr` | `2.25x` |
| `bbcawodu/portfolio` | `10` | `0.208/hr` | `+3,836 / -1,762` | `7` | `0.583/hr` | `2.80x` |
| `openwebclient/openclient-security-plane` | `6` | `0.125/hr` | `+5,872 / -3,281` | `4` | `0.333/hr` | `2.67x` |
| `bbcawodu/ComputerScienceGuide` | `4` | `0.083/hr` | `+2,707 / -2,306` | `3` | `0.250/hr` | `3.00x` |
| **Workspace Total** | **`154`** | **`3.208/hr`** | **`+194,263 / -73,380`** | **`90`** | **`7.500/hr`** | **`2.34x`** |

- **Blast-Radius Compression:** Mean churn fell from `1,738` LOC/PR (`+1,261 / -476`) in `PM-012` to `673` LOC/PR (`+540 / -133`) in `PM-011` (`-61.3%` churn per PR), reflecting smaller, disjoint worktree shards once bulk backfills completed.
- **Release-PR Overhead:** `18` of `64` PRs (`28.1%`) in `Build-Once-SPA-Platform` were `chore(release): version packages` PRs (`#363`–`#505`), driven by sequential governance releases across `v2.49`–`v2.60`.

---

## 2. Structural Bottlenecks & Failure Patterns in the 48h Window

1. **Monolithic Compliance & Topology Backfill Waves (`10k–45k` LOC/PR):**
   - Adopting `v2.49` mechanical checks (`Build-Once-SPA-Platform#362`, `openwebclient#108`, `best-media#77`, `openclient-security-plane#46`, `ComputerScienceGuide#6`) and migrating to feature-first SPA topology (`Build-Once-SPA-Platform#375`, `openwebclient#152`, `best-media#89`, `portfolio#119`) landed as massive catch-up PRs because invariants were applied retroactively instead of at file creation.
2. **Sequential Build-Before-Gate CI & Monolithic Policy Workflows:**
   - Early workflows built heavy bundles before running tests (`openwebclient#110`) and coupled `pr-policy` to delivery workflows. It took `15+` iterative CI PRs (`Build-Once-SPA-Platform#434`, `#440`, `#446`, `#479`, `#499`; `openwebclient#160`, `#208`, `#219`; `engineering-rfcs#109`, `#132`) to split `pr-policy.yml`, parallelize Wave 0 at `t=0`, and decouple Ruleset check names.
3. **Wildcard Barrels (`export *`), Coarse Packages, & Skill Duplication:**
   - Coarse `@openwebclient/all` bundles (`openwebclient#194`, `best-media#95`, `portfolio#125`), wildcard `export *` re-exports (`engineering-rfcs#134`, `Build-Once-SPA-Platform#504`, `openwebclient#227`), `#imports` type-path mismatches (`Build-Once-SPA-Platform#366`), runtime/type cycles (`openclient-security-plane#72`), and duplicate skills (`Build-Once-SPA-Platform#494`, `#501` removing `-1,229` LOC) inflated bundles and blocked clean-room tree-shaking before `v2.53`–`v2.57` ratchets.
4. **Async Hydration, Deep-Link, & Silent-Feedback UI Escapes:**
   - Unit-green SPAs still shipped `0ms` loading boot flashes (`Build-Once-SPA-Platform#423`, `best-media#90`), dead controls without busy/settled feedback (`Build-Once-SPA-Platform#377`, `openwebclient#127`, `best-media#87`, `portfolio#117`), `expectSelector` hydration races (`Build-Once-SPA-Platform#443`, `#457`), cold deep-link playback failures (`openwebclient#251`, `#254`, `best-media#81`), and proxy `Content-Encoding` manifest corruption (`openwebclient#198`).
5. **Pre-Inflection Agentic Context & Guardrail Gaps:**
   - Early-window agents operated before efficiency circuit-breakers (`Build-Once-SPA-Platform#424`), polymorphic harness configs (`#444`), cross-harness load probes (`#469`), `CORE-CHECKPOINT-GATE` (`#472`), pre-edit approval guards (`#471`), and zero-side-effect `SkillRegistry` (`#491`) landed mid-window.

---

## 3. 5-Whys Root-Cause Analysis

1. **Why was `PM-012` throughput `3.21 PRs/hr` with `1,738` LOC churn/PR instead of `PM-011`'s `7.50 PRs/hr`?**
   - Contributors and agents spent the first `48` hours clearing multi-repo compliance debt, refactoring coarse packages, and iterating on CI workflow splits.
2. **Why did compliance and topology changes require `10k–45k` LOC backfill PRs?**
   - Existing repositories had accumulated structural drift (wildcard barrels, generic buckets, legacy SPA layouts) while rules lived primarily in prose rather than AST/lint gates.
3. **Why did CI feedback loops slow down parallel iteration during the 48h window?**
   - Workflows executed `build` before `test`/`pr-policy`, and changing workflow job names broke GitHub Ruleset status-check contexts (`Build-Once-SPA-Platform#440`, `engineering-rfcs#112`).
4. **Why did UI regressions (`0ms` boot flash, silent buttons, cold deep-links) pass existing checks?**
   - Isolated unit tests and static HTML checks did not exercise real browser hydration, `<= 55KB` eager container boot budgets (`openwebclient#252`, `Build-Once-SPA-Platform#515`), or `4`-tier CDP UI verification (`Build-Once-SPA-Platform#476`, `openwebclient#211`).
5. **Why did governance require `12` sequential manifest bumps (`v2.49` -> `v2.60`)?**
   - Each discovered failure mode was immediately codified into an executable invariant and propagated across all `7` repos, creating temporary release-PR overhead until the `v2.60` baseline stabilized.

---

## 4. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Static TypeScript build PASS with `export *` barrels | Hid circular deps (`openclient-security-plane#72`), broke `#imports` types (`#366`), and bloated eager bundles | Zero `export *` + explicit subpath exports + `<= 55KB` eager boot gate | `engineering-rfcs#134`, `Build-Once-SPA-Platform#504`, `#515`, `openwebclient#252` |
| **2** | Unit test PASS on synthetic component mounts | Missed `0ms` boot flash, unresponsive buttons, and cold `/player/:id` deep-link failures | `4`-tier CDP live UI verification + busy/settled feedback + regression tests | `Build-Once-SPA-Platform#476`, `openwebclient#211`, `#251`, `engineering-rfcs#138` |
| **3** | Monolithic CI workflow PASS after full build | Delayed policy/lint feedback behind heavy builds and triggered redundant E2E builds | Parallel `t=0` Wave-0 `pr-policy.yml` + pre-build static/unit gates | `Build-Once-SPA-Platform#479`, `#499`, `openwebclient#219`, `engineering-rfcs#132` |
| **4** | Prose `AGENTS.md` / skill markdown instructions | Cross-harness truncation, duplicated skill files (`-1,229` LOC), and ad-hoc context drift | Polymorphic harness probes + `SkillRegistry` + `CORE-CHECKPOINT-GATE` | `Build-Once-SPA-Platform#444`, `#469`, `#472`, `#491`, `#494`, `#501` |

### Linked Tracking Issues & Reference PRs

- `bbcawodu/engineering-rfcs#157` — `PM-012` tracking issue: `https://github.com/bbcawodu/engineering-rfcs/issues/157`
- `bbcawodu/engineering-rfcs#119` — Manifest `v2.53` barrel, wildcard, and tarball hygiene: `https://github.com/bbcawodu/engineering-rfcs/pull/119`
- `build-once-spa/Build-Once-SPA-Platform#458` — Enforce `v2.53` package boundaries and barrel elimination: `https://github.com/build-once-spa/Build-Once-SPA-Platform/pull/458`
- `openwebclient/openwebclient#238` — Consolidate UI/media/platform packages to `4` waves: `https://github.com/openwebclient/openwebclient/pull/238`

---

## 5. 4-Pillar Ratchets & Transition to `PM-011`

```mermaid
flowchart LR
    A["48h Baseline (3.21 PRs/hr, 1,738 LOC churn/PR)"] --> B["Wave 1: v2.49-v2.53 Backfill & Barrel Ban"]
    B --> C["Wave 2: Wave-0 pr-policy & Parallel t=0 CI"]
    C --> D["Wave 3: SkillRegistry, CDP Gate & <=55KB Boot"]
    D --> E["PM-011 Inflection (7.50 PRs/hr, 673 LOC churn/PR)"]
```

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Locked `v2.49`–`v2.60` invariants (`#107`–`#138`), including SPA topology (`v2.50`), granular subpath imports (`v2.52`), barrel/wildcard bans (`v2.53`, `#134`), deterministic placement (`v2.55`–`v2.56`), and bug-regression tests (`v2.60`).
- **Pillar 2 — Shared Primitives (`@build-once-spa/*`, `@openwebclient/*`):** Extracted `@build-once-spa/client-router`, `@build-once-spa/math`, `@openwebclient/transport`, `media-parsers`, and `ui-chrome`/`ui-tokens`, retiring `@openwebclient/all` (`openwebclient#194`) and flattening the package graph to `4` waves (`openwebclient#238`).
- **Pillar 3 — Automated Verification Gate (CI):** Split `pr-policy.yml` out of delivery workflows (`#499`, `#219`, `#104`, `#74`, `#132`, `#131`, `#12`), added `4`-tier CDP UI verification (`#476`, `#211`), and enforced `<= 55KB` eager container boot budgets (`#515`, `#252`).
- **Pillar 4 — AI Operating Contracts (`@build-once-spa/agentic`):** Shipped efficiency circuit-breakers (`#424`), polymorphic harness configs (`#444`), cross-harness load probes (`#469`), `CORE-CHECKPOINT-GATE` (`#472`), and zero-side-effect `SkillRegistry` (`#491`).

---

## 6. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Pattern Reviewed | Prior State | Real Catches (48h Window) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| Wildcard `export *` barrels & `@openwebclient/all` | Legacy norm | Caused `#imports` breaks (`#366`) & cycles (`#72`) | `Prune` | Banned in `v2.53` / `#134` / `#504` / `#227` |
| Duplicate domain skills in `agentic` | Legacy norm | `-1,229` LOC redundant skill files (`#494`, `#501`) | `Prune` | Replaced by co-located skills + `SkillRegistry` (`#491`) |
| Monolithic delivery + `pr-policy` workflow | Legacy norm | Blocked fast Wave-0 policy feedback | `Prune` | Split into parallel `pr-policy.yml` across all `7` repos |
| `RFC-001-BUG-REGRESSION-TEST` & `v2.53` boundary lint | `SHOULD` / `MUST` | Prevented repeat UI/barrel escapes entering `PM-011` | `Keep` | Directly enabled `PM-011`'s `2.34x` inflection |

---

## Where to Go Next

- **Status:** `Active Remediation` — tracked in [`bbcawodu/engineering-rfcs#157`](https://github.com/bbcawodu/engineering-rfcs/issues/157).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🚀 Follow-On Inflection: PM-011 →**](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
