<div align="center">

# RFC-004: AI Usage, Agentic Governance, Contribution Guidelines & Verification Invariants

**Problem-first specification (v1.1) governing human + AI-assisted engineering — pairing deterministic CI guardrails, closed-loop post-deploy agent supervision, zero-fabrication evidence standards, data/IP privacy boundaries, and single-source repository `AGENTS.md` contracts.**

[![RFC-004 v1.1](https://img.shields.io/badge/RFC--004-v1.1%20Active-0ea5e9.svg)](#1-problem-statement--failure-modes)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#3-tier-1-hard-invariants-must--non-negotiable)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚠️ Problem & ROI →**](#1-problem-statement--failure-modes) &nbsp;·&nbsp; [**🔒 Tier 1 `MUST` →**](#3-tier-1-hard-invariants-must--non-negotiable) &nbsp;·&nbsp; [**⚖️ Tier 2 `SHOULD` →**](#4-tier-2-soft-heuristics-should--strong-defaults) &nbsp;·&nbsp; [**🧪 Tier 3 `MAY` →**](#5-tier-3-provisional-guidance-may) &nbsp;·&nbsp; [**✅ PR Checklist →**](#6-binary-contributor--ai-agent-checklist)

</div>

---

| Field | Value |
| :--- | :--- |
| **RFC ID** | `RFC-004` |
| **Author** | Bradley Awodu |
| **Status** | Active Specification (`v1.1`) |
| **Scope** | All human contributors, CLI coding agents, IDE copilots, web chat assistants, and automated CI advisory reviewers operating across ecosystem repositories |
| **Enforcement** | [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`RFC-004-*`), `@build-once-spa/governance` (`lint`, `check-pr`, `rfc-score`), repository `AGENTS.md`, and `CONTRIBUTING.md` |

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **AI Slop** | High-volume, low-signal machine-generated diffs containing unrequested rewrites, placeholder stubs, tautological comments, or untested abstractions. | Bloated AI code that looks plausible at a glance but wastes reviewer time and breaks invariants. |
| **Deterministic Merge Gate** | Reproducible mechanical CI check (compiler, AST linter, coverage floor, IAM test, pinned manifest) yielding identical pass/fail results on identical diffs. | Only predictable automated checks can block a PR merge—never a noisy probabilistic AI guess. |
| **Non-Blocking AI Advisory (`FM-2`)** | Semantic LLM PR review emitting comments/hints without failing required branch-protection checks. | AI reviewers can suggest improvements, never randomly block a valid PR from merging. |
| **Irreversible Boundary Gate** | Human review/approval checkpoint required before actions with external, security, or persistent blast radius. | Humans—not agents—approve public pushes, npm publishes, live AWS deploys, and IAM/RFC shifts. |
| **Single-Source Agent Contract (`AGENTS.md`)** | Thin repository-root Markdown contract inheriting shared RFC standards while declaring repo-specific boundaries. | One canonical instruction file per repo so every AI tool and human follows the exact same rules. |
| **Closed-Loop Agent Supervision ("Hallucinated Done" Guard)** | Binding AI task completion strictly to CI-verified post-merge / live-origin FSM evidence (`delivery:live-verified`) rather than PR merge events. | An AI assistant cannot declare a feature "live and done" until production or the npm registry proves it—if post-merge fails, the ticket automatically re-opens with the exact error. |

---

## 1. Problem Statement & Failure Modes

AI coding assistants dramatically accelerate multi-repository velocity, yet **ungoverned AI usage introduces six concrete, recurring failure modes**:

1. **FM-AI-1 — Silent Invariant & Security Erosion:** Without machine-readable guardrails, AI tools default to `: any`, raw `fetch()` in UI views, wildcard IAM (`*`), or stale wrapper deploys.
2. **FM-AI-2 — Unverified "Looks Green" Claims & Review Fatigue:** Contributors paste unreviewed AI diffs or claim builds/tests pass without post-edit execution, multiplying human review time **2×–4×**.
3. **FM-AI-3 — Secret, PII & Proprietary IP Exposure:** Pasting `.env` files, private customer/personal records, or proprietary former-employer code into external prompts or commits creates immediate security and legal liability.
4. **FM-AI-4 — Probabilistic CI Merge Flakiness (`RFC-001 Section 10.5 FM-2`):** Allowing non-deterministic LLM scores to hard-block PRs causes random CI rejections and drives contributors to bypass governance.
5. **FM-AI-5 — Fragmented AI Context Across Tools:** Local IDE/CLI prompts, repo `AGENTS.md`, and `CONTRIBUTING.md` drift apart, causing different assistants and human contributors to contradict each other.
6. **FM-AI-6 — Hallucinated Evidence & Placeholder Stubs:** AI assistants fabricate URLs, benchmarks, biographical/product facts, cloud UI labels, or leave `TODO: implement` / `Not implemented` stubs inside production files unless mechanically checked.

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
- Neither humans nor AI agents may claim a build, typecheck, lint, test suite, or live deployment is green without **running and observing a passing exit code after the final edit**.
- For live web deployments, confirm `<canonical-url>/version.json` reports the merged source SHA rather than assuming *"PR merged == live."*

### 3.2 Data Privacy, Secret & IP Isolation Boundary (`MUST`)
- Never paste raw credentials, `.env` secrets, private keys, customer PII, personal medical/legal documents, or proprietary former-employer source code into public prompts, tracked repository files, commit messages, or PR descriptions.
- Keep all personal/private documents strictly outside Git repositories and enforce automated `publish-safety` scanning (`0` hits) before pushing.

### 3.3 Human Accountability & Irreversible-Action Validation Gates (`MUST`)
- Every PR author owns **100% line-by-line comprehension and architectural responsibility** for all AI-assisted code submitted under their identity—*"the AI wrote it"* is never an acceptable review defense.
- Reserve explicit human approval for irreversible or high-blast-radius boundaries: public Git pushes, remote npm publishes, live AWS/cloud deployments, IAM/security policy shifts, and RFC predicate-tier changes.

### 3.4 Deterministic Hard-Fail CI Gates Only (`MUST` — `FM-2`)
- Blocking CI merge gates **MUST** rely exclusively on deterministic checks (strict TypeScript, AST lint, placeholder-stub pattern guards, coverage safety floors, CDK IAM assertions, and pinned `rfc-score` tags).
- Any LLM-powered PR review (`--ai-advisory`) **MUST** remain strictly non-blocking so stochastic variance never deadlocks merges.

### 3.5 Zero Fabrication (`MUST`)
- Never invent API methods, benchmark metrics, external URLs, live job/product listings, biographical history, or manual cloud/web UI button labels from stale memory.
- Verify external docs, live pages, and active local paths/CLI scopes before referencing them—or explicitly mark unmeasured cells `Est. Pending Benchmark` / `Unverified`.

### 3.6 Zero Placeholder Stubs in Production Code (`MUST`)
- Production source files **MUST NOT** ship unimplemented AI stubs (`TODO: implement`, `TODO: fill in`, `TODO: placeholder`, or `throw new Error('Not implemented')`). Enforced mechanically via `RFC-004-NO-PLACEHOLDER-STUBS` in `rules/rfc-manifest.json` and `@build-once-spa/governance lint`.

### 3.7 Closed-Loop AI Agent Supervision: Eliminating "Hallucinated Done" (`MUST`)
- **The "Hallucinated Done" Failure Mode:** Autonomous coding agents and multi-agent orchestrators routinely observe *"PR merged to `main`"* or GitHub's native `Closes #N` auto-close event and immediately report *"Shipped and live!"*—even when post-merge `main` CI fails due to concurrent-PR drift, an npm publish aborts, a cross-repo mirror/CDN stays stuck on a stale SHA, or the deployed public URL breaks with console/asset/overflow errors.
- **Closed-Loop Verification Binding (`MUST` — Aligned with [`RFC-001 Section 10.12.5`](../rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)):** Neither humans nor autonomous AI agents may declare a tracked issue *"live"* or *"verified in production"* on merge alone. All tracked delivery issues **MUST** progress through the CI-driven **Deterministic 5-State Ticket Delivery Lifecycle FSM** (`merge → verify → fail/reopen → remediate → live-verified`):
  1. Merging a PR transitions `#N` to `delivery:merged-pending-prod` (explicitly signaling *"merged, NOT yet live"*).
  2. Any failure in post-merge `main` CI, package publishing, `<origin>/version.json` SHA parity polling, deep-link fallback, live headless Chromium regression, or scheduled canary checks deterministically transitions `#N` to `delivery:verification-failed`, **automatically re-opens `#N`**, and posts the exact failing workflow run URL + failure class—giving engineers and AI agents an unambiguous, machine-readable remediation queue.
  3. Opening a fix PR moves `#N` to `delivery:remediating`; merging the fix cycles back to `delivery:merged-pending-prod`.
  4. Only when the repository's terminal verification gate succeeds (`post-deploy-regression` for deployed SPAs/mirrors, `publish-packages` for npm packages/CLIs, or `main` merge gate for pure docs/RFCs) does CI stamp **`delivery:live-verified`**, auto-close `#N` (if reopened), and record the verified canonical live URL or package version + source commit SHA on the timeline.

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

---

## 4. Tier 2 Soft Heuristics (`SHOULD` — Strong Defaults)

### 4.1 Lightweight PR AI Disclosure & Human Verification Note (`SHOULD`)
- Every repository's `.github/PULL_REQUEST_TEMPLATE.md` **SHOULD** include a single, zero-friction verification checkbox confirming that any AI-assisted changes were reviewed line-by-line and verified against tests/preview—without forcing verbose prose essays.

### 4.2 Single-Source Repository Agent Contract (`AGENTS.md`) (`SHOULD`)
- Every active repository **SHOULD** ship a concise root `AGENTS.md` inheriting global specifications (`RFC-001` through `RFC-004`) while declaring only repo-specific boundaries, test commands, and package invariants—preventing multi-tool rule drift.

### 4.3 Diff-Size Budgets & Anti-Slop Review Hygiene (`SHOULD`)
- Keep AI-assisted PRs tightly scoped to one atomic sub-issue (`Closes #<N>`), respecting `@build-once-spa/governance` diff-size budgets, avoiding unrequested drive-by reformatting of unrelated files, and eliminating tautological comments (`// return result`).

### 4.4 Token, Context & Cost Efficiency Discipline (`SHOULD`)
- Prefer targeted line-range reads and `git grep` over dumping whole files, batch independent tool calls in parallel, use `--fast` inner loops during iteration (full suite before push), and periodically prune redundant rules across `AGENTS.md` and local AI profiles.

---

## 5. Tier 3 Provisional Guidance (`MAY`)

### 5.1 Attribution Trailers & Sandboxed Prototyping (`MAY`)
- Contributors **MAY** add `Co-authored-by` trailers for autonomous agent runs where desired by team convention.
- Exploratory `0 -> 1` prototypes in isolated scratch directories or draft PRs **MAY** relax Tier 2 heuristics while experimenting, provided Tier 1 privacy (`Section 3.2`) holds and full Tier 1/2 gates pass before merging to `main`.

---

## 6. Binary Contributor & AI Agent Checklist

- [ ] **Post-Edit Proof:** Every build, typecheck, lint, test, and E2E claim was executed *after* the final edit (`Section 3.1`).
- [ ] **Privacy & Safety:** Zero secrets, `.env` values, private paths, PII, or proprietary former-employer strings (`Section 3.2`).
- [ ] **Line-by-Line Human Ownership:** Author understands every changed line and kept irreversible actions human-gated (`Section 3.3`).
- [ ] **Deterministic Gates Green:** Typecheck, AST lint, coverage floors, and pinned `rfc-score` pass with `0` placeholder stubs (`Sections 3.4 & 3.6`).
- [ ] **Zero Fabrication:** All cited URLs, benchmarks, UI walkthrough steps, and facts were verified live (`Section 3.5`).
- [ ] **Focused Anti-Slop Diff:** Atomic issue linked (`Closes #<N>` or valid exemption), zero unrequested drive-by rewrites (`Section 4.3`).
- [ ] **Closed-Loop Delivery Verification:** Issue completion is never claimed live until the CI-driven 5-state FSM stamps `delivery:live-verified` after the terminal post-merge/publish/live-origin gate (`Section 3.7` & [`RFC-001 Section 10.12.5`](../rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)).

---

## Where to Go Next

- **Status:** You have completed **RFC-004 (v1.1)** — AI Usage, Agentic Governance, Closed-Loop Supervision & Verification Invariants.
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001: Style & Testing →**](../rfc-001/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](../../docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](../../CONTRIBUTING.md)
