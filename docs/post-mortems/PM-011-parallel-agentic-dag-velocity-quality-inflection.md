<div align="center">

# PM-011 — Parallel Agentic DAG Velocity, Quality & Architectural Insight Inflection

**Blameless milestone post-mortem & Goodhart's Law audit (`RFC-004 §4.5`): analyzing a 12-hour workspace inflection (`90` merged PRs, `+48,600 / -11,956` LOC across `7` repositories) — why parallel read-only planning, disjoint worktrees, DAG-first waves, and mechanical invariant ratchets compounded velocity and quality, plus `5` observed friction modes to harden.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Manifest: v2.62](https://img.shields.io/badge/Manifest-v2.62%20(124%20Rules)-22c55e.svg)](../../rules/rfc-manifest.json)
[![Prior Audit: PM-010](https://img.shields.io/badge/Prior%20Audit-PM--010-22c55e.svg)](./PM-010-recurring-missing-visual-evidence-dependency-bumps.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**📊 12h Telemetry →**](#1-verified-12-hour-telemetry--timeline) &nbsp;·&nbsp; [**🚀 5 Drivers →**](#2-five-structural-drivers-of-the-inflection) &nbsp;·&nbsp; [**⚠️ Friction & 5-Whys →**](#3-friction--failure-modes-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#4-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 Playbook & Ratchets →**](#5-codified-playbook--4-pillar-ratchets) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#6-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-011` |
| **Date** | `2026-12-30` |
| **Trigger Type** | `Milestone / Signal-Gated Audit` (exceeded `10–15` PR boundary: `90` merged PRs in `12` hours) |
| **Severity** | `P2` (positive velocity & architecture inflection; `5` process/CI friction modes captured for hardening) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | All `7` workspace repositories (`Build-Once-SPA-Platform`, `openwebclient`, `best-media-software-system-ever`, `openclient-security-plane`, `engineering-rfcs`, `portfolio`, `ComputerScienceGuide`) |
| **Detection Latency** | Real-time / pre-merge across `90` PRs (`0` unconsented Zone 1 merges or publishes) |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#155`](https://github.com/bbcawodu/engineering-rfcs/issues/155)) |

### Executive Summary (Plain English)

- **What changed in developer throughput and architecture:** Over the `12`-hour window ending `2026-12-30T00:31:00Z`, the workspace merged `90` pull requests (`+48,600 / -11,956` LOC, net `+36,644` LOC) across all `7` repositories while simultaneously deleting duplicated harnesses (`-2,216` LOC in `openwebclient#290`), lifting shared primitives upstream, and ratcheting manifest governance to `v2.62` (`124` executable rules).
- **What automated CI and human gates caught:** Gate-before-build CI pipelines, `dist/`-less unit test gates, and Zone 1 human merge reviews caught stale branch-protection check names, shared-barrel merge collisions, and local-build masking before production regressions could land.
- **Core structural lesson:** High-concurrency agentic delivery only compounds quality when read-only architectural planning precedes execution, every PR lane is sharded into an isolated worktree with disjoint file ownership, and mechanical invariants (not prose reminders) enforce modularity, parity, and CI-to-ruleset alignment.

---

## 1. Verified 12-Hour Telemetry & Timeline

*All counts below are measured directly from merged PRs via `gh pr list --state merged` across the `12`-hour window `2026-12-29T12:31:00Z` to `2026-12-30T00:31:00Z` (identical totals across the `14`-hour window).*

| Repository | Merged PRs | Additions (`+`) | Deletions (`-`) | Net Delta | Representative Waves |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `build-once-spa/Build-Once-SPA-Platform` | `35` | `+20,502` | `-1,875` | `+18,627` | `app-boot` (`#574`, `#577`), `client-router` (`#573`), `k8s-paas` (`#578`), `agentic` (`#531`, `#538`, `#549`, `#555`), `create-app` (`#543`), CI Phase A (`#556`) |
| `openwebclient/openwebclient` | `22` | `+16,408` | `-8,019` | `+8,389` | Wave 0 harness consolidation (`#290`), unified route manifest (`#291`, `#305`), `app-kit` lift (`#262`, `#285`), OSS `media-parsers` (`#303`), `playback-steering` (`#304`) |
| `bbcawodu/engineering-rfcs` | `9` | `+796` | `-109` | `+687` | `v2.61` (`#142`), `v2.62` 7 invariants (`#148`), CI naming (`#149`, `#152`), Unit of Abstraction (`#153`), K8s ports (`#154`) |
| `openwebclient/best-media-software-system-ever` | `8` | `+1,151` | `-987` | `+164` | Shared shell & `app-kit` Wave 1+2 adoption (`#117`, `#121`, `#127`), parallel CI (`#122`, `#125`), Phase B (`#126`) |
| `openwebclient/openclient-security-plane` | `8` | `+8,566` | `-222` | `+8,344` | `multipart` (`#81`), `contracts` (`#82`), `ott` entitlement (`#84`), `config` flags (`#85`), `acceptance` template (`#86`), CI `dist/` decouple (`#80`) |
| `bbcawodu/portfolio` | `5` | `+1,123` | `-702` | `+421` | BMSSE shell & 12-theme parity (`#141`), parallel CI (`#140`), Phase B (`#142`) |
| `bbcawodu/ComputerScienceGuide` | `3` | `+54` | `-42` | `+12` | Governance warn-defaults (`#14`, `#16`), CI Phase B (`#17`) |
| **Total (7 Repositories)** | **`90`** | **`+48,600`** | **`-11,956`** | **`+36,644`** | **Zero unconsented Zone 1 merges or npm publishes** |

---

## 2. Five Structural Drivers of the Inflection

1. **Read-Only Research Architects Before Execution (`Plan / Assess -> Ticket -> Execute`):**
   - Complex cross-repo refactors started with read-only research and architectural framing (`engineering-rfcs#153` canonical Unit of Abstraction & Boundary of Control hierarchy; `openwebclient#290` Wave 0 audit) before opening implementation branches.
   - Separating discovery from editing prevented premature abstractions and kept each execution PR focused on a single verified boundary.
2. **Parallel Isolated Worktrees + Strict Directory-Boundary Sharding:**
   - Up to `8` concurrent PR lanes ran in isolated `/tmp` git worktrees with zero primary-checkout pollution.
   - Disjoint directory ownership allowed `Build-Once-SPA-Platform` (`35` PRs), `openwebclient` (`22` PRs), and `openclient-security-plane` (`8` PRs) to advance independent packages (`app-boot`, `k8s-paas`, `create-app`, `media-parsers`, `playback-steering`, `feature-flags-remote-config`, `service-acceptance-template`) in parallel without trashing working trees.
3. **DAG-First Wave Engineering & Release-Gate Piggybacking:**
   - Structural consolidation waves were sequenced *after* upstream primitives landed: `openwebclient#290` deleted `2,216` lines across `14` duplicated test harnesses, `#291` and `#305` unified routing manifests (`defineRoute`, `compileRoutes`), and `best-media-software-system-ever#127` adopted Wave 1+2 `@openwebclient/app-kit` (`+658 / -595` LOC).
   - Cross-repo governance rollouts (`governance@0.34.0` warn-defaults and Phase A/B CI check standardization) were batched across all `7` repos as synchronized dependency-ordered waves.
4. **Mechanical Invariant Ratchets & Fast Feedback Loops:**
   - CI DAGs were flipped to run static checks and unit tests in parallel *before* `build` (`Build-Once-SPA-Platform#534`, `#541`, `#552` pooling coverage-gate; `openwebclient#272`; `best-media-software-system-ever#122`, `#125`; `portfolio#140`).
   - `engineering-rfcs#148` and `Build-Once-SPA-Platform#544` codified `v2.62` Distinguished-Engineer invariants into executable manifest rules (`124` total rules) and governance validators, replacing prose reminders with fail-fast gates.
5. **Ticket-First Discipline & Zone 1 Human Approval Gates:**
   - Issues were claimed via `@bbcawodu` assignment at work start, linked cleanly with `Closes #N` / `Refs #N`, and held at Zone 1 human approval gates before merge or release.

---

## 3. Friction & Failure Modes (5-Whys Root-Cause Analysis)

1. **Stale GitHub Ruleset Check Names Blocking Merges (`portfolio#142`, `engineering-rfcs#152` / `#154`):**
   - *Why:* Standardizing CI workflow/job names (`Phase A` / `Phase B`) changed the emitted status-check context strings while repository branch-protection rulesets still required the legacy check names.
   - *Root Cause:* Ruleset check-name migration was manual and decoupled from workflow-rename PRs.
2. **Parallel PR Collisions on Shared Root & Barrel Files (`src/index.ts`, `open-api.yaml`, `workspaceWavePlanner.test.ts`):**
   - *Why:* Disjoint feature lanes still converged on shared export barrels, OpenAPI specs, and wave-planner test registries when merging in quick succession.
   - *Root Cause:* Shard boundaries did not isolate shared root index/spec edits into a dedicated tail-merge or generated-index step.
3. **Local Prebuilt `dist/` Masking CI `dist/`-less Test Failures (`openclient-security-plane#80`, `#86`):**
   - *Why:* Local runs resolved imports against stale or prebuilt `dist/` artifacts, whereas CI ran unit/CDK tests in a clean checkout without a prior `build` step.
   - *Root Cause:* Unit test suites were coupled to build outputs instead of source TypeScript entrypoints (`#80` decoupled the unit coverage gate from `dist`-dependent CDK tests).
4. **Unattended `BypassSandbox` Permission Timeouts During Batch Pushes:**
   - *Why:* Grouping multiple network-bound `git push` / `gh` calls into unattended turns hit approval timeouts when shell commands combined sandboxed and unsandboxed steps.
   - *Root Cause:* Batching heterogeneous steps instead of isolating minimal single-purpose network commands.
5. **Upstream vs. Downstream Split Decisions (`SbcGuidedTour` vs. `portfolio` Live Hotfix):**
   - *Why:* Shared-component fixes in `openwebclient` take longer to propagate through build/publish/consumer-bump chains than a direct downstream patch in `portfolio`.
   - *Root Cause:* Without an explicit decision threshold, agents risk either duplicating fixes downstream or blocking urgent live UX polish on full upstream release cycles.

---

## 4. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Local `npm test` PASS with prebuilt `dist/` | CI failed on clean checkout when `dist/` did not exist (`openclient-security-plane#80`, `#86`) | Clean-room `dist/`-less unit test execution from TypeScript sources | Decouple unit tests from `dist/` (`openclient-security-plane#80`) + enforce clean-checkout CI gate |
| **2** | Workflow YAML lint/syntax PASS on CI rename | PRs blocked at merge because GitHub Rulesets expected old check names (`portfolio#142`, `engineering-rfcs#152`) | Required-check parity between `.github/workflows/*` job names and repo rulesets | Add post-rename ruleset sync checklist to Phase A/B CI rollout playbooks |
| **3** | Each parallel worktree PR green in isolation | Sequential merges conflicted on `src/index.ts`, `open-api.yaml`, or shared test registries | Zero-conflict mergeability across concurrent shards | Reserve shared barrel/spec wiring for a single tail PR or additive subpath exports |
| **4** | Raw PR count (`90` PRs) or `+LOC` (`+48,600`) | Volume alone can mask duplicated harnesses or style drift | Net complexity reduction (`-2,216` LOC harness cleanup in `openwebclient#290`) + `124` passing invariants | Lead telemetry with structural consolidation, test/parity passes, and net simplification |

### Linked Tracking Issues & Reference PRs

- `bbcawodu/engineering-rfcs#155` — PM-011 tracking issue: `https://github.com/bbcawodu/engineering-rfcs/issues/155`
- `openwebclient/openwebclient#290` — Wave 0 live P0 fixes & `14`-harness consolidation: `https://github.com/openwebclient/openwebclient/pull/290`
- `openwebclient/openclient-security-plane#80` — Decouple unit coverage gate from `dist`-dependent CDK tests: `https://github.com/openwebclient/openclient-security-plane/pull/80`
- `build-once-spa/Build-Once-SPA-Platform#556` — CI check & workflow naming standardization (Phase A): `https://github.com/build-once-spa/Build-Once-SPA-Platform/pull/556`

---

## 5. Codified Playbook & 4-Pillar Ratchets

```mermaid
flowchart LR
    A["1. Read-Only Research Architect (Scope DAG and Disjoint Shards)"] --> B["2. Ticket and Claim (Assign @bbcawodu + Zone 1 Plan)"]
    B --> C["3. Isolated Worktree Shard (/tmp worktree, no shared barrels)"]
    C --> D["4. Gate-Before-Build CI (Clean-room tests + Ruleset parity)"]
    D --> E["5. Zone 1 Human Gate (Explicit merge and publish approval)"]
```

- **Pillar 1 — RFC & Specification (`engineering-rfcs`, RFC-004 / RFC-006 / RFC-007):** Codify the 5-stage parallel shard workflow (Read-Only Research -> Ticket -> Disjoint Worktree -> Gate-Before-Build -> Zone 1 Gate) and require explicit barrel-ownership isolation when launching `>= 2` concurrent worktrees.
- **Pillar 2 — Shared Primitives (`@build-once-spa/governance`, `@build-once-spa/agentic`):** Add a pre-merge check-name diff warning when `.github/workflows/*.yml` job `name:` changes, and keep `@build-once-spa/agentic` worktree/delegate tooling fail-closed on dirty primary checkouts.
- **Pillar 3 — Automated Verification Gate (CI):** Maintain clean-room `dist/`-less unit test execution across all `7` repos, run static/unit gates before `build`, and verify `verify:parity` + `doc:budget` + `context:check` in `Checks`.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `ai-context`):** Keep `BypassSandbox: true` strictly scoped to single network commands, prefer upstream primitive fixes unless a live P0/UX hotfix justifies a documented downstream patch, and record exact tool-verified metrics in milestone audits.

---

## 6. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Window) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-001-SHARED-CORE-HARNESS-FIRST` | `SHOULD` (`v2.61`) | Enabled `-2,216` LOC harness cleanup (`openwebclient#290`) | `Keep` | Directly drove structural deduplication across `14` test harnesses |
| `RFC-001-ASSIGN-AT-WORK-START` & Zone 1 Gate | `MUST` | `0` unconsented merges/publishes across `90` PRs | `Keep` | Preserved human control at `90`-PR/12h velocity |
| Pre-build `lint` / `typecheck` / `test` CI split | `SHOULD` | Caught `dist/`-coupling and parity drift before heavy builds | `Keep` | Cut feedback latency across all `7` repos |
| Monolithic sequential `Build -> Test` CI ordering | Legacy pattern | `0` unique catches vs. parallel gate-before-build | `Prune` | Replaced by parallel pre-build checks (`#534`, `#272`, `#122`, `#140`) |

---

## Where to Go Next

- **Status:** `Active Remediation` — tracked in [`bbcawodu/engineering-rfcs#155`](https://github.com/bbcawodu/engineering-rfcs/issues/155).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest (v2.62, 124 Rules) →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔎 PM-010 →**](./PM-010-recurring-missing-visual-evidence-dependency-bumps.md) &nbsp;·&nbsp; [**📊 48h Baseline: PM-012 →**](./PM-012-pre-inflection-48h-baseline-and-bottleneck-audit.md)
