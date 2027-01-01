<div align="center">

# RFC-001: Full-Stack Engineering Coding Style, Abstraction Boundaries & Modularity Specification

**Executive Spine (v2.20) — Problem-first full-stack engineering standard for client libraries, app composers, build tooling, and AWS serverless services.**

![RFC-001 v2.20](https://img.shields.io/badge/RFC--001-v2.20%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-Executive%20Spine-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**04b UI & Contracts →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**04c Post-Deploy & FSM →**](./04c-post-deploy-and-delivery-fsm.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**06 Doc & PR Budgets →**](./06-atomic-doc-and-pr-budgets.md) &nbsp;·&nbsp; [**🧪 Examples (Arch/Types) →**](../../examples/rfc-001-arch-and-types.md) &nbsp;·&nbsp; [**🧪 Examples (Gates) →**](../../examples/rfc-001-readability-and-gates.md)

</div>

---

| Field | Value |
| :--- | :--- |
| **RFC ID** | `RFC-001` |
| **Author** | Bradley Awodu |
| **Status** | Active Specification (`v2.20`) |
| **Scope** | All client applications, shared component/plugin libraries, platform SDKs, build/deploy tooling, and API/event-driven serverless backend services |
| **Normative Language** | `MUST`, `MUST NOT`, `REQUIRED`, `SHALL`, `SHOULD`, `MAY`, and `OPTIONAL` follow [RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119) *(plain language: **`MUST`** = hard rule enforced by CI/reviews; **`SHOULD`** = strong default with documented exceptions; **`MAY`** = optional)*. |

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **Normative Requirement** | Binding requirement level defined by IETF RFC 2119 (`MUST` vs. `SHOULD`). | `MUST` means CI rejects violations; `SHOULD` means do this by default unless you have a good reason not to. |
| **Zero-Platform-Awareness** | Architectural isolation restricting OS, browser, and OEM vendor APIs to dedicated boundary adapters. | UI components never ask "am I on Samsung TV or Chrome?"—they only read simple capability flags. |
| **Dependency Injection (DI)** | Passing external dependencies (backends, loggers, clocks) into factories via typed interfaces rather than hardcoding imports. | Swap a commercial streaming API for a local Jellyfin server or an in-memory test double without editing UI code. |
| **Atomic Selector (`select*`)** | Pure read-only accessor function decoupling callers from internal store nesting. | Components ask for `selectActiveProfile(state)` instead of digging through `state.a.b.c`, so refactors do not break views. |
| **Semantic Readability ([Section 7.5](./03-readability-and-conventions.md#75-semantic-readability-statement-ordering--object-contract-documentation-must--should))** | Separating guard, setup, compute, and commit phases visually and documenting exported contracts with intent-level JSDoc. | Break functions into clear visual paragraphs with short "why" comments on shared types so reviewers scan fast. |
| **Post-Departure Mechanical Guardrails ([Section 14.1](#141-active-amendment-v25-invariant-based-governance-predicate-calibration-post-departure-guardrails--granular-repo-sync))** | Promoting architecture boundaries from tribal reviewer memory into blocking CI AST checks so standards survive engineer rotation. | If a rule only lives in one person's head, it erodes the week they switch teams—encode it into the linter instead. |

### Specification Chapters (Read in Order: Chapters 1 → 6)

| Chapter | Sections Covered | Key Enforced Invariants |
| :--- | :--- | :--- |
| **[Chapter 01 — Architecture & Layer Isolation](./01-architecture-and-isolation.md)** | Sections 4, 5 & 9 *(Isolation, Placement, Anti-Buckets, Engine Policy, Granularity & Build-Once)* | Zero-Platform-Awareness Law, unidirectional tiers, EventBus + plugin lifecycle, **§4.6 Deterministic Module & Package Placement Protocol**, **§4.7–4.8 Anti-Generic-Buckets & Domain-Owned Co-Location**, **§4.9 Build & Runtime Engine Selection Guide & 3-Class Policy**, 4-tier granularity (`<= 150 LOC` soft target / `<= 250 LOC` hard ceiling), build-once runtime & staged bootstrap gates |
| **[Chapter 02 — DI, Capability Contracts & Backend](./02-backend-middleware-di.md)** | Section 6 *(Dependency Injection & Serverless Services)* | Safe-default `DeviceContext`, declarative `VideoCapabilityProfile`, DI `MediaBackendContract`, legacy TV safety, serverless `Router -> Middleware DI -> Controller -> Service` |
| **[Chapter 03 — Readability, Topologies & Control Flow](./03-readability-and-conventions.md)** | Sections 7 & 8 *(Folders, Naming, Backwards Compatibility, Readability, Strongly-Typed-First & Defensive Flow)* | Canonical client/backend folders, **[Section 7.1.1 feature-first browser SPA `src/` topology, layer boundaries, decision tree & opt-in rollout](./03-readability-and-conventions.md#711-browser-spa-application-src-topology)** (`RFC-001-SPA-SRC-TOPOLOGY` / `RFC-001-SPA-LAYER-BOUNDARIES`), naming grammar, atomic `select*`, **[Section 7.4 Backwards Compatibility, Additive Evolution & Deprecation Discipline](./03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-must--should)**, **Section 7.5 semantic paragraphing & contract JSDoc**, **Section 7.6 import specifier policy**, **[Section 7.7 language-agnostic strongly-typed-first code, scripts & automation](./03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)**, tri-state async, 5-tier `BEX-*` errors |
| **[Chapter 04 — Semantic Testing & Merge Gates](./04-testing-and-merge-gates.md)** | Sections 10.1–10.7 *(Tests, Coverage Floors, RFC Sync, Cold-Start UX & Quantitative Analysis)* | Expressive `describe -> it("should ... when ...")` grammar, strict `.test.ts`, `mockFactory<T>`, **80/75/80 floors, Ticket-First + Assign-at-Start + `<= 3 pt` (`<= 1d`) blast-radius ladder, Section 10.4.1 Dependency-Ordered Fail-Closed Workflow Stage DAGs, Sections 10.5–10.7 (RFC Sync, Cold-Start UX & Quantitative Analysis)** |
| **[Chapter 04b — UI Craft, Onboarding, Data Contracts & Propagation](./04b-ci-pipelines-and-scorecard.md)** | Sections 10.8–10.11 *(UI Craft, Stack Onboarding, [Data Contracts](./04b-ci-pipelines-and-scorecard.md#1010-explicit-data-contracts-for-configurable-abstractions-should--tier-2-soft-heuristic-must-for-published-clis--configs), [6-Class Propagation](./04b-ci-pipelines-and-scorecard.md#1011-six-class-ecosystem-propagation-matrix-should--tier-2-soft-heuristic))* | Cinema-grade UI craft, living tech stack onboarding, explicit data contracts, and 6-class ecosystem propagation |
| **[Chapter 04c — Post-Deploy Gates, 5-Phase (5-State) Delivery FSM & Orthogonal Tiered Verification](./04c-post-deploy-and-delivery-fsm.md)** | Sections 10.12–10.12.7 *([Post-Deploy Gate](./04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must), [5-Phase FSM](./04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must), [Orthogonal Tiered Verification](./04c-post-deploy-and-delivery-fsm.md#10126-tiered-verification-trust-hierarchy-qa--dev--agentic--ledger-must--should) & [Board Parity](./04c-post-deploy-and-delivery-fsm.md#10127-delivery-label--project-board-status-single-source-parity-must))* | Mandatory post-merge/post-deploy live-origin regression + all-run audit, deterministic 5-phase (5-state) delivery FSM, and orthogonal `QA > dev > agentic` verification ledger/floor with `delivery:live-verified` floor semantics |
| **[Chapter 05 — Anti-Patterns & Binary Checklist](./05-checklist-and-anti-patterns.md)** | Sections 12 & 13 *(Before/After Refactors & PR Sign-Off)* | Concrete Before/After refactors & binary PR/AI compliance checklist |
| **[Chapter 06 — Atomic Markdown & PR Size Budgets](./06-atomic-doc-and-pr-budgets.md)** | Section 15 *(Cognitive-Load Ceilings for Docs, PRs & Atomic Tasks)* | `<= 1,750` soft / `<= 3,500` hard word budget per Markdown file (`RFC-001-DOC-WORD-BUDGET`), `warn 300` / `max 750` changed lines per PR (`spa-app` warn `560`; `RFC-001-PR-DIFF-BUDGET`), lockfile/generated exemptions & escape hatch, `<= 3 pt` (`<= 1d`) Composite Blast-Radius Ladder & PR-Budget Calibration (`Section 15.5`), curated directory `README.md` & living package docs sync (`RFC-001-DIRECTORY-LANDING-README`, `RFC-001-LIVING-PACKAGE-DOCS-SYNC`) |

---

## 1. Executive Summary (BLUF)

### 1.1 Baseline State & Enumerated Architectural Gaps
Without a binding engineering specification, multi-surface client and backend codebases accumulate eight recurring structural gaps—even after superficial "clean-up" refactors that split large files by line count:

* **G1 — Leaked Platform & Vendor Identity:**
  * UI components, player controllers, and domain code directly inspect `navigator.userAgent`, `window.<vendorApi>`, or `if (platform === 'tizen')` / `if (backend === 'providerB')`.
  * Hardware constraints (memory ceilings, buffer pruning, DRM quirks) are hardcoded inline instead of declared in capability profiles.
* **G2 — Shallow File Splitting ("Fake Modularity"):**
  * Oversized 600-line files are split arbitrarily into 200-line files that still share mutable state, mix DOM + fetch + policy logic, and dump unrelated helpers into `*Utils` monoliths.
  * Individual signal sources (UA parsing, vendor API checks, hardware probes) cannot be unit-tested in isolation.
* **G3 — Tightly Coupled Feature Subsystems:**
  * Core media/app controllers directly import and call analytics, QoS telemetry, ads, watch-history, presence, skip-cues, and paywall logic.
  * Adding, disabling, or replacing one cross-cutting feature requires editing the core engine.
* **G4 — Inline Backend SDK Instantiation & Bloated Handlers:**
  * API and Lambda handlers call `new SomeService(process.env...)` inline, mix body parsing + retries + status formatting, and lack a uniform response envelope or OpenAPI contract.
* **G5 — Direct State Traversal & Copy-Pasted Accessors:**
  * Views and controllers dereference deep paths (`state.deviceInfo.deviceContext.foo`) directly, breaking on every state refactor.
  * Symmetrical domain slots (`currentEpisode*` vs. `nextEpisode*`) duplicate 15+ near-identical getters.
* **G6 — Fragile Async States, Unvalidated Inputs & Unbounded Failures:**
  * Async code collapses `undefined` (loading) into `false`, triggering premature playback or bypassed entitlement gates.
  * Missing startup config fails cryptically at runtime, malformed telemetry payloads crash playback, one corrupt video source breaks an episode, and one failing record aborts an entire `Promise.all` batch.
* **G7 — Untyped Errors, Alert Noise & Opaque Stack Traces:**
  * Raw `throw new Error('failed')` mixes expected business blocks (paywall, geo-lock, maturity rating) with technical P0 crashes.
  * Anonymous lambdas inside watchers and middleware produce `(anonymous)` production stack frames with no route or service correlation code.
* **G8 — Local-Only Verification & Drifting Inline Mocks:**
  * Tests live exclusively in distant top-level suites using ad-hoc inline object literals that break whenever a contract adds a field.
  * Client changes are validated only on `localhost` instead of live subpath/CDN/DRM previews, letting environment-only regressions ship to production.

---

### 1.2 Explicit Cost Breakdown (Status Quo vs. Adoption)

#### Cost of Status Quo (Ongoing Tax of Inaction)
Assuming a 10–15 engineer client/backend org (~`$150/hr` fully loaded):
* **Cross-Platform & Coupling Regression Tax (`G1`, `G3`):**
  * `2–4 hrs/engineer/week` debugging platform-specific regressions and untangling coupled subsystems (`~1,000–2,000 eng-hrs/yr` ≈ **`$150K–$300K/yr`**).
  * Onboarding a new Smart TV/console OEM or backend provider takes **2–4 weeks** of risky cross-cutting edits instead of **2–4 days** of isolated additive modules.
* **PR Review Churn & Mock Maintenance Tax (`G2`, `G5`, `G8`):**
  * `1–2 hrs/engineer/week` arguing architecture style in PR comments, updating 30+ brittle inline test mocks after schema tweaks, and re-verifying broken local-only setups (`~500–1,000 eng-hrs/yr` ≈ **`$75K–$150K/yr`**).
* **Incident Triage & On-Call Alert Fatigue (`G4`, `G6`, `G7`):**
  * Missing route/service error codes and `(anonymous)` stack frames inflate incident MTTR by **2×–3×** per production issue.
  * Unseparated business restrictions (`BEX-*`) trigger false-positive technical alerts and mask real P0 playback/API outages.
* **Production Hotfix Risk (`G6`, `G8`):**
  * Environment-specific subpath/asset/DRM defects caught post-deploy require emergency release cycles (`4–8 eng-hrs` + QA certification rework per incident).

#### Cost of Adopting `RFC-001` (Investment Required)
* **Upfront Scaffolding Overhead (New Work):**
  * **~10–15% higher initial authoring time** (`~1–2 extra hours` when introducing a brand-new domain slice, platform adapter, or backend service) to create canonical folders, selectors, fixtures, and co-located tests.
* **Incremental Migration Cost (Existing Codebases):**
  * **~2–4 engineering days per legacy slice/service** migrated opportunistically during normal feature work (no big-bang freeze required).
* **Infrastructure & Licensing OpEx Delta:**
  * **`$0` new third-party licensing** (100% standard language primitives, zero heavyweight DI container runtime bloat).
* **Payback Period:**
  * Eliminating even **1.5 hrs/wk** of review/debugging friction across 10 engineers recovers **`~750 hrs/yr` (`~$112K/yr`)**, paying back initial slice scaffolding within **< 1 sprint**.

#### Comparative Summary (Status Quo vs. RFC-001 Adoption)

| Dimension (Assumes 10–15 Eng Org · `$150/hr` Loaded) | Status Quo (Ad-Hoc Style & Tribal Review) | With `RFC-001` (Executable Guardrails & Boundaries) | Conservative Annual Delta |
| :--- | :--- | :--- | :--- |
| **Platform / Coupling Regressions (`G1`, `G3`)** | `2–4 hrs/eng/wk` untangling vendor branches (`~1,000–2,000 hrs/yr`) | Isolated capability contracts & event-bus plugins | **`~$150K–$300K/yr`** eng time avoided |
| **PR Style Churn & Brittle Mocks (`G2`, `G5`, `G8`)** | `1–2 hrs/eng/wk` manual style nitpicks & mock repairs (`~500–1,000 hrs/yr`) | Deterministic `rfc-score` CI gate + typed `mockFactory<T>` | **`~$75K–$150K/yr`** eng time reclaimed |
| **New OEM / Backend Provider Onboarding** | `2–4 weeks` cross-cutting edits across core controllers | `2–4 days` additive boundary adapter | **4×–6× faster** surface expansion |
| **Direct Tooling / Licensing OpEx** | `$0` baseline | `$0` (native Node/TS + open-source CLI) | **`$0/yr` licensing** · Payback **< 1 sprint** |

> **Where *Not* to Adopt (Explicit Trade-Off):** Skip full `RFC-001` scaffolding for disposable 48-hour hackathon prototypes or single-file throwaway scripts where lifetime is `< 2 weeks` (use Tier 3 Provisional freedom until the codebase graduates to shared ownership).

---

### 1.3 Recommendations Matched 1-to-1 to Problems & Gaps

Adopt **Option 1 (Layered Capability-Contract, Plugin-Registry & Middleware-DI Architecture)** as the binding specification across all client and backend repos:

1. **R1 (Solves G1 / P1 — Zero-Platform-Awareness & Capability Contracts):**
   * Quarantine all OEM/device/vendor knowledge to four boundary slices (`DeviceInfo`, `BackendAdapter`, `Analytics/QoS`, `Config`).
   * Enforce `...initialState` safe no-op defaults + typed `VideoCapabilityProfile` presets so shared UI/player code never branches on platform or backend names (see [Chapter 01: Section 4.1 — Zero-Platform-Awareness](./01-architecture-and-isolation.md#41-the-zero-platform-awareness-law-must) and [Chapter 02: Sections 6.1–6.3 — Capability Contracts & DI](./02-backend-middleware-di.md#61-client-safe-default--spread-override-capability-contract-must)).
2. **R2 (Solves G2 / P2 — Four-Tier Granularity & Canonical Vertical Topologies):**
   * Replace `*Utils` monoliths and shallow line-count splits with signal-separated directories (`deviceDetection/{index,userAgent,deviceAPI}`), atomic T1–T4 boundaries, and canonical client/backend slice layouts (see [Chapter 01: Sections 5.1–5.2 — Granularity](./01-architecture-and-isolation.md#51-the-four-tier-module-granularity-table--two-threshold-size-policy) and [Chapter 03: Sections 7.1–7.2 — Topologies & Naming](./03-readability-and-conventions.md#71-canonical-directory-topologies-should-boundary-isolation-must)).
3. **R3 (Solves G3 / P3 — Event-Bus Decoupling & Plugin Lifecycle Registry):**
   * Decouple cross-cutting subsystems via scoped Event Buses (`eventBusPlayer`, `eventBusAds`), a `{ name, install, destroy }` plugin registry (`modulesRegister`), and dedicated `watchers/` with guaranteed teardown (see [Chapter 01: Sections 4.3–4.4 — Event Buses & Plugins](./01-architecture-and-isolation.md#43-event-bus-lateral-decoupling-must)).
4. **R4 (Solves G4 / P4 — Backend Middleware-DI Pipeline):**
   * Enforce `Router → Middleware DI (createServices + immutable event.dependencies) → Thin Controller → Domain Service` with uniform `{ code, type, message, data? }` envelopes, `open-api.yaml` contracts, and bounded retry/remediation (see [Chapter 02: Section 6.6 — Backend Middleware DI](./02-backend-middleware-di.md#66-backend-middleware-injected-service-architecture-must) and [Chapter 03: Section 7.1B — Backend Topology](./03-readability-and-conventions.md#b-backend-microservice-topology)).
5. **R5 (Solves G5 / P5 — Atomic Selectors & Parametric Factories):**
   * Route all state reads through atomic `select*` selectors and eliminate duplicated slot getters via parametric factories (`createEpisodeGetters`) annotated with greppable symbol comments (see [Chapter 01: Section 5.3 — Parametric Factories](./01-architecture-and-isolation.md#53-higher-order-parametric-factories-with-greppable-symbol-comments-should) and [Chapter 03: Section 7.3 — Atomic Selectors](./03-readability-and-conventions.md#73-atomic-selector-boundary-must)).
6. **R6 (Solves G6 / P6 — Tri-State Async, Two-Tier Validation & Defensive Isolation):**
   * Preserve `undefined` vs. `null` vs. resolved values; throw `TypeError` at startup factories while warning + early-returning on background telemetry; quarantine corrupt upstream entries and isolate per-item errors in `Promise.all` fan-outs (see [Chapter 03: Sections 8.1–8.2 & 8.4 — Defensive Control Flow](./03-readability-and-conventions.md#81-tri-state-async-modeling-must)).
7. **R7 (Solves G7 / P7 — Five-Tier Error Taxonomy & Named Stack Frames):**
   * Classify every client error across five enums (separating `BusinessRestrictionErrorCodes` from technical alerts with automatic route/service prefixes) and name watcher/middleware functions (see [Chapter 01: Section 4.4 — Named Watchers](./01-architecture-and-isolation.md#44-self-registering-plugin-lifecycle--named-reactive-watchers-must) and [Chapter 03: Section 8.3 — Five-Tier Errors](./03-readability-and-conventions.md#83-five-tier-structured-client-error-taxonomy-must)).
8. **R8 (Solves G8 / P8 — Build-Once Runtime Invariants, Fixtures & Live Preview Verification):**
   * Enforce runtime base-path/asset resolution, staged bootstrap gates, 1:1 co-located `__tests__/`, reusable `mockFactory<T>` `__fixtures__/`, config-permutation tests, and live preview verification under the PR Quality Contract (see [Chapter 01: Section 9 — Build-Once Runtime](./01-architecture-and-isolation.md#9-build-once-environment-agnostic--operational-invariants) and [Chapter 04: Section 10 — Testing & Merge Gates](./04-testing-and-merge-gates.md#10-testing-fixtures--code-review-discipline)).

### 1.4 High-Signal Documentation & Co-Located Rule Examples (`SHOULD` / `MUST` — `RFC-001-HIGH-SIGNAL-DOCS`)

**Rule Examples:** [`RFC-001-HIGH-SIGNAL-DOCS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-high-signal-docs)

- **Problem-First & Cold-Start Accessibility (`SHOULD`):** Lead with concrete failure modes, plain-language definitions, populated cold-start defaults, Before-vs-After quantitative framing, and `Where to Go Next` footers.
- **Co-Located Rule Example Links (`MUST`):** Every owning RFC or post-mortem document **MUST** place each rule's `**Rule Examples:**` link directly inside its owning rule section (`#<docAnchor>`), and **MUST NOT** dump rule example links into a top-of-page preamble block before the first section heading (enforced mechanically by `npm run verify:examples`).

---

## 2. Quantified Baseline, Gap Matrix & Recommendation Map

| ID | Baseline Gap / Failure Mode | Concrete Operational Cost | Matched Recommendation | Enforcing Spec Chapter & Section |
| :-: | :--- | :--- | :--- | :--- |
| **P1** | **Platform/Vendor Branch Scatter (`G1`)**<br>`if (platform === 'tizen')` or `if (backend === 'providerB')` across 15+ UI/player files. | 2–4 weeks per new OEM/backend; high cross-platform regression rate. | **R1:** Zero-Platform-Awareness Law + Safe-Default `DeviceContext` & `BackendContract`. | [Ch. 01 Sec. 4.1 (Isolation)](./01-architecture-and-isolation.md#41-the-zero-platform-awareness-law-must), [Ch. 02 Sec. 6.1–6.3 (DI)](./02-backend-middleware-di.md#61-client-safe-default--spread-override-capability-contract-must) |
| **P2** | **Shallow File Splitting (`G2`)**<br>600-LOC file cut into 200-LOC files still mixing DOM, fetch, state, and `*Utils` monoliths. | High PR review churn; modules untestable without heavy global mocks. | **R2:** Four-Tier Granularity + Signal-Separated Directories + Canonical Topologies. | [Ch. 01 Sec. 5.1–5.2 (Granularity)](./01-architecture-and-isolation.md#51-the-four-tier-module-granularity-table--two-threshold-size-policy), [Ch. 03 Sec. 7.1–7.2 (Topologies)](./03-readability-and-conventions.md#71-canonical-directory-topologies-should-boundary-isolation-must) |
| **P3** | **God Controllers & Feature Coupling (`G3`)**<br>Player core directly imports analytics, ads, watch-history, presence, skip-cues, paywall. | Editing or removing one ancillary feature risks P0 playback breakage. | **R3:** Scoped Event Buses + `{ name, install, destroy }` Plugin Registry + `watchers/`. | [Ch. 01 Sec. 4.3–4.4 (Event Bus & Plugins)](./01-architecture-and-isolation.md#43-event-bus-lateral-decoupling-must) |
| **P4** | **Inline Backend SDKs & Leaky Handlers (`G4`)**<br>Handlers call `new Service(process.env...)`, retry inline, and return ad-hoc JSON. | Tight env coupling; duplicated retry/error bugs; slow handler testing. | **R4:** `Router → Middleware DI → Thin Controller → Domain Service` + Uniform Envelopes. | [Ch. 02 Sec. 6.6 (Backend DI)](./02-backend-middleware-di.md#66-backend-middleware-injected-service-architecture-must), [Ch. 03 Sec. 7.1B (Backend Tree)](./03-readability-and-conventions.md#b-backend-microservice-topology) |
| **P5** | **Direct State Coupling & Duplicated Getters (`G5`)**<br>Raw `state.a.b.c` reads; 15+ copy-pasted getters per symmetrical slot. | Cascading breakages on every state refactor; silent drift across slots. | **R5:** Atomic `select*` Boundary + Parametric Factories with Greppable Comments. | [Ch. 01 Sec. 5.3 (Factories)](./01-architecture-and-isolation.md#53-higher-order-parametric-factories-with-greppable-symbol-comments-should), [Ch. 03 Sec. 7.3 (Selectors)](./03-readability-and-conventions.md#73-atomic-selector-boundary-must) |
| **P6** | **Async Races, Corrupt Inputs & Batch Aborts (`G6`)**<br>`undefined` treated as `false`; bad telemetry crashes playback; 1 bad item kills batch. | Wrong entitlement gates; preventable playback crashes; partial batch data loss. | **R6:** Tri-State Async + Two-Tier Validation + Corruption Quarantine + Isolated Fan-Out. | [Ch. 03 Sec. 8.1–8.2 & 8.4 (Control Flow)](./03-readability-and-conventions.md#81-tri-state-async-modeling-must) |
| **P7** | **Untyped Errors & Opaque Stacks (`G7`)**<br>Raw `Error('failed')` mixes paywall/geo blocks with crashes; `(anonymous)` stack traces. | 2×–3× slower incident MTTR; false-positive technical alerts & on-call fatigue. | **R7:** Five-Tier Error Taxonomy (`BEX-*` split + route/service codes) + Named Functions. | [Ch. 01 Sec. 4.4 (Named Watchers)](./01-architecture-and-isolation.md#44-self-registering-plugin-lifecycle--named-reactive-watchers-must), [Ch. 03 Sec. 8.3 (5-Tier Errors)](./03-readability-and-conventions.md#83-five-tier-structured-client-error-taxonomy-must) |
| **P8** | **Local-Only Verification & Drifting Mocks (`G8`)**<br>Inline hand-rolled mocks in distant tests; `localhost`-only QA sign-off. | 30+ broken tests per schema change; subpath/CDN/DRM regressions reaching prod. | **R8:** Build-Once Runtime + Staged Gates + `mockFactory` Fixtures + Live Preview Sign-Off. | [Ch. 01 Sec. 9 (Build-Once)](./01-architecture-and-isolation.md#9-build-once-environment-agnostic--operational-invariants), [Ch. 04 Sec. 10 (Tests & Gates)](./04-testing-and-merge-gates.md#10-testing-fixtures--code-review-discipline) |

---

## 3. Goals & Explicit Non-Goals

### Goals
* Define an **unambiguous, enforceable full-stack specification** covering client apps, shared component/plugin libraries, build/deploy tooling, and API/event-driven backend microservices.
* Remain **100% framework-agnostic**: every invariant maps cleanly across Plain ES Module JS (Web Components / EventTarget), React, Vue, TypeScript, and Node.js/AWS Serverless.
* Provide **concrete Before/After examples** and a **binary compliance audit checklist** usable by both human reviewers and automated/AI tooling.

### Explicit Non-Goals
* **Not a character-level formatting bikeshed:** Semicolons, quotes, trailing commas, and indentation width belong exclusively to automated formatters (`prettier` / `eslint`). In contrast, *semantic readability*—vertical paragraphing between logical phases, fail-fast statement ordering, and intent-level contract JSDoc—**is** in scope (see [Chapter 03: Section 7.5 — Semantic Readability](./03-readability-and-conventions.md#75-semantic-readability-statement-ordering--object-contract-documentation-must--should)) because formatters cannot infer reader intent.
* **Not a framework mandate:** This RFC does **not** require React, Vue, Redux, Vuex, or a specific cloud vendor; it specifies the *abstraction boundaries* (`CapabilityContext`, `PluginRegistry`, `Watchers`, `Selectors`, `EventBus`, `MiddlewareDI`, `ServiceLayer`) implementable in any stack.
* **Not premature scaffolding for throwaway scripts:** One-off scratch scripts (`< 80 LOC` with zero reuse) are exempt from full slice/service scaffolding.

---

---

## 11. Options & Trade-Off Matrix

| Option | Description | Upfront Cost | Ongoing Maintenance | Risk / Trade-Off |
| :--- | :--- | :--- | :--- | :--- |
| **Option 0: Status Quo (Ad-Hoc / Shallow Splits)** | Split large files by line count; allow inline platform conditionals, inline backend SDK `new` calls, and flat `services/`/`utils/` folders. | Low (immediate) | High — every new platform, plugin, or backend triggers cross-cutting regressions and brittle mocks. | Unenforceable in PR review; engineers and AI agents drift further from the intended abstraction bar each sprint. |
| **Option 1: Layered Capability-Contract, Plugin-Registry & Middleware-DI Spec *(Recommended)*** | Enforce Zero-Platform-Awareness, 4-tier granularity, canonical client & backend topologies, self-registering plugins + Event Buses, middleware DI, two-tier validation, 5-tier errors, and fixture factories. | Medium (~10–15% initial scaffolding per domain/platform/service) | Very Low — additive isolated changes, 1:1 tests, deterministic error triage, safe parallel velocity. | Higher count of small single-purpose files (10–90 LOC); mitigated by canonical folder names, barrel exports, and greppable symbol comments. |
| **Option 2: Heavyweight Reflection DI Framework (InversifyJS / NestJS Everywhere)** | Decorator/reflection DI containers across all client and serverless micro-modules. | High (steep learning curve + runtime bundle/cold-start overhead) | Medium-High — reflection incompatibilities on legacy Smart TV engines and slower Lambda cold starts. | Violates plain-JS/legacy-runtime portability and serverless startup budgets. |

---

---

## 14. Rollout Metrics & Governance

* **Adoption Strategy:**
  1. **Phase 1 (Immediate):** Enforce `RFC-001 v2.0` on all new client libraries, application composers, build/deploy tooling, backend microservices, and PR reviews.
  2. **Phase 2 (Incremental Refactor):** Migrate existing shallow-split modules slice-by-slice (`DeviceInfoSlice` mirror → `modulesRegister` + EventBus-decoupled player plugins → staged bootstrap gates → 5-tier `ErrorManager` → `__fixtures__` + co-located `__tests__`)—never via unreviewable big-bang rewrites.
* **Verification Metrics (Day 30 / Day 60):**
  * `0` platform-identity conditionals outside quarantined boundary slices (enforceable via ESLint `no-restricted-syntax` / `no-restricted-imports`).
  * `0` inline `new *Service(process.env...)` instantiations inside backend controllers.
  * `100%` of new domain slices ship with `selectors/`, `__fixtures__/`, config-permutation tests, and co-located `__tests__/`.
  * Adding a new target platform, player plugin, or backend provider touches `0` lines in shared UI components or core playback orchestration.

---

### 14.1 Active Amendment (`v2.5`): Invariant-Based Governance, Predicate Calibration, Post-Departure Guardrails & Granular Repo Sync

> **Problem Statement:** Teams and AI agents frequently uncover major architectural insights during implementation or incident triage (e.g., shifting from ad-hoc procedural checklists to enforceable invariants, or discovering that a rigid numeric metric like LOC/coverage/folder layout is causing proxy gaming). Without an explicit **Design-Shift Protocol** and **Granular Repo Sync**, insights stay trapped in chat history or trigger chaotic big-bang refactors.

#### A. Hard Structural Invariants (`MUST`) vs. Soft Heuristics (`SHOULD`)
To capture the safety benefits of invariant-based systems while neutralizing **Goodhart's Law**, **alert fatigue**, and **architectural ossification**, every rule added to an RFC **MUST** declare its enforcement tier:

| Tier | Normative Keyword | Purpose & Characteristics | Examples |
| :--- | :---: | :--- | :--- |
| **Tier 1 — Hard Structural Invariant** | `MUST` / `MUST NOT` | Binary, zero-ambiguity safety, isolation, or contract property whose violation causes silent data/security/contract bugs; enforced mechanically in CI with near-zero false positives (`< 1%`). | Zero `: any`; zero silent empty `catch {}`; zero `process.env.*` inside `controllers/`; explicit `this.cause` on browser/legacy `Error` subclasses; iterable/empty-collection boundary guards; zero wildcard `*` IAM policies; zero `navigator.userAgent` outside `platform/`; zero `autoUpdate: true` coverage drift; OpenAPI route parity; legacy TV explicit event teardown & `gamepad.index` isolation; valid hero navigation anchors & relative links; `<= 250 LOC` anti-monolith ceiling. |
| **Tier 2 — Soft Design Heuristic** | `SHOULD` | Cohesion, readability, or continuous-efficiency trigger meant to prompt iterative review—never gamed mechanically at the expense of correctness or safety. | `<= 150 LOC` soft modularity guideline; canonical 18-folder tree for full slices; `max nesting depth <= 2` (`<= 3` hard ceiling); log-level severity separation (`warn` for optional enrichments, `info` for expected business gates, `error` for technical crashes); RTL logical CSS & viewport-clamped overlays; intra-app SPA vs. cross-app hard navigation; `.nvmrc` toolchain pinning; anti-snapshot-bloat behavioral specs; iterative token-efficiency and cloud/API billing optimization reviews. |
| **Tier 3 — Provisional / Sunsettable Rule** | `MAY` / `EXPERIMENTAL` | Used during `0 → 1` prototyping; **MUST NOT** block unrelated merges until the domain boundary stabilizes (`>= 2` concrete consumers or `>= 1` production cycle). | Experimental adapter conventions or early prototype folder layouts. |

#### B. Iterative & Periodic Efficiency Heuristics (`SHOULD` — Tier 2)
Both **AI/workflow token efficiency** and **cloud/API billing optimization** are explicitly governed as **Tier 2 Soft Heuristics (`SHOULD`)** rather than rigid `MUST` gates (preventing Goodhart's Law where cutting tokens or pennies degrades test verification or security):
1. **Token Efficiency (`SHOULD`):** Continuously trim wasted context (targeted line reads, parallel tool batching, compact CI summaries, periodic pruning of stale/duplicate rules & skill prompts at milestone boundaries).
2. **Billing & Usage Optimization (`SHOULD`):** Periodically audit cloud and API spend per release/month (ephemeral preview S3 lifecycle expiration, DynamoDB TTL pruning, avoiding idle NAT Gateways, CDN cache-hit optimization, right-sized Lambda memory/timeouts, and task-appropriate compute/model tiers).
3. **Portable PDF Alongside Markdown (`SHOULD`):** Generate companion `.pdf` exports alongside `.md` **when cost-, space-, and time-effective** (`$0` headless Chromium, `< 3s`, compact `< 500 KB`). In Git repositories, keep `.md` as the sole tracked source of truth and emit PDFs on demand into gitignored `dist-docs/` via `npm run docs:pdf` (or CI release assets) so binary diffs never bloat Git history; for standalone private/shareable guides outside Git, generate a sibling `.pdf` beside the `.md`.
4. **Registry-Ingested Cross-Repo npm Dependencies (`SHOULD`):** Consume cross-repo internal packages via semver ranges (`^x.y.z`) installed through an injectable npm registry (local Verdaccio for fast incremental dev; GitHub Packages/CodeArtifact/Artifactory/npmjs for CI & prod) instead of `file:../` links, preserving incremental velocity alongside real tarball/export verification and enterprise production fidelity.

#### C. Design-Shift Detection & Automatic Amendment Triggers
An engineer or AI agent **SHOULD** immediately draft an **RFC amendment + tooling/auditor update + illustrative doc example** whenever **any** of the following four triggers occur:
1. **Procedural → Invariant Paradigm Shift:** A recurring failure mode previously handled by *"remember to check X"* is reframed into a falsifiable invariant with a mechanical check.
2. **3-Strike Error-Class Escalation (`>= 2–3` Occurrences — `SHOULD`):** Whenever the same defect *class* (e.g., stale derived artifacts/versions, PR-to-ticket drift, broken/mismatched external links, unisolated device globals, leaky IAM boundaries) recurs across modules, pipelines, or repositories:
   * **Strike 1:** Fix the instance and add a targeted regression test.
   * **Strike 2:** Audit sibling surfaces/repos for the same defect class and document the pattern.
   * **Strike 3:** Stop shipping one-off point patches — step up an abstraction layer and **eliminate the error class structurally** (derive from a single source of truth, automate sync/CI/AST enforcement, or extract reusable shared tooling) and codify the guardrail into the RFC + manifest.
3. **Proxy Gaming or False-Positive Drift:** An existing hard rule begins producing false positives (`> 5%`) or perverse incentives (Goodhart's Law), requiring recalibration from `MUST` → `SHOULD` or replacement with a sharper semantic check.
4. **Constraint Expiration (Invariant Sunset):** The underlying runtime, platform, or vendor limitation that justified an invariant disappears, requiring explicit deprecation so the codebase does not ossify.

#### D. Controllable & Granular Repo Sync Protocol (`MUST` / `SHOULD`)
Repositories **MUST NOT** undergo unreviewable big-bang rewrites across all services simultaneously when an RFC increments. Instead, RFC adoption **SHOULD** follow a controllable, granular slice sequence:
1. **Scope to Applicable Invariants Only:** Apply an RFC delta only to repositories that actually own the affected boundary (e.g., `RFC-002 v1.1` preview SEO headers to the SPA edge construct; `RFC-003 v1.1` JWKS rotation & concurrency bounds to the Security Plane).
2. **One Invariant Slice Per Change Set:** Pair each refactored invariant with its automated verification test (`unit`, `CDK assertion`, `OpenAPI parity`, or `link/hero audit`) before advancing to the next repo.
3. **Dependency-Ordered Verification:** Run fast targeted tests per modified repo, followed by the full multi-repo gate before committing.

---

## Where to Go Next

- **Status:** You have finished the **RFC-001 Executive Overview** (the *why*, costs, gap map, and governance model). To apply the actual coding and testing rules, continue through Chapters 1–5 in order—or jump straight to Chapter 05 if you only need the PR review checklist.
- **Next Chapter:** [**Chapter 01 — Architecture, Isolation, Granularity & Build-Once →**](./01-architecture-and-isolation.md)
- **Quick PR Sign-Off:** [**Chapter 05 — Anti-Patterns & Binary PR Checklist →**](./05-checklist-and-anti-patterns.md)
- **Back to Hub:** [**🏠 All Engineering RFCs (RFC-001, RFC-002, RFC-003) →**](../../README.md)
