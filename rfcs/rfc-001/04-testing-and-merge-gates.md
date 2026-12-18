<div align="center">

# RFC-001 / 04: Semantic Testing, Fixtures & Hard PR/Main Merge-Gate Governance

**Section 10 — Expressive behavioral specs, 4-quadrant matrix, 3-tier pyramid, coverage safety floors, and GitHub rulesets.**

![RFC-001 v2.11](https://img.shields.io/badge/RFC--001-v2.11%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04%20Testing%20%26%20Gates-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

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
  4. **Branch Protection Ruleset on `main` (`MUST`):** Require pull request before merging, require up-to-date branch status checks, require conversation resolution, and block force-pushes and branch deletion. Multi-engineer repositories **MUST** require independent Major + Minor reviewer approvals (dismissing stale approvals on new pushes); solo-maintained OSS repositories **SHOULD** enforce automated CI gates + PR review history without deadlocking the sole maintainer.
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
* **Git-Driven PR-to-Ticket Synchronization & Parameterized Governance (`SHOULD` — Org-Scale Anti-Drift):**
  * **Atomic Sub-Issues over Prose Checklists:** Multi-PR or multi-repository Epics **SHOULD** track deliverables as native **Sub-Issues** in the repository where the code lives rather than manual Markdown `- [ ]` checklists inside an Epic body, so `1 PR ≈ 1 Sub-Issue` closes in the same repository via native closing keywords (`Closes #<N>` / `Fixes owner/repo#<N>`).
  * **Automated PR Gate with Zero-Friction Escape Hatches:** Repositories **SHOULD** enforce PR body sections, Conventional Commit titles (for clean squash-and-merge history), closing ticket linkage, diff-size budgets, and publish-safety checks via centralized, parameterized governance (`@build-once-spa/governance` with `build-once-spa.config.ts`, `.json`, or `package.json#buildOnceSpa`)—always honoring explicit exemption labels (`chore:no-ticket`, `hotfix`, `dependencies`) and automation actors (`dependabot[bot]`, `renovate[bot]`) so trivial fixes and urgent hotfixes never face bureaucracy.
  * **Automated Parent Epic Rollup & Weekly Drift Audits:** Sub-issue closures **SHOULD** invoke a vendor-neutral tracker sync (`sync-parent-issue`) that updates one idempotent progress comment on the parent Epic and auto-closes the parent when `100%` of sub-issues close, paired with a weekly `audit-ticket-drift` scan flagging unlinked merged PRs, stale open tickets, and completed-but-open Epics.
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

### 10.8 Cinema-Grade UI Craft, Adaptive Navigation & Visual Polish (`SHOULD` — Tier 2 Soft Heuristic)

#### Problem Statement
Mechanically passing apps (`0` console errors, `0` asset 404s, high unit-test coverage) still read like "developer prototypes" when desktop web views keep permanent sidebars expanded, wrap heroes inside bordered gradient cards, expose dev/build telemetry on the consumer home screen, use emojis instead of crisp vector icons, or rely on flat neon CSS gradients instead of real imagery.

#### Concrete Visual Craft Standards (Applicable to Client Apps, Portfolios & Interactive Demos)
1. **Device-Adaptive Navigation Chrome:** Use a translucent floating **Top Bar** on Desktop Web (`backdrop-filter: blur(16px)` turning solid on scroll) so content spans 100% width; use a slim **`64px` collapsed icon rail** expanding smoothly on D-pad left focus on Smart TV (10-foot); use a clean bottom tab bar + slide-out drawer on Mobile.
2. **Full-Bleed Cinematic Heroes & Optional Video Previews:** Start hero surfaces edge-to-edge behind the top bar with smooth multi-stop vignette scrims melting into the first content row; support optional muted autoplay or intent-delayed (`~400ms`) hover `<video>` previews with a corner Mute/Unmute toggle—automatically gated off under `prefers-reduced-motion` and constrained Smart TV capability profiles.
3. **Neutral Canvas, Single Accent & Hairline Rim Discipline:** Ground media and technical UIs on calm neutral near-black (`#0b0c10` / `#141414`) or crisp light editorial surfaces using **one** restrained brand accent for primary CTAs and progress bars, hairline `rgba(255,255,255,0.08)` inner card rims, and **zero** thick glowing borders on resting cards.
4. **Real Imagery & Zero-Emoji Product Chrome:** Prefer crisp real raster artwork/screenshots (`16:9` landscape & `2:3` poster discipline with bottom legibility scrims) over flat neon CSS placeholder boxes, and use uniform `1.75px`-stroke monochrome SVGs across all navigation and media controls (zero raw emojis in primary chrome).
5. **Progressive Disclosure & Hardware-Accelerated `0.00 CLS` Motion:** Hide developer telemetry (`sha-*`, bandwidth/device debug pills, DevTools toggles) behind `Shift+D` or a Profile/Settings menu; hide rail chevrons and card quick-actions until hover/focus; animate exclusively via GPU-composited `transform`/`opacity` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`) with `:focus-visible`-only focus rings and real multi-viewport Chromium visual verification (`1440×900`, `1280×720`, `390×844`).
6. **Cross-Portfolio Demo & Showcase Polish Parity (`SHOULD`):** Never upgrade only one flagship app while leaving sibling demos, sandboxes, or portfolio-featured sites stuck in an earlier visual generation. Whenever a visual-craft or navigation-chrome upgrade lands, propagate the matching neutral surface discipline, monochrome SVG chrome, typography hierarchy, and progressive disclosure across every featured demo/site and refresh portfolio preview cards in the same rollout wave.

### 10.9 Full Tech Stack Onboarding, Scalable Identity Defaults & Living Setup Freshness (`SHOULD` — Tier 2 Soft Heuristic)

#### Problem Statement
Even well-tested multi-repository ecosystems stall new contributors and create recurring operational outages when setup steps drift behind real infrastructure—such as documenting legacy personal access tokens (`PAT`s) after moving to a multi-org GitHub App, omitting `.nvmrc` / headless Chromium / AWS CDK bootstrap prerequisites, or leaving onboarding prose scattered across unrelated READMEs.

#### Normative Onboarding & Identity Standards
1. **Single Canonical Full-Stack Onboarding Spine (`SHOULD`):** Maintain one authoritative, problem-first onboarding guide ([`docs/TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md)) covering every stack layer—local runtime (`.nvmrc`, `gh`, Chromium), multi-repo workspace & registry topology (Verdaccio + `npmjs.org`), cross-org CI governance auth, cloud-agnostic IaC / AWS CDK + OIDC bootstrap, Smart TV / target device packaging, and AI context files (`AGENTS.md`)—with downstream repo `README.md` / `CONTRIBUTING.md` files linking back rather than duplicating drifting copies.
2. **Scalable Identity & Secret Architecture Default (`SHOULD`):** Default to short-lived federated or app-scoped identities—**GitHub Actions OIDC** for AWS/npm and a **single least-privilege multi-org GitHub App** stored in Organization Actions Secrets (`GOV_APP_ID` + `GOV_APP_PRIVATE_KEY`) minting 1-hour per-owner installation tokens—rather than `O(N)` per-repo personal access tokens (`PAT`s) or static IAM user keys. Never instruct contributors to juggle one-time secrets through clipboard-overwriting copy-paste loops.
3. **Living Setup Freshness Trigger (`SHOULD`):** Whenever a PR changes toolchain minimums (`.nvmrc`), registry publishing, cross-org CI auth/secrets, cloud bootstrap/IAM boundaries, or device packaging commands, update the canonical onboarding guide, affected repo `CONTRIBUTING.md`/`README.md`, and AI operating contracts (`AGENTS.md`) in the same rollout so onboarding stays accurate continuously.

