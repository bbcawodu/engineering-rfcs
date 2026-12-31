<div align="center">

# RFC-007: Agentic Control Plane — 6-Domain Parity, Focused Context Profiles & Least-Privilege Tool Floor

**Brings Testing, Governance, Focused Context, Least-Privilege Guardrails, Observability, and Automated Rollback to uniform Principal-grade parity across all autonomous and human-supervised AI coding workflows.**

![RFC-007 v1.0](https://img.shields.io/badge/RFC--007-v1.0%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Control Plane](https://img.shields.io/badge/Control_Plane-6_Domains-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**6-Domain Parity Matrix →**](#1-six-domain-agentic-control-plane-parity-matrix) &nbsp;·&nbsp; [**Focused Context Profiles →**](#2-focused-context-profiles-per-task-class-should) &nbsp;·&nbsp; [**Least-Privilege Tool Floor →**](#3-least-privilege-tool-floor-per-task-class-must--should) &nbsp;·&nbsp; [**Observability, Rollback & Kill Switch →**](./02-observability-rollback-and-tool-floor.md) &nbsp;·&nbsp; [**🧪 Examples →**](../../examples/rfc-007.md)

</div>

---

## Problem Statement (BLUF)

An empirical audit of our engineering RFCs (`RFC-001` through `RFC-006`) revealed an asymmetric agentic control plane:
- **Testing** (`RFC-001 §10`: coverage floors, behavioral tests, wire servers) and **Governance** (`RFC-004` + `rfc-score` + 5-phase (5-state) Delivery FSM + orthogonal tiered verification) are strong and mechanically enforced.
- **Focused Context** (`RFC-006`) bounded always-loaded `L0` to `<= 16,384 B`, but lacked **per-task-class context profiles** selecting only the relevant `L2` modules.
- **Guardrails** enforced two-zone `externalMutationPolicy` (`RFC-004 §3.3`), but lacked a **per-task-class least-privilege tool floor** restricting agents to the minimum toolset needed for the task.
- **Observability** had only `2` prose mentions and zero structured session/cost telemetry logs, leaving ROI models unmeasured.
- **Rollback** had only `1` manual PR checklist line and zero automated origin rollback, auto-revert PR, or emergency kill switch.

`RFC-007` closes all four gaps so **all 6 control-plane domains** operate at identical deterministic rigor.

---

## 1. Six-Domain Agentic Control-Plane Parity Matrix

| # | Control-Plane Domain | Baseline Evidence (Before RFC-007) | Target Parity Invariant (With RFC-007) | Executable Enforcement / CLI |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Testing** | Strong (`RFC-001 §10`: `80/75/80` floors, wire servers, E2E) | Maintained at parity; regression tests required for every control-plane gate | `build-once-gov coverage-gate`, `npm test` |
| **2** | **Governance** | Strong (`RFC-004`, `78` manifest rules, 5-phase (5-state) Delivery FSM + orthogonal tiered verification v2) | Maintained at parity with `RFC-007` manifest rules, `--compact` gates & lean stdio MCP (`§3.4`) | `build-once-gov rfc-score --compact`, `build-once-gov mcp` |
| **3** | **Focused Context** | Partial (`RFC-006` `L0 <= 16 KiB`, no per-task module profiles) | Task-class context profiles load only relevant `L2` modules (`§2`) | `build-once-agentic context check --report --profile <taskClass>` |
| **4** | **Least-Privilege Guardrails** | Partial (two-zone mutation gate, no per-task tool floor) | Agents receive strictly the minimum floor of tools/MCPs per task class (`§3`) | Per-task tool profile manifest + MCP tool filter + skill parking |
| **5** | **Observability** | Thin (`2` mentions, `0` structured session logs) | Append-only JSONL session & cost ledger + PR summary (`Chapter 02 §4`) | `build-once-agentic` session logger (`0` raw secrets/prompts) |
| **6** | **Rollback & Kill Switch** | Thin (`1` checklist line, `0` automated rollback/kill switch) | Automated `<= 60s` origin rollback + unmerged auto-revert PR + `AGENTIC_KILL_SWITCH` (`Chapter 02 §5`) | `build-once-spa rollback`, `delivery:verification-failed` hook |

```mermaid
flowchart LR
    TASK["Incoming Task (taskClass)"] --> CTX["3. Focused Context Profile (L0 + Minimal L2 Modules)"]
    TASK --> FLOOR["4. Least-Privilege Tool Floor (Min Tools & Parked Skills)"]
    CTX --> EXEC["Agent Execution (1. Testing + 2. Governance Gates)"]
    FLOOR --> EXEC
    EXEC --> OBS["5. Session Observability (JSONL Cost & Gate Ledger)"]
    EXEC -->|"delivery:verification-failed"| RB["6. Automated Rollback (Origin Restore + Revert PR + Kill Switch)"]
```

---

## 2. Focused Context Profiles per Task Class (`SHOULD` — `RFC-007-FOCUSED-CONTEXT-PROFILES`)

> **Examples & Counter-Examples:** [`RFC-007-FOCUSED-CONTEXT-PROFILES`](../../examples/rfc-007.md#rfc-007-focused-context-profiles)

### Problem
Loading all on-demand modules or broad repository dumps into every agent turn dilutes attention, degrades Principal-level architectural reasoning, and burns unnecessary prompt tokens.

### Normative Standard (`SHOULD`)
1. **Six Canonical Task Classes:** Every agentic workflow **SHOULD** classify tasks into one of six standard profiles:
   - `read-only-audit` — codebase inspection, RFC/security review, root-cause triage.
   - `docs-only` — RFCs, READMEs, runbooks, Mermaid diagrams, and link/hero audits.
   - `code-and-unit-test` — library/CLI implementation, strict TS refactors, unit and wire tests.
   - `ui-surface` — Web Components, CSS tokens, responsive layouts, and headless Chromium visual verification.
   - `cloud-iam-or-ci` — IaC, hosting adapters, OIDC/WIF, and GitHub/GitLab CI workflows.
   - `release-or-incident` — post-merge verification, rollback execution, ticket delivery sync, and post-mortems.
2. **Minimal Module Binding (`SHOULD`):** Each task class declares the exact subset of `L2` on-demand modules loaded alongside `L0` (e.g., `docs-only` loads `communication-evidence` only—never Smart TV DRM or AWS IAM modules).
3. **Measured Token Report (`SHOULD`):** `build-once-agentic context check --report` **SHOULD** emit per-profile byte and token estimates (`bytes / 4`) so context bloat is caught before merge.

---

## 3. Least-Privilege Tool Floor per Task Class (`MUST` / `SHOULD` — `RFC-007-LEAST-PRIVILEGE-TOOL-FLOOR`)

> **Examples & Counter-Examples:** [`RFC-007-LEAST-PRIVILEGE-TOOL-FLOOR`](../../examples/rfc-007.md#rfc-007-least-privilege-tool-floor)

### Problem
Granting every agent full read/write/shell/cloud/MCP tool access by default widens blast radius (accidental mutations during read-only audits) and injects thousands of unused tool-schema tokens into every turn (`~4,100` tokens/turn measured for `28` inactive cloud CLI skills).

### Normative Standard (`MUST` / `SHOULD`)
1. **Minimum Tool Floor Per Task Class (`MUST`):** Agent harnesses and subagent definitions **MUST** expose only the minimum floor of tools and MCP capabilities required for the active `taskClass`:

| Task Class | Allowed Tool Floor | Explicitly Denied at Floor |
| :--- | :--- | :--- |
| **`read-only-audit`** | File read, search (`rg`), read-only git/API inspection | File write/edit, shell mutations, git push, cloud/MCP writes |
| **`docs-only`** | File read/search, Markdown write/edit, doc/hero/link audits | Cloud CLIs, package publish, IAM/infra mutations |
| **`code-and-unit-test`** | Sandboxed read/edit/build/lint/test/coverage | Unsandboxed network/cloud deploys, Zone 1 canonical mutations |
| **`ui-surface`** | Sandboxed code floor + local headless Chromium visual capture | Cloud IAM/prod deploys, unapproved public Gists |
| **`cloud-iam-or-ci`** | Sandboxed code floor + dry-run IaC/workflow validation + scoped Zone 2 PRs | Direct default-branch push, live prod deploy/IAM apply without Zone 1 approval |
| **`release-or-incident`** | Live-origin read probes, `rollback` to last verified SHA, unmerged `revert:` PRs, `ticket-delivery` | Unapproved PR merges, force-pushes, or destructive data deletion |

2. **Inactive Skill & MCP Parking (`SHOULD`):** Domain-specific skill packs and MCP servers (e.g., AWS CLI skills during non-AWS tasks) **SHOULD** be parked out of active discovery and restored on demand so both blast radius and prompt schema overhead stay minimal.
3. **Zone 1 Gate Preservation (`MUST`):** Regardless of task class, all Zone 1 canonical public artifact mutations (`RFC-004 §3.3`) remain strictly gated on explicit human approval.

### 3.4 Delta-First `--compact` CLI Output & `<= 600`-Token Stdio MCP Floor (`SHOULD` — `RFC-007-COMPACT-MCP-TOOL-FLOOR`)

> **Examples & Counter-Examples:** [`RFC-007-COMPACT-MCP-TOOL-FLOOR`](../../examples/rfc-007.md#rfc-007-compact-mcp-tool-floor)

Verbose passing CLI logs and bloated MCP server tool catalogs (`50+` schemas consuming `15,000+` tokens/turn) exhaust agent quota across every harness:

1. **Delta-First `--compact` Mode (`SHOULD`):** Governance and agentic CLIs (`build-once-gov`, `build-once-agentic`) **SHOULD** expose a `--compact` flag that emits **1 single summary line** on passing runs and **delta-only failing findings** on non-zero runs (target `>= 10x` token reduction vs. verbose JSON/table output).
2. **Lean Stdio MCP Floor (`SHOULD`):** Governance MCP servers (`build-once-gov mcp --task-class <cls>`) **SHOULD** run over zero-dependency stdio JSON-RPC 2.0, expose strictly the core read/check/delivery tools filtered by the active `taskClass` floor, keep total exposed tool-schema payload **`<= 600` estimated tokens** (`<= 2,400` UTF-8 bytes), and enforce `AGENTIC_KILL_SWITCH=1` on mutating tool calls.
3. **Agent-Native Discovery (`SHOULD`):** Platform repositories **SHOULD** publish a root `llms.txt` index and a truncation-proof `docs/agent-setup.md` (ending with an explicit `End of setup file.` sentinel) so any alternative AI CLI can bootstrap context and MCP wiring in one read.

---

## Where to Go Next

- **Continue RFC-007:** [**Chapter 02 — Structured Session Observability, Automated Rollback & Kill Switch →**](./02-observability-rollback-and-tool-floor.md)
- **Related Specifications:** [**🤖 RFC-004: AI Governance →**](../rfc-004/README.md) &nbsp;·&nbsp; [**🧠 RFC-006: Portable Agentic Context →**](../rfc-006/README.md) &nbsp;·&nbsp; [**🏠 All Engineering RFCs →**](../../README.md)
