<div align="center">

# RFC-005 Chapter 04 — Inert-Control State Binding, Anti-Jitter Glossary Tooltips, Dedicated-Slot Tours, Top Expandable Persona Lens & Shared-First Propagation

**Section 4 (v1.5) — Eliminates silent no-op UI controls, empty or jittery glossary hover tooltips, overlapping guided-tour overlays, blocking stakeholder panels, and `3x–4x` cross-repo component drift across every deployed website and demo.**

[![RFC-005 v1.5](https://img.shields.io/badge/RFC--005-v1.5%20Section%204-0ea5e9.svg)](./README.md)
[![Tier: SHOULD](https://img.shields.io/badge/Tier-SHOULD%20(Promoting%20to%20MUST)-6366f1.svg)](#41-inert-control-state-binding-invariant-should)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🎯 RFC-005 Spine →**](./README.md) &nbsp;·&nbsp; [**🚫 4.1 Inert Controls →**](#41-inert-control-state-binding-invariant-should) &nbsp;·&nbsp; [**📖 4.2 Glossary Tooltips →**](#42-bottom-of-page-expandable-glossary-automatic-prose-annotation--anti-jitter-hover-hysteresis) &nbsp;·&nbsp; [**🧭 4.3 Dedicated Tour Slot →**](#43-dedicated-slot-guided-walkthrough-containment-should) &nbsp;·&nbsp; [**👥 4.4 Top Persona Lens →**](#44-top-of-page-non-blocking-expandable-stakeholder-deep-dive) &nbsp;·&nbsp; [**🔁 4.5 Shared-First →**](#45-shared-component-first-then-propagate-must-on-defects--should-on-new-capabilities)

</div>

---

## Everyday Intuition & Recurring Failure Modes

**Everyday Analogy (Read Before the Contracts):** Imagine sitting in a car whose cruise control is locked on—if the dashboard still lets you spin a manual throttle knob that secretly does nothing, you think the car is broken. Or imagine hovering over a bold vocabulary word in a textbook and seeing an empty tooltip box while a "Welcome Tour" banner sits directly on top of the navigation bar. Every one of these defects signals sloppy craft immediately, even when unit tests are 100% green.

This chapter closes four recurring live-site escape modes observed across deployed SPAs (`2026-12-18` to `2026-12-21`):
1. **Inert Controls (`FM-UX-1`):** Manual layout dimension/scale controls remained clickable while `strictBinding` was enabled, and the defense FMV scrubber remained interactive when no local video was loaded.
2. **Empty Glossary Tooltips (`FM-UX-2`):** Defined glossary terms triggered hover tooltips without rendering the glossary definition.
3. **Occluding Guided Walkthroughs (`FM-UX-3`):** Interactive Guided Walkthrough bars floated over other UI controls instead of occupying a dedicated layout slot.
4. **Consumer-First Patch Drift (`FM-UX-4`):** Display-matrix and player fixes were patched inside individual demos (`examples/shared`) instead of `@openwebclient/ui-kit` / `@openwebclient/ui-player`, causing the same bug to resurface across `3–4` sites.

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **Inert Control** | An interactive DOM element (`<button>`, `<input>`, `<select>`) whose state mutation is suppressed by current application state. | A button or slider that looks clickable even though the app is currently ignoring it. |
| **Programmatic Glossary Tooltip** | Accessible `role="tooltip"` / `aria-describedby` overlay whose text is bound at build or render time to a single canonical glossary map. | Hover, tab-focus, or tap any glossary term on a site and read its exact definition—never an empty hover box. |
| **Dedicated Layout Slot** | A reserved CSS Grid/Flex flow region allocated exclusively to a persistent chrome element (such as a Quest Bar). | Give the guided tour its own shelf in the layout so it never covers buttons or cards. |
| **Shared-First Propagation** | Engineering workflow requiring shared UI/client primitives to land, test, and publish in the upstream library before updating consumer apps. | Fix the shared building block once instead of copy-pasting patches into four websites. |

---

## 4.1 Inert-Control State-Binding Invariant (`SHOULD`)

**Rule Examples:** [`RFC-005-GUIDED-ACCESSIBILITY`](../../examples/rfc-005.md#rfc-005-guided-accessibility)

- Whenever an interactive control's effect is suppressed by current application state (e.g., manual layout preset/dimension/scale overrides while `strictBinding === true`, or a media scrubber/frame-step control while `readyState === 0` / no source loaded), the control **SHOULD** (`RFC-005-GUIDED-ACCESSIBILITY`, consolidating inert-control state binding; scheduled to promote to `MUST` post-Wave-3 rollout):
  1. Render visibly disabled (`disabled` attribute and/or `aria-disabled="true"` with muted disabled styling);
  2. Surface a plain-language reason explaining *why* it is disabled and *how* to enable it (inline caption, `title`, or `aria-describedby` tooltip, e.g., *"Turn off Strict Binding to override layout manually"*);
  3. Guard its event handler against no-op state mutations; and
  4. Re-enable deterministically the instant the blocking state clears.

---

## 4.2 Bottom-of-Page Expandable Glossary, Automatic Prose Annotation & Anti-Jitter Hover Hysteresis

**Tier:** `SHOULD` (`RFC-005-GUIDED-ACCESSIBILITY`, consolidating anti-jitter glossary tooltips and extending [Chapter 02b — Section 2.5](./02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)).

Whenever a deployed website or interactive documentation app includes a glossary of terms:
1. **Bottom-of-Page Expandable Glossary Disclosure (`MUST`):** Keep the full glossary positioned at the **bottom of the page** as a **collapsed-by-default expandable `<details>` disclosure** (`<sbc-glossary-panel>` or `.glossary-panel`) so visitors never scroll past a wall of reference cards before reaching primary content, while still retaining instant 1-click access to the complete term list.
2. **Single Canonical Dictionary (`MUST`):** Store all term definitions and aliases in **one canonical data module** (build-time or client-side JSON/TS dictionary—never hand-copied into HTML attributes).
3. **Automatic Prose Term Annotation (`MUST`):** Every eligible occurrence of a defined glossary term (or alias) encountered in page prose **MUST** automatically display its synced single-source definition in an accessible tooltip (`role="tooltip"`, `aria-describedby`) when hovered, keyboard-focused (`Tab`), or tapped—via `bindGlossaryTooltips` / `annotateGlossaryTermsInContent`—while excluding headings (`h1`–`h3`), `code`/`pre`, interactive controls (`a`, `button`, `input`, `select`), navigation chrome, and the bottom glossary panel itself.
4. **Anti-Jitter Hover-Intent Hysteresis & Zero Layout Shift (`MUST`):** Hover tooltips **MUST** enforce:
   - **Hover-intent hysteresis:** `>= 180ms` open delay and `>= 100ms` close grace window so cursor sweeps across prose never flash or flicker popovers;
   - **Non-blocking unpinned pointer semantics:** `pointer-events: none` while unpinned so the tooltip itself never steals hover or blocks clicks underneath;
   - **Measured non-overlapping placement:** viewport-clamped positioning (`0px` overflow) that never covers the triggering term;
   - **`O(1)` idle global listeners:** single delegated listener rather than per-term `window` listeners; and
   - **Zero typography or outline layout shift on `:hover`:** use a dotted underline + soft tint on `:hover`, reserving `2px` focus outlines strictly for `:focus-visible`, with `Escape` dismissal.
5. **Automated Test Proof (`SHOULD`):** Assert in tests that `0` glossary triggers render an empty tooltip or undefined term key.

---

## 4.3 Dedicated-Slot Guided Walkthrough Containment (`SHOULD`)

**Rule Examples:** [`RFC-005-GUIDED-ACCESSIBILITY`](../../examples/rfc-005.md#rfc-005-guided-accessibility)

- Interactive Guided Walkthrough / Quest Bars ([Chapter 02b — Section 2.5](./02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)) **SHOULD** (`RFC-005-GUIDED-ACCESSIBILITY`, consolidating the dedicated tour slot; scheduled to promote to `MUST` post-Wave-3 rollout) occupy a **dedicated document-flow layout slot** (never floating `position: fixed/absolute` on top of primary navigation, interactive controls, or content cards) across `320px → 1920px`, collapsing cleanly to `0px` height upon 1-click dismissal.

---

## 4.4 Top-of-Page Non-Blocking Expandable Stakeholder Deep Dive

**Tier:** `SHOULD` (`RFC-005-GUIDED-ACCESSIBILITY`, consolidating the top expandable persona lens).

- On deployed product and engineering showcase pages that include a **"6-Role Stakeholder Deep Dive"** (covering Product Designer, Staff/Principal Engineer, EM/PM, VP/CTO, Founder/CEO, and Academic/CS Researcher), position it at the **top of the page** as a **collapsed-by-default expandable `<details>` disclosure** (`<sbc-persona-lens>`):
  1. Display the active role pill and a concise **1-line benefit headline** inside a compact `~44–48px` `<summary>` bar so multi-perspective value is immediately visible on arrival without blocking or pushing down core page flow;
  2. Expand smoothly in document flow on click/Enter/Space to reveal the full role switcher, quantitative deltas, and tailored deep-dive bullets; and
  3. Preserve `0px` horizontal overflow across `320px → 1920px` and persist the selected role cleanly when toggled.

---

## 4.5 Shared-Component-First, Then Propagate (`MUST` on Defects / `SHOULD` on New Capabilities)

**Rule Examples:** [`RFC-004-SHARED-DEPENDENCY-FANOUT`](../../examples/rfc-004.md#rfc-004-shared-dependency-fanout)

- Governing generalized contract: [RFC-004 Section 3.8 — Planning-Stage Shared-Dependency Attribution & Classified Consumer Fan-Out](../rfc-004/README.md#38-planning-stage-shared-dependency-attribution--classified-consumer-fan-out-must).
- For any UI component, player control, layout matrix, glossary tooltip, persona lens, navigation shell, or distributed-system client object shared across `>= 2` surfaces (`RFC-004-SHARED-DEPENDENCY-FANOUT`, promoted to **`MUST`** on UI/behavioral defects and Class A consumer fan-out; `SHOULD` on Class B discretionary polish; `EXEMPT` on Class C disjoint-subpath consumers; obligation preserved from the retired `RFC-005` alias):
  1. **Upstream Attribution & Fix (`MUST` on defects):** During planning and bug triage, trace whether the root cause lives in the canonical upstream package (`@openwebclient/*`, `shared-browser-client-components`, `@build-once-spa/*`) and implement, unit-test, and E2E-verify the fix upstream first—never masking shared bugs with single-app consumer workarounds;
  2. **Classified Topological Rollout (`MUST` for Class A):** Enumerate cross-repo consumers via `audit_consumer_impact.ts` / `package-impact.ts`, publish/release the upstream package cleanly, and update every **Class A** consumer (including automated version/rule metadata mirrors like `portfolio` `sync-ecosystem-manifest.ts`) while recording 1-line **Class C** exemptions for disjoint subpath consumers;
  3. **Delete Consumer Forks (`MUST`):** Propagate to downstream apps, workbenches, and demos by **actively deleting forked local shell chrome and inline `<template>` duplicates** (e.g., legacy `#theme-toggle` or local inspector templates) and reconciling each consumer's `spec/product-spec.json` assertions—never stopping at a `package.json` semver bump while stale local templates stay mounted ([PM-006](../../docs/post-mortems/PM-006-downstream-shell-drift-and-custom-domain-www-acme-window.md)); and
  4. **Verify All Class A Live Origins (`MUST`):** Verify collection/category navigation cards (e.g., `/libraries/:id`) and fixed interactive flows across **every** Class A live origin via `verify_live_origins.ts` before `delivery:live-verified`.

---

## 4.6 Quantitative Before vs. After & Multi-Perspective Value

*Baseline assumptions: `4` deployed web apps/demos + `1` shared UI kit @ `$135/hr` blended rate; unmeasured labor savings marked `Est. Pending Benchmark`.*

| Metric | Before (Consumer-First & Ad-Hoc UI) | After (`Section 4` Shared-First & State-Bound UI) | Stakeholder Value |
| :--- | :--- | :--- | :--- |
| **Sites Patched per UI Fix** | `3–4` repos patched separately (`2,235` LOC duplicated) | `1` shared package + semver bump (`-60%` to `-75%` rework, *Est. Pending Benchmark*) | **Staff Eng / CTO:** Single source of truth, zero fork drift |
| **Inert Controls & Empty Tooltips** | Clickable no-ops under strict binding; empty hover tooltips | `0` inert enabled controls; `100%` glossary-synced definitions | **Product Designer / Cold User:** Immediate cause-and-effect clarity (`< 30s`) |
| **Walkthrough Occlusion** | Floating tour overlaps header/controls on desktop & mobile | `0px` element overlap via dedicated layout slot | **EM / PM / Researcher:** Reliable self-serve demos without live hand-holding |

> [!NOTE]
> **Where *Not* to Adopt:** Pure backend services, headless CLIs, IaC packages, and single-surface throwaway `< 2 week` prototypes are explicitly exempt from `RFC-005 Chapter 04`.

---

## 4.7 Zero-Flash Hydration Readiness & Atomic Route-Commit Contracts (`MUST` — `RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT`)

**Rule Examples:** [`RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT`](../../examples/rfc-005.md#rfc-005-atomic-hydration-and-route-commit)

Client-rendered Custom Elements and lazy-imported SPA views frequently exhibit two correlated layout-shift defects: (a) **empty-overlay boot flash**, where an async-configured banner, tour, or dialog renders an empty shell in `connectedCallback` before configuration arrives; and (b) **split-frame route tearing**, where layout attributes (`data-active-view`, `data-layout-variant`) flip or the old view unmounts *before* `await import(...)` resolves, collapsing the view host to `0px` and teleporting sibling footers upward until the new chunk mounts.

1. **Zero-Flash Hydration Readiness Gate (`HydrationReadinessGate`, `MUST`):** Async-configured overlay, banner, and walkthrough Custom Elements **MUST** default to `hidden` in shell HTML and short-circuit Shadow DOM painting while required configuration or data is empty or unhydrated (`HydrationReadinessGate`: `'unhydrated' | 'hydrating' | 'ready' | 'dismissed'`). Elements transition out of `hidden` only on `'ready'` and return to `hidden` on `'dismissed'`.
2. **Atomic Route-Commit State Machine (`RouteTransitionPhase`, `MUST`):** Immediate nav-intent highlight (e.g., `aria-current` or active-link pill) is allowed, but layout/view attributes (`data-active-view`, `data-layout-variant`, `data-panel`) and old-view teardown **MUST** commit in the same synchronous frame as new-view `mount()` / `applyView()`, never before `await import(...)` or async data resolution. Delayed loading indicators (`>= 120ms`) avoid fast-cache flicker.
3. **Non-Collapsing View-Host Geometry & `:not(:defined)` Guard (`MUST`):** Primary view hosts **MUST** reserve a vertical floor (`min-block-size >= 50dvh` or `flex: 1`) so sibling footers cannot teleport upward during route swaps, and unupgraded dynamic overlays **MUST** be hidden via `:not(:defined)` until Custom Element upgrade completes.
4. **Hover/Focus Intent Prefetch (`SHOULD`) & Headless Behavioral Gate (`MUST`):** Prefetch lazy route chunks on pointer/focus intent where supported, and verify `CLS <= 0.05` across cold boot and route transitions with zero empty-overlay frames and zero upward footer jumps.

| Failure Mode | Structural Contract | Mechanical Guard |
| :--- | :--- | :--- |
| Empty overlay/banner boot flash | `hidden` default + `HydrationReadinessGate` (`'unhydrated' \| 'hydrating' \| 'ready' \| 'dismissed'`) | AST check flags unguarded overlay `connectedCallback` render; `:not(:defined)` CSS rule check |
| Premature layout/view attribute flip | `RouteTransitionPhase` commits `data-active-view` / `data-layout-variant` + teardown in `applyView()` | AST check flags `data-active-view` / `data-layout-variant` mutation before `await` |
| Upward footer teleport during swap | View-host `min-block-size >= 50dvh` or `flex: 1` floor + `>= 120ms` spinner delay | CSS lint flags missing view-host vertical floor; headless probe asserts zero upward footer jump |
| Cold-boot / route-swap layout shift | Atomic commit + non-collapsing geometry + intent prefetch (`SHOULD`) | Headless Chrome behavioral probe asserts `CLS <= 0.05` across boot + tab transitions |

---

## 4.8 Production Launch UI/UX Quality Floor Matrix (`MUST` — `RFC-005-PROD-LAUNCH-UX-FLOOR`)

**Rule Examples:** [`RFC-005-PROD-LAUNCH-UX-FLOOR`](../../examples/rfc-005.md#rfc-005-prod-launch-ux-floor)

Every user-facing production website **MUST** satisfy the 4-dimension **UI/UX Quality Floor Matrix** before launch (`hybrid`: static lint + Automated Launch-Readiness Quality Floor E2E Gate):

| Dimension | Accepted Baseline / Framework | Top-Tier Floor |
| :--- | :--- | :--- |
| **Usability** | NN/g 10 Heuristics | Clear status visibility, safe undo/recovery, standard shortcuts |
| **State Coverage** | The 5 UI States | Ideal, Loading (skeletons), Empty, Overflow, and Error states defined |
| **Responsiveness** | Perceived Latency Limits | `<= 100ms` input feedback; `<= 1s` route/filter transition (`CLS <= 0.05`) |
| **Ergonomics** | WCAG 2.2 / Readability | `>= 24x24px` (`44px` mobile) targets; `>= 16px` body text; `50–75ch` width |

- **Mandatory Launch Gate (`MUST`):** Verify all four dimensions via static CSS/DOM lint paired with an automated headless E2E launch-readiness probe across desktop and mobile viewports before declaring a surface production-ready.

---

## 4.9 Bounded Live-Stream UI, Coalesced Rendering & Queued Handoff (`MUST` — `RFC-005-BOUNDED-LIVE-STREAM-UI`)

**Rule Examples:** [`RFC-005-BOUNDED-LIVE-STREAM-UI`](../../examples/rfc-005.md#rfc-005-bounded-live-stream-ui)

High-frequency live-stream surfaces (chat feeds, reaction bursts, emote pickers, and mid-break stream state transitions) **MUST** enforce four bounded-resource and deterministic-handoff invariants (`hybrid`: static AST/runtime lint + headless behavioral probe):

| Invariant | Required Bound / Contract | Failure Mode Prevented |
| :--- | :--- | :--- |
| **Bounded DOM Ring Buffer** | Cap mounted live-feed DOM nodes at `<= 120` via fixed-capacity ring buffer eviction before or on commit | Unbounded DOM growth and OOM/jank during long streams |
| **`rAF` Coalescing** | Coalesce incoming stream/chat/reaction bursts into a single `requestAnimationFrame` flush per frame | Per-message synchronous layout thrashing and frame drops |
| **Bounded LRU Emote Cache** | Store decoded emote/sticker assets in a bounded LRU cache with explicit max-entry eviction | Unbounded memory retention across channels/raids |
| **Queued `AD_BREAK -> Offline \| Raid` Handoff** | Queue terminal `Offline` or `Raid` transitions arriving during `AD_BREAK` and execute deterministically on break completion or abort | Dropped or interleaved terminal transitions mid-ad-break |

---

## Where to Go Next

- **Status:** You have completed **RFC-005 Chapter 04 (Sections 4.1–4.9)**.
- **Previous Chapter:** [**Chapter 03 — CI/CD, Architecture & Contribution Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🎯 RFC-005 Spine →**](./README.md) &nbsp;·&nbsp; [**📐 RFC-001 Chapter 06 →**](../rfc-001/06-atomic-doc-and-pr-budgets.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
