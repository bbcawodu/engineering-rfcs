<div align="center">

# RFC-001 / 04: Semantic Testing, Fixtures & Hard PR/Main Merge-Gate Governance

**Sections 10.1–10.7 — Expressive behavioral specs, 4-quadrant matrix, 3-tier pyramid, coverage safety floors, executable RFC sync, cold-start UX, and quantitative adoption analysis.**

![RFC-001 v2.19](https://img.shields.io/badge/RFC--001-v2.19%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04%20Testing%20%26%20Gates-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**04b CI & Post-Deploy →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**06 Budgets →**](./06-atomic-doc-and-pr-budgets.md)

</div>

---

## 10. Testing, Fixtures & Code Review Discipline

### 10.1 Co-Located Unit Tests, `sut` Convention & Expressive Behavioral Grammar (`MUST` / `SHOULD`)
* **Client slices:** Every exported behavioral unit or domain contract (T1–T4) **MUST** be covered by unit tests (co-located 1:1 file mirroring under `<module>/__tests__/<name>.test.ts` **SHOULD** be used where cohesive; trivial barrels and static constants **MUST NOT** spawn vacuous test files). Top-level `tests/` is reserved for cross-package wire/contract integration, CDK/IAM assertion, and headless browser E2E suites.
* **Uniform Strict `.test.ts` Suites (`SHOULD`):** Repositories targeting Node `>= 22.18` **SHOULD** author all unit, integration, CDK, and E2E test suites uniformly in strict `.test.ts` (erasable TypeScript syntax executed natively by `node --test --test-reporter=spec`) and typecheck them via a dedicated `tsconfig.test.json` (`"noEmit": true`) wired into `npm run typecheck`—keeping production `tsconfig.json` and published `dist/` outputs strictly free of test files while ensuring test mocks and assertions can never silently drift from source types.
* **Backend services:** Mirror `src/{controllers,services,utils}` 1:1 under `src/__tests__/unit/` alongside shared SDK mocks in `src/__mocks__/` (`aws-sdk`, `axios`).
* **Expressive Behavioral Spec Grammar (`MUST`):** Structure every test suite so its output reads like an executable domain specification:
  * Nest `describe('<ModuleOrService>')` → `describe('<methodOrWorkflow>')` → `it('should <observable outcome> when <precondition / boundary>')`.
  * Keep **one coherent behavioral scenario per `it()` block**—do not pack unrelated happy/sad assertions into a single opaque test.
  * Assert **observable contracts** (returned envelopes, state transitions, emitted events, exact error codes/messages, and absence of unintended side effects), never private implementation trivia.
* **Anti-Coverage-Theater & Anti-Snapshot-Bloat Rule (`MUST NOT` / `SHOULD`):** Never write vacuous tests solely to inflate line or branch percentages (e.g., asserting a stub returns what it was stubbed with, invoking a function without checking behavioral postconditions, or testing trivial pass-throughs while leaving real failure paths unverified). Prefer focused behavioral assertions and composable `mockFactory<T>` fixtures over large brittle DOM `.snap` files (`> 100` lines) that rubber-stamp regressions.
* **Canonical `sut` & Mock Reset Discipline (`SHOULD`):**
  * Name the instantiated unit under test `let sut;` in service/class test suites.
  * Encapsulate repetitive SDK stubbing into documented test helpers (e.g., `setDynamoReturn(fnName, val, rejectVal)` supporting both resolved and rejected promises).
  * Reset all mocks deterministically in `beforeEach` (`jest.clearAllMocks()` + per-method `mockReset()`).

### 10.2 Composable Fixture Factory Contract (`MUST`)
* Every domain contract (`ContextDevice`, `PlayerContent`, `AdsConfig`, `BackendItem`) **MUST** export a typed fixture builder in `__fixtures__/<domain>.fixtures.*` built on a shared `mockFactory<T>(defaults)(overrides)` helper:
  ```ts
  export const mockDeviceContext = (
    args: Partial<ContextDevice> = {},
  ): ContextDevice =>
    mockFactory<ContextDevice>({
      id: 'device-test-id',
      isTTSEnabled: false,
      videoCapabilityProfile: DEFAULT_VIDEO_CAPABILITY_PROFILE,
      exitAppCallback: vi.fn(),
      adsConfig: mockAdsConfig({ ...args.adsConfig }),
      ...args,
    })(args);
  ```
* Tests **MUST** pass only the 1–3 fields relevant to the assertion so schema evolutions update **one fixture factory** instead of breaking dozens of test files.

### 10.3 Four-Quadrant Behavioral Matrix & Three-Tier Test Pyramid (`MUST`)
Every production repository **MUST** implement all applicable tiers of the **Three-Tier Test Pyramid** rather than relying solely on isolated unit tests:
1. **Tier 1 — Granular Unit Tests (`__tests__/`):** Verify all four behavioral quadrants per unit:
   * **Nominal Happy Path:** Valid inputs produce expected domain output, state transitions, and emitted events.
   * **Validation & Boundary Sad Paths:** Factory config permutations (`test({}); test({ a }); test({ b });` throwing exact `TypeError`), missing mandatory fields (`400`), empty strings `''`, unknown IDs (`404`), and invalid tokens (`401`).
   * **Tri-State, Retries & Recovery:** `undefined` → resolved value, `undefined` → `null` error, disabled `false` → `[]`, corrupt upstream quarantine, `429` no-retry, and bounded retry exhaustion (`tryCount >= maxTrys` triggering remediation).
   * **Security & Isolation Invariants:** Replay/reuse revocation, `BEX-*` business-restriction separation, audit PII/secret redaction, and multi-device state isolation.
2. **Tier 2 — Router / Wire-Protocol / Contract Integration & IaC Assertions (`tests/`):**
   * Exercise the real `Router → Middleware DI → Controller → Service → Persistence` boundary or `Client ↔ Wire Server` HTTP/WebSocket protocol (dual-mode: `$0` local wire server in CI + optional `*_LIVE_URL` override for live staging/Docker).
   * Synthesize IaC stacks (AWS CDK) and assert security/IAM invariants programmatically (zero wildcard `*` actions/resources, partition-scoped `LeadingKeys`, OIDC Permission Boundaries).
3. **Tier 3 — Headless Browser & Multi-Viewport E2E Tests (`tests/*e2e*`):**
   * Verify real rendered DOM state, interactive user flows, `<title>` / canonical / OpenGraph metadata, Shadow-DOM WCAG accessibility (`0` errors), and subpath/edge rewrites across Desktop, Mobile, and 10-Foot TV viewports using semantic `data-test` / ARIA selectors.
   * **Live Headless Browser Interactive Routing & Hydration E2E (`SHOULD`):** Every deployable SPA, demo, or client app **SHOULD** serve its compiled `dist/` bundle behind its real subpath prefix in headless Chromium and assert `0` unexpected asset `404`s, full DOM hydration (never stuck on a boot placeholder), real `window.location.pathname` (`history.pushState`/`replaceState`) routing updates, and clean deep-subpath hard-reload recovery.
   * **Pedagogical Overview-to-Isolation Boundary Proof Minimum Bar (`SHOULD`):** Every interactive demo, `DEMO.md`, or walkthrough teaching isolation, access control, multi-enclave routing, or multi-target/backend boundaries **SHOULD** demonstrate four stages: (1) a **Sky-High Control-Plane Baseline ("God-View")** displaying all sites, tenants, groups, roles, or targets simultaneously; (2) **Live Scope / Group / Role Projection** contrasting Allowed/Visible state against Masked/Partition-Blocked state; (3) **Active Adversarial Boundary Probes** returning explicit `ALLOW` vs. `DENY` verdicts with the exact enforcement layer, evaluated condition (`dynamodb:LeadingKeys`, Edge `403`, OAuth family revocation, capability gate), and audit trace; and (4) a **Plain-Language Blast-Radius Contrast** against naive application-layer checks.

### 10.4 Hard PR & `main` Merge-Gate Governance (`MUST`)
* **Automated Merge Rejection (`MUST`):** Public Pull Requests and merges to `main` **MUST** be blocked automatically by CI workflows and GitHub Repository Rulesets unless **every** gate passes:
  1. **Scoped Coverage Safety Floor & Anti-Auto-Drift (`MUST` Core / `SHOULD` Declarative Glue):** Core domain, runtime, and security modules **MUST** meet minimum coverage floors (**`lines >= 80%`, `branches >= 75%`, `functions >= 80%`**) enforced mechanically by CI (`test:coverage:gate`) as a regression safety net—**never** as a vanity metric divorced from [Section 10.1 — Expressive Behavioral Grammar](#101-co-located-unit-tests-sut-convention--expressive-behavioral-grammar-must--should). Coverage thresholds **MUST** remain explicit reviewable constants (`autoUpdate: true` auto-mutation is **PROHIBITED**). Thin CLI wrappers and declarative IaC/CDK stacks **SHOULD** prioritize structural CDK/IAM assertions over line-coverage percentages.
  2. **All Three Test Tiers Green (`MUST`):** Unit, Wire/Contract Integration + CDK/IAM Assertions, and Headless Browser E2E pass with `0` skipped failures.
  3. **Static, Spec & Post-Departure Guardrail Compliance (`MUST`):** Strict TypeScript (`0` errors, `0` escape hatches), RFC-001 v2.6 AST lint (`0` findings—including `0` empty `catch {}` blocks, `0` `process.env.*` reads in `controllers/`, and `0` platform leaks outside `platform/` so standards survive team transitions), PR Quality Contract (`check-quality`), doc hero/relative-link verification (`audit_doc_hero.py`), and secret/PII/path publish-safety scan (`0` hits).
  4. **Branch Protection Ruleset & Uniform Repo Hygiene on `main` (`MUST`, `PM-004`):** Require pull request before merging, require up-to-date branch status checks, require conversation resolution, block force-pushes and branch deletion (`bypass_actors: []`), **and** enable **`delete_branch_on_merge = true`** across **every** managed repository—including deployment mirrors (`<owner>.github.io`), docs/study hubs, and private context repos (backed by `.githooks/pre-push` where plan tiers restrict server-side rulesets, and audited via `build-once-gov audit-repo-hygiene`). Multi-engineer repositories **MUST** require independent Major + Minor reviewer approvals (dismissing stale approvals on new pushes); solo-maintained OSS repositories **SHOULD** enforce automated CI gates + PR review history without deadlocking the sole maintainer.
* **Deployed-Preview Sign-Off:**
  * Local unit tests are necessary but **NOT sufficient** for merge sign-off on client apps.
  * Changes affecting routing, assets, playback, auth, or platform behavior **MUST** be verified on a **live deployed preview URL** (or exact local edge-parity server mimicking subpath routing, preview gates, and deep-link rewrites) across both **Happy Paths** and **Sad Paths**.
* **Automated PR Quality Contract:**
  * **Overview & Description:** Explicitly document *investigations and rejected approaches*.
  * **Explicit Reviewer Roles:**
    * **Major Reviewer:** Domain owner verifying architecture plus live preview happy/sad paths.
    * **Minor Reviewer:** Verifies readability, RFC-001 spec compliance, and behavioral test quality.
  * **Testing Instructions:** Step-by-step Happy Path and Sad Path verification steps with the live preview URL.
  * **Operational Readiness Checklist:** Rollback trigger, monitoring/error codes, backward compatibility, and release notes/changeset.
* **Git-Driven PR-to-Ticket Synchronization, Ticket-First Atomic Work Items & Parameterized Governance (`MUST` / `SHOULD` — Org-Scale Anti-Drift):**
  * **Ticket-First Atomic Issue Mandate (`MUST` — `RFC-001-TICKET-FIRST-MANDATORY`):** Every non-exempt contributor or AI pull request **MUST** create or claim an atomic issue in the repository where the code lives **before** opening the PR and link it with a native closing keyword (`Closes #<N>` / `Fixes owner/repo#<N>`). Agents **MUST NOT** open ticketless PRs, backfill tickets after merge, or infer an exemption from task-completion words, green CI, plan approval, or rollout rules. For every new AI-assisted task, the canonical sequence is **assign/claim ticket → plan → END TURN**; implementation starts only after a fresh explicit user directive approving that plan/ticket (`RFC-004 Section 3.3`, `RFC-004-PLAN-TICKET-GATE`). Multi-PR or multi-repository Epics **MUST** track deliverables as native **Sub-Issues** in the repository where the code lives (`1 PR ≈ 1 Sub-Issue`) or explicit `Refs #<N>` slices on a tracked umbrella issue instead of manual Markdown `- [ ]` checklists inside an Epic body.
  * **Narrow Human-Applied Exemptions (`MUST`):** `chore:no-ticket` and `hotfix` are **human-applied** exemption labels reserved for genuinely exempt changes only: urgent production hotfixes, and infrastructure or multi-repo slice PRs explicitly tracked via `Refs #<N>`; bot dependency PRs (`dependencies`) are exempt only through automation actors (`dependabot[bot]`, `renovate[bot]`). Agents **MUST NOT** add or remove `chore:no-ticket` or `hotfix` and **MUST NOT** self-exempt routine feature, fix, refactor, documentation, or governance PRs; if no atomic issue exists, create it first or stop and ask the human to apply an exemption.
  * **Automated PR Merge Gate & Drift Audits (`MUST` / `SHOULD`):** Repositories **MUST** enforce PR body sections, Conventional Commit titles, closing-ticket linkage, diff-size budgets, and publish-safety checks via centralized, parameterized governance (`@build-once-spa/governance` with `build-once-spa.config.ts`, `.json`, or `package.json#buildOnceSpa`)—including on `engineering-rfcs` itself. `check-pr`/`check-changeset` **MUST** fail non-exempt PRs without a closing ticket link, and `audit-ticket-drift` **MUST** flag unlinked merged PRs and blanket self-exemptions instead of silently ignoring every exemption label. Every managed repository **SHOULD** run `sync-parent-issue` rollup and the weekly drift audit.
  * **Downstream Surface Freshness (`SHOULD` — Zero Stale Portfolio, Demos & Docs):** Whenever user-visible functionality, visual craft, package counts, or architecture capabilities ship in a core library or platform repo, the same rollout **SHOULD** propagate updates to every downstream consumer surface—personal portfolio (`bbcawodu/portfolio`), live interactive demos/workbenches, screenshots, `README.md`, and `DEMO.md`—and verify the rendered live output visually in headless Chromium so public surfaces never drift behind shipped code.
  * **3-Strike Error-Class Escalation (`SHOULD` — Structural Anti-Recurrence):** When the same defect *class* (e.g., stale derived artifacts/counts, wrapper SHA drift, unlinked tickets, subpath asset 404s) recurs 2–3 times across releases or repositories, engineers and AI agents **SHOULD** stop shipping isolated point patches and escalate structurally — replacing duplicated state with single-source derivation, automated upstream-to-downstream sync, reusable shared packages, or deterministic CI/AST gates (see [Section 14.1 C — Design-Shift Detection](./README.md#c-design-shift-detection--automatic-amendment-triggers)).

### 10.5 Executable RFC Compliance & Sync Governance (`MUST` / `SHOULD`)

#### Plain-Language Key Terms
* **Executable RFC / Policy-as-Code:** Pairing human-readable RFC prose with a versioned machine-readable rule manifest (`rules/rfc-manifest.json`) so CI automatically scores pull requests against the specification without duplicating rules in every repository.
* **Changeset Scoping:** Evaluating only files added or modified in a pull request (`git diff --name-only <base>...HEAD`) so legacy untouched files do not drown out PR feedback.
* **Stochastic Variance:** Non-deterministic output swings from LLM reviewers (where the exact same PR diff can score `88/100` on one run and `79/100` on the next).
* **SARIF (Static Analysis Results Interchange Format):** Standard JSON report format rendered by GitHub as inline warning/error annotations directly on PR diff lines.

#### Enumerated Failure Modes & Gotchas (Problem-First)
Connecting downstream CI pipelines directly to a central RFC repository introduces four predictable failure modes if left unguarded:
1. **FM-1 — Floating Upstream Drift (Simultaneous Cross-Repo CI Outage):** Pointing hard-fail PR gates at a floating branch (`main`) causes a single new RFC rule commit to simultaneously fail unrelated open PRs across every downstream repository.
2. **FM-2 — Non-Deterministic LLM Merge Gates:** Allowing probabilistic LLM scores to hard-fail merges causes flaky CI rejections, hallucinated line numbers, and developer distrust/bypassing.
3. **FM-3 — Untouched-File Noise & Prompt/Token Bloat:** Running full-repo scans or dumping 40 KB of raw Markdown RFCs on every PR creates high noise, slow CI runs, and truncated semantic reviews.
4. **FM-4 — Hardcoded Spec Vendor Lock-In & Remote Fetch Outages:** Hardcoding one organization's RFC repository into shared CLI packages prevents reuse by other teams, while uncached remote fetches break local development when offline or rate-limited.
5. **FM-5 — Spec-to-Manifest Drift ("Shelfware RFCs"):** Authors add new RFC directories (`rfcs/rfc-004/`) or introduce new normative `MUST`/`SHOULD` clauses in Markdown without mapping them into `rules/rfc-manifest.json`, causing prose and automated enforcement to silently diverge.

#### Normative Executable-RFC Invariants
* **Pinned-Ref Hard-Fail Invariant (`MUST` — mitigates FM-1):** Hard-fail CI merge gates **MUST** pin an immutable RFC release tag or commit SHA (e.g., `--ref v2.6`). Evaluating a floating branch (`main` / `master`) **MUST** run in advisory `--warn-only` mode (unless explicitly overridden for temporary migration testing) so upstream edits never break unrelated PRs mid-flight.
* **Deterministic Gate Boundary (`MUST` — mitigates FM-2):** Every Tier 1 (`MUST`) hard-fail rule and numeric fail threshold (`--fail-under`) **MUST** be computed strictly by deterministic engines (TypeScript AST checks, declarative regex/pattern rules, file-metric ceilings, dependency-graph assertions). Optional LLM semantic rubric passes (`--ai-advisory`) **MUST** remain strictly advisory/non-blocking and fail-open on missing tokens or upstream API errors.
* **Changeset & Glob Scoping (`MUST` — mitigates FM-3):** PR compliance scoring **MUST** scope evaluation to files changed in the PR diff (`git diff --name-only <base>...HEAD`, with explicit `--all` opt-in for scheduled full-repo audits) and filter rules by each rule's `appliesTo` / `exclude` globs.
* **Injectable Spec Source & Offline Resilience (`MUST` / `SHOULD` — mitigates FM-4):** Compliance CLIs **MUST** accept an injectable RFC manifest source (`--rfc-source <path-or-url>` or `--rfc-repo <owner/repo> --ref <tag>`, with environment-variable overrides) rather than hardcoding a single organization, using a documented default only when omitted. Runners **SHOULD** fall back cleanly to a bundled manifest snapshot when offline (with `--strict-remote` available in CI) and emit actionable reports containing exact `file:line`, RFC section link, `why`, and copy-paste remediation suggestions in Markdown PR comment and SARIF formats.
* **Spec-to-Manifest Parity Gate (`MUST` — mitigates FM-5):** Every active `rfcs/rfc-NNN/` specification directory **MUST** map at least one executable rule (`ast`, `file-metric`, `pattern`, or advisory `semantic`) in `rules/rfc-manifest.json`. Pull requests adding new normative `MUST`/`SHOULD` clauses to `rfcs/**/*.md` **MUST** update `rules/rfc-manifest.json` in the same PR and are blocked by `.github/workflows/rfc-manifest-parity.yml` unless explicitly justified as prose-only clarification (`[manifest-exempt: <reason>]`).


**Rule Lifecycle & Compatible Migrations (Reference Contract):** Rule IDs are permanent public identifiers—never recycle a retired ID or rewrite historical tags, `CHANGELOG.md` entries, post-mortems, archives, or immutable pinned `docUrl`s. Consolidations keep canonical rules in `rules[]`, preserve all merged obligations at the strongest required tier, and record retired IDs in `ruleAliases` with `since`/`retiredIn`/`reason`/`owner`/optional review-or-expiry metadata; deprecated active rules carry `lifecycle: 'deprecated'` + `deprecation` metadata. The schema, valid/invalid examples, and `build-once-gov rfc-rules` list/resolve/diff/validate/migration-map workflow live in the [RFC Manifest & Engine Contract](../docs/reference/rfc-manifest-and-engine-contract.md#rule-lifecycle--compatible-migration-contract). Roll out reader/validator support before publishing a manifest that retires IDs, and keep old tags self-contained.
### 10.6 Cold-Start Walk-In UX & Progressive Disclosure Standard (`SHOULD` — 4-Level Governance)

#### Problem Statement
Author-centric apps assume the viewer already shares the engineer's mental model, leaving cold walk-in visitors (engineers, product leaders, operators, or non-technical peers) facing unexplained controls, empty canvases, invisible security boundaries, or ambiguous feedback.

#### 4-Level Codification Model
1. **Level 1 — Mechanical Browser & Contract E2E Floor (`MUST` / Automated `SHOULD`):** Every deployable SPA or interactive console **SHOULD** pass an automated headless-browser cold-start check verifying: `0` boot-placeholder hangs, `0` unexpected asset `404`s, non-empty populated initial state (zero blank-canvas landings), visible active tab/route affordances (`aria-selected="true"` / `class="active"`), real URL routing + deep-link reload recovery, and `0` Shadow-DOM WCAG errors.
2. **Level 2 — Reusable Structural UX Primitives (Library Default):** Shared component libraries (`@openwebclient/ui-kit`) **SHOULD** ship reusable zero-framework primitives so cold-start clarity is the default path rather than bespoke glue: `<sbc-cold-start-banner>` (30-second guided orientation + glossary chips), `<sbc-before-after-card>` (status quo vs. enforced architecture contrast), and `<sbc-audit-trace-panel>` (live `ALLOW`/`DENY` enforcement trace).
3. **Level 3 — Three-Perspective Cold-Start Criteria (`SHOULD` — Advisory Rubric):**
   * **Developer Perspective (Falsifiability):** Expose the live contract, policy rule, or network/crypto proof next to the control, and allow clicking directly on blocked/adversarial cases to verify enforcement.
   * **Product Perspective (30-Second Time-to-First-Value):** Lead with a guided 3-step starting path, sensible pre-populated synthetic data, and an explicit *Status Quo vs. With This System* blast-radius or cost contrast.
   * **End-User Perspective (Zero-Friction Affordance):** Pair technical jargon with concise plain-English definitions at first occurrence, replace opaque bare section symbols (`§4`, `§7.5`) with plain-English clickable `Section N — Topic` links, highlight active states unambiguously, show immediate cause-and-effect feedback beside every action, close every doc/chapter with a **"Where to Go Next"** completion & navigation footer, and verify every manual cloud/web UI onboarding step against live official docs (listing each screen, required field, email/MFA pause, and success cue explicitly rather than fabricating or compressing wizard flows).
4. **Level 4 — Human 30-Second Cold-Stranger Sign-Off & Milestone Perception Audit (Non-Mechanized Boundary):** Never mechanize subjective visual taste into brittle lint checks; reserve visual hierarchy, aesthetic polish, and "does a cold stranger understand and get value within 30 seconds?" for a fast human walkthrough gate before public release. At milestone/release boundaries (or when inspecting a live rendered build), proactively step back from code and evaluate the live output against top-tier category peers (e.g., Netflix/Apple TV+ for media, Linear/Stripe for developer tools) for deep perception or polish gaps, surfacing findings concisely for the user to approve before overhauling taste.

### 10.7 Quantitative Cost, Engineering-Time & Comparative Adoption Analysis (`SHOULD` — Tier 2 Soft Heuristic)

#### Problem Statement
Engineering RFCs and platform proposals that describe technical elegance without quantifying **dollars saved**, **engineering hours reclaimed**, and **status-quo trade-offs** routinely stall in architecture review or fail to win executive/team adoption—even when the design is technically superior.

#### Why Tier 2 `SHOULD` (and Not Tier 1 Hard-Fail `MUST`)
Making quantitative ROI a hard-fail CI `MUST` creates a destructive failure mode (**"ROI Theater"**): authors of pure protocol fixes, low-level bug specs, or early R&D spikes invent ungrounded dollar figures just to pass a linter, which destroys Principal-level credibility. Keeping this invariant **Tier 2 `SHOULD`** makes it the strong default for every adoption-facing RFC, architecture proposal, migration plan, and platform `README.md`, while preserving intellectual honesty where real baselines do not yet exist.

#### Required Comparative Dimensions (Whenever Proposing Adoption or Migration)
1. **Direct Infrastructure & SaaS Cost (`$/mo` & `$/yr`):** Compare status-quo recurring cloud/vendor spend (e.g., Enterprise PaaS seat markups, HIPAA BAA add-ons, idle NAT Gateways, redundant CI build minutes) against the proposed steady-state cost floor.
2. **Engineering Time & Velocity (`eng-hrs/mo` & `eng-hrs/yr`):** Quantify recurring toil avoided (e.g., per-environment rebuilds, manual PR compliance review, incident MTTR, onboarding friction) using a conservative, explicitly stated blended hourly baseline (e.g., `$100/hr`–`$150/hr`).
3. **Operational & Blast-Radius Delta:** Contrast concrete engineering metrics (e.g., rebuild count `4× → 1×`, IAM wildcard permissions `N → 0`, memory reclamation `0.00 CLS`, deploy time).
4. **Explicit Assumptions & Non-Goals (Intellectual Honesty Clause):** State every baseline assumption explicitly (team size, release frequency, AWS pricing tier, hourly rate, or benchmark input size), express estimates as **conservative ranges**, explicitly call out **adoption costs and where *not* to adopt**, and label unmeasured cells `Est. Pending Benchmark` rather than fabricating precision.

#### Deep Structural & Systems-Impact Metrics Over Surface Activity Proxies (`SHOULD`)
When evaluating engineering impact, codebase health, team performance, or architectural proposals, **never lead with raw commit counts or lines of code (LOC)** — surface activity proxies reward boilerplate and penalize simplification. Default instead to **six deep structural signals**:
1. **Architectural Fan-Out & Leverage:** Downstream apps, packages, platforms, or teams unblocked by a shared abstraction or capability contract.
2. **Complexity Reduction & Deletion Ratio:** Duplicated code eliminated, net-simplification commits, and coupling edges removed (`del / churn`).
3. **Core Bus-Factor Ownership & Cross-Layer Breadth:** Share of load-bearing changes spanning architecture, CI/CD, IaC, playback/data core, observability, and security boundaries versus leaf edits.
4. **Reliability, Incident MTTR & Quality Hardening:** Error-free launch rates, mean time to mitigation under production incidents, and ratio of work hardening automated tests, type safety, and CI gates.
5. **Schedule Realism & Early Risk Surfacing:** Explicit estimation rigor and architectural risk disclosure compared against unvetted commitments.
6. **Workload Equity & Crunch Concentration:** Distribution of after-hours, weekend, and on-call burden across an organization.

Treat raw commits and LOC strictly as secondary audit footnotes corroborating deeper structural impact.

#### Pedagogical Applications (Study Guides, `DEMO.md` & Interactive Consoles)
Quantitative comparative analysis is equally powerful as a **teaching tool** because concrete numerical contrasts turn abstract theory into falsifiable mental models:
* **CS & Algorithmic Study Guides:** Pair asymptotic notation with concrete realistic-scale comparisons (e.g., at `n = 100,000`, `O(n²)` requires `~10¹⁰` operations / seconds vs. `O(n log n)` at `~1.7 × 10⁶` operations / milliseconds) so learners grasp *why* complexity classes dictate real-world feasibility.
* **Interactive Demos & `DEMO.md` Walkthroughs:** Contrast naive vs. enforced architectures with unmistakable numeric proof (e.g., `4×` rebuilds / `$35K–$63K/yr` vs. `1` SHA / `$0.05–$1.50/mo`; `100%` cross-tenant exposure on one missing `WHERE` filter vs. `0%` cross-tenant access under `dynamodb:LeadingKeys`; `480 MB` TV DOM bloat vs. `<= 95 MB` steady state with `0.00 CLS`).
* **Closing the Intuition-to-Articulation Gap:** Training engineers and AI agents to consistently connect *mechanism → comparative baseline → concrete delta* ensures technical rigor translates directly into executive, product, and learner clarity.

---

## Where to Go Next

- **Progress:** **Chapter 4a complete** (Sections 10.1–10.7: Testing Pyramid, Coverage Floors, Hard PR/Main Merge Gates, Executable RFC Sync, Cold-Start UX & Quantitative Adoption Analysis).
- **Navigation:** [**← Previous: Chapter 03 — Readability & Control Flow**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**Next: Chapter 04b — UI Craft, Onboarding, Data Contracts, Post-Deploy Gates & 5-State Delivery FSM →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
