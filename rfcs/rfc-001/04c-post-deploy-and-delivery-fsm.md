<div align="center">

# RFC-001 / 04c: Post-Deploy Regression, 5-Phase (5-State) Delivery FSM & Orthogonal Tiered Verification

**Sections 10.12–10.12.7 — Mandatory post-merge/post-deploy live-origin regression gates (including all-run SHA audit), the deterministic 5-phase (5-state) ticket delivery lifecycle FSM, orthogonal tiered verification (`QA > dev > agentic`) with configurable pre-prod/post-prod floors and SHA-bound ledger, and single-source delivery label ↔ board status parity.**

![RFC-001 v2.20](https://img.shields.io/badge/RFC--001-v2.20%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04c%20Delivery%20FSM-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**04b UI & Contracts →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**10.12 Post-Deploy →**](#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must) &nbsp;·&nbsp; [**10.12.5 5-State FSM →**](#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) &nbsp;·&nbsp; [**10.12.6 Tiered Verification →**](#10126-tiered-verification-trust-hierarchy-qa--dev--agentic--ledger-must--should) &nbsp;·&nbsp; [**10.12.7 Board Parity →**](#10127-delivery-label--project-board-status-single-source-parity-must) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

### 10.12 Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`MUST` — `RFC-001-POST-DEPLOY-REGRESSION`)

> **Examples & Counter-Examples:** [`RFC-001-POST-DEPLOY-REGRESSION`](../../examples/rfc-001-readability-and-gates.md#rfc-001-post-deploy-regression)

#### Problem Statement
Pre-merge Pull Request checks validate an isolated feature branch against a mocked or localhost build artifact—they **cannot** prove that the merged `main` commit landed cleanly on production infrastructure. Treating *"PR merged"* as *"verified live"* produces four recurring production failures:
1. **Concurrent-PR `main` Drift:** Two PRs that each passed independently against an older `main` base can silently combine to break branch-coverage floors, TypeScript contracts, or bundle-size budgets once merged together.
2. **Stale Wrapper, Mirror & CDN Propagation Drift:** Cross-repo mirrors, wrapper pages, or aggressive CDN caches silently keep serving an older build SHA even though the source repository's `main` branch merged cleanly.
3. **Broken Deep-Link HTML Fallbacks:** Missing edge rewrites, `404.html` stamping regressions, or misconfigured subpath prefixes cause hard reloads on nested routes (e.g., `/<app>/watch/<id>`) to return raw CDN `404` pages.
4. **Live-Origin Runtime & Layout Regressions:** Production-only CSP headers, CORS restrictions, missing runtime env/config stamps, asset `404`s, blank hydration shells, or horizontal viewport overflow slip past localhost checks and degrade real users silently.

#### Plain-Language Key Terms
* **Canonical Public Origin:** The authoritative public HTTPS URL where end users actually load the deployed application (including any custom domain, subpath mirror, or CDN distribution—never just a staging preview or `localhost`).
* **CDN Propagation Polling:** Repeatedly checking the live origin with bounded backoff (`60–180s`) after a deploy finishes so edge caches have time to invalidate before declaring a SHA mismatch.
* **Deep-Link HTML Fallback:** The edge/CDN rewrite rule that serves the SPA's stamped `index.html` shell when a user navigates directly to or hard-reloads a nested application route.

#### Normative Five-Stage Post-Merge & Post-Deploy Contract (`MUST`)
Merging a Pull Request **MUST NOT** be treated as *"verified live."* Every deployable SPA, interactive demo, or cross-repo mirror **MUST** execute an automated post-merge and post-deploy regression gate covering all five stages below:

1. **Post-Merge `main` Merge-Gate Execution (`MUST`):** Every push/merge to `main` **MUST** re-run the full deterministic CI merge gate (strict typecheck, lint, unit/wire/CDK suites, coverage safety floors, and bundle-size budgets) on the exact resulting `main` commit so concurrent-PR drift or budget creep is caught immediately.
2. **Push-Driven Cross-Repo Mirror Dispatch & All-Canonical-Origin `<origin>/version.json` SHA Parity (`MUST`, `PM-004`):** Whenever a source repository deploys through a secondary mirror or root-domain repository (e.g. `owner/portfolio` → `owner/owner.github.io`), relying solely on throttled `schedule: cron` polling is **PROHIBITED** as the primary sync path (`cron` is permitted only as a backup safety-net). The source `main` deploy workflow **MUST** push-dispatch (`repository_dispatch` via short-lived GitHub App token) the downstream mirror immediately after source validation, and an automated post-deploy job **MUST** poll `<canonical-origin>/version.json` across **every** public canonical origin (both subpath and root mirror where both exist) with concurrency-tolerant retry/backoff (e.g., `>= 240s` / `48 × 5s`) asserting that the reported source commit SHA matches the merged source repository `main` SHA. User-facing SPAs **SHOULD** also surface a non-intrusive **User-Visible Build Provenance UI** (e.g. footer badge or diagnostics drawer reading live `version.json` SHA and timestamp) so humans and live smoke checks can confirm deployed build parity on-page.
3. **Deep-Link HTML Fallback Verification (`MUST`):** The post-deploy workflow **MUST** fetch at least one representative non-root deep-link URL on the canonical public origin and assert a valid HTML SPA shell response (`Content-Type: text/html`, stamped `<meta name="app-base-path">` / root mount container present, and zero raw host `404` error pages).
4. **Live Headless Chromium Smoke & Regression Against the Deployed Public URL (`MUST`):** Once SHA parity passes, CI **MUST** execute an automated headless Chromium smoke and regression suite directly against the canonical public origin asserting:
   * **`0` browser `console.error` messages** and **`0` uncaught `pageerror` exceptions**,
   * **`0` HTTP `>= 400` asset or critical API failures**,
   * **Populated, non-empty DOM hydration**,
   * **`0px` horizontal overflow** paired with the Element-Level Box-Containment Floor ([RFC-005 Section 2.4](../rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends)) across Mobile (`390px`), Tablet (`768px`), and Desktop (`1280px`/`1440px`) viewports, and
   * **Critical interactive & API smoke probes** proving end-to-end production health.
5. **Complete All-Workflow-Run Audit for the Exact Merged SHA (`MUST` — `RFC-001-POST-DEPLOY-REGRESSION` Stage 5):** After merge and deploy, inspect **every** workflow run for the exact merged commit SHA—required and non-required, `push`, `workflow_dispatch`, `issues`, preview, deploy, merge-gate, and ticket-sync workflows—recording each status/conclusion before reporting completion. Do not report *"verified"* from required checks alone, a single green deploy run, or the first successful workflow; triage any `failure`/`timed_out`/unexpected `skipped` run into a linked issue or fix, verify its rerun/rollback, and only then proceed toward `delivery:live-verified` (`PM-009`). Repositories **MUST** also enforce `delete_branch_on_merge=true` plus an active `Protect main` ruleset (`.githooks/pre-push` fallback where needed) across every managed repo including mirrors, audited via `build-once-gov audit-repo-hygiene` (`PM-004`).

```mermaid
flowchart LR
    PR["PR Checks Green (Local dist/ E2E)"] --> MERGE["Merge to main"]
    MERGE --> MAINCI["1. Post-Merge main CI (Typecheck + Coverage + Budgets)"]
    MAINCI --> DEPLOY["Deploy / Mirror Sync to Canonical Origin"]
    DEPLOY --> SHA["2. Poll origin/version.json (Retry until Source SHA Matches)"]
    SHA --> DEEP["3. Deep-Link HTML Fallback (Nested Route -> Stamped Shell)"]
    DEEP --> CHROME["4. Live Chromium Regression (0 Errors/404s, Hydrated DOM, 0px Overflow, Interactive Probes)"]
    CHROME --> ALLRUNS["5. All-Run Audit on Exact SHA (Every workflow, incl. non-required)"]
    ALLRUNS --> LIVE["Verified Live"]
```

---

#### 10.12.5 Deterministic 5-State Ticket Delivery Lifecycle FSM (`MUST` — `RFC-001-DELIVERY-LIFECYCLE-FSM`)

> **Examples & Counter-Examples:** [`RFC-001-DELIVERY-LIFECYCLE-FSM`](../../examples/rfc-001-readability-and-gates.md#rfc-001-delivery-lifecycle-fsm)

##### Plain-Language Problem (For Engineers, Product Designers & QA)
Native `Closes #N` closes an issue the instant a Pull Request merges to `main`. In real multi-repo teams, that creates a credibility gap: a ticket flips to *"Closed / Done"* even while post-merge `main` CI is red, an npm package publish failed, a CDN wrapper mirror is still serving yesterday's build, or the live production URL has a layout/console regression. Meanwhile, asking humans to manually drag Kanban cards drifts within days.

The **Deterministic 5-Phase (5-State) Ticket Delivery Lifecycle FSM** guarantees that any engineer, product designer, QA lead, or AI orchestrator can glance at a single issue badge and know with **100% certainty** whether a change is still in flight, merged-but-not-yet-live, broken post-merge, actively being fixed, or truly **verified live in production**.

> **Orthogonal Model (`MUST`):** There are exactly **5 mutually exclusive lifecycle phases** (one active `delivery:*` label at a time) and **3 orthogonal, SHA-bound verification tiers** (`agentic`, `dev`, `qa`) with configurable stage floors recorded in the Verification Ledger / project fields. Verification tiers **MUST NOT** become separate disjoint `delivery:*` labels/states or extra lifecycle states; "5-phase" and "5-state" refer to the same five lifecycle labels below.

##### The Five Mutually Exclusive `delivery:*` States (`MUST`)
Every tracked work item **MUST** carry **strictly one** active `delivery:*` label at any moment:

| # | State Label | Plain-Language Meaning | Automated Trigger & Issue/Timeline Action |
| :-: | :--- | :--- | :--- |
| **1** | **`delivery:in-progress`** *(pre-merge: **`delivery:pr-checks-running`** → **`delivery:ready-for-review`**)* | *"Work is actively under review in an open PR."* | Initial feature PR opened linking the work item. Atomically strip any prior `delivery:*` label and apply `delivery:in-progress` (or the granular pre-merge states below). |
| **1a** | **`delivery:pr-checks-running`** *(pre-merge)* | *"Local verification passed, pushed remotely, PR opened/updated, remote CI running."* | Entered immediately after local verification passes, branch is pushed, and PR is opened/updated while remote CI checks are still running. **MUST NOT** be reported as Ready for Review while any required remote CI check is pending or running. |
| **1b** | **`delivery:ready-for-review`** *(pre-merge)* | *"All required remote CI checks finished green — ready for human review/merge."* | Entered **only** after all required remote CI checks finish green (`gh pr checks` all passing). Any new push reverts to `delivery:pr-checks-running`. |
| **2** | **`delivery:merged-pending-prod`** | *"Code merged to `main`, NOT yet proven live in prod (or awaiting remaining verification tiers)."* | PR merged to `main`; awaiting post-merge `main` CI, package publish / static deploy, live-origin regression, and any required verification tiers above `agentic`. |
| **3** | **`delivery:verification-failed`** | *"Merged code broke post-merge, publish, live prod, or a verification tier—auto-reopened for action."* | Deterministically entered whenever **any** post-merge gate or verification tier (`agentic`, `dev`, or `qa`) records a failure. **Automatically re-opens the work item** (if auto-closed on merge) and records the failing tier, verifier, workflow run URL, and failure class. |
| **4** | **`delivery:remediating`** | *"A fix PR is actively open to resolve the post-merge failure."* | Automatically entered when a fix PR is opened referencing a `delivery:verification-failed` work item. Merging the fix PR transitions back to `delivery:merged-pending-prod`. |
| **5** | **`delivery:live-verified`** | *"Verified live in production at or above the configured verification floor—safe for Done."* | Terminal **Live-in-Prod** state, stamped **only** when the repository's terminal gate passes **and** the SHA-bound Verification Ledger satisfies `delivery.verification.postProdFloor` (default `'agentic'`, not necessarily all 3 tiers). Auto-closes the work item and records the verified live URL or package version + commit SHA. The Project `Verification` field is an advisory projection; the ledger is the source of truth. |

```mermaid
stateDiagram-v2
    state "delivery:pr-checks-running" as PrChecksRunning
    state "delivery:ready-for-review" as ReadyForReview
    state "delivery:merged-pending-prod" as MergedPendingProd
    state "delivery:verification-failed" as VerificationFailed
    state "delivery:remediating" as Remediating
    state "delivery:live-verified" as LiveVerified

    [*] --> PrChecksRunning: Local verified, pushed, PR opened/updated
    PrChecksRunning --> ReadyForReview: All required remote CI checks green
    ReadyForReview --> PrChecksRunning: New commit pushed
    ReadyForReview --> MergedPendingProd: PR merged to main
    MergedPendingProd --> MergedPendingProd: Partial post-prod tier recorded in ledger
    MergedPendingProd --> LiveVerified: Post-prod verification floor satisfied
    MergedPendingProd --> VerificationFailed: Any gate or tier failed - auto-reopen
    VerificationFailed --> Remediating: Fix PR opened referencing work item
    Remediating --> MergedPendingProd: Fix PR merged to main
    LiveVerified --> VerificationFailed: Scheduled canary live regression - auto-reopen
    LiveVerified --> [*]
```

##### Pre-Merge PR State Separation & Transition Notifications (`MUST`)
Pre-merge PR delivery **MUST** distinguish `delivery:pr-checks-running` (passed local verification + pushed remotely + remote CI running) from `delivery:ready-for-review` (all required remote CI checks finished green and mergeability is `CLEAN` → ready for human review/merge), enforced mechanically via `@build-once-spa/governance` (`ticket-delivery`) and GitHub Actions workflow scaffolds. Agents and CI workflows **MUST notify at every transition** (`PR Opened · Local Verified · Remote CI Running` → `Remote CI Failed` / `Ready for Review · Remote CI Green & Mergeable`) and **MUST only claim a PR is "Ready for Review / Ready to Merge"** once **all** required remote CI checks pass and mergeability is `CLEAN`—never while remote CI checks are still pending or running. (For coarse Project Board projection in §10.12.7, both pre-merge PR states map to `delivery:in-progress` ↔ `In Progress`.)

##### Four Structural Determinism Invariants (`MUST`)
1. **Single-State Mutual Exclusion (`MUST`):** Strictly `1` active `delivery:*` label per work item at any time—never add parallel `delivery:verified-*` labels. Every transition atomically strips all other `delivery:*` labels.
2. **Zero Manual Dragging (`MUST`):** All state transitions are 100% CI/CLI event-driven via `@build-once-spa/governance` (`TaskTrackerAdapter` across GitHub Issues and Jira)—never manually edited on Kanban boards.
3. **Auto-Reopen on Post-Merge Failure (`MUST`):** Entering `delivery:verification-failed` **MUST** automatically re-open the work item if `Closes #N` auto-closed it on merge. Non-terminal lifecycle states (`delivery:in-progress`, `delivery:merged-pending-prod`, `delivery:verification-failed`, `delivery:remediating`) **MUST** remain open; only `delivery:live-verified` closes a work item.
4. **Immutable Timeline Audit Trail (`MUST`):** Every failure, partial verification tier, and terminal transition **MUST** append or upsert verifiable evidence on the work item timeline.

##### Three-Layer PR Policy vs. Tracker Mutation & Reconciliation Boundary (`MUST`)
To keep code merges deterministic without letting transient issue-tracker outages block engineering velocity, CI delivery automation **MUST** separate enforcement into three layers:

1. **Deterministic PR Policy Validation (`Fail-Closed`):** Pure policy checks (ticket linkage, required PR checklist sections, and changeset budgets) **MUST** remain fail-closed (`continue-on-error: false`) and re-run on `pull_request` `edited` events so authors can fix metadata and re-verify immediately.
2. **Synchronous PR-Time Tracker Mutations (`Fail-Open` + Surfaced Warning):** Synchronous PR-time tracker mutations (`ticket-delivery`, `parent-rollup`) **MUST** fail-open (`continue-on-error: true`) while emitting a surfaced `::warning::` annotation and writing failure context to `$GITHUB_STEP_SUMMARY` so transient tracker API, token, or ref errors never block valid code merges.
3. **Scheduled Reconciliation Jobs (`Fail-Closed` Backstop):** Scheduled and post-merge reconciliation jobs (`drift-audit`, `delivery-status-sync`, `priority-score-sync`, `board-upsert`) **MUST** remain fail-closed (`continue-on-error: false`) as the self-healing backstop that alerts loudly if credentials, permissions, or board state drift.

*See also [`RFC-004 Section 3.7`](../rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must) for how this FSM eliminates the **"Hallucinated Done"** failure mode in autonomous AI coding agents.*

---

#### 10.12.6 Tiered Verification Trust Hierarchy (`QA > dev > agentic`) & Ledger (`MUST` / `SHOULD`)

##### Problem Statement
Treating all verification as a single binary boolean conflates three fundamentally different trust levels: an automated CI/agent smoke check (`agentic`), an interactive developer check (`dev`), and an independent QA/product acceptance check (`qa`). Solo OSS repositories need frictionless automated completion, whereas production teams shipping regulated or consumer-facing apps need **all 3 tiers** before promoting to production and again after production deploy before marking a task Done.

> **Orthogonality (`MUST`):** Verification tiers/floors are orthogonal progress state stored in the SHA-bound Verification Ledger and projected advisorily to the Project `Verification` field. They **MUST NOT** be split into disjoint `delivery:*` labels or states; the single-active-delivery-label invariant from §10.12.5 remains absolute. `delivery:live-verified` is stamped when the configured stage floor passes at the verified commit SHA (default `agentic`), not only when all three tiers run. Stage/floor configuration remains opt-in and must match the governance implementation semantics (including `qa`/`all` floor alias dominance).

##### Trust Hierarchy & Gold Standard (`MUST` when Tiered Verification is Enabled)
1. **Canonical Verification Tiers (`QA > dev > agentic`):**

| Rank | Tier | Fidelity Trust | Who Executes It | Primary Strength |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **`agentic`** | Baseline automated | CI workflows, headless E2E, autonomous agents | Fast (`seconds–minutes`), exhaustive regression breadth |
| **2** | **`dev`** | Engineer-verified (`> agentic`) | Author or peer engineer | Code contracts, edge cases, build/runtime fidelity |
| **3** | **`qa`** | Highest trust (`> dev > agentic`) | Dedicated QA, Product Owner, or Designer | Independent end-user workflows, visual craft, cross-device UX |

2. **Two Lifecycle Gates (`pre-prod` & `post-prod`) & Gold Standard:**
   * **`pre-prod` Gate (Promotion to Production):** Evaluates whether a candidate `commitSha` has passed the configured `delivery.verification.preProdFloor` prior to production promotion. Recording a `pre-prod` tier **MUST NOT** transition the work item to `delivery:live-verified` or close it.
   * **`post-prod` Gate (Task Completion / Done):** Evaluates whether the deployed/published production `commitSha` has passed the configured `delivery.verification.postProdFloor` before transitioning to `delivery:live-verified` and closing the work item.
   * **Gold Standard (`floor: 'all'` or `'qa'`):** All **3 tiers** (`agentic` + `dev` + `qa`) are required at `pre-prod` to promote to production, and all **3 tiers** (`agentic` + `dev` + `qa`) are required at `post-prod` to mark a task Done.

3. **Configurable Floor & Backwards Compatibility (`MUST`):**
   * Repositories configure `delivery.verification.floor` (`'agentic' | 'dev' | 'qa' | 'all'`, default **`'agentic'`**) with optional per-stage overrides `preProdFloor` and `postProdFloor` (each inheriting `floor`).
   * **Required Tiers & Trust Dominance (`QA > dev > agentic`):**
     * `floor: 'agentic'` *(default — 100% backwards-compatible)*: satisfied by `'agentic'` (or any higher-trust tier `'dev'` / `'qa'` with `0` failures).
     * `floor: 'dev'`: requires `'agentic'` plus `'dev'` (with `'qa'` permitted to satisfy `'dev'`).
     * `floor: 'qa'` or `'all'` *(Gold Standard)*: requires **all 3 tiers** (`'agentic'`, `'dev'`, `'qa'`).
   * **Single-Label Preservation (`MUST`):** While `post-prod` verification is partially complete (e.g., `agentic` passed, `dev` and `qa` pending), the work item **MUST** remain `OPEN` with strictly one active label: `delivery:merged-pending-prod`.
   * **SHA-Bound Idempotent Verification Ledger (`SHOULD`):** Tier results `(stage, tier, status, commitSha, verifier, recordedAt, evidenceUrl)` are persisted in a single idempotent ledger comment (`<!-- bos-verification-ledger -->`) via `TaskTrackerAdapter.upsertIdempotentComment` (portable across GitHub Markdown and Jira ADF). A new `commitSha` invalidates prior SHA sign-offs for that stage; any tier reporting `fail` transitions immediately to `delivery:verification-failed` and auto-reopens the work item.

#### 10.12.7 Delivery Label ↔ Project Board Status Single-Source Parity (`MUST`)
The single active `delivery:*` label is the **single source of truth** for ticket lifecycle state; every GitHub Projects v2 `Status` column (personal and organization boards alike) is a **projection** that **MUST** mirror it.

| Canonical Ticket State | Required Project Board `Status` |
| :--- | :--- |
| `delivery:in-progress` | `In Progress` |
| `delivery:merged-pending-prod` | `Merged (Pending Prod)` |
| `delivery:verification-failed` | `Verification Failed` |
| `delivery:remediating` | `Remediating` |
| `delivery:live-verified` (closed) | `Live Verified` |
| Open, no `delivery:*` label (pre-delivery backlog) | `Backlog` |
| Closed legacy ticket with no `delivery:*` label | normalized to `delivery:live-verified` ↔ `Live Verified` |

- **Single-source precedence (`MUST`):** Labels, issue open/closed state, and every linked/configured board `Status` **MUST** agree under this mapping. Board status **MUST NOT** be hand-edited independently of the canonical delivery label; conflicts (more than one `delivery:*` label) **MUST** fail safe and be reported rather than guessed.
- **Deterministic reconciliation (`MUST`):** A configurable `reconcile-ticket-status` mechanism (`ticketSync.projectBoard` policy: `projectIds`, `ownerLogins`, `statusMapping`, `backlogStatus`, `normalizeLegacyClosedIssues`, `enforceIssueState`, `parityMode: 'off'|'warn'|'enforce'`) **MUST** reconcile labels, issue state, and all configured board columns after delivery transitions and on a scheduled/manual cadence; resolution precedence is CLI flags > `GOV_PROJECT_IDS`/`GOV_PROJECT_OWNERS` env > config > defaults, and `parityMode: 'enforce'` **MUST** fail the drift gate when unresolved mismatches remain.
- **Goodhart guardrail (`MUST NOT`):** Parity reconciliation **MUST NOT** fabricate `delivery:live-verified` or close work items without terminal verification; it is a projection check, never a substitute for the SHA-bound Verification Ledger (§10.12.6). No new delivery labels, states, boards, or duplicate status taxonomies may be added for parity.

---

#### Quantitative & Qualitative Impact Analysis
*Baseline: observed **60% post-merge/mirror drift** across 5 active repos; conservative 10-engineer org (`$125/hr`, 160 PRs/mo).*

| Dimension | Status Quo (PR-Green-Only + Binary Verification) | With Sections 10.12–10.12.6 (Live Gate + 5-State FSM + Tiered Ledger) | Conservative Delta |
| :--- | :--- | :--- | :--- |
| **Post-Merge / Live-Origin Drift** | **60% observed drift** across 5 active repos | **0% silent drift** via `version.json` SHA + live Chromium gate | **Eliminates silent release drift** |
| **False-"Done" Tickets** | **`8–15%`** closed before prod or human verification | **`0%`** — stays `delivery:merged-pending-prod` until `postProdFloor` passes | **100% trustworthy Done state** |
| **Adoption Flexibility** | One rigid policy breaks either solo OSS speed or enterprise QA rigor | Default `floor: 'agentic'` (`0` friction); opt-in `'dev'` or `'all'` (3-tier Gold Standard) | **Zero-friction graduated adoption** |
| **Engineering Triage Reclaimed** | `85–210 eng-hrs/yr` on stale-mirror & *"is this QA'd live?"* checks | Automated CI state machine + SHA-bound verification ledger | **`$10.6K–$26.2K/yr` reclaimed** |

> **Explicit Trade-Offs & Where *Not* to Adopt:** Disposable `< 2 week` prototypes or private scratch repos should skip full post-deploy browser jobs and leave `delivery.verification.floor` at `'agentic'`. Non-deployed libraries/CLIs/docs are exempt from Stages 2–4 and use their native terminal gate (`publish-packages` or `main` merge gate).

---

## Where to Go Next

- **Progress:** **Chapter 4c complete** (Sections 10.12–10.12.7: Post-Deploy Live Origin Regression Gate, Deterministic 5-State Delivery FSM, Tiered Verification Trust Hierarchy & Delivery Label ↔ Board Status Parity).
- **Navigation:** [**← Previous: Chapter 04b — UI Craft, Onboarding & Data Contracts**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**Next: Chapter 05 — Anti-Patterns & Binary PR Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
