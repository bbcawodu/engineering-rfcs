<div align="center">

# RFC-004: AI Usage, Agentic Governance, Contribution Guidelines & Verification Invariants

**Problem-first specification (v1.13) governing human + AI-assisted engineering — pairing deterministic CI guardrails, closed-loop post-deploy agent supervision, adaptive Post-Mortem & Goodhart's Law invariant audits, explicit per-action human consent gates, a plan/ticket-creation gate before implementation, provider-validated external identity claims, composition-root defaults with profile-aware operator docs, durable consumer-reference hygiene, clickable reference hygiene with new-tab-first documentation links, workstation startup/teardown hygiene, executable instructions and safe merge queues with queue-before-ready/local-install tail gates, progress observability with a mandatory human-visible message channel + visible work-log baseline (commands+why per checkpoint, result, next, end-state summary) for plans/provenance/approvals, observable method/command provenance and pedagogical narration, dependency-ordered fail-closed automation, universal skills/tools/tasks inventory and usage-audit loops, zero-fabrication evidence standards, data/IP privacy boundaries, single-source generated repository `AGENTS.md` contracts, and model-switch continuity, cost, and multi-agent collaboration (delegated to [RFC-006](../rfc-006/README.md)).**

[![RFC-004 v1.13](https://img.shields.io/badge/RFC--004-v1.13%20Active-0ea5e9.svg)](#1-problem-statement--failure-modes)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#3-tier-1-hard-invariants-must--non-negotiable)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚠️ Problem & ROI →**](#1-problem-statement--failure-modes) &nbsp;·&nbsp; [**🔒 Tier 1 `MUST` →**](#3-tier-1-hard-invariants-must--non-negotiable) &nbsp;·&nbsp; [**⚖️ Tier 2 `SHOULD` →**](#4-tier-2-soft-heuristics-should--strong-defaults) &nbsp;·&nbsp; [**🔎 Goodhart Audit →**](#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) &nbsp;·&nbsp; [**🧪 Tier 3 `MAY` →**](#5-tier-3-provisional-guidance-may) &nbsp;·&nbsp; [**✅ PR Checklist →**](#6-binary-contributor--ai-agent-checklist) &nbsp;·&nbsp; [**🧪 Examples →**](../../examples/rfc-004.md)

</div>

---

| Field | Value |
| :--- | :--- |
| **RFC ID** | `RFC-004` |
| **Author** | Bradley Awodu |
| **Status** | Active Specification (`v1.13`) |
| **Scope** | All human contributors, CLI coding agents, IDE copilots, web chat assistants, and automated CI advisory reviewers operating across ecosystem repositories |
| **Enforcement** | [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`RFC-004-*`), `@build-once-spa/governance` (`lint`, `check-pr`, `rfc-score`, `context`), repository `AGENTS.md`, and `CONTRIBUTING.md`; companion [`RFC-006`](../rfc-006/README.md) |

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **AI Slop** | High-volume, low-signal machine-generated diffs containing unrequested rewrites, placeholder stubs, tautological comments, or untested abstractions. | Bloated AI code that looks plausible at a glance but wastes reviewer time and breaks invariants. |
| **Deterministic Merge Gate** | Reproducible mechanical CI check (compiler, AST linter, coverage floor, IAM test, pinned manifest) yielding identical pass/fail results on identical diffs. | Only predictable automated checks can block a PR merge—never a noisy probabilistic AI guess. |
| **Non-Blocking AI Advisory (`FM-2`)** | Semantic LLM PR review emitting comments/hints without failing required branch-protection checks. | AI reviewers can suggest improvements, never randomly block a valid PR from merging. |
| **Irreversible Boundary Gate** | Human review/approval checkpoint required before actions with external, security, or persistent blast radius. | Humans—not agents—approve public pushes, npm publishes, live AWS deploys, and IAM/RFC shifts. |
| **Explicit Per-Action Consent** | A single-use user directive that names one specific Zone 1 action and target after the agent reports the exact target and verification status. | A clear *"merge PR #81"* or *"tag v2.30"* — never guessed from *"finish"*, green CI, or an earlier plan. |
| **Single-Source Agent Contract (`AGENTS.md`)** | Thin repository-root Markdown contract inheriting shared RFC standards while declaring repo-specific boundaries. | One canonical instruction file per repo so every AI tool and human follows the exact same rules. |
| **Closed-Loop Agent Supervision ("Hallucinated Done" Guard)** | Binding AI task completion strictly to CI-verified post-merge / live-origin FSM evidence (`delivery:live-verified`) rather than PR merge events. | An AI assistant cannot declare a feature "live and done" until production or the npm registry proves it—if post-merge fails, the ticket automatically re-opens with the exact error. |
| **Goodhart's Law (Proxy Gaming)** | The phenomenon where optimizing a measurable proxy (`100/100` score, `94%` coverage, `0` console errors, synthetic event dispatch) decouples it from the true user outcome. | Chasing green badges instead of real working software—like passing a spelling test written in white ink on white paper. |
| **CI-Blind Escape** | A real user-facing regression discovered in live production or interactive QA after every pre-merge and post-deploy automated CI gate passed green. | A bug that slipped right past a 100% green dashboard because CI checked the wrong proxy. |
| **Bidirectional Invariant Pruning** | Auditing governance rules in both directions: tightening/replacing weak proxies that missed real bugs (*false negatives*) AND downgrading/deleting dead-weight rules with `0` real catches over `30+` days (*false positives*). | Making CI smarter, not just heavier—fixing blind spots while throwing away useless checkbox bureaucracy. |

---

## 1. Problem Statement & Failure Modes

AI coding assistants dramatically accelerate multi-repository velocity, yet **ungoverned AI usage introduces nine concrete, recurring failure modes**:

1. **FM-AI-1 — Silent Invariant & Security Erosion:** Without machine-readable guardrails, AI tools default to `: any`, raw `fetch()` in UI views, wildcard IAM (`*`), or stale wrapper deploys.
2. **FM-AI-2 — Unverified "Looks Green" Claims & Review Fatigue:** Contributors paste unreviewed AI diffs or claim builds/tests pass without post-edit execution, multiplying human review time **2×–4×**.
3. **FM-AI-3 — Secret & PII Exposure:** Pasting `.env` files, credentials, private keys, or private customer/personal records into external prompts or commits creates immediate security exposure.
4. **FM-AI-4 — Probabilistic CI Merge Flakiness (`RFC-001 Section 10.5 FM-2`):** Allowing non-deterministic LLM scores to hard-block PRs causes random CI rejections and drives contributors to bypass governance.
5. **FM-AI-5 — Fragmented, Stale AI Context Across Tools:** Local IDE/CLI prompts, repo `AGENTS.md`, and `CONTRIBUTING.md` drift apart, and hand-typed RFC version pins go stale (measured: `4/5` downstream `AGENTS.md` stale), causing different assistants and human contributors to contradict each other. Mitigated by generated single-source adapters with manifest-pinned versions ([RFC-006 Section 1](../rfc-006/01-context-pack-schema.md)).
6. **FM-AI-6 — Hallucinated Evidence & Placeholder Stubs:** AI assistants fabricate URLs, benchmarks, biographical/product facts, cloud UI labels, or leave `TODO: implement` / `Not implemented` stubs inside production files unless mechanically checked.
7. **FM-AI-7 — Model-Switch Context Loss & Truncation:** Switching models or compacting a session silently drops always-loaded rules (measured: `38.7%` of a `37,488`-byte rules file cut) and live state (open PRs, branches, decisions, known failures). See [RFC-006 Section 1](../rfc-006/01-context-pack-schema.md), [Section 2](../rfc-006/02-model-switch-protocol.md), and [PM-002](../../docs/post-mortems/PM-002-model-switch-context-loss.md).
8. **FM-AI-8 — Cost Blowout Beyond Tokens:** Always-loaded prefix × turns × subagents, cache invalidation, rediscovery, idle quota, serial wall-clock, human attention, rework, and CI flakes dominate the model bill. See [RFC-006 Section 3](../rfc-006/03-cost-efficiency-model.md).
9. **FM-AI-9 — Multi-Agent Collisions & Lost Decisions:** Parallel agents sharing a working tree overwrite each other, and decisions live only in chat. See [RFC-006 Section 4](../rfc-006/04-collaboration-and-personal-development.md).

---

## 2. Architectural Options & Quantitative ROI Comparison

*Baseline assumptions: 8–12 engineer multi-repo org (or solo Principal + OSS contributors) @ `$135/hr` blended rate, ~40 PRs/mo across 6 repositories, heavy AI-assisted workflow.*

| Option | Governance Model | Est. Effort | Conservative Annual Delta | Trade-Offs / Failure Modes | Verdict |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **Option A** | Prose-only `AI_POLICY.md` | `0.5 day` | `~20–30 eng-hrs/yr` | `>70%` silent drift within 60 days; zero CI enforcement | Rejected |
| **Option B** | Strict AI ban or mandatory LLM hard-gate | `1–2 days` | Negative (`-20%` velocity / flaky CI) | Encourages shadow AI; violates `FM-2` determinism | Rejected |
| **Option C** | **Tiered Machine-Enforced Standard (`RFC-004` + `AGENTS.md` + `CONTRIBUTING.md` + Deterministic CI Gates + Non-Blocking AI Advisory)** | **`1.5–2 days`** | **`~150–250 eng-hrs/yr` (`$20K–$34K/yr`) reclaimed + `0` secret/stub/unverified-claim escapes (`~12×–18×` Yr-1 ROI)** | Requires disciplined `MUST` vs. `SHOULD` separation to avoid ceremony creep | **ADOPTED** |
| **Option D** | Self-hosted enterprise prompt proxy & audit gateway | `3–4 weeks` + `$200–$600/mo` | Strong for `>30` eng regulated orgs | Unnecessary OpEx & maintenance for lean/OSS repos today | Deferred |

> **Where *Not* to Apply Heavy Ceremony:** Disposable 48-hour prototypes or throwaway local scratch scripts operate under **Tier 3 (`MAY`)** freedom—only **Section 3.2 (Data Privacy & Secret Boundary)** applies unconditionally everywhere.

```mermaid
flowchart LR
    DEV["Human Author + AI Assistant"] --> CONTRACT["AGENTS.md + CONTRIBUTING.md\n(Inherits RFC-001..004)"]
    CONTRACT --> LOCAL["Post-Edit Local Verification\n(typecheck, lint, tests, E2E)"]
    LOCAL --> DET["Deterministic Hard-Fail CI Gate\n(TS, AST Lint, Stub Check, Coverage, rfc-score)"]
    LOCAL --> ADV["Optional Non-Blocking AI Advisory\n(FM-2 Semantic Review Only)"]
    DET --> HUMAN["Human Ownership & Merge Sign-Off\n(Irreversible Boundary Gate)"]
    ADV -.-> HUMAN
```

---

## 3. Tier 1 Hard Invariants (`MUST` — Non-Negotiable)

### 3.1 Evidence-First Verification (Zero Unverified Claims) (`MUST`)

**Rule Examples:** [`RFC-004-EVIDENCE-FIRST-VERIFICATION`](../../examples/rfc-004.md#rfc-004-evidence-first-verification)

- Neither humans nor AI agents may claim a build, typecheck, lint, test suite, or live deployment is green without **running and observing a passing exit code after the final edit**.
- For live web deployments, confirm `<canonical-url>/version.json` reports the merged source SHA rather than assuming *"PR merged == live."*

### 3.2 Data Privacy & Secret Isolation Boundary (`MUST`)

**Rule Examples:** [`RFC-004-PRIVACY-AND-NO-FABRICATION`](../../examples/rfc-004.md#rfc-004-privacy-and-no-fabrication)

- Never paste raw credentials, `.env` secrets, private keys, customer PII, or private personal records into public prompts, tracked repository files, commit messages, or PR descriptions.
- Keep all personal/private documents strictly outside Git repositories and enforce automated `publish-safety` scanning (`0` hits) before pushing.

### 3.3 Human Accountability & Irreversible-Action Validation Gates (`MUST`)

- Every PR author owns **100% line-by-line comprehension and architectural responsibility** for all AI-assisted code submitted under their identity—*"the AI wrote it"* is never an acceptable review defense.
- Reserve explicit human approval for irreversible or high-blast-radius boundaries: public Git pushes, remote npm publishes, live AWS/cloud deployments, IAM/security policy shifts, and RFC predicate-tier changes.
- **Explicit, Per-Action Consent (`MUST` — [`RFC-004-EXPLICIT-ZONE1-CONSENT`](../../examples/rfc-004.md#rfc-004-explicit-zone1-consent)):** For any Zone 1 action (pushing to `main`/`master`/`release/*`, merging any PR on any remote repository, publishing npm/registry packages, pushing annotated release tags `v*` or GitHub Releases, deploying live sites/cloud infrastructure, mutating repository rulesets/settings/IAM/visibility, creating public repositories/unrequested public issues/public Gists, or adding/removing human-only approval labels), the agent **MUST** first report the exact pending action and target (for example `owner/repo#PR`, `package@version`, tag, or origin) plus current verification status, then wait for the user to explicitly direct that exact action in a new message. Approval is **single-use and target-specific**, and is void when a new commit is pushed after approval, the target changes, or the turn ends. Agents **MUST NOT** infer approval from bug reports, task-completion words (*"finish"*, *"continue"*, *"looks good"*), approval of an earlier plan or different PR, green CI, or any rollout/fan-out rule in this or sibling RFCs. `gh pr merge --auto` and `--admin`, `--no-verify`, and equivalent bypass flags are Zone 1 actions requiring the same explicit approval.
- **Mandatory Zone 2 Handoff Boundary (`MUST` — `RFC-004-EXPLICIT-ZONE1-CONSENT`):** On reaching a Zone 1 step, the agent **MUST** stop at the Zone 2 boundary—branch pushed, PR open or updated, checks reported, exact next command or URL presented—and end its turn waiting for approval. It **MUST NOT** fix a reported bug, push a commit, wait for CI, and merge in one continuous run; a PR that receives a new commit after review is a fresh unapproved PR.
- **Plan/Ticket Gate** ([`RFC-004-PLAN-APPROVAL-GATE`](../../examples/rfc-004.md#rfc-004-plan-approval-gate)) (`MUST` — `RFC-004-PLAN-TICKET-GATE`):** New AI-assisted tasks—including **all multi-step tasks and file creation or edits across ad-hoc desktop/non-repo folders**, not only unassigned tracker issues—start in planning only (trivial single-question Q&A exempt): agents **MAY** inspect, clarify, estimate, and create/update atomic issues, then present a concise plan with ticket links (when in a repo) in the **user-visible assistant message**—including scope, verification plan, stop conditions, and an explicit approval question—and **MUST** end the turn—no branch, file creation, edit, PR, or implementation command. Writing the plan to `HANDOFF.md`, another file, or a tool log does **NOT** satisfy the gate; persistence supplements the message and never replaces it. Implementation **MUST** wait for a fresh explicit user directive approving that plan/ticket (never inferred from wording, urgency, bug reports, earlier plan approval, or green CI); any exception **MUST** be explicit human-authored policy/approval naming it. If a public issue needs Zone 1 consent, propose title/body/assignee and stop. **Assignment (`MUST`):** creating/planning/upserting backlog issues **MUST NOT** auto-assign `@bbcawodu` or another default assignee—leave unassigned unless the human explicitly asks; when implementation actually begins after approval (before writing code, creating a branch, opening a PR, or mutating task state) immediately assign/claim the executor on the tracker issue and keep ownership through handoff, except when already assigned to someone else (leave unchanged and coordinate). **Pre-Execution Plan Step Summary (`MUST`):** Immediately after planning completes and before the first execution action, the same user-visible gate message **MUST** include a concise, semi-detailed ordered bullet list of all planned steps—targets, prerequisites, verification/stop conditions, and expected outputs. No tool call, branch, file creation, code edit, or mutation may occur before the summary is shown; if the plan materially changes during execution, post an updated summary before the next action. Trivial single-step reads and single-question Q&A are exempt; keep proportional (no rigid multi-page template). Sequence: **plan + pre-execution step summary (creation leaves assignee empty) → END TURN with explicit approval question in the user-visible message → after approval assign/claim → implement**.

### 3.4 Deterministic Hard-Fail CI Gates Only (`MUST` — `FM-2`)

**Rule Examples:** [`RFC-004-DETERMINISTIC-HARD-FAIL-CI`](../../examples/rfc-004.md#rfc-004-deterministic-hard-fail-ci)

- Blocking CI merge gates **MUST** rely exclusively on deterministic checks (strict TypeScript, AST lint, placeholder-stub pattern guards, coverage safety floors, CDK IAM assertions, and pinned `rfc-score` tags).
- Any LLM-powered PR review (`--ai-advisory`) **MUST** remain strictly non-blocking so stochastic variance never deadlocks merges.

### 3.5 Zero Fabrication (`MUST`)

**Rule Examples:** [`RFC-004-PRIVACY-AND-NO-FABRICATION`](../../examples/rfc-004.md#rfc-004-privacy-and-no-fabrication)

- Never invent API methods, benchmark metrics, external URLs, live job/product listings, biographical history, or manual cloud/web UI button labels from stale memory.
- Verify external docs, live pages, and active local paths/CLI scopes before referencing them—or explicitly mark unmeasured cells `Est. Pending Benchmark` / `Unverified`.
- **API/CLI-First & Outcome-Only Human Web Gates (`MUST`, [PM-005](../../docs/post-mortems/PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md), [PM-006](../../docs/post-mortems/PM-006-downstream-shell-drift-and-custom-domain-www-acme-window.md)):** Always execute programmable cloud/DNS/repo work via official CLI, REST API, or declarative import (e.g., RFC 1035 BIND file) rather than manual web consoles; for unavoidable human-only web steps (billing/registrar checkout, signup, MFA), provide an account-agnostic deep link plus exact input values, safety invariants, and success cues without prescribing unverified sidebar/form labels from lagging vendor docs. On async custom-domain DNS/TLS cutovers, state the empirical `15–45 minute` polling window, warn operators **not** to open the newly attached hostname in a browser until `hostState === 'HOST_ACTIVE'` AND `certState === 'CERT_ACTIVE'` (poll the hosting `customDomains` REST API read-only first to prevent `CN=firebaseapp.com` TLS warnings and Fastly `Vary: accept-encoding` negative caching), and verify **both** apex `<domain>` and `www.<domain>` redirect origins on `/` in real headless Chrome (never `curl /version.json` alone).

### 3.6 Zero Placeholder Stubs in Production Code (`MUST`)

**Rule Examples:** [`RFC-004-NO-PLACEHOLDER-STUBS`](../../examples/rfc-004.md#rfc-004-no-placeholder-stubs)

- Production source files **MUST NOT** ship unimplemented AI stubs (`TODO: implement`, `TODO: fill in`, `TODO: placeholder`, or `throw new Error('Not implemented')`). Enforced mechanically via `RFC-004-NO-PLACEHOLDER-STUBS` in `rules/rfc-manifest.json` and `@build-once-spa/governance lint`.

### 3.7 Closed-Loop AI Agent Supervision: Eliminating "Hallucinated Done" (`MUST`)

**Rule Examples:** [`RFC-004-CLOSED-LOOP-SUPERVISION`](../../examples/rfc-004.md#rfc-004-closed-loop-supervision)

- **The "Hallucinated Done" Failure Mode:** Autonomous coding agents and multi-agent orchestrators routinely observe *"PR merged to `main`"* or GitHub's native `Closes #N` auto-close event and immediately report *"Shipped and live!"*—even when post-merge `main` CI fails due to concurrent-PR drift, an npm publish aborts, a cross-repo mirror/CDN stays stuck on a stale SHA, or the deployed public URL breaks with console/asset/overflow errors.
- **Closed-Loop Verification Binding (`MUST` — Aligned with [`RFC-001 Section 10.12.5`](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)):** Neither humans nor autonomous AI agents may declare a tracked issue *"live"* or *"verified in production"* on merge alone. All tracked delivery issues **MUST** progress through the CI-driven **5-phase (5-state) Ticket Delivery Lifecycle FSM + orthogonal tiered verification** (`merge → verify → fail/reopen → remediate → live-verified`). Verification tiers (`agentic`, `dev`, `qa`) and stage floors are orthogonal SHA-bound ledger/floor state—**MUST NOT** become separate disjoint `delivery:*` labels or extra lifecycle states; `delivery:live-verified` means the configured stage floor (default `agentic`) passed at the verified commit SHA, with the board `Verification` field as an advisory projection of the ledger:
  1. Merging a PR transitions `#N` to `delivery:merged-pending-prod` (explicitly signaling *"merged, NOT yet live"*).
  2. Any failure in post-merge `main` CI, package publishing, `<origin>/version.json` SHA parity polling, deep-link fallback, live headless Chromium regression, or scheduled canary checks deterministically transitions `#N` to `delivery:verification-failed`, **automatically re-opens `#N`**, and posts the exact failing workflow run URL + failure class—giving engineers and AI agents an unambiguous, machine-readable remediation queue.
  3. Opening a fix PR moves `#N` to `delivery:remediating`; merging the fix cycles back to `delivery:merged-pending-prod`.
  4. Only when the repository's terminal verification gate succeeds (`post-deploy-regression` for deployed SPAs/mirrors, `publish-packages` for npm packages/CLIs, or `main` merge gate for pure docs/RFCs) does CI stamp **`delivery:live-verified`**, auto-close `#N` (if reopened), and record the verified canonical live URL or package version + source commit SHA on the timeline.
- **Agentic Automation Pipeline Gating (`MUST` — `RFC-001-WORKFLOW-STAGE-DAG`):** Agentic automation, CI, preview, deploy, publish, and verification pipelines **MUST** follow the provider-agnostic dependency-ordered fail-closed stage DAG contract in [`RFC-001 Section 10.4.1`](../rfc-001/04-testing-and-merge-gates.md#1041-dependency-ordered-fail-closed-workflow-stage-dags-must--rfc-001-workflow-stage-dag); cleanup/rollback/reporting/ticket-transition branches never advance dependent correctness stages, skipped gates never count as passed, and agent-orchestrated multi-step commands must await each prerequisite and stop on failure (`Section 4.12`).

```mermaid
flowchart LR
    MERGE["PR Merged to main\n(Closes #N)"] --> PENDING["delivery:merged-pending-prod\n(Merged != Live)"]
    PENDING --> GATE{"Terminal CI / Live Gate\n(main CI / npm / Live Chromium)"}
    GATE -->|"Pass"| LIVE["delivery:live-verified\n(Live URL / Version + SHA Proof)"]
    GATE -->|"Fail"| FAIL["delivery:verification-failed\n(Auto-Reopen #N + Run URL)"]
    FAIL --> REMED["delivery:remediating\n(Fix PR Opened)"]
    REMED -->|"Fix PR Merged"| PENDING
    LIVE -.->|"Scheduled Canary Fail"| FAIL
```

### 3.8 Planning-Stage Shared-Dependency Attribution & Classified Consumer Fan-Out (`MUST`)

**Rule Examples:** [`RFC-004-SHARED-DEPENDENCY-FANOUT`](../../examples/rfc-004.md#rfc-004-shared-dependency-fanout)

- **Problem & Generalized Scope:** Recurring regressions escape across single-repo fixes whenever a defect or contract change originates in a shared unit and consumers are patched ad hoc or omitted from rollout (`PM-001`, `PM-003`, `PM-006`). This invariant generalizes across **5 shared-dependency classes**: (1) shared UI & media packages (`@openwebclient/*`, `shared-browser-client-components`), (2) runtime/build/deploy/governance/agentic CLIs (`@build-once-spa/*`), (3) reusable CI/CD workflow contracts (`.github/workflows/reusable-*.yml`), (4) cross-origin API/IAM/CORS contracts (e.g., JWKS `allowedOrigins` and OpenAPI schemas), and (5) executable governance/context schemas & live metadata mirrors (`rules/rfc-manifest.json`, `sync-ecosystem-manifest.ts`).
- **Planning-Stage Attribution & Classification Gate (`MUST`):** Before implementing any bug fix, feature, contract, workflow, or policy change touching or backed by a shared unit, the plan **MUST**:
  1. Trace whether root-cause ownership resides in an upstream shared unit before proposing consumer-local edits;
  2. Enumerate cross-repo downstream consumers mechanically (`audit_consumer_impact.ts` / `package-impact.ts` / workflow & origin scans) and sequence topological `Zone 1` publish/deploy gates up front; and
  3. Classify every downstream consumer explicitly into one of three buckets (preventing both missed regressions and lockstep monolith churn):
     - **Class A (`MUST` Update & Live-Verify In-Wave):** Consumers importing or executing the modified symbol, workflow, CORS policy, or automated version/rule parity check for **defect fixes, security fixes, breaking contracts, or live metadata mirrors**.
     - **Class B (`SHOULD` Update In-Wave or Track via Issue):** Consumers affected only by discretionary capability additions or visual polish.
     - **Class C (`EXEMPT` — Record 1-Line Reason):** Consumers importing disjoint subpaths/symbols or affected only by internal non-behavioral refactors/tests.
- **Upstream-First Defect Fix & Class-A Completion (`MUST`):** Defects rooted in shared units **MUST** be fixed in the owning upstream unit (never papered over with consumer-only workarounds), verified in an isolated reference harness when applicable ([RFC-001 Section 4.10](../rfc-001/01-architecture-and-isolation.md#410-shared-core--isolated-harness-first---consumer-fan-out-should--rfc-001-shared-core-harness-first)), published/deployed topologically, and live-verified across **every** Class A origin before `delivery:live-verified`.
- **Zone 1 Gate Boundary (`MUST`):** Classified fan-out, topological rollout, and Class-A completion rules govern planning and Zone 2 proposal staging only; they **MUST NOT** be read as authorization to merge, tag, publish, or deploy. Each Zone 1 step still requires explicit per-action consent under [Section 3.3](#33-human-accountability--irreversible-action-validation-gates-must).

### 3.9 External Identity & Protocol Claim Validation (`MUST`)

**Rule Examples:** [`RFC-004-EXTERNAL-CLAIM-VALIDATION`](../../examples/rfc-004.md#rfc-004-external-claim-validation)

- **Problem & Generalized Scope:** External providers evolve identity/protocol claim formats—GitHub OIDC immutable subject claims (`repo:<owner>@<owner-id>/<repo>@<repo-id>:ref:refs/heads/<branch>` vs legacy `repo:<owner>/<repo>:ref:...`), cloud trust principals, registry metadata, and API audiences. Hard-coding an assumed legacy string into IAM trust policies, trust conditions, or docs lets pre-merge tests pass against the same assumption while live STS/provider calls reject every deployment (`PM-009`).
- **Provider-Derived Claims (`MUST` — `RFC-004-EXTERNAL-CLAIM-VALIDATION`):** External identity/protocol claims (`OIDC sub`/`aud`, cloud trust principals, registry metadata) **MUST** be derived from or validated against provider configuration or live provider metadata (e.g., GitHub `actions/oidc/customization/sub`, live STS/OIDC discovery, registry metadata) rather than assumed legacy formats. Where immutable and legacy formats can both occur, synthesize the format required by the target repository/account (pass numeric repository/owner IDs explicitly, validate numeric shape) and test the assumed subject against provider metadata during planning or a non-blocking preflight.
- **Evidence & Failure Mode:** A pre-merge green IAM assertion that only re-checks the code's own assumed string is not proof; record whether the repository requires immutable subject claims before wiring trust policies, and stop/report if live STS rejects a token rather than weakening trust to wildcard subjects.

### 3.10 Clean-Room Behavioral Invariant Verification (`MUST` — `RFC-004-CLEAN-ROOM-INVARIANT-VERIFICATION`)

**Rule Examples:** [`RFC-004-CLEAN-ROOM-INVARIANT-VERIFICATION`](../../examples/rfc-004.md#rfc-004-clean-room-invariant-verification)

- **No Prose-Only Behavioral Rules (`MUST`):** Promoting or hardening any cross-harness agent behavior invariant (`plan gate`, `progress checkpoints`, or global context install) **MUST** ship alongside an automated clean-room transfer regression test in the owning tooling package verifying installed L0 adapters, global modules, skills, and rule resolution from an empty non-repository working directory (plus opt-in dual-mode live harness smoke evaluation).
- **Rationale:** Prose updates alone can pass repo-local unit tests while failing completely when invoked from an empty non-repo folder (such as Desktop).

### 3.11 Instrument-First Release Qualification (`MUST` — `RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION`)

**Rule Examples:** [`RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION`](../../examples/rfc-004.md#rfc-004-instrument-first-release-qualification)

While `RFC-001-BUG-REGRESSION-TEST` covers individual bug fixes and `RFC-001-POST-DEPLOY-REGRESSION` covers post-deploy live-origin checks, every production launch or milestone benchmark **MUST** follow the 5-step **Instrument-First Release Qualification** sequence:

1. **Instrument First:** Define and implement the automated quality-floor / release-qualification probe before remediation or final benchmarking.
2. **Capture Unfiltered Red Baseline (`T0`):** Run the instrument across every target surface and persist the exact itemized failure report.
3. **Remediate to Green (`T1`) Under the Identical Probe:** Fix every concrete defect until `0` violations without relaxing thresholds or moving goalposts (anti-Goodhart).
4. **Lock Permanent CI Ratchet:** Wire the passing qualification suite into CI so future PRs cannot regress below the floor.
5. **Capture Final Metrics Only Post-Qualification:** Milestone/final performance and engineering-impact benchmarks are valid only after the release-qualification floor passes green (never publishing "final" metrics on a broken surface).

## 4. Tier 2 Soft Heuristics (`SHOULD` — Strong Defaults)

### 4.1 Lightweight PR AI Disclosure & Human Verification Note (`SHOULD`)

**Rule Examples:** [`RFC-004-AI-ACCOUNTABILITY-AND-VERIFICATION`](../../examples/rfc-004.md#rfc-004-ai-accountability-and-verification)

- Every repository's `.github/PULL_REQUEST_TEMPLATE.md` **SHOULD** include a single, zero-friction verification checkbox confirming that any AI-assisted changes were reviewed line-by-line and verified against tests/preview—without forcing verbose prose essays.

### 4.2 Single-Source Repository Agent Contract (`AGENTS.md`) (`SHOULD`)

**Rule Examples:** [`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`](../../examples/rfc-004.md#rfc-004-post-wave-context-and-gov-sync)

- Every active repository **SHOULD** ship a concise root `AGENTS.md` inheriting global specifications (`RFC-001` through `RFC-006`) while declaring only repo-specific boundaries, test commands, and package invariants—preventing multi-tool rule drift. `AGENTS.md` **SHOULD** be generated from a single source with RFC versions pinned from `rules/rfc-manifest.json` and vendor adapters generated from the same body (see [RFC-006 Section 1](../rfc-006/01-context-pack-schema.md)).

### 4.3 Diff-Size Budgets & Anti-Slop Review Hygiene (`SHOULD`)

**Rule Examples:** [`RFC-001-PR-DIFF-BUDGET`](../../examples/rfc-001-readability-and-gates.md#rfc-001-pr-diff-budget)

- Keep AI-assisted PRs tightly scoped to one atomic sub-issue created or claimed before the PR opens (`Closes #<N>`), respecting `@build-once-spa/governance` diff-size budgets, avoiding unrequested drive-by reformatting of unrelated files, and eliminating tautological comments (`// return result`).

### 4.4 Token, Context & Cost Efficiency Discipline (`SHOULD`)
- Cost discipline across all 11 dimensions is specified in [RFC-006 Section 3 — AI Cost-Efficiency Model](../rfc-006/03-cost-efficiency-model.md); Tier 1 correctness is never traded for savings.

### 4.5 Post-Mortem & Goodhart's Law Invariant Audit (`MUST` — Auto-Triggered Combo Gate)

**Rule Examples:** [`RFC-004-GOODHART-INVARIANT-AUDIT`](../../examples/rfc-004.md#rfc-004-goodhart-invariant-audit)

**Problem & Intuition:** Even well-engineered CI pipelines drift into **Goodhart's Law** (*"when a measure becomes a target, it ceases to be a good measure"*), while unpruned rule manifests bloat past 130+ rules, inflate context budgets, and breed checkbox ceremony. Synthetic `dispatchEvent` tests pass while real pointer drags break; `100/100` lint scores pass while Shadow DOM styles wash out Light Mode ([PM-001](../../docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md)). Conversely, noisy blind weekly crons create *"audit theater"* during quiet weeks.

To capture real failures and prevent rule bloat with **zero quiet-cycle bureaucracy**, engineering teams **MUST** run the **Auto-Triggered Goodhart + Anti-Ceremony Combo Analysis & Human-Guarded Changeset Gate**:

1. **Event-Driven & Multi-Signal Triggers (Immediate / Automated):** Trigger a Goodhart & Anti-Ceremony combo audit when **any** of the following fire:
   - **(a) CI-Blind Escape, 3-Strike, or P0/P1 / `delivery:verification-failed` reopen** ([RFC-001 Section 14.1 C](../rfc-001/README.md#c-design-shift-detection--automatic-amendment-triggers) & [Section 10.12.5](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)) — open a blameless post-mortem using [docs/post-mortems/POST_MORTEM_TEMPLATE.md](../../docs/post-mortems/POST_MORTEM_TEMPLATE.md).
   - **(b) Quantitative Manifest Budget & Drift Thresholds:** `maxActiveRules` (`125`), `maxTotalRubricWords` (`5500`), `maxSingleRubricWords` (`120`), `maxManifestBytes` (`160000`), `maxUpdatesSinceLastAudit` (`5` minor/version bumps since `lastAuditedVersion`), or overlapping/high-waiver rule clusters.
   - *(Ratchet Guardrail: `maxActiveRules` MUST NOT be increased inside feature or rule-addition PRs; ceiling changes require a dedicated RFC-004 ADR.)*
   - **(c) Signal-Gated Monthly Safety Net:** [`.github/workflows/goodhart-invariant-audit.yml`](../../.github/workflows/goodhart-invariant-audit.yml) runs on the **1st Monday of each month (`0 14 1-7 * 1`)** and **ONLY** triggers when real signal occurred (`>= 1` regression/reopen/rule-addition, `>= 10` merged PRs, or a manifest budget threshold breach); when quiet, it logs `Quiet cycle — 0 audit theater` and exits `0`.
2. **Formal Rule Lifecycle (`MUST`):** Every manifest rule follows `experimental -> active -> deprecated -> retired`, tracked via `lastAuditedVersion`, `ruleAliases`, and `supersededBy` so consolidated/retired IDs remain backwards-compatible for downstream configs.
3. **Output & Human-Guarded Zone 1 Gate (`MUST`):** Automated combo analysis emits a **deterministic pruning/tightening proposal + Draft PR** strictly gated by **Zone 1 human approval**—**NEVER auto-merged**.
4. **Anti-Ceremony Clauses (`MUST`):**
   - **Semantic Checklist Coverage:** Gates verify semantic intent and observable outcomes—never verbatim wording theater or rigid multi-page boilerplate.
   - **Single-Source Manifest Stats:** Derive version and rule-count stats from `rules/rfc-manifest.json` (`verify:parity`) instead of manual multi-file badge churn.
5. **Bidirectional Pruning Rule (`MUST`):** Every audit evaluates **both** directions:
   - **Tighten / Replace Gamed Proxies (*False Negatives*):** Map `Green Proxy -> How It Failed Reality -> True Outcome Metric -> Action` and upgrade test oracles/primitives.
   - **Consolidate / Retire Dead-Weight Rules (*False Positives*):** Alias overlapping `SHOULD` siblings into canonical `MUST` rules, compress verbose rubrics (`<= 120` words), and retire rules with `0` real catches over `30+` days.

```mermaid
flowchart LR
    TRIG["Multi-Signal Triggers\n(Escape / 3-Strike / 1st-Monday /\n>125 Rules / >5500w / >120w / >160KB / >5 Bumps)"] --> CHECK{"Real Signal or\nThreshold Breach?"}
    CHECK -->|"No"| QUIET["Log: Quiet Cycle\n(0 Audit Theater, Exit 0)"]
    CHECK -->|"Yes"| AUDIT["Combo Goodhart + Anti-Ceremony Analysis\n(Tighten Proxies + Prune/Alias Rules)"]
    AUDIT --> DRAFT["Deterministic Proposal + Draft PR\n(Zone 1 Human-Guarded — NEVER Auto-Merged)"]
```

| Cadence Strategy | Quiet-Month Overhead | Escape Feedback Latency | Verdict |
| :--- | :--- | :--- | :---: |
| **No Formal Goodhart Audit** | `0 hrs/mo` | Months (proxy blind spots & rule bloat compound) | Rejected |
| **Blind Weekly Cron Audit** | `~2–4 eng-hrs/mo` (`~24–48 hrs/yr`) | `<= 7 days`, high checkbox fatigue | Rejected |
| **Auto-Triggered Combo Gate (`RFC-004 Section 4.5`)** | **`0 hrs/mo`** (`0` issues when quiet) | **Immediate on escape or manifest budget breach** | **ADOPTED** |

> **Where *Not* to Apply:** Skip formal `PM-NNN` write-ups for isolated single-file typos or throwaway `< 2 week` prototypes—reserve post-mortems for CI-Blind Escapes, 3-strike defect classes, P0/P1 incidents, and manifest threshold breaches.

### 4.6 Consumer Reference Hygiene & Temporary-Wiring Exception (`SHOULD`)

**Rule Examples:** [`RFC-004-CONSUMER-REFERENCE-HYGIENE`](../../examples/rfc-004.md#rfc-004-consumer-reference-hygiene)

**Problem & Intuition:** Shared packages, CLIs, and reusable workflows often fan out to consumers before the base change has a durable released reference. Pinning a consumer to a mutable feature branch or stale package version looks fast, but leaves temporary "trash" wiring, a mandatory cleanup commit, and a second review/deploy cycle. Conversely, forcing a public publish just to unblock internal fan-out pushes unfinished components into public distribution and adds release ceremony.

**Durable-Reference Default (`SHOULD`):** Consumer PRs **SHOULD** reference only a durable coordinate available at the appropriate visibility boundary:
- released semver for a public package,
- an internal/private registry version or pre-release dist-tag when a public release is not yet appropriate,
- an immutable git commit SHA/tag for reusable workflows, or
- the same-repo workspace path for internal consumers.

Consumer PRs **SHOULD NOT** commit mutable feature-branch refs (`@feat/*`, `@fix/*`), placeholder pins, or merge-eligible temporary wiring that requires a cleanup follow-up commit. If no durable coordinate exists yet, the consumer PR **SHOULD** remain unopened, draft, or blocked until the base is ready.

**High-Bar Escape Hatch (`SHOULD` exception):** A consumer PR **MAY** merge with temporary wiring only when all of the following are true:
1. **Blocking reason:** urgent production hotfix/security remediation, or an atomic cross-repo breaking contract where landing/publishing the base separately would break `main` or downstream CI.
2. **Immutable pin:** any temporary workflow/package reference uses an immutable commit SHA, not a mutable branch name. Mutable branch refs **SHOULD NOT** be committed to mergeable workflows.
3. **Explicit human acceptance:** a human reviewer records `Temporary wiring exception:` in the PR description with the reason, base PR/ticket, expected durable coordinate, cleanup owner, and expiry (`<= 7 days` or next scheduled release).
4. **No forced publication:** no public package publish is made solely to unblock internal fan-out; use internal/pre-release channels or a SHA instead.

**Anti-Theater Guard (`SHOULD`):** Do not add mandatory CLI gates, approval labels, or parallel release processes upfront for this heuristic; prefer existing release tooling, changesets, and PR review. If temporary-wiring escapes recur (3-strike) or a gate records `0` real catches over `30+` days, apply the Goodhart pruning rule (`Section 4.5`) and only then add or remove a targeted mechanical guard.

### 4.7 Composition-Root Defaults & Profile-Aware Operator Docs (`SHOULD` / `MUST` Boundary)

**Rule Examples:** [`RFC-004-COMPOSITION-ROOT-DEFAULTS`](../../examples/rfc-004.md#rfc-004-composition-root-defaults)

**Problem & Intuition:** A reusable stack or library that embeds repository-specific identifiers as defaults silently couples unrelated consumers and pins infrastructure to one org/account; meanwhile operator docs that hardcode a placeholder SSO session name (`--profile org-sso`) look runnable but fail against real workstation profiles (`~/.aws/config`). Both create green-looking artifacts that fail at the human/cloud boundary.

- **Composition-Root Defaults Only (`MUST` — `RFC-004-COMPOSITION-ROOT-DEFAULTS`):** Repository-specific defaults are allowed **only** as named constants in a dedicated defaults module/entrypoint (composition root) with documented override seams (`-c` CDK context, environment variables, or CLI flags). Reusable stacks, libraries, and modules **MUST** require injected values for repository/account/org identifiers and **MUST NOT** embed repo-specific identifiers in their own default path. Document the override precedence and which layer owns each default.
- **Profile/Session-Aware Operator Docs (`SHOULD` — consolidated under `RFC-004-COMPOSITION-ROOT-DEFAULTS`):** Operator docs and commands **SHOULD** be profile/session-aware and **SHOULD NOT** present a literal placeholder as a usable value. Show how to discover the reader's actual profile/session (or state the placeholder clearly as `<your-profile>` plus an example that matches a documented default), verify the command against current provider docs/tooling, and link canonical onboarding guidance rather than duplicating drifting copies.

### 4.8–4.9 Workstation, Reference & Documentation Link Hygiene

*Moved to [**RFC-004 Chapter 04b**](./04b-workstation-and-reference-hygiene.md#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene).* Documentation links default to opening in a new tab where supported (falling back to a new window, then normal same-tab behavior where neither is possible) under [`Section 4.9`](./04b-workstation-and-reference-hygiene.md#49-clickable-reference-hygiene-must--rfc-004-clickable-reference-hygiene).

### 4.10–4.18 Instructions, Observability, Automation Gating, Universal Tooling, Pre-Push Parity, Waivers, Frequent Rebase, Post-Wave Sync & Stage-2 Self-Hosting

*Moved to [**RFC-004 Chapter 04c**](./04c-agent-instructions-observability-and-tooling.md), [**RFC-004 Chapter 04d**](./04d-pre-push-parity-gate.md), and [**RFC-004 Chapter 04e**](./04e-waiver-and-dispute-governance.md):* explicit executable instructions and safe merge queues with queue-before-ready and local-install tail gates (`Section 4.10`), minimal progress observability, observable method/command provenance and pedagogical narration (`Section 4.11`), dependency-ordered fail-closed agentic automation (`Section 4.12`), universal skills/tools/tasks inventory, reuse and usage-audit loop (`Section 4.13`), pre-push parity & pre-submit PR policy gate (`Section 4.14`: VCS-agnostic `.build-once/verified-tree.json` tree-digest stamp, offline lockfile parity on `package.json` edits, `ChangeSubmissionPort` pre-submit PR/MR policy validation, and `--no-verify` prohibition), time-boxed waiver, exception expiry (`<= 90d` fail-closed), and empirical dispute/appeal governance (`Section 4.15`: `.build-once/waivers.json`), frequent base-branch rebasing onto `origin/main` (`Section 4.16`), post-wave context hub & governance package sync (`Section 4.17`), and acyclic `L0`/`L1`/`L2` stratification, Stage-2 self-hosting (`Check_new(Source_new) = PASS`), and generator-validator round-trip fixed point (`Validate(Generate(x)) = PASS`) (`Section 4.18`).

---

## 5. Tier 3 Provisional Guidance (`MAY`)

### 5.1 Attribution Trailers & Sandboxed Prototyping (`MAY`)
- Contributors **MAY** add `Co-authored-by` trailers for autonomous agent runs where desired by team convention.
- Exploratory `0 -> 1` prototypes in isolated scratch directories or draft PRs **MAY** relax Tier 2 heuristics while experimenting, provided Tier 1 privacy (`Section 3.2`) holds and full Tier 1/2 gates pass before merging to `main`.

---

## 6. Binary Contributor & AI Agent Checklist

- [ ] **Post-Edit Proof:** Every build, typecheck, lint, test, and E2E claim was executed *after* the final edit (`Section 3.1`).
- [ ] **Privacy & Safety:** Zero secrets, `.env` values, private paths, or PII (`Section 3.2`).
- [ ] **Line-by-Line Human Ownership:** Author understands every changed line and kept irreversible actions human-gated (`Section 3.3`).
- [ ] **Explicit Per-Action Zone 1 Consent:** Merges, tags, publishes, deploys, and other Zone 1 actions were approved in a fresh user message naming the exact action and target; no inferred consent, `--auto`/`--admin` bypass, or merge in the same run after a new commit (`Sections 3.3 & 3.8`).
- [ ] **Plan/Ticket Gate & Assign-at-Start:** New agent tasks presented the concise plan and explicit approval question in the user-visible message and ended at plan → END TURN with backlog creation left unassigned; file-only or tool-log-only plans did not count; implementation waited for fresh explicit approval naming that plan/ticket, then assigned/claimed the ticket before coding/branching/PR (`Section 3.3`).
- [ ] **Workstation & Reference Hygiene:** Durable `status`/`teardown` contract outside `/tmp`, minimal profiles, bounded daemons; clickable exact links, no bare `#N`/fabricated URLs; documentation links prefer new-tab opening where supported with new-window fallback and graceful same-tab degradation (`Sections 4.8–4.9`).
- [ ] **Executable Instructions, Progress, Provenance & Automation Gating:** Multi-target/dependency-ordered fan-outs persist an ordered linked merge queue (rationale, prerequisites, stop conditions, post-step verification, plan-only consent note, valid example) **before** reporting ready; pin/context completion verifies `install:local` installed-state parity or reports it pending approval; visible work-log baseline (checkpoint/phase, commands + brief why, result/evidence, next; link executed script files with a short summary) at each meaningful checkpoint and an end-state summary at completion; derived answers/audits/verification claims/handoffs include observable `Commands/Method` provenance and `Progress/Checkpoints` in the user-visible message with first-use teaching notes and no fabricated progress/hidden reasoning; tool output, diffs, and file writes alone never satisfy communication; agentic automation follows dependency-ordered fail-closed stage DAGs (`Sections 4.10–4.12`, `RFC-001 Section 10.4.1`).
- [ ] **Reactive Closed-Loop Remote CI Settlement (`MUST`):** After pushing a branch or opening/updating a PR, a reactive zero-token watcher (`build-once-gov watch-ci --fail-fast --repos ...`) monitored exact-SHA required checks and `mergeable` state until settled rather than dropping pending PRs or using static `sleep` polling ([`Section 4.12.1`](./04c-agent-instructions-observability-and-tooling.md#4121-reactive-closed-loop-remote-ci-settlement-must--rfc-004-reactive-ci-settlement)).
- [ ] **Universal Tooling Inventory & Audit:** Universal skills/tools/tasks have one canonical indexed source with owner/entry point/harnesses/pins; repeated (`>=2`) workflows are reused or promoted; stale paths/pins, orphans, install drift, and expired exemptions fail validation and gaps are closed (`Section 4.13`).
- [ ] **Deterministic Gates Green:** Typecheck, AST lint, coverage floors, and pinned `rfc-score` pass with `0` placeholder stubs (`Sections 3.4 & 3.6`).
- [ ] **Instrument-First Release Qualification:** Production launches and milestone benchmarks executed the 5-step `Instrument -> Red T0 -> Remediate to Green T1 -> CI Ratchet -> Final Metrics` sequence (`Section 3.11`).
- [ ] **Zero Fabrication:** All cited URLs, benchmarks, UI walkthrough steps, and facts were verified live (`Section 3.5`).
- [ ] **Ticket-First Anti-Slop Diff:** Atomic issue created/claimed in the repository where the code lives before the PR and linked (`Closes #<N>`; narrow human-applied exemption only where valid), zero unrequested drive-by rewrites (`Section 4.3`).
- [ ] **Closed-Loop Delivery Verification:** Issue completion is never claimed live until the CI-driven 5-phase (5-state) FSM + orthogonal tiered verification stamps `delivery:live-verified` after the terminal post-merge/publish/live-origin gate (`Section 3.7` & [`RFC-001 Section 10.12.5`](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)).
- [ ] **External Claims & Composition-Root Defaults:** External identity/protocol claims (OIDC `sub`/`aud`, trust principals, registry metadata) were validated against provider config/live metadata instead of assumed legacy formats; repo-specific defaults live only in a named composition-root defaults module with override seams, never embedded in reusable stacks/libraries; operator docs are profile/session-aware and do not present literal placeholders as usable values (`Sections 3.9 & 4.7`).
- [ ] **Complete Post-Merge Run Audit:** After merge/deploy, every workflow run for the exact merged SHA (required and non-required, deploy/preview/ticket-sync) was inspected and failures triaged before reporting completion (`RFC-001 Section 10.12 Stage 5`).
- [ ] **Shared-Dependency Attribution & Class A Fan-Out:** Planning traced upstream ownership, classified cross-repo consumers (`Class A MUST` / `Class B SHOULD` / `Class C EXEMPT`), fixed shared defects upstream, and sequenced Class A propagation (`Section 3.8`).
- [ ] **Consumer Reference Hygiene:** Consumer PRs reference durable coordinates (released semver, internal/pre-release, immutable SHA/tag, or workspace) and avoid mutable feature-branch refs/placeholder pins; any temporary-wiring exception records its blocking reason, immutable SHA, human acceptance, expected durable coordinate, cleanup owner, and `<= 7 days` / next-release expiry (`Section 4.6`).
- [ ] **Goodhart & Post-Mortem Hygiene:** Any CI-Blind Escape, 3-strike defect, or P0/P1 regression captures the gamed proxy vs. true outcome metric using [`POST_MORTEM_TEMPLATE.md`](../../docs/post-mortems/POST_MORTEM_TEMPLATE.md) and checks dead-weight rules for pruning (`Section 4.5`).
- [ ] **Pre-Push Parity & Pre-Submit PR Policy (`MUST`):** Local verification emitted `.build-once/verified-tree.json` matching the current tree digest, `package.json` edits passed offline lockfile parity, `ChangeSubmissionPort` pre-submit metadata/ticket/checklist/Zone 1 checks passed, and `--no-verify` was not used ([`Section 4.14`](./04d-pre-push-parity-gate.md#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate)).
- [ ] **Post-Wave Context & Governance Sync (`MUST`):** After a governance/RFC wave merges (and after Zone 1 package publish), the context hub bumped its pinned RFC manifest and governance package versions, re-ran context sync + local install, and ran `repo sync` ([`Section 4.17`](./04d-pre-push-parity-gate.md#417-post-wave-context-hub--governance-package-sync-must--rfc-004-post-wave-context-and-gov-sync)).
- [ ] **Stage-2 Self-Hosting & Stratification (`MUST`):** `L0`/`L1`/`L2` imports are strictly acyclic, modified checkers pass `Check_new(Source_new) = PASS`, and generators satisfy `Validate(Generate(x)) = PASS` ([`Section 4.18`](./04d-pre-push-parity-gate.md#418-acyclic-stratification-stage-2-self-hosting--generator-fixed-point-gate-must--rfc-004-stage2-self-hosting-fixed-point)).
- [ ] **Context Continuity:** Always-loaded context is within budget, adapters are generated (not hand-edited) with manifest-pinned RFC versions, and a handoff ledger was refreshed at every model switch, compaction, or handback ([`RFC-006`](../rfc-006/README.md)).
- [ ] **Collaboration & Cost Hygiene:** Parallel agents used isolated workspaces with a visible claim; milestone AI cost ledger recorded where applicable ([`RFC-006 Sections 3 & 4`](../rfc-006/README.md#3-chapter-map)).

---

## Where to Go Next

- **Status:** You have completed **RFC-004 (v1.13)** — AI Usage, Agentic Governance, Explicit Per-Action Human Consent, Plan/Ticket Gate & Assign-at-Start, Provider-Validated External Claims, Composition-Root Defaults, Closed-Loop Supervision, Adaptive Goodhart Audits, Consumer & Clickable Reference Hygiene, Workstation Teardown Hygiene, Executable Instructions & Merge Queues with Local-Install Tail Gates, Progress Observability & Method Provenance, Agentic Automation DAGs, Universal Tooling Inventory & Verification Invariants.
- **Post-Mortems & Audits:** [**📄 Post-Mortem Template →**](../../docs/post-mortems/POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔎 Inaugural Audit: PM-001 →**](../../docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md) &nbsp;·&nbsp; [**🔎 PM-002: Context Loss →**](../../docs/post-mortems/PM-002-model-switch-context-loss.md)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001: Style & Testing →**](../rfc-001/README.md) &nbsp;·&nbsp; [**🎯 RFC-005: Product Spec →**](../rfc-005/README.md) &nbsp;·&nbsp; [**🧠 RFC-006: Agentic Context →**](../rfc-006/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](../../docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](../../CONTRIBUTING.md)
