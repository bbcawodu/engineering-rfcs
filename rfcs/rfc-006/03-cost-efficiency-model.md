<div align="center">

# RFC-006 Section 3 — AI Cost-Efficiency Model (11 Dimensions)

**Cost beyond tokens: each dimension has a metric, a way to measure it, and a lever — plus a milestone AI cost ledger. Never trade Tier 1 correctness for savings.**

[![RFC-006 v1.2](https://img.shields.io/badge/RFC--006-v1.2%20Section%203-0ea5e9.svg)](./README.md)
[![Tier: SHOULD](https://img.shields.io/badge/Tier-SHOULD-6366f1.svg)](#33-ai-cost-ledger-should)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**📊 11 Dimensions →**](#31-the-eleven-cost-dimensions) &nbsp;·&nbsp; [**🎚️ Levers →**](#32-levers) &nbsp;·&nbsp; [**🧾 Cost Ledger →**](#33-ai-cost-ledger-should) &nbsp;·&nbsp; [**🔎 Optimization Scan →**](#35-proactive-optimization-scanning-across-measured-dimensions-should) &nbsp;·&nbsp; [**⚡ Parallel Execution →**](#36-parallel-execution-of-independent-tasks-should--rfc-006-parallel-independent-execution) &nbsp;·&nbsp; [**🔁 Map-Reduce →**](#37-map-reduce-convergence--uniform-lens-verification-must--rfc-006-map-reduce-sweep-convergence) &nbsp;·&nbsp; [**🤝 Section 4 →**](./04-collaboration-and-personal-development.md)

</div>

---

## Problem First

**G6:** one conversation spawned `70` subagents, each reloading the always-loaded context; the prefix is paid *per turn × per subagent*. Token price is only one of eleven costs. Rework from regressions (the [PM-001](../../docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md) wave) and human attention are usually larger than the model bill.

*Everyday intuition:* the price of a taxi ride is not the fare alone; it is also the wait, the wrong turns, and the time you spend explaining the address.

---

## 3.1 The Eleven Cost Dimensions

| # | Dimension | Metric | How to Measure | Lever |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Always-loaded prefix** | L0 bytes × turns × subagents | `context check --report` (bytes/4 = *estimate* tokens) | Keep L0 `<= 16,384` B; modules on demand |
| 2 | **Prompt-cache invalidation** | Cache-hit rate after L0 edits | Provider usage report; count L0 edits per week | Stable L0 prefix; volatile state only in L4 |
| 3 | **Rediscovery tokens** | Tokens/min spent re-learning env facts | Count repeated probes (`which rg`, version checks) per session | L3 environment module with `verifiedAt` |
| 4 | **Quota / rate-limit idle time** | Minutes blocked on quota | Session log timestamps | Quota-pool awareness; route to another pool |
| 5 | **Serial wall-clock** | Elapsed time of independent calls run serially | Compare serial vs batched tool-call timelines | Parallel batching of independent calls |
| 6 | **Subagent fan-out** | Subagents spawned × brief size | Count subagent launches; avg brief bytes | Minimal self-contained briefs; do small tasks directly |
| 7 | **Role-tier mismatch** | Share of mechanical work done by the planner tier | Tag tasks planner / executor / mechanical | Role-tier routing |
| 8 | **Human attention** | Handbacks, re-explanations, re-reviews per milestone | Count handbacks not tied to a real decision | Handback only on real decisions |
| 9 | **Rework from regressions** | Fix-up PRs / reopened issues per merged PR | `delivery:verification-failed` count | Regression prevention > rework ([`RFC-004 Section 4.5`](../rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)) |
| 10 | **CI reruns & flakes** | Reruns per merged PR | CI run history | Flake quarantine with tracked issue |
| 11 | **Compaction rework** | Facts re-derived after a compaction | Ledger diff vs post-compaction questions | Refresh ledger before compaction ([Section 2](./02-model-switch-protocol.md)) |

## 3.2 Levers

- **Stable L0 prefix** for cache hits; never put timestamps, PR numbers, or session state in L0.
- **On-demand modules** indexed by a one-line `description`.
- **Parallel batching** of independent tool calls.
- **Role-tier routing:** *planner* (architecture, ambiguity), *executor* (well-specified edits), *mechanical* (formatting, greps, bulk renames).
- **Subagent discipline:** minimal self-contained briefs; execute small tasks directly instead of delegating.
- **Quota-pool awareness:** know which model pools share quota.
- **Handback only on real decisions** (irreversible, ambiguous, or policy changes).
- **Regression prevention over rework;** quarantine flaky CI with a tracked issue rather than rerunning blindly.

> **Invariant:** never trade Tier 1 correctness (post-edit verification, privacy, human gates, deterministic CI) for savings. A cheaper run that skips verification is a cost increase.

## 3.3 AI Cost Ledger (`SHOULD`)

**Rule Examples:** [`RFC-006-COST-LEDGER`](../../examples/rfc-006.md#rfc-006-cost-ledger)

At each milestone (see the `~10–15` PR cadence in `RFC-004 Section 4.5`), record a short **AI cost ledger**: for each of the 11 dimensions the observed metric or `Est. Pending Benchmark`, the lever applied, and the next adjustment. Store it with the post-mortem or release notes.

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-006-COST-LEDGER` | `SHOULD` | Milestone ledger lists the 11 dimensions with measured or `Est. Pending Benchmark` values; measured-dimension optimization scan also surfaces evidence-backed levers and hands non-numerical candidates to human inspection |

## 3.4 Before vs After (Assumptions: solo Principal + agents, `$135/hr`)

| Item | Before | After (target; `Est. Pending Benchmark`) |
| :--- | :--- | :--- |
| L0 bytes loaded per subagent | `37,488` | `<= 16,384` (`>= 56%` fewer) |
| Handbacks not tied to a decision | untracked | counted and reduced |
| Human attention at `$135/hr` | each avoidable handback `~5–10 min` (`$11–$23`) assumed | tracked per milestone |

> **Where *Not* to Adopt:** one-off sessions with no subagents; formal ledgers are overhead below `~10` PRs.

## 3.5 Proactive Optimization Scanning Across Measured Dimensions (`SHOULD`)

**Rule Examples:** [`RFC-006-PROACTIVE-OPT-SCANNING`](../../examples/rfc-006.md#rfc-006-proactive-opt-scanning)

AI coding agents and governance/agentic CLIs (`RFC-006-COST-LEDGER`) **SHOULD** scan across **measured dimensions** when appropriate—specifically at verification checkpoints, wave/PR/session boundaries, milestone Goodhart audits, or immediately upon observing a threshold breach—and surface concise, evidence-backed optimization opportunities ranked by `ROI / effort`:

| Measured Domain | Concrete Telemetry Sources | Example Trigger & High-Leverage Lever |
| :--- | :--- | :--- |
| **1. Agentic Cost, Quota & Effectiveness (`§3.1` #1–#11)** | `context check --report`, provider quota status, subagent registry count, session rework logs | `>= 2` mechanical turns on paid/frontier tiers -> route to lighter tier / `$0` `C0` local / `$0` `C1` OSS tier; `>= 5` subagents or `> 60%` window -> prune idle subagents / hand off via `L4`; `>= 2` rework/refusal loops -> step up tier or freedom class |
| **2. Runtime, Bundle & Resource Headroom (`RFC-001` / `RFC-003`)** | `bench:tv` bundle report, build/test timings, listener/observer audits, coverage floor reports | Bundle `> 95%` of hard cap (e.g., `229 KB / 230 KB`) -> trim non-semantic overhead before next feature; `O(N)` idle global listeners -> convert to `O(1)` open-only listeners |
| **3. Modularity & Cognitive-Load Ceilings (`RFC-001 §15`)** | `wc -w`, `rfc-score` LOC/diff metrics, Jaccard duplicate audits | Files crossing `85–90%` of soft caps (`2,500w` / `150` LOC / `400` PR lines) -> plan lossless hub-and-spoke split (`§15.3`); near-duplicates (`0.70–0.84`) -> consolidate early |
| **4. CI, Delivery & Cloud Efficiency (`RFC-001 §10`)** | GitHub Actions run/rerun history, `delivery:*` FSM audit, cloud billing/TTL checks | Missing `cancel-in-progress: true` causing stale race runs -> add concurrency group; `>= 1` flake rerun per PR -> quarantine/fix runner dependency; idle fixed cloud spend -> migrate to free/TTL baseline |

- **Two-Path Evidence Routing & Anti-Noise Guardrails:**
  - **Path A — Numerically Grounded (`evidenceKind: 'measured'`):** Cite the actual measured value versus its budget or baseline (`Optimization Note [<dimension>]: <measured metric> -> <lever> (<expected delta>)`).
  - **Path B — Non-Numerical / Unmeasured -> Explicit Human-Inspection Handoff (`evidenceKind: 'human-inspection-required'`):** Whenever an optimization opportunity (e.g., UX flow clarity, abstraction ergonomics, readability, architectural boundary, or a not-yet-instrumented hotspot) **cannot be grounded in honest numerical evidence**, tooling and agents **MUST NOT** fabricate proxy numbers, silently drop the insight, or execute the change autonomously—they **MUST** hand the candidate off explicitly for user inspection (consolidated under `RFC-006-COST-LEDGER`) (`Human-Inspection Candidate [<domain>]: <qualitative observation & why numerical grounding is unavailable> -> <what the human should inspect/decide>`, plus an optional instrumentation suggestion if the dimension should become measurable later).
  - Emit **zero** boilerplate on turns where measured dimensions are healthy and no real qualitative handoff candidate exists, never auto-mutate protected settings or out-of-scope infrastructure without approval, and never trade Tier 1 correctness for savings.

## 3.6 Parallel Execution of Independent Tasks (`SHOULD` — `RFC-006-PARALLEL-INDEPENDENT-EXECUTION`)

**Rule Examples:** [`RFC-006-PARALLEL-INDEPENDENT-EXECUTION`](../../examples/rfc-006.md#rfc-006-parallel-independent-execution) · [`RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE`](../../examples/rfc-006.md#rfc-006-map-reduce-sweep-convergence)

Agents and workspace automation **SHOULD** run genuinely independent operations concurrently across three layers instead of serializing them:

1. **Tool-Call Batching:** Issue independent file reads, searches, disjoint file edits, and read-only commands together in a single turn so every avoided serial turn eliminates a full conversation-context replay.
2. **Verification & CI Check Concurrency:** Execute independent local checks (`typecheck`, `lint`, unit suites, doc budgets — e.g., via `build-once-gov run-parallel`) and independent CI DAG jobs concurrently whenever they share no mutable targets or ordering dependency.
3. **Write-Isolated Subagent Fan-Out:** Parallelize across subagents only when slices are write-isolated (disjoint files or isolated `share`/`branch` worktrees) and net-positive on token/quota cost (`Section 3.1` #6).

**Explicit Non-Parallel Safety Boundaries (Keep Sequential When Any Hold):**
- **Shared mutable state:** Never parallelize edits or commands racing on the same file, `.git/index.lock`, `dist/`, `node_modules/`, or lockfiles.
- **Overlapping external PR/CI mutations:** Avoid simultaneous `git push` + `gh pr edit` on the same PR when `cancel-in-progress` concurrency groups can cancel active runs.
- **Strict DAG dependencies:** Keep build stages ordered sequentially (`sync` -> `bundle` -> `check`, library build -> consumer test) while parallelizing *within* each stage.
- **Trivial quota amplification:** Do not spawn parallel subagents for small reads or lookups that finish cheaper via direct parallel tool calls.
- **Zone 1 human-consented actions (`RFC-004 §3.3`):** Merges, default-branch pushes, release tags, publishes, live deploys, and workstation installs remain sequential and explicitly consented.

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-006-PARALLEL-INDEPENDENT-EXECUTION` | `SHOULD` | Independent tool calls, local/CI verification checks, and write-isolated work run concurrently while respecting shared-state, CI-race, DAG, quota, and Zone 1 exclusions |

## 3.7 Map-Reduce Convergence & Uniform-Lens Verification (`MUST` — `RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE`)

**Rule Examples:** [`RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE`](../../examples/rfc-006.md#rfc-006-map-reduce-sweep-convergence)

Any parallelized or sharded migration, refactor, or audit (`Map_1..Map_k` over disjoint write sets) **MUST** conclude with a whole-graph **Reduce** sweep (`Reduce`) across shard seams under a **Uniform-Lens Pin**:

1. **Uniform-Lens Pin:** Every `Map_i` worker and the `Reduce` verifier **MUST** run against the identical pinned rule manifest, scanner/toolchain version, and `L0`/module context cohort (`AGENTS.md` / `rfc-pin`). Mixed model tiers are permitted only when the rule, scanner, and verification lens are pinned identically across all shards (`Est. Pending Benchmark` for cross-tier defect variance).
2. **Whole-Graph Reduce Sweep (`Reduce`):** After all `Map_i` shards land, a single post-merge `Reduce` pass **MUST** scan the integrated repository graph across shard boundaries to eliminate:
   - **`1+1` cross-shard seam duplicates:** Two shards independently introducing the same helper, type, constant, or adapter in different modules.
   - **Excluded pockets:** Files, barrels, or transitive consumers skipped by shard filters or sitting between shard ownership boundaries.
   - **Heterogeneous-lens drift:** Contradictory patterns or stale rule assumptions left behind when one shard ran with a different rule version, flag, or suppressed check.
3. **Convergence Gate:** The migration is complete only when the whole-graph `Reduce` pass reports zero cross-shard duplicates, zero unowned pockets, and `100%` uniform-lens verification pass.

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE` | `MUST` | Sharded `Map_1..Map_k` migrations conclude with a whole-graph `Reduce` sweep across shard seams under an identical Uniform-Lens Pin, eliminating `1+1` seam duplicates, excluded pockets, and heterogeneous-lens drift |

---

## Where to Go Next

- **Status:** You have completed **RFC-006 Section 3**.
- **Next:** [**Section 4 — Collaboration & Personal Development →**](./04-collaboration-and-personal-development.md)
- **Navigation:** [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 →**](../rfc-004/README.md)