### 10.10 Explicit Data Contracts for Configurable Abstractions (`SHOULD` — Tier 2 Soft Heuristic; `MUST` for Published CLIs & Configs)

#### Problem Statement
Configurable packages, CLIs, presets, runtime payloads, and Infrastructure-as-Code (IaC) constructs frequently ship with only a single happy-path usage snippet in their `README.md`. Without an explicit **Configuration & Data Contract** *(plain language: the complete reference of every knob, default value, override rule, and error code)*, downstream engineers and AI agents cannot discover supported fields, merge behavior, or failure modes without reading internal `src/` files—causing silent misconfiguration, broken upgrades, and stalled adoption.

#### Required 5-Part Configuration & Data Contract Standard
Whenever authoring or updating any configurable package, CLI, plugin, runtime configuration payload, or IaC construct (`MUST` for published CLIs and config-driven packages; `SHOULD` for internal libraries), document the complete, source-verified **Configuration & Data Contract** directly in the package's `README.md` (or a hero-linked contract reference):

1. **Complete Option & Schema Table:** Enumerate every field or option with its exact name, TypeScript type, default value, valid enum/range or constraints, and explicit **merge behavior** *(whether a child override **replaces** the parent value or performs a **deduplicated union**)*—never hide optional fields behind `...`.
2. **Deterministic Resolution Precedence Order:** Declare the exact override hierarchy from highest to lowest priority (for example: `CLI flags > environment variables > .ts / .mjs / .json config file > package.json key > extends > presets > built-in defaults`).
3. **Explicit Preset Expansion Matrix (Zero Black-Box Presets):** For every named preset (e.g., `strict`, `oss`, `tv-legacy`), publish a table showing the exact resolved values it expands into so consumers never have to guess what a preset enables or overrides.
4. **CLI Flags, Environment Variables & Failure/Exit Codes:** Document every subcommand's flags, defaults, required arguments, supported environment variables, and deterministic exit or failure codes.
5. **Exported Adapter & Programmatic API Contracts:** List every exported TypeScript interface, adapter port (e.g., `IssueTrackerAdapter`, `MediaBackendContract`, `OpenClientRuntimeConfig`), and error semantics so IDE autocomplete and documentation stay in lockstep.

