<div align="center">

# RFC-007 / 02: Structured Session Observability, Automated Rollback & Emergency Kill Switch

**Sections 4 & 5 — Empirical JSONL agent-run telemetry (cost, tools, gates, handbacks), automated `<= 60s` hosting origin rollback paired with unmerged auto-revert PRs on `delivery:verification-failed`, and the deterministic `AGENTIC_KILL_SWITCH` emergency brake.**

![RFC-007 v1.0](https://img.shields.io/badge/RFC--007-v1.0%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Recovery](https://img.shields.io/badge/MTTR-%3C%3D_60s_Origin_Rollback-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**← RFC-007 Core**](./README.md) &nbsp;·&nbsp; [**4. Session Observability →**](#4-structured-agent-run-observability--cost-ledger-should) &nbsp;·&nbsp; [**5. Rollback & Kill Switch →**](#5-automated-origin-rollback-auto-revert-pr--kill-switch-must--should) &nbsp;·&nbsp; [**Quantitative Impact →**](#6-quantitative--qualitative-impact-analysis)

</div>

---

## 4. Structured Agent-Run Observability & Cost Ledger (`SHOULD` — `RFC-007-SESSION-OBSERVABILITY-LEDGER`)

> **Examples & Counter-Examples:** [`RFC-007-SESSION-OBSERVABILITY-LEDGER`](../../examples/rfc-007.md#rfc-007-session-observability-ledger)

### Problem
Without structured telemetry per agent session, teams cannot verify whether model routing (`C0`–`C3`), focused context profiles, or parked skills actually reduced token burn, rework loops, or wall-clock cycle time—forcing reliance on hand-estimated spreadsheets (`Est. Pending Benchmark`).

### Normative Telemetry Schema (`SHOULD`)
1. **Append-Only JSONL Session Ledger (`SHOULD`):** Agentic tooling (`@build-once-spa/agentic`) **SHOULD** emit one structured JSONL record per completed task or handoff to a gitignored local path (e.g., `.ai/telemetry/sessions.jsonl` or `AGENTIC_TELEMETRY_PATH`):

| Field | Type | Required | Semantics |
| :--- | :--- | :---: | :--- |
| `sessionId` / `timestamp` | `string` (UUID / ISO-8601) | Yes | Unique correlation ID and completion timestamp. |
| `repo` / `taskClass` | `string` | Yes | Target repository slug and canonical `RFC-007 §2` task class. |
| `toolId` / `modelId` / `costClass` | `string` / `'C0'\|'C1'\|'C2'\|'C3'` | Yes | Active harness, model identifier, and `RFC-006` cost class. |
| `filesTouchedCount` / `commandsRunCount` | `number` | Yes | Count of modified files and shell commands executed. |
| `gateOutcomes` | `Record<string, 'pass'\|'fail'\|'skip'>` | Yes | Outcomes of `lint`, `test`, `coverage`, `rfc-score`, `publish-safety`. |
| `handbackCount` | `number` | Yes | Number of plan-execute handbacks or model failovers during the run. |
| `estimatedInputTokens` / `estimatedOutputTokens` | `number` | Recommended | Measured or estimated token volume (explicitly tagged `measured` vs `estimated`). |
| `estimatedUsd` / `durationMs` | `number` | Recommended | Direct metered cost (`$0` for `C0`/`C1`) and elapsed wall-clock milliseconds. |

2. **Zero Secret or Raw Prompt Egress (`MUST`):** Telemetry records **MUST NEVER** store raw source code snippets, raw user prompts, API tokens, cookies, or PII—only structural counts, identifiers, and redacted gate outcomes.
3. **Optional PR Summary Block (`SHOULD`):** Tooling **SHOULD** support rendering a concise 3-line Markdown summary (model/cost class, gates passed, files touched, duration) for PR descriptions and monthly Goodhart audits (`RFC-004 §4.5`).
4. **Empirical Quota & Cost-Optimization Advisories (`SHOULD`):** `build-once-agentic observe summary` **SHOULD** evaluate empirical telemetry signals (`RFC-006 §3.5`)—including optional `--agy-remaining-pct <n>` quota thresholds, `> 30%` mechanical or high-volume `C2` subscription burn, and repeated handback rework—and emit actionable `C0`/`C1` offload commands (`build-once-agentic handoff --to ...`) with zero fabricated projections when records are absent.

---

## 5. Automated Origin Rollback, Auto-Revert PR & Kill Switch (`MUST` / `SHOULD` — `RFC-007-AUTOMATED-ROLLBACK-AND-REVERT`)

> **Examples & Counter-Examples:** [`RFC-007-AUTOMATED-ROLLBACK-AND-REVERT`](../../examples/rfc-007.md#rfc-007-automated-rollback-and-revert)

### Problem
Today, when post-deploy live verification fails, the Delivery FSM reopens the work item as `delivery:verification-failed`—alerting engineers quickly, but leaving production serving the broken build until a human manually rolls back the host and crafts a revert PR.

### Two-Stage Automated Recovery Contract (`MUST` / `SHOULD`)
Whenever a post-deploy regression gate fails (`delivery:verification-failed`) on a deployed origin:

1. **Stage 1 — Immediate Hosting Origin Rollback & Provenance Verification (`SHOULD`, `<= 60s` MTTR):**
   - CI invokes `build-once-spa rollback --provider <id> --target-sha <lastLiveVerifiedSha> --verify-url <canonicalOrigin>` via `StaticHostingAndCdnPort.rollbackToRelease(...)` (`RFC-002 Chapter 02`).
   - On **GCP Firebase Hosting**, this clones/releases the prior immutable finalized version (`POST /v1beta1/sites/:siteId/releases?versionName=...` or `firebase hosting:clone`) in `< 10s`.
   - On **AWS S3 + CloudFront**, this syncs `s3://<bucket>/releases/<lastVerifiedReleaseId>/` back to root and invalidates `/index.html` and `/version.json`.
   - When `--verify-url <origin>` is supplied, the rollback command **MUST** immediately probe `<origin>/version.json` (with bounded retry) and fail closed (`422`) if the restored origin does not match `lastLiveVerifiedSha` with `0` console/HTTP `>= 400` errors.
2. **Stage 2 — Unmerged Auto-Revert Changeset (`MUST` Preserve Zone 1 Human Gate):**
   - CI **MAY** automatically push a `revert/<short-sha>` branch and open an unmerged `revert: <original PR title>` Pull Request referencing the reopened `delivery:verification-failed` ticket.
   - Automation **MUST NEVER** force-push `main` or auto-merge the revert PR without explicit human approval (`RFC-004 §3.3` Zone 1 invariant).
3. **Uniform Deterministic Emergency Kill Switch (`MUST`):**
   - Setting `AGENTIC_KILL_SWITCH=1` (or `externalMutationPolicy: 'strict-every-write'` in config) **MUST** immediately return `409 Kill Switch Active` and block all non-`--dry-run` Zone 2 remote mutations uniformly across `@build-once-spa/deploy-cli` (`rollback`), `@build-once-spa/governance` (`ticket-delivery`, `sync-parent-issue`, `sync-preview`, `setup-app-secrets`, and mutating MCP calls), and `@build-once-spa/agentic`, while keeping local read-only diagnosis and verification active.

```mermaid
flowchart LR
    FAIL["Post-Deploy Regression Fails (delivery:verification-failed)"] --> STAGE1["1. Origin Rollback (StaticHostingAndCdnPort -> lastLiveVerifiedSha)"]
    STAGE1 --> PROBE["Verify origin/version.json Matches Last Good SHA"]
    FAIL --> STAGE2["2. Open Unmerged revert/ PR (Zone 1 Human Merge Required)"]
    KS["AGENTIC_KILL_SWITCH=1"] -.->|"Halts All Zone 2 Writes"| STAGE2
```

---

## 6. Quantitative & Qualitative Impact Analysis

*Baseline: 10-engineer org, 160 PRs/mo, `$125/hr`, 3–5 deployed static SPAs, conservative 2–4 post-deploy regressions/quarter.*

| Dimension | Before RFC-007 | With RFC-007 (6-Domain Control Plane) | Conservative Delta |
| :--- | :--- | :--- | :--- |
| **Broken-Origin MTTR** | `15–90 min` (manual revert + rebuild + redeploy) | **`<= 60s`** (atomic release rollback to last live-verified SHA) | **> 90% faster production recovery** |
| **Unused Tool & Module Prompt Tax** | Full skill/module dump (`~4,100–8,000` dead tokens/turn) | Per-task-class focused context + parked skills (`0` dead tool schemas) | **`20–35%` prompt-token & distraction reduction** |
| **Cost/Effectiveness Evidence** | Modeled estimates (`Est. Pending Benchmark`) | Measured JSONL session ledger (`0` secrets) | **Empirical routing & Goodhart pruning** |
| **Runaway Agent Blast Radius** | Full repo/tool access during read-only tasks | Floor-level tool access + `AGENTIC_KILL_SWITCH=1` | **Bounded execution & instant halt** |

> **Where *Not* to Adopt:** Disposable local prototypes without external users do not need automated origin rollback or JSONL telemetry ledgers; apply `RFC-007` to active multi-repo engineering ecosystems and deployed production surfaces.

---

## Where to Go Next

- **Back to RFC-007 Hub:** [**← RFC-007: 6-Domain Parity Matrix, Context Profiles & Tool Floor**](./README.md)
- **Cloud Hosting Rollback Port:** [**🚀 RFC-002 Chapter 02 — `StaticHostingAndCdnPort` →**](../rfc-002/02-cloud-capability-contracts.md)
- **All Engineering RFCs:** [**🏠 Engineering RFC Hub →**](../../README.md)
