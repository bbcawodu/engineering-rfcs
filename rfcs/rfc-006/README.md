<div align="center">

# RFC-006: Portable Agentic Context, Model-Switch Continuity, AI Cost Efficiency & Human-Agent Collaboration (v1.2)

**Problem-first specification governing project development, personal development, and the agentic workflow itself — one layered context pack, generated vendor adapters, a durable handoff ledger, an 11-dimension cost model, and a collaboration protocol so work survives model switches, `/compact` cycles, and parallel agents.**

[![RFC-006 v1.2](https://img.shields.io/badge/RFC--006-v1.2%20Active-0ea5e9.svg)](#1-problem-statement--requirement-map)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#4-tier-summary)
[![Rules: 6 (6 SHOULD)](https://img.shields.io/badge/Rules-6%20SHOULD-22c55e.svg)](../../rules/rfc-manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚠️ Problems G1–G8 →**](#1-problem-statement--requirement-map) &nbsp;·&nbsp; [**⚖️ Options & ROI →**](#2-architectural-options--quantitative-comparison) &nbsp;·&nbsp; [**🧱 01 Context Pack →**](./01-context-pack-schema.md) &nbsp;·&nbsp; [**🔁 02 Model Switch →**](./02-model-switch-protocol.md) &nbsp;·&nbsp; [**💸 03 Cost Model →**](./03-cost-efficiency-model.md) &nbsp;·&nbsp; [**🤝 04 Collaboration →**](./04-collaboration-and-personal-development.md) &nbsp;·&nbsp; [**👥 Perspectives →**](#5-who-benefits-6-roles--researcher) &nbsp;·&nbsp; [**🧪 Examples →**](../../examples/rfc-006.md)

</div>

---

| Field | Value |
| :--- | :--- |
| **RFC ID** | `RFC-006` |
| **Author** | Bradley Awodu |
| **Status** | Active Specification (`v1.2`) — all RFC-006 rules `SHOULD`; assignment-at-work-start semantics aligned with `RFC-001` / `RFC-004` |
| **Scope** | **Project development** (repos, CI, releases), **personal development** (the individual's learning loop and sustainable pace), and **the agentic workflow itself** (agents, models, handoffs, cost) |
| **Enforcement** | [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`RFC-006-*`), `@build-once-spa/governance` (`context init\|sync\|check\|handoff`), generated `AGENTS.md` |
| **Companion** | [`RFC-004`](../rfc-004/README.md) (AI governance, `v1.13`) and [`PM-002`](../../docs/post-mortems/PM-002-model-switch-context-loss.md) |

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **Context Pack** | The layered set of instruction and state files (`L0`–`L5`) an agent reads before acting. | The "briefing folder" every AI model is handed at the start of work. |
| **Always-Loaded Core (`L0`)** | The part of the pack injected into every turn of every session, capped at `16,384` bytes. | The one page everyone must read; if it is too long, parts get cut off silently. |
| **Vendor Adapter** | A generated file (`GEMINI.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/*.mdc`) with the same body as `AGENTS.md` plus a generated header. | Same briefing, different file name so each AI tool finds it — never hand-edited. |
| **Handoff Ledger (`L4`)** | A volatile, git-ignored file holding in-flight work, decisions, failures, and next steps. | A "shift-change note" so a new model or a new day picks up exactly where the last one stopped. |
| **Context Echo** | The new model restating top constraints and the next step before acting. | "Read-back" — like a pilot repeating air-traffic instructions to prove they were understood. |
| **Claim** | A visible marker (`delivery:in-progress`, one writer per working tree) that work is owned. | A "reserved" sign on a task so two agents don't edit the same thing. |
| **Truncation** | A host cutting always-loaded text at a size limit. | The tail of the rules simply never reaches the model, with no error. |

---

## 1. Problem Statement & Requirement Map

Measured on one real multi-repo workflow (`Est. Pending Benchmark` for anything not listed below):

| ID | Concrete Problem (Measured) | Requirement It Drives | Where Specified |
| :-: | :--- | :--- | :--- |
| **G1** | Global rules file = `37,488` bytes. Loaded into a non-Gemini model it was cut with `<truncated 14490 bytes>`: **`38.7%`** of global rules (tail of Section 2, all of Environment/Efficiency, the Skills index) never reached the model. Delivered `~23.0 KB`. | Always-loaded core `<= 16,384` bytes; overflow moves to on-demand modules indexed in `L0`; deterministic budget check. | [Section 1 — Context Pack](./01-context-pack-schema.md) (`RFC-006-CONTEXT-BUDGET`) |
| **G2** | Hand-maintained RFC pins drifted: `3` downstream `AGENTS.md` pin `RFC-001 v2.5` / `RFC-003 v1.5` (current `v2.13` / `v1.7`) with no `RFC-004`/`RFC-005`; platform `AGENTS.md` and the workspace rules pin `RFC-001 v2.6` / `RFC-004 v1.0` (current `v1.2`). **`4/5`** downstream `AGENTS.md` + the workspace file stale; `3` overlapping hand-synced copies (`37.5 KB`, `12.2 KB`, `15.2 KB`). | `AGENTS.md` is canonical and vendor adapters are **generated** with RFC versions read from the manifest, never hand-typed. | [Section 1](./01-context-pack-schema.md) (`RFC-006-SINGLE-SOURCE-ADAPTERS`, `RFC-006-SINGLE-SOURCE-ADAPTERS`) |
| **G3** | Open PR numbers, branches, board/field IDs, decisions, and known failures live only in chat summaries; they survive `3+` `/compact` cycles and model switches poorly. Reused scripts live in ephemeral `/tmp`. | Durable handoff ledger with `7` required sections, written at every session boundary; reused scripts promoted to typed tools. | [Section 2 — Model Switch](./02-model-switch-protocol.md) (`RFC-006-HANDOFF-LEDGER`) |
| **G4** | Environment facts are rediscovered per model (`rg` absent, no `timeout` on macOS, `python3 = 3.9`, which commands need sandbox bypass, protected settings files). | `L3` environment-facts module; each fact carries `verifiedAt`; `> 30` days = warning. | [Section 1](./01-context-pack-schema.md), [Section 2](./02-model-switch-protocol.md) |
| **G5** | Files and guides are named and phrased for one vendor; no model-agnostic role tiers. | Model-neutral wording; vendor quirks only in adapter modules; planner / executor / mechanical role tiers. | [Section 2](./02-model-switch-protocol.md), [Section 3](./03-cost-efficiency-model.md) |
| **G6** | Cost beyond tokens: always-loaded prefix × every turn × every subagent (`70` subagents spawned in one conversation, each reloading context), cache invalidation, rediscovery, quota idle time, serial wall-clock, human attention, rework (the PM-001 wave), CI flakes, compaction rework. | The 11-dimension cost model, each with metric, measurement, and lever; milestone "AI cost ledger". | [Section 3 — Cost Model](./03-cost-efficiency-model.md) (`RFC-006-COST-LEDGER`) |
| **G7** | No claim/lock protocol for parallel agents on a shared working tree; no standard handoff/handback format; decisions not logged durably; no portable onboarding for external collaborators; no AI-PR review etiquette beyond `RFC-004 Section 4.1`. | Claims, handoff/handback format, decision log, review etiquette, generated onboarding. | [Section 4 — Collaboration](./04-collaboration-and-personal-development.md) (`RFC-006-COLLAB-CLAIMS`) |
| **G8** | Hub scope describes repositories only; nothing on the individual's learning loop, invariant ratchet, sustainable pace, or the agentic workflow as a governed system. | Scope extended to personal development and the workflow; personal-development loop. | [Section 4](./04-collaboration-and-personal-development.md) |

---

## 2. Architectural Options & Quantitative Comparison

*Baseline assumptions: solo Principal + AI agents @ `$135/hr`, `~6` repositories, `~40` PRs/month, heavy multi-model usage. Figures are conservative planning ranges, not measurements; unmeasured cells are `Est. Pending Benchmark`.*

| Option | Model | Est. Effort | Conservative Annual Delta | Trade-Offs / Failure Modes | Verdict |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **A** | Status quo: hand-synced per-tool files | `0` | `0` (baseline) — pays the drift and truncation tax every session (`~1–2 eng-hrs/mo` re-explaining and re-syncing ⇒ `~12–24 eng-hrs/yr`, `$1.6K–$3.2K/yr`) | Silent truncation (`38.7%` measured), `4/5` stale pins | Rejected |
| **B** | One giant always-loaded file | `0.5 day` | Negative: larger prefix on every turn and subagent; cache churn on every edit | Hits host limits sooner (`G1` recurs) | Rejected |
| **C** | **Layered single-source pack + generated adapters + handoff ledger + deterministic `context check`** | **`2–4 days`** build (`~16–32 eng-hrs`, `$2.2K–$4.3K` one-time) + `~0.5 eng-hr/mo` upkeep | **`~20–60 eng-hrs/yr`** (`$2.7K–$8.1K/yr`) reclaimed from re-explaining, rediscovery, and re-sync `Est. Pending Benchmark` at scale; `0` silent truncation; `0` hand-typed pins | Needs a generator and discipline about what is `L0` | **ADOPTED** |
| **D** | Hosted prompt gateway that assembles context per model | `3–4 weeks` + hosting | Strong for large regulated orgs | OpEx and lock-in unjustified for a solo/small team | Deferred |

> **Where *Not* to Adopt:** single-file throwaway scripts, `< 2 week` prototypes, and repositories with no AI-assisted work. A repo whose whole `AGENTS.md` is already `< 4 KB` gains little from modules; keep it flat.

```mermaid
flowchart LR
    SRC["Single source (.ai/core.md + modules)"] --> GEN["context sync (deterministic)"]
    GEN --> AG["AGENTS.md (canonical)"]
    GEN --> VA["Vendor adapters (generated)"]
    MAN["rfc-manifest.json (version pins)"] --> GEN
    GEN --> CHK["context check (budget, drift, pins)"]
    LED["Handoff ledger (volatile, git-ignored)"] -.-> AG
```

---

## 3. Chapter Map

| Chapter | Governs | Rule |
| :--- | :--- | :--- |
| [**01 — Context Pack Schema**](./01-context-pack-schema.md) | Layers `L0`–`L5`, byte budgets, adapters, pins | `RFC-006-CONTEXT-BUDGET`, `RFC-006-SINGLE-SOURCE-ADAPTERS` (includes manifest-pinned RFC versions) |
| [**02 — Model-Switch Protocol**](./02-model-switch-protocol.md) | Session boundaries, ledger, Context Echo | `RFC-006-HANDOFF-LEDGER`, `RFC-006-MULTI-TOOL-HANDOFF-ECHO` |
| [**03 — Cost-Efficiency Model**](./03-cost-efficiency-model.md) | 11 cost dimensions, levers, measured optimization scan, parallel execution & Map-Reduce convergence | `RFC-006-COST-LEDGER`, `RFC-006-PARALLEL-INDEPENDENT-EXECUTION`, `RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE` |
| [**04 — Collaboration & Personal Development**](./04-collaboration-and-personal-development.md) | Claims, assign-at-start, handoff format, review etiquette, learning loop | `RFC-006-COLLAB-CLAIMS` |

---

## 4. Tier Summary

| Rule ID | Tier (v1.2) | Section | Planned |
| :--- | :---: | :---: | :--- |
| `RFC-006-CONTEXT-BUDGET` | `SHOULD` | [1](./01-context-pack-schema.md) | stays `SHOULD` |
| `RFC-006-SINGLE-SOURCE-ADAPTERS` | `SHOULD` | [1](./01-context-pack-schema.md) | stays `SHOULD` (also covers manifest-pinned RFC versions) |
| `RFC-006-HANDOFF-LEDGER` | `MUST` | [2](./02-model-switch-protocol.md) | upgraded to `MUST` (`hybrid`, `v2.73`) |
| `RFC-006-MULTI-TOOL-HANDOFF-ECHO` | `SHOULD` | [2.4](./02-model-switch-protocol.md) | stays `SHOULD` |
| `RFC-006-COST-LEDGER` | `SHOULD` | [3](./03-cost-efficiency-model.md) | stays `SHOULD` (also covers measured optimization scan) |
| `RFC-006-PARALLEL-INDEPENDENT-EXECUTION` | `SHOULD` | [3.6](./03-cost-efficiency-model.md#36-parallel-execution-of-independent-tasks-should--rfc-006-parallel-independent-execution) | stays `SHOULD` |
| `RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE` | `MUST` | [3.7](./03-cost-efficiency-model.md#37-map-reduce-convergence--uniform-lens-verification-must--rfc-006-map-reduce-sweep-convergence) | `MUST` (`v2.89`) |
| `RFC-006-COLLAB-CLAIMS` | `SHOULD` | [4](./04-collaboration-and-personal-development.md) | stays `SHOULD` |
| `RFC-004-EXPLICIT-ZONE1-CONSENT` | `MUST` | [4.3](./04-collaboration-and-personal-development.md#43-ai-pr-review-etiquette-onboarding--human-ownership-should) | canonical cross-RFC `MUST` (includes no-unapproved-default-push) |

**Cost invariant:** never trade Tier 1 correctness (post-edit verification, privacy, human gates, deterministic CI) for savings.

---

## 5. Who Benefits (6 Roles + Researcher)

| Role | Status-Quo Friction | Mechanism | Day-to-Day Win |
| :--- | :--- | :--- | :--- |
| **Product Designer** | Different assistants give contradictory UI guidance because they read different rule copies. | One generated contract per repo ([Section 1](./01-context-pack-schema.md)). | Consistent guidance across tools; design constraints never truncated. |
| **Staff / Principal Engineer** | Re-explaining state after every model switch; rediscovering environment quirks. | Handoff ledger + environment module ([Section 2](./02-model-switch-protocol.md)). | Resume in minutes with a Context Echo instead of re-deriving state. |
| **EM / PM** | Unclear who owns what when agents run in parallel. | Claims and handoff format ([Section 4](./04-collaboration-and-personal-development.md)). | One visible owner per task; decisions logged. |
| **VP of Engineering / CTO** | AI spend growth with no breakdown beyond tokens. | 11-dimension cost model ([Section 3](./03-cost-efficiency-model.md)). | Cost conversations grounded in measurable levers. |
| **Founder / CEO** | Rework and idle quota burn runway. | Role-tier routing, regression prevention. | Fewer wasted cycles per shipped feature. |
| **Academic / CS Researcher** | Agent runs are not reproducible; context is unrecorded. | Generated headers, pinned RFC versions, decision log. | Runs can be replayed against the same pinned context. |

---

## Where to Go Next

- **Status:** You have read the **RFC-006 hub**. Next read [**Section 1 — Context Pack Schema →**](./01-context-pack-schema.md), then [Section 2](./02-model-switch-protocol.md), [Section 3](./03-cost-efficiency-model.md), and [Section 4](./04-collaboration-and-personal-development.md).
- **Evidence:** [**PM-002 — Model-Switch Context Loss →**](../../docs/post-mortems/PM-002-model-switch-context-loss.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](../rfc-004/README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](../../CONTRIBUTING.md)