| Dimension | Status Quo (Single Usage Snippet) | With Section 10.10 Data Contract |
| :--- | :--- | :--- |
| **Option Discovery** | Consumers grep `src/` to find undocumented fields and defaults (`15–45 min/integration`) | Source-verified schema table answers field, type, default, and merge rules in `< 2 min` |
| **Preset & Override Safety** | Black-box presets and ambiguous merge semantics cause silent config overwrites | Explicit precedence order + preset expansion table eliminate guesswork |
| **AI & Human Parity** | Agents hallucinate nonexistent flags or wrong env var names | Machine-readable contract in `README.md` keeps human & AI usage aligned with `src/` |

### 10.11 Six-Class Ecosystem Propagation Matrix (`SHOULD` — Tier 2 Soft Heuristic)

#### Problem Statement
Teams commonly trigger cross-repo follow-ups *only* for breaking API changes. As a result, non-breaking but high-impact shifts—such as visual craft upgrades, newly shipped configurable capabilities, runtime/packaging boundary updates, governance rule additions, and recurring error-class fixes—silently rot across docs, interactive demos, portfolio showcases, RFCs, AI operating rules, and downstream consumers.

#### The 6 Propagating Changeset Classes
Evaluate every non-trivial change against the six classes below and propagate updates across all affected surfaces in the same rollout wave (or tracked atomic sub-issues):

