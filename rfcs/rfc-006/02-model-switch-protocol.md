<div align="center">

# RFC-006 Section 2 — Model-Switch Protocol, Handoff Ledger & Context Echo

**Session-boundary triggers, the 7-section durable ledger, model-neutral wording, and promotion of reused scratch scripts into typed tools.**

[![RFC-006 v1.2](https://img.shields.io/badge/RFC--006-v1.2%20Section%202-0ea5e9.svg)](./README.md)
[![Tier: MUST](https://img.shields.io/badge/Tier-MUST-ef4444.svg)](#25-rule-mapping)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**⏱️ Triggers →**](#21-event-driven-checkpoint-cadence-must) &nbsp;·&nbsp; [**📒 Ledger →**](#22-handoff-ledger-seven-required-sections-must) &nbsp;·&nbsp; [**🔊 Context Echo →**](#23-context-echo--model-neutrality-should) &nbsp;·&nbsp; [**🔁 Multi-Tool Handoff →**](#24-multi-tool-handoff-privacy-egress-pre-check--turn-1-context-echo-must--should) &nbsp;·&nbsp; [**💸 Section 3 →**](./03-cost-efficiency-model.md)

</div>

---

## Problem First

- **G3:** open PR numbers, branches, board/field IDs, decisions, and known failures lived only in chat summaries and degraded across `3+` `/compact` cycles and model switches.
- **G4:** each new model rediscovered environment facts.
- **G3 (tooling):** scripts reused across the session (CI watchers, screenshot helpers, ship scripts) lived in ephemeral `/tmp`.

*Everyday intuition:* a hospital shift change uses a written handover sheet, not "I told you at lunch".

---

## 2.1 Event-Driven Checkpoint Cadence (`MUST`)

**Rule Examples:** [`RFC-006-EVENT-CHECKPOINT-CADENCE`](../../examples/rfc-006.md#rfc-006-event-checkpoint-cadence)

The ledger **MUST** be written or refreshed at each event-driven checkpoint, **and within maximum staleness bounds (`<= 24 hours` during active waves, `<= 48 hours` hard staleness ceiling across ongoing work)** (`RFC-006-HANDOFF-LEDGER`, `hybrid`: `astRule: "handoff-freshness"` + live takeover parity):

| Trigger | Action |
| :--- | :--- |
| **Wave / subagent launch** | Record active worktree paths, branches, and subagent IDs |
| **PR opened, updated, or merged** | Record exact PR URLs, commit SHAs, and verification outputs |
| **Verification milestone or HARD STOP / blocker** | Record `T0`/`T1` scan metrics, coverage/budget results, or blocker options |
| **Low-quota (`<= 15%`), pre-compaction, or session-end flush** | Persist full takeover state before switching, compacting, or exiting |
| **Pure read-only Q&A turns (explicit non-trigger)** | Zero repo/worktree/PR mutations — do **not** churn the handoff ledger |

```mermaid
flowchart LR
    B["Boundary (switch / compact / handback / end / subagent)"] --> W["Write or refresh L4 ledger"]
    W --> N["New session reads ledger + L0"]
    N --> E["Context Echo"]
    E --> A["Act"]
```

## 2.2 Handoff Ledger: Seven Required Sections (`MUST`)

**Rule Examples:** [`RFC-006-HANDOFF-LEDGER`](../../examples/rfc-006.md#rfc-006-handoff-ledger)

Default path `HANDOFF.md` / `.ai/handoff.md` (git-ignored or outside git; **never** in L0). Every ledger **MUST** satisfy the machine-checkable header and parity schema:

- **`Updated: <ISO-8601>` header:** Machine-parseable UTC timestamp on `HANDOFF.md` within `<= 24h` active / `<= 48h` ceiling bounds.
- **Live worktree/branch inventory:** Active worktree paths and branches matching live `git worktree list` across workspace repos.
- **Open PRs, ordered next queue, and hard standing constraints.**
- **Fresh sibling `HANDOFF.pdf`:** `pdf_mtime >= md_mtime` with valid `%PDF-` header.

Required 7 sections:

1. **In-flight work** — repo, branch, PR, delivery state.
2. **Pending decisions + owner.**
3. **Decisions made** (also appended to the L5 decision log).
4. **Known failures + workarounds.**
5. **Verified environment facts delta** — new or changed facts with `verifiedAt`.
6. **Next steps** — ordered, each independently actionable.
7. **Never-do constraints** — pinned PR branches, protected files, irreversible actions requiring human approval.

The ledger **MUST NOT** contain secrets or absolute local paths ([`RFC-004 Section 3.2`](../rfc-004/README.md#32-data-privacy--secret-isolation-boundary-must)) and **MUST** stay fresh across event-driven checkpoints within the `24h` active-wave / `48h` ceiling staleness window (`handoff-freshness`).

## 2.3 Context Echo & Model Neutrality (`SHOULD`)

**Rule Examples:** [`RFC-006-CONTEXT-ECHO-NEUTRALITY`](../../examples/rfc-006.md#rfc-006-context-echo-neutrality)

- **Context Echo:** before acting, a new model **SHOULD** restate (a) the top constraints and (b) the next step, so a misread is caught before an edit.
- Instructions **SHOULD** be model-neutral (role tiers *planner / executor / mechanical*, not vendor tier names); vendor-specific quirks live only in adapter modules ([Section 1](./01-context-pack-schema.md)).
- Any scratch script reused `>= 2` times **SHOULD** be promoted to a typed tool in a repository ([`RFC-001 Section 7.7`](../rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)).

## 2.4 Multi-Tool Handoff, Privacy Egress Pre-Check & Turn-1 Context Echo (`MUST` / `SHOULD`)

**Rule Examples:** [`RFC-006-MULTI-TOOL-HANDOFF-ECHO`](../../examples/rfc-006.md#rfc-006-multi-tool-handoff-echo)

When switching coding harnesses mid-session (e.g., Antigravity -> Freebuff, OpenCode, Claude Code, Codex CLI, Gemini CLI, Cursor, Copilot, or Aider/Ollama) to protect subscription quota or match a freedom/cost tier:

1. **Privacy Egress Pre-Check (`MUST`):** Before emitting any handoff packet, the CLI (`build-once-agentic handoff --to <tool> --data <class>`) **MUST** evaluate `RFC-004 Section 3.2` data classification against the destination tool's `safeDataClasses`. Routing `private-repo` or `restricted-local` work to a `public-oss`-only or ad/training-funded target **MUST** fail closed (`403 PRIVACY_EGRESS_BLOCKED`) and recommend the highest-scoring compliant failover target.
2. **Deterministic Turn-1 Context Echo Digest (`SHOULD`):** Every generated handoff packet **SHOULD** include a deterministic 12-character hex `CONTEXT_ECHO` digest computed from `(targetTool, taskClass, focusedModules, toolFloor, ledgerFingerprint)` and instruct the receiving agent to echo the digest plus top never-do constraints on Turn 1 before editing any file—verifiable via `--verify-echo`.
3. **Focused Profile & Tool-Floor Carryover (`SHOULD`):** The handoff prompt **SHOULD** list only the `RFC-007 §2` focused L2 modules and `RFC-007 §3` minimum tool floor for the active `taskClass`, never an unfiltered workspace dump.

## 2.5 Rule Mapping

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-006-HANDOFF-LEDGER` | `MUST` | Event-driven checkpoints (wave/subagent, PR, milestone/blocker, `<= 15%` quota/compaction/end; non-trigger on read-only Q&A), `Updated: <ISO-8601>` header, live `git worktree list` parity, 7 sections, `24h`/`48h` freshness (`handoff-freshness`), fresh sibling `HANDOFF.pdf` |
| `RFC-006-MULTI-TOOL-HANDOFF-ECHO` | `SHOULD` | Multi-tool handoffs fail closed on privacy egress mismatches and emit a verifiable Turn-1 Context Echo digest |

## 2.6 Before vs After (Assumptions: `$135/hr`)

| Metric | Before | After (target) |
| :--- | :--- | :--- |
| Re-explaining state after a switch | `Est. Pending Benchmark` (`~10–20 min` per switch assumed) | `< 3 min` read + echo |
| IDs/decisions lost across compactions | observed (PM-002) | `0` in ledger |
| Reused scratch scripts | ephemeral `/tmp` | typed tool in repo |

> **Where *Not* to Adopt:** single-sitting tasks that finish before any boundary.

---

## Where to Go Next

- **Status:** You have completed **RFC-006 Section 2**.
- **Next:** [**Section 3 — Cost-Efficiency Model →**](./03-cost-efficiency-model.md)
- **Navigation:** [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🔎 PM-002 →**](../../docs/post-mortems/PM-002-model-switch-context-loss.md)
