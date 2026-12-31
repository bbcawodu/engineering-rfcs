<div align="center">

# RFC-005: Opt-In Executable Product & Experience Specification Contract

**Problem-first specification (v1.7) defining a lightweight, opt-in "Thin Product Contract" (`spec/product-spec.json`), the org-wide Deterministic Container-Aware Display Matrix and Element-Level Box-Containment & Zero-FOUC First-Paint Floor, the Universal Cognitive Accessibility & Interactive Guided-Discovery Standard, Effectively-UI-Scoped Before & After Visual Evidence on UI Pull Requests, and Living Visual Documentation & Screenshot Freshness — binding critical visual, responsive, interaction/LRUD, business-logic, cognitive-clarity, living-doc, and diagnostic invariants directly to automated tests without heavy bureaucracy or rigid pixel-diff lock-in.**

[![RFC-005 v1.7](https://img.shields.io/badge/RFC--005-v1.7%20Active-0ea5e9.svg)](#1-problem-statement--recurring-ux-escape-modes)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#4-normative-tier-summary-opt-in-posture)
[![Adoption: Opt-In Thin Contract](https://img.shields.io/badge/Adoption-Opt--In%20Thin%20Contract-22c55e.svg)](#2-architectural-options-cost-vs-benefit--anti-lock-in-guardrails)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Thin Contract Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surface Contracts →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**02b Accessibility & Visual PRs →**](./02b-surface-craft-and-accessibility.md) &nbsp;·&nbsp; [**03 CI & Governance Sync →**](./03-ci-cd-architecture-and-contribution-sync.md) &nbsp;·&nbsp; [**04 Interactive State & Persona Lens →**](./04-interactive-state-glossary-and-propagation.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🧪 Examples →**](../../examples/rfc-005.md)

</div>

---

| Field | Value |
| :--- | :--- |
| **RFC ID** | `RFC-005` |
| **Author** | Bradley Awodu |
| **Status** | Active Specification (`v1.7`) |
| **Adoption Posture** | **Tier 1 (`MUST`) for User-Facing Frontends** for [Section 2.4 — Display Matrix, Element-Level Box Containment & Zero-FOUC First Paint](./02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends); **Tier 2 (`SHOULD` — `MUST` when UI-scoped)** for [Section 2.6 — Before & After Visual Evidence on UI Pull Requests](./02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped); **Tier 2 (`SHOULD`)** for [Section 2.5 — Universal Cognitive Accessibility & Guided Discovery](./02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic), [Section 2.7 — Living Visual Documentation & Screenshot Freshness](./02b-surface-craft-and-accessibility.md#27-living-visual-documentation--screenshot-freshness-should--rfc-005-section-27), and opt-in `spec/product-spec.json`; **Explicitly Exempt (`N/A`)** for pure utility libraries, internal CLI plumbing, pure machine schemas, IaC-only stacks, backend-only microservices, governance/AST, test-only/docs-only PRs, and `< 2 week` prototypes |
| **Scope** | Critical end-user journeys across Web, Mobile, Tablet, and 10-foot Smart TV/Console client surfaces (video players, catalogs, readers, auth/paywall flows, responsive layout matrices, interactive guided walkthroughs, UI-touching PR reviews, and flagship live demos/docs) |
| **Enforcement** | Repo-local `spec/product-spec.json` bound to existing headless E2E tests + [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`v2.50`, `100` rules across `7` RFCs: `RFC-005-DISPLAY-MATRIX` & `RFC-005-BOX-CONTAINMENT` Tier 1 `MUST` + `RFC-005-GUIDED-ACCESSIBILITY`, `RFC-005-PR-VISUAL-EVIDENCE`, `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`, `RFC-005-LIVING-VISUAL-DOCS` (`ast`: `living-visual-docs`) & `RFC-005-*` rules) + optional PR template checkbox |

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **Thin Product Contract (`spec/product-spec.json`)** | A compact, opt-in JSON registry of `5–15` load-bearing behavioral invariants per user-facing app, each bound to an executable E2E test. | One tiny file listing the few product behaviors that must never silently break—so CI catches real user bugs without slowing visual redesigns. |
| **Behavioral Invariant (`SPEC-*`)** | A structural, interactive, or diagnostic truth observable by an end user (e.g., *"player controls remain inside the video viewport and accessible in fullscreen"*). | Tests *whether the feature works for the user*, not whether a button moved 3 pixels or changed hex color. |
| **Pixel-Diff Lock-In (Anti-Pattern)** | Blocking CI gates backed by brittle full-screen golden-image comparisons that fail on harmless font, spacing, gradient, or copy improvements. | Screenshot tests that cry wolf on every polish pass until engineers blindly click "approve" or delete the suite. |
| **Dual-Mode Input Parity** | Consistent reachability across both Desktop keyboard shortcuts (`Space`, `F`, `M`, `Arrow*`, `C`) and 10-foot Smart TV LRUD *(Left/Right/Up/Down/Enter/Back)* spatial focus. | Both laptop keyboard users and living-room TV remote users can control every core action cleanly. |
| **Structured Diagnostic Taxonomy** | Separating expected content states (e.g., `source-unavailable`) from actionable transport, parsing, or rendering faults (`fetch-error`, `parse-error`, `render-error`). | Never confuse "this video has no Spanish subtitles" with "our subtitle loader crashed." |
| **Single-PR Spec Amendment** | Updating a `SPEC-*` contract, its implementation, and its bound E2E test together in one atomic pull request with normal peer review. | Changing product behavior stays fast—no separate Change Advisory Board or multi-day approval bureaucracy. |
| **Deterministic Display Matrix** | Pure `(DeviceContext, ContainerDimensions) -> ResolvedDisplayLayout` resolver driven by `ResizeObserver` + CSS `@container` queries across mobile, tablet, desktop, and 10-foot TV/console contexts. | Shrinking or expanding any screen or pane switches navigation, grids, hero density, and diagram orientation smoothly with zero page reload. |
| **Element-Level Box-Containment & Zero-FOUC Floor** | Automated multi-breakpoint (`390px`/`768px`/`1280px`/`1440px`) E2E gate checking SVG `<text>` inner margins (`>= 4px`), HTML child-to-parent bounding containment, zero cards stuck at `opacity: 0`, and **Zero-FOUC First Paint** (render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked). | Catches clipped badges, overflowing diagram labels, invisible cards, and unstyled white/Times-New-Roman first-paint flashes that page-level `scrollWidth` checks miss. |
| **Universal Cognitive Accessibility Floors** | Layered Grade 6–8 UI Intuitiveness (single primary CTA, everyday action verbs + technical subtitles, `< 150ms` visual cause-and-effect, 1-click dismissible `3–5` step Quest Bar) paired with Grade 9–12 Pedagogical Docs (analogy first, acronym definitions, worked numbers, *Where to Go Next* footers). | A bright newcomer grasps the system in `< 30 seconds` without dumbing down formal math, policy traces, or expert workflows. |
| **Before & After UI PR Visual Evidence (`Section 2.6`)** | Diff-scoped PR review requirement triggered *only* when modifying user-facing visual files (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**`): inline Before/After screenshots (Desktop + Mobile on layout/chrome shifts) hosted outside `main` Git history, or explicit `No visual change: <1-line reason>` / `chore:no-ui-visual-change` escape hatch. | Reviewers verify real rendered spacing, contrast, and mobile layout in seconds without checking out branches locally—and non-UI PRs pay zero ceremony. |

### Specification Chapters (Read in Order: Chapters 1 → 4)

| Chapter | Focus Area | Key Contents |
| :--- | :--- | :--- |
| **[Chapter 01 — Canonical Thin Product Contract Schema](./01-canonical-product-spec-schema.md)** | `spec/product-spec.json` Schema & Anti-Lock-In Boundaries | Complete data contract (`SPEC-VIS-*`, `SPEC-INT-*`, `SPEC-BIZ-*`, `SPEC-PERF-*`), In-Scope vs. Out-of-Scope table, optional `docs/PRODUCT_SPEC.md` view, and single-PR change workflow |
| **[Chapter 02 — Reference Media, Surface & Display Matrix Contracts](./02-media-and-surface-contracts.md)** | Sections 2.1–2.4 *(Media Players, Surfaces & Layout Containment)* | Cinema Video Player (overlay HUD, fullscreen continuity, auto-hide + caption glide, dual-mode keyboard/LRUD, subtitle diagnostics), Browse/Catalog/Reader/Auth/Paywall, Portfolio Demo parity, and **Section 2.4 — Deterministic Container-Aware Display Matrix, Element-Level Box-Containment & Zero-FOUC First-Paint Floor (`MUST`)** |
| **[Chapter 02b — Cognitive Accessibility, Guided Discovery, UI PR Visual Evidence & Living Visual Docs](./02b-surface-craft-and-accessibility.md)** | Sections 2.5–2.7 *(Cognitive Clarity, PR Visual Proof & Durable Visual Freshness)* | **Section 2.5 — Universal Cognitive Accessibility & Interactive Guided-Discovery Standard (`SHOULD`)**, **Section 2.6 — Before & After Visual Evidence on UI Pull Requests (`SHOULD` — `MUST` when UI-scoped)**, and **Section 2.7 — Living Visual Documentation & Screenshot Freshness (`SHOULD`)** |
| **[Chapter 03 — CI/CD, Architecture & Contribution Sync](./03-ci-cd-architecture-and-contribution-sync.md)** | Lightweight Tooling & Governance Integration | Zero-drift E2E test bindings, opt-in CI validation, lightweight PR template checkbox, `CONTRIBUTING.md`, and `RFC-004` + `AGENTS.md` AI guardrails |
| **[Chapter 04 — Inert Controls, Anti-Jitter Glossary, Tour Slot, Top Persona Lens & Shared-First](./04-interactive-state-glossary-and-propagation.md)** | Section 4 *(Interactive State Honesty & Propagation)* | `RFC-005-GUIDED-ACCESSIBILITY`, `RFC-005-GUIDED-ACCESSIBILITY` (bottom expandable glossary + auto-annotated prose tooltips with hover-intent hysteresis), `RFC-005-GUIDED-ACCESSIBILITY`, `RFC-005-GUIDED-ACCESSIBILITY` (top collapsed-by-default 6-Role Deep Dive), and `RFC-004-SHARED-DEPENDENCY-FANOUT` |

---

## 1. Problem Statement & Recurring UX Escape Modes

The existing engineering RFC suite governs **code quality & testing** ([RFC-001](../rfc-001/README.md)), **build-once multi-surface delivery** ([RFC-002](../rfc-002/README.md)), **zero-trust IAM, APIs & device-lab hardening** ([RFC-003](../rfc-003/README.md)), and **AI governance** ([RFC-004](../rfc-004/README.md)). Yet **none of those specifications provide a lightweight, machine-verifiable Product & Experience Source of Truth** for *what critical end-user behaviors must remain intact*.

Because code-level checks (TypeScript, AST lint, unit tests) do not assert end-to-end user experience contracts, five recurring failure modes escape green CI pipelines:

1. **FM-PROD-1 — Detached Controls & Broken Fullscreen Continuity:** CSS/DOM refactors detach media player controls below the video frame or leave the control bar outside `document.fullscreenElement` when entering native fullscreen—passing every unit test while breaking core playback UX.
2. **FM-PROD-2 — Silent Desktop Keyboard & 10-Foot LRUD Regressions:** Keyboard shortcuts (`Space`, `F`, `M`, `ArrowLeft/Right`, `C`) stop firing or hijack active text inputs, while 10-foot Smart TV D-pad focus rings get trapped or lost after closing overlays.
3. **FM-PROD-3 — Opaque Feature Failures (Collapsed Diagnostics):** Subtitles, audio tracks, or entitlement checks fail silently—displaying a generic off-state without distinguishing expected missing data (`source-unavailable`) from actionable bugs (`fetch-error`, `parse-error`, `render-error`).
4. **FM-PROD-4 — Cross-Surface & Portfolio Demo Drift:** Deep-link reloads, empty-state recovery, or flagship interactive demos quietly regress during component upgrades because no canonical contract enumerates their critical user journeys.
5. **FM-PROD-5 — The Heavyweight Spec Bureaucracy Trap (Inverse Failure Mode):** Teams that over-correct by mandating exhaustive prose PRDs, 100-rule spec catalogs across non-UI packages, or brittle pixel-diff screenshot gates create massive maintenance drag, stall visual iteration, and provoke developers to disable the checks altogether.

---

## 2. Architectural Options, Cost-vs-Benefit & Anti-Lock-In Guardrails

*Baseline assumptions: 2–4 user-facing web/TV apps or showcase demos maintained by a solo Principal or 6–10 engineer product team @ `$135/hr` blended rate, ~25–35 UI/UX PRs/mo, conservative ranges.*

| Option | Product Governance Model | Setup & Ongoing Cost | Conservative Annual Delta | Trade-Offs / Failure Modes | Verdict |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Option A** | **Zero Product Contract** *(tribal memory + ad-hoc E2E tests)* | `$0` setup · `0 hrs/mo` authoring | `-80 to -160 eng-hrs/yr` (`-$10.8K to -$21.6K/yr`) lost to escaped UX defects, manual re-QA & hotfix churn | Controls detach, fullscreen breaks, shortcuts regress, and AI agents lack a canonical UX checklist | **Rejected** |
| **Option B** | **Heavyweight Mandatory Spec + Pixel-Diff Lock-In** *(all repos + golden screenshots + duplicate prose PRDs)* | `24–48 eng-hrs/repo` setup + `6–12 eng-hrs/mo` golden-image/doc churn | Net negative (`-40 to -100 eng-hrs/yr`) on fast-moving UIs | Breaks on harmless visual polish, slows non-UI libraries, encourages rubber-stamping | **Rejected** |
| **Option C** | **Opt-In Thin Product Contract (`RFC-005`)** *(`5–15` behavioral `SPEC-*` invariants in `spec/product-spec.json` bound to headless E2E tests, UI apps only)* | **`2–4 eng-hrs` per flagship UI app** + **`~15–30 min/mo`** *(1-line single-PR edits)* | **`+60 to +140 eng-hrs/yr` (`+$8.1K to +$18.9K/yr`) reclaimed · `~10×–20×` Yr-1 ROI · `$0` SaaS OpEx** | Requires discipline to keep invariants behavioral (never pixel/color lock-in) and strictly capped to critical journeys | **ADOPTED** |
| **Option D** | **Commercial BDD / Visual QA SaaS** *(TestRail + Percy/Chromatic + Cucumber)* | `1–2 weeks` integration + `$300–$1,200/mo` SaaS fees | Justified only for `>30` eng multi-brand enterprises with dedicated QA ops | Unnecessary OpEx and vendor lock-in for lean or OSS repositories | **Deferred** |

### Explicit Anti-Lock-In & "Where *Not* to Adopt" Guardrails

To guarantee `RFC-005` stays a **force multiplier** rather than bureaucratic overhead, five hard boundaries apply:

1. **Zero Mandate on Non-UI Repositories (`N/A`):** Pure utility libraries, CLI tools, backend-only APIs, IaC stacks, and shared design-token packages **DO NOT** create `spec/product-spec.json`. Only repositories shipping an end-user interactive surface opt in.
2. **Zero Pixel-Diff or Aesthetic Lock-In:** Never encode hex colors, font scales, padding pixels, gradient stops, animation curves, or marketing copy into `SPEC-*` invariants. Visual styling remains 100% free to evolve under [RFC-001 Section 10.8 — Cinema-Grade UI Craft](../rfc-001/04b-ci-pipelines-and-scorecard.md#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic).
3. **Thin Cap (`5–15` Critical Journeys) & Bidirectional Goodhart Pruning:** A product surface's contract should stay lean—capturing only high-leverage invariants whose silent failure destroys user trust or core utility. Pair `RFC-005` with [**RFC-004 Section 4.5 — Post-Mortem & Goodhart's Law Invariant Audit**](../rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) (illustrated in [**PM-001**](../../docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md)): upgrade weak synthetic proxies whenever real live UI regressions escape green CI, and delete any invariant that catches `0` real bugs over `30+` days.
4. **Zero Duplicate Prose Maintenance:** `spec/product-spec.json` is self-documenting and sufficient on its own; a companion `docs/PRODUCT_SPEC.md` is strictly optional (`MAY`)—never required.
5. **Zero Approval Bureaucracy (Single-PR Evolution):** Updating a product requirement happens in the exact same PR as the code and E2E test update—reviewed by the normal PR reviewer, with zero external ticket gates or multi-day CAB queues.

---

## 3. Lightweight Integration Architecture

```mermaid
flowchart LR
    SPEC["Opt-In Thin Contract\nspec/product-spec.json\n(5-15 SPEC-* Invariants)"] --> BIND["Fast Binding Check (<50ms)\nValid JSON + Every blocking SPEC-*\nReferenced by Real E2E Test"]
    SPEC --> AGENT["Human Author + AI Agent\n(Reads Contract Before Editing;\nRFC-004 Never Silently Weakens)"]
    BIND --> E2E["Existing Headless Browser E2E\n(Chromium 3-Viewport + Fullscreen\n+ Keyboard/LRUD + Diagnostics)"]
    E2E --> GATE["Deterministic PR Merge Gate\n(Fails Only on Real Behavioral\nRegression - Never Pixel Noise)"]
    STYLE["Visual Polish & Redesigns\n(Colors, Typography, Motion)"] -.->|"100% Unblocked"| GATE
```

---

## 4. Normative Tier Summary (Opt-In Posture)

| Tier | Requirement | Scope | Enforcement |
| :---: | :--- | :--- | :--- |
| **Tier 1 (`MUST` *for user-facing frontends*)** | Enforce the **Deterministic Container-Aware Display Matrix** (`(DeviceContext, ContainerDimensions, OverrideOptions?) -> ResolvedDisplayLayout`, bidirectional resize, height `< 520px` compact hero, `tv-10ft`/`tv-compact`, toggleable `displayMatrix.strictBinding` feature flag unlocking discrete `overrideMode` and continuous `0 → 1` `overrideScale` / `?layout` / `?layoutScale` dogfooding) and **Element-Level Box-Containment & Zero-FOUC First-Paint Floor** (`0` SVG `<text>` overflows/`< 4px` margin kissing, `0` HTML box escapes, `0` stuck `opacity: 0` cards across `390px`/`768px`/`1280px`/`1440px`, plus render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked so `0` unstyled white/Times-New-Roman frames flash) | All user-facing web, mobile, tablet, and Smart TV/console frontends (`N/A` for non-UI libraries/CLIs/IaC) | [`RFC-005-DISPLAY-MATRIX`](../../rules/rfc-manifest.json) & [`RFC-005-BOX-CONTAINMENT`](../../rules/rfc-manifest.json) + headless E2E & post-deploy regression suites |
| **Tier 2 (`SHOULD` — `MUST` *when UI-scoped*)** | Attach inline **Before & After Visual Evidence** (`## Before & After Visual Evidence`, Desktop + Mobile when layout/chrome changes) via zero-bloat hosted links (GitHub PR attachments, ephemeral Gist/evidence URLs, or preview URLs—never committing raw review PNGs into `main`), OR declare `No visual change: <1-line reason>` / `chore:no-ui-visual-change` for pure non-visual refactors inside UI files | Diff-scoped **only** to PRs touching `*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**` (**explicitly exempt** for pure backend, CLI, IaC/CDK, governance/AST, test-only, and docs-only PRs) | [`RFC-005-PR-VISUAL-EVIDENCE`](../../rules/rfc-manifest.json) + PR review template (`Section 2.6`) |
| **Tier 2 (`SHOULD`)** | Keep durable visual documentation living: applicable screenshots/galleries/diagrams carry owner, source/capture route, last-verified provenance, and event-first refresh triggers; mark stale, refresh, or retire misleading assets; no screenshot quotas, blanket recapture, or pixel-diff locks | Durable visual surfaces in README/DEMO/portfolio/diagrams (`N/A` for transient PR evidence, archives, generated artifacts, and non-visual repos) | Advisory ([`RFC-005-LIVING-VISUAL-DOCS`](../../rules/rfc-manifest.json), `Section 2.7`) |
| **Tier 2 (`SHOULD`)** | Maintain a lean `spec/product-spec.json` (`5–15` behavioral invariants) for flagship user-facing web/TV applications and showcase demos | User-facing product/app repos only (`N/A` for libraries/CLIs/IaC) | Advisory (`RFC-005-PRODUCT-SPEC-CONTRACT`) |
| **Tier 1 (`MUST` *if opted in*)** | Keep `spec/product-spec.json` schema-valid, bind every `blocking: true` invariant to a real automated E2E/integration test, and never let AI agents weaken/delete invariants without human approval | Only repositories that opt in by committing `spec/product-spec.json` | Deterministic local/CI binding check + existing E2E suite |
| **Tier 2 (`SHOULD` *for media players*)** | Enforce integrated in-viewport overlay HUD, fullscreen continuity, dual-mode keyboard/LRUD parity, and 4-state structured subtitle diagnostics (`source-unavailable` vs. `fetch-error`/`parse-error`/`render-error`) | Video/media player surfaces | Advisory (`RFC-005-PLAYER-CONTROLS-INTEGRATED`, `RFC-005-SUBTITLE-DIAGNOSTICS`) + opt-in E2E bindings |
| **Tier 2 (`SHOULD` *for user-facing UIs & docs*)** | Enforce the **Middle-Schooler UI Intuitiveness Floor** (unmistakable primary CTA, everyday action verbs + optional technical subtitles, `< 150ms` visual feedback, 1-click dismissible `3–5` step Interactive Guided Walkthrough quest bar auto-checking `[✓]` on real interaction) and **High-Schooler Pedagogical Documentation Floor** (analogy first, plain-English acronym definitions, worked numeric examples, `Section N — Topic` links, *Where to Go Next* footers) without dumbing down rigor | User-facing web/TV apps, interactive demos, `DEMO.md`, `README.md`, RFCs & study guides (`N/A` for internal CLI plumbing & pure machine schemas) | Advisory ([`RFC-005-GUIDED-ACCESSIBILITY`](../../rules/rfc-manifest.json)) |
| **Tier 2 (`SHOULD` *for shared UI packages*)** | Author reusable UI primitives/components in a consumer-agnostic shared core, verify them in an isolated component workbench (headless E2E, display-matrix, and accessibility checks) as a decoupling litmus test, and fan out versioned releases to product apps via thin adapters ([`RFC-001 Section 4.10`](../rfc-001/01-architecture-and-isolation.md#410-shared-core--isolated-harness-first---consumer-fan-out-should--rfc-001-shared-core-harness-first)) | Shared UI component libraries & design systems (`N/A` for single-app one-off views) | Advisory (`RFC-001-SHARED-CORE-HARNESS-FIRST`) |
| **Tier 3 (`MAY`)** | Generate or maintain a concise stakeholder `docs/PRODUCT_SPEC.md` summary alongside `spec/product-spec.json`, or skip `RFC-005` entirely on `< 2 week` prototypes | Optional | None |

---

## Where to Go Next

- **Status:** You have completed the **RFC-005 Executive Hub** (Overview, Cost-vs-Benefit Analysis, and Anti-Lock-In Guardrails).
- **Recommended Next Step:** [**Chapter 01 — Canonical Thin Product Contract Schema (`spec/product-spec.json`) →**](./01-canonical-product-spec-schema.md)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**01 Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surface Contracts →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**03 CI & Governance Sync →**](./03-ci-cd-architecture-and-contribution-sync.md) &nbsp;·&nbsp; [**🔎 Goodhart Audits (`RFC-004 Section 4.5` & `PM-001`) →**](../../docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🧪 Examples →**](../../examples/rfc-005.md)