| # | Propagating Changeset Class | Examples | Required Downstream Surfaces |
| :-: | :--- | :--- | :--- |
| **1** | **Breaking Contracts / Schemas** | API endpoints, TypeScript types, CLI flags, env vars, IaC outputs | Downstream consumers, OpenAPI & Section 10.10 data-contract docs, wire/contract tests |
| **2** | **New Configurable Abstractions / Capabilities** | New packages, CLIs, presets, deploy modes, runtime config options | Full `README.md` Data Contract tables ([Section 10.10](#1010-explicit-data-contracts-for-configurable-abstractions-should--tier-2-soft-heuristic-must-for-published-clis--configs)), live demos/portfolio, onboarding docs |
| **3** | **UX / Visual Craft / Accessibility Shifts** | Design tokens, nav chrome, tactile polish, TV/mobile layout invariants | Shared UI kit, **all** portfolio-featured apps & demos ([Section 10.8](#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic)), refreshed preview screenshots |
| **4** | **Architecture / Governance / Security Invariants** | RFC clauses, IAM/auth policies, CI merge gates, AI governance rules | `engineering-rfcs` + `rules/rfc-manifest.json`, `@build-once-spa/governance`, repo CI workflows, `AGENTS.md` / portable AI context |
| **5** | **Distribution / Packaging / Runtime Boundaries** | `.nvmrc`, Smart TV `.wgt`/`.ipk`, drop-in `.zip`, Docker, npm exports, canonical URLs | Release workflows, [`TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md) ([Section 10.9](#109-full-tech-stack-onboarding-scalable-identity-defaults--living-setup-freshness-should--tier-2-soft-heuristic)), live `version.json` SHA checks |
| **6** | **Recurring Error Classes (3-Strike Escalation)** | `>= 2–3` occurrences of the same defect class across modules or repos | Automated regression/CI/AST gate + RFC/manifest/AI invariant ([Section 14.1 C](./README.md#c-design-shift-detection--automatic-amendment-triggers)) |

#### Explicit Anti-Ceremony Exemption (`SHOULD`)
To prevent process overhead and ceremony creep, **explicitly skip cross-surface propagation** for isolated leaf refactors, internal variable renames, comment clarifications, or single-file typos that do not alter external contracts, capabilities, UX, governance, packaging, or recurring defect classes.

### 10.12 Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`MUST`)

#### Problem Statement
Pre-merge Pull Request checks validate an isolated feature branch against a mocked or localhost build artifact—they **cannot** prove that the merged `main` commit actually landed cleanly on production infrastructure. Treating *"PR merged"* as *"verified live"* produces four recurring production failures:
1. **Concurrent-PR `main` Drift:** Two PRs that each passed independently against an older `main` base can silently combine to break branch-coverage floors, TypeScript contracts, or bundle-size budgets once merged together.
2. **Stale Wrapper, Mirror & CDN Propagation Drift:** Cross-repo mirrors, wrapper pages, or aggressive CDN caches silently keep serving an older build SHA even though the source repository's `main` branch merged cleanly.
3. **Broken Deep-Link HTML Fallbacks:** Missing edge rewrites, `404.html` stamping regressions, or misconfigured subpath prefixes cause hard reloads on nested routes (e.g., `/<app>/watch/<id>`) to return raw CDN `404` pages.
4. **Live-Origin Runtime & Layout Regressions:** Production-only CSP headers, CORS restrictions, missing runtime env/config stamps, asset `404`s, blank hydration shells, or horizontal viewport overflow slip past localhost checks and degrade real users silently.

#### Plain-Language Key Terms
* **Canonical Public Origin:** The authoritative public HTTPS URL where end users actually load the deployed application (including any custom domain, subpath mirror, or CDN distribution—never just a staging preview or `localhost`).
* **CDN Propagation Polling:** Repeatedly checking the live origin with bounded backoff (`60–180s`) after a deploy finishes so edge caches have time to invalidate before declaring a SHA mismatch.
* **Deep-Link HTML Fallback:** The edge/CDN rewrite rule that serves the SPA's stamped `index.html` shell when a user navigates directly to or hard-reloads a nested application route.

#### Normative Four-Stage Post-Merge & Post-Deploy Contract (`MUST`)
Merging a Pull Request **MUST NOT** be treated as *"verified live."* Every deployable SPA, interactive demo, or cross-repo mirror **MUST** execute an automated post-merge and post-deploy regression gate covering all four stages below:

1. **Post-Merge `main` Merge-Gate Execution (`MUST`):** Every push/merge to `main` **MUST** re-run the full deterministic CI merge gate (strict typecheck, lint, unit/wire/CDK suites, coverage safety floors, and bundle-size budgets) on the exact resulting `main` commit so concurrent-PR drift or budget creep is caught immediately.
2. **Canonical `<origin>/version.json` SHA Parity with CDN Propagation Retry Polling (`MUST`):** Immediately after deployment or cross-repo mirror sync completes, an automated post-deploy job **MUST** poll `<canonical-origin>/version.json` with bounded retry/backoff (e.g., `6–12` attempts across `60–180s` to absorb CDN propagation) and assert that the reported source commit SHA matches the merged source repository `main` SHA (`0` stale wrapper or mirror drift).
3. **Deep-Link HTML Fallback Verification (`MUST`):** The post-deploy workflow **MUST** fetch at least one representative non-root deep-link URL on the canonical public origin and assert a valid HTML SPA shell response (`Content-Type: text/html`, stamped `<meta name="app-base-path">` / root mount container present, and zero raw host `404` error pages).
4. **Live Headless Chromium Smoke & Regression Against the Deployed Public URL (`MUST`):** Once SHA parity passes, CI **MUST** execute an automated headless Chromium smoke and regression suite directly against the canonical public origin asserting:
   * **`0` browser `console.error` messages** and **`0` uncaught `pageerror` exceptions**,
   * **`0` HTTP `>= 400` asset or critical API failures** (broken JS chunks, CSS, icons, or config payloads),
   * **Populated, non-empty DOM hydration** (real application content mounted—never stuck on a blank viewport or static boot spinner),
   * **`0px` horizontal overflow** (`document.documentElement.scrollWidth <= window.innerWidth`) **paired with the Element-Level Box-Containment Floor** ([RFC-005 Section 2.4](../rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends): `0` SVG `<text>` box overflows/`< 4px` margin kissing, `0` HTML control/card/pill parent-box escapes or non-scrollable overflows, and `0` cards stuck at `opacity: 0`) across Mobile (`390px`), Tablet (`768px`), and Desktop (`1280px`/`1440px`) viewports, and
   * **Critical interactive & API smoke probes** (verifying at least one core user route transition, reload, or opted-in [`RFC-005`](../rfc-005/03-ci-cd-architecture-and-contribution-sync.md#31-zero-drift-e2e-binding--opt-in-ci-gate) `[SPEC-*]` live-origin check) proving end-to-end production health.

```mermaid
flowchart LR
    PR["PR Checks Green\n(Local dist/ E2E)"] --> MERGE["Merge to main"]
    MERGE --> MAINCI["1. Post-Merge main CI\n(Typecheck + Coverage + Budgets)"]
    MAINCI --> DEPLOY["Deploy / Mirror Sync\nto Canonical Origin"]
    DEPLOY --> SHA["2. Poll origin/version.json\n(Retry until Source SHA Matches)"]
    SHA --> DEEP["3. Deep-Link HTML Fallback\n(Nested Route -> Stamped Shell)"]
    DEEP --> CHROME["4. Live Chromium Regression\n(0 Errors/404s, Hydrated DOM,\n0px Overflow, Interactive Probes)"]
    CHROME --> LIVE["Verified Live"]
```

#### 10.12.5 Deterministic 5-State Ticket Delivery Lifecycle FSM (`MUST`)

##### Plain-Language Problem (For Both Engineers & Product Designers)
Native `Closes #N` closes an issue the instant a Pull Request merges to `main`. In real multi-repo teams, that creates a credibility gap for **product designers, PMs, QA, and autonomous AI agents**: a ticket flips to *"Closed / Done"* even while post-merge `main` CI is red, an npm package publish failed, a CDN wrapper mirror is still serving yesterday's build, or the live production URL has a layout/console regression. Meanwhile, asking humans to manually drag Kanban cards across *"Merged"*, *"QA"*, and *"Live"* columns drifts within days.

The **Deterministic 5-State Ticket Delivery Lifecycle FSM** *(plain language: an automated 5-step status badge updated strictly by CI—never manual dragging)* guarantees that any engineer, product designer, or AI orchestrator can glance at a single issue badge and know with **100% certainty** whether a change is still in flight, merged-but-not-yet-live, broken post-merge, actively being fixed, or truly **verified live in production**.

##### The Five Mutually Exclusive `delivery:*` States (`MUST`)
Every tracked issue **MUST** carry **strictly one** active `delivery:*` label at any moment:

| # | State Label | Plain-Language Meaning (Product & Engineering) | Automated Trigger & Issue/Timeline Action |
| :-: | :--- | :--- | :--- |
| **1** | **`delivery:in-progress`** | *"Work is actively under review in an open PR."* | Initial feature PR opened linking `#N`. Atomically strip any prior `delivery:*` label and apply `delivery:in-progress`. |
| **2** | **`delivery:merged-pending-prod`** | *"Code merged to `main`, NOT yet proven live in prod."* | PR merged to `main`; awaiting post-merge `main` CI, package publish / static deploy, and live-origin regression. Atomically swap label to `delivery:merged-pending-prod`. |
| **3** | **`delivery:verification-failed`** | *"Merged code broke post-merge, publish, or live prod—auto-reopened for action."* | Deterministically entered whenever **any** post-merge gate fails (`main` merge gate, npm publish, `<origin>/version.json` SHA mismatch, deep-link fallback failure, live headless-browser regression, or scheduled/canary live regression). **Automatically re-opens `#N`** (if GitHub auto-closed it on `Closes #N`) and posts the exact failing workflow run URL + failure class. |
| **4** | **`delivery:remediating`** | *"A fix PR is actively open to resolve the post-merge failure."* | Automatically entered when a fix PR is opened referencing a `delivery:verification-failed` issue. Merging the fix PR transitions the issue back to `delivery:merged-pending-prod`. |
| **5** | **`delivery:live-verified`** | *"Verified live in production with clickable proof—safe for design/QA sign-off."* | Terminal **Live-in-Prod** state, stamped **only** when the repository's terminal gate passes:<br>• **Deployable SPAs / Mirrors:** `post-deploy-regression` passes against the canonical live URL (`version.json` SHA match + deep-link fallback + `0` console/page/404 errors + `0px` overflow + critical probes).<br>• **Publishable Packages / CLIs:** `publish-packages` succeeds on the target npm registry.<br>• **Pure Docs / RFCs / Non-Deployed Repos:** `main` merge gate passes (prevents deadlocks).<br>Auto-closes `#N` (if reopened during remediation) and records the verified live URL or package version + source commit SHA on the issue timeline. |

```mermaid
stateDiagram-v2
    state "delivery:in-progress" as InProgress
    state "delivery:merged-pending-prod" as MergedPendingProd
    state "delivery:verification-failed" as VerificationFailed
    state "delivery:remediating" as Remediating
    state "delivery:live-verified" as LiveVerified

    [*] --> InProgress: PR opened linking issue
    InProgress --> MergedPendingProd: PR merged to main
    MergedPendingProd --> LiveVerified: Terminal gate passed
    MergedPendingProd --> VerificationFailed: Post-merge or live gate failed - auto-reopen
    VerificationFailed --> Remediating: Fix PR opened referencing issue
    Remediating --> MergedPendingProd: Fix PR merged to main
    LiveVerified --> VerificationFailed: Scheduled canary live regression - auto-reopen
    LiveVerified --> [*]
```

##### Four Structural Determinism Invariants (`MUST`)
1. **Single-State Mutual Exclusion (`MUST`):** Strictly `1` active `delivery:*` label per issue at any time—every transition atomically strips all other `delivery:*` labels so conflicting states (`delivery:merged-pending-prod` + `delivery:live-verified`) are structurally impossible.
2. **Zero Manual Dragging (`MUST`):** All state transitions are 100% CI event-driven (GitHub Actions + `@build-once-spa/governance`)—never manually edited on Kanban boards.
3. **Auto-Reopen on Post-Merge Failure (`MUST`):** Entering `delivery:verification-failed` **MUST** automatically re-open `#N` if `Closes #N` auto-closed it on merge, eliminating silently broken *"Closed"* tickets.
4. **Immutable Timeline Audit Trail (`MUST`):** Every failure and terminal transition **MUST** append verifiable evidence to the issue timeline (exact failing run URL + failure class on `delivery:verification-failed`; verified canonical live URL or published npm package version + source commit SHA on `delivery:live-verified`).

*See also [`RFC-004 Section 3.7 — Closed-Loop AI Agent Supervision`](../rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must) for how this FSM eliminates the **"Hallucinated Done"** failure mode in autonomous AI coding agents.*

#### Quantitative & Qualitative Before-vs-After Impact Analysis (Engineering & Product Design)
*Baseline assumptions: real observed **60% post-merge/mirror drift rate across 5 active ecosystem repositories** prior to rollout; conservative **10-engineer org** shipping **160 PRs/month** (`$125/hr` blended rate) across `3–5` deployed SPAs/mirrors + published npm packages, using standard GitHub Actions + bundled headless Chromium (`$0` third-party SaaS licensing).*

| Dimension (Engineering & Product Clarity) | Status Quo (PR-Green-Only + `Closes #N` + Manual Board Check) | With Sections 10.12 & 10.12.5 (Live Regression + 5-State Delivery FSM) | Conservative Annual / Operational Delta |
| :--- | :--- | :--- | :--- |
| **Observed Post-Merge / Live-Origin Drift Rate** | **60% observed drift** across 5 active repos (stale wrapper SHAs, unverified live mirrors, silent post-merge drift) | **0% silent drift** — every deploy polls `version.json` SHA + live Chromium regression before `delivery:live-verified` | **Eliminates silent release drift** |
| **False-"Done" Tickets (Closed Despite Broken Prod/Publish)** | **`8–15%`** of merged tickets closed by `Closes #N` before live/publish verification succeeds | **`0%`** — `delivery:verification-failed` auto-reopens `#N` with exact failing run URL + failure class | **100% trustworthy ticket state** |
| **Live Regression Detection Latency** | **`2–48 hours`** (caught by designers, QA, or end users after deploy) | **`60–180 seconds`** automated post-deploy & canary alert | **> 95% faster** incident detection |
| **Engineering Triage, Re-Sync & Status-Check Toil** | `85–210 eng-hrs/yr` lost to stale-mirror debugging, concurrent-PR `main` drift, and *"is this live?"* Slack/board checks | Automated CI state machine + single-source live URL/SHA timeline proof | **`85–210 eng-hrs/yr` (`$10,600–$26,250/yr`) reclaimed** |
| **Product Designer & QA Experience (Qualitative)** | Designers check stale previews, file duplicate bugs against unpropagated CDNs, and ping engineers to ask *"is #N actually live?"* | Designers look for one crisp **`delivery:live-verified`** badge + clickable live URL/SHA link before visual sign-off | **Zero status ambiguity across Product, Design & Eng** |
| **AI Coding Agent Reliability (Qualitative)** | Agents see *"PR merged / issue closed"* and hallucinate completion even when live deploy or publish failed | Closed-loop FSM blocks *"Done"* claims until `delivery:live-verified` and auto-reopens `#N` for remediation | **Eliminates AI "Hallucinated Done" escapes** |
| **Incremental CI Compute & Maintenance Cost** | `$0` baseline | `~1–2 min/deploy` headless smoke + label sync (`$0–$15/mo` Actions runner minutes) | **`~$0–$180/yr`** compute · Payback **< 1 week** |

> **Explicit Trade-Offs & Where *Not* to Adopt:**
> - **Exempt Scope:** Disposable `< 2 week` hackathon prototypes, private single-developer scratch repos with zero external users/stakeholders, or air-gapped repos without CI runners should **not** wire full post-deploy browser jobs or label FSMs.
> - **Non-Deployed Libraries / CLIs / Docs:** Pure utility libraries, CLI packages, IaC-only stacks, and spec-only Markdown repos are **exempt from Stages 2–4** (no hosted web origin) and use their native terminal FSM gate (`publish-packages` for npm packages/CLIs; `main` merge gate for pure docs/RFCs) so tickets never deadlock.
> - **Trade-Off:** Adds `~60–180s` of post-deploy verification latency before a ticket transitions from `delivery:merged-pending-prod` to `delivery:live-verified`, plus one thin reusable workflow caller per repository.

---

## Where to Go Next

- **Progress:** **Chapter 4 of 5 complete** (Testing Pyramid, Merge Gates, Executable RFC Sync, Cold-Start UX, Quantitative Analysis, UI Craft, Full-Stack Onboarding, Explicit Data Contracts, 6-Class Ecosystem Propagation Matrix, Mandatory Post-Merge / Post-Deploy Live Origin Regression Gates & Deterministic 5-State Ticket Delivery Lifecycle FSM).
- **Navigation:** [**← Previous: Chapter 03 — Readability & Control Flow**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**Next: Chapter 05 — Anti-Patterns & Binary PR Checklist (Final Chapter) →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**🧰 Full Tech Stack Onboarding →**](../../docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
