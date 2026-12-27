<div align="center">

# RFC-006 Section 2 — Model-Switch Protocol, Handoff Ledger & Context Echo

**Session-boundary triggers, the 7-section durable ledger, model-neutral wording, and promotion of reused scratch scripts into typed tools.**

[![RFC-006 v1.2](https://img.shields.io/badge/RFC--006-v1.2%20Section%202-0ea5e9.svg)](./README.md)
[![Tier: SHOULD](https://img.shields.io/badge/Tier-SHOULD-6366f1.svg)](#25-rule-mapping)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**⏱️ Triggers →**](#21-session-boundary-triggers-should) &nbsp;·&nbsp; [**📒 Ledger →**](#22-handoff-ledger-seven-required-sections-should) &nbsp;·&nbsp; [**🔊 Context Echo →**](#23-context-echo--model-neutrality-should) &nbsp;·&nbsp; [**🔁 Multi-Tool Handoff →**](#24-multi-tool-handoff-privacy-egress-pre-check--turn-1-context-echo-must--should) &nbsp;·&nbsp; [**💸 Section 3 →**](./03-cost-efficiency-model.md)

</div>

---

## Problem First

- **G3:** open PR numbers, branches, board/field IDs, decisions, and known failures lived only in chat summaries and degraded across `3+` `/compact` cycles and model switches.
- **G4:** each new model rediscovered environment facts.
- **G3 (tooling):** scripts reused across the session (CI watchers, screenshot helpers, ship scripts) lived in ephemeral `/tmp`.

*Everyday intuition:* a hospital shift change uses a written handover sheet, not "I told you at lunch".

---

## 2.1 Session-Boundary Triggers (`SHOULD`)

The ledger **SHOULD** be written or refreshed at each boundary, on material changes, **and within maximum staleness bounds (`<= 24 hours` during active waves, `<= 48 hours` hard staleness ceiling across ongoing work)** (`RFC-006-HANDOFF-LEDGER`, `astRule: "handoff-freshness"`):

| Trigger | Action |
| :--- | :--- |
| Model switch | Refresh ledger **before** switching; new model reads it first |
| `/compact` or context summarization | Refresh ledger before compacting |
| Material change (PR opened/merged, branch/base change, architectural decision, blocker/failure) | Refresh ledger in-flight work, decisions, and known failures |
| Maximum staleness window (`> 24h` active wave / `> 48h` ceiling) | Refresh ledger before continuing wave or closing session |
| Handback to a human | Refresh ledger; list pending decisions with owner |
| End of session | Refresh ledger; list next steps |
| Subagent launch | Pass a minimal self-contained brief (see [Section 3](./03-cost-efficiency-model.md)); log claims in the ledger |

```mermaid
flowchart LR
    B["Boundary (switch / compact / handback / end / subagent)"] --> W["Write or refresh L4 ledger"]
    W --> N["New session reads ledger + L0"]
    N --> E["Context Echo"]
    E --> A["Act"]
```

## 2.2 Handoff Ledger: Seven Required Sections (`SHOULD`)

Default path `.ai/handoff.md` (git-ignored or outside git; **never** in L0):

1. **In-flight work** — repo, branch, PR, delivery state.
2. **Pending decisions + owner.**
3. **Decisions made** (also appended to the L5 decision log).
4. **Known failures + workarounds.**
5. **Verified environment facts delta** — new or changed facts with `verifiedAt`.
6. **Next steps** — ordered, each independently actionable.
7. **Never-do constraints** — pinned PR branches, protected files, irreversible actions requiring human approval.

The ledger **MUST NOT** contain secrets or absolute local paths ([`RFC-004 Section 3.2`](../rfc-004/README.md#32-data-privacy-secret--ip-isolation-boundary-must)) and **SHOULD** stay fresh across material changes within the `24h` active-wave / `48h` ceiling staleness window (`handoff-freshness`).

## 2.3 Context Echo & Model Neutrality (`SHOULD`)

- **Context Echo:** before acting, a new model **SHOULD** restate (a) the top constraints and (b) the next step, so a misread is caught before an edit.
- Instructions **SHOULD** be model-neutral (role tiers *planner / executor / mechanical*, not vendor tier names); vendor-specific quirks live only in adapter modules ([Section 1](./01-context-pack-schema.md)).
- Any scratch script reused `>= 2` times **SHOULD** be promoted to a typed tool in a repository ([`RFC-001 Section 7.7`](../rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)).

## 2.4 Multi-Tool Handoff, Privacy Egress Pre-Check & Turn-1 Context Echo (`MUST` / `SHOULD`)

When switching coding harnesses mid-session (e.g., Antigravity -> Freebuff, OpenCode, Claude Code, Codex CLI, Gemini CLI, Cursor, Copilot, or Aider/Ollama) to protect subscription quota or match a freedom/cost tier:

1. **Privacy Egress Pre-Check (`MUST`):** Before emitting any handoff packet, the CLI (`build-once-agentic handoff --to <tool> --data <class>`) **MUST** evaluate `RFC-004 Section 3.2` data classification against the destination tool's `safeDataClasses`. Routing `private-repo` or `restricted-local` work to a `public-oss`-only or ad/training-funded target **MUST** fail closed (`403 PRIVACY_EGRESS_BLOCKED`) and recommend the highest-scoring compliant failover target.
2. **Deterministic Turn-1 Context Echo Digest (`SHOULD`):** Every generated handoff packet **SHOULD** include a deterministic 12-character hex `CONTEXT_ECHO` digest computed from `(targetTool, taskClass, focusedModules, toolFloor, ledgerFingerprint)` and instruct the receiving agent to echo the digest plus top never-do constraints on Turn 1 before editing any file—verifiable via `--verify-echo`.
3. **Focused Profile & Tool-Floor Carryover (`SHOULD`):** The handoff prompt **SHOULD** list only the `RFC-007 §2` focused L2 modules and `RFC-007 §3` minimum tool floor for the active `taskClass`, never an unfiltered workspace dump.

## 2.5 Rule Mapping

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-006-HANDOFF-LEDGER` | `SHOULD` | Ledger exists with all 7 sections at boundaries/material changes, within `24h`/`48h` freshness bounds (`handoff-freshness`), excluded from L0 |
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
