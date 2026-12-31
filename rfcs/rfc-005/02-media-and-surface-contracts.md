<div align="center">

# RFC-005 / 02: Reference Media, Surface & Display Matrix Contracts

**Sections 2.1–2.4 — Behavioral contracts for Cinema Video Players, Browse/Catalog/Auth surfaces, Portfolio Demo parity, and the Deterministic Container-Aware Display Matrix & Box-Containment Floor.**

[![RFC-005 v1.5](https://img.shields.io/badge/RFC--005-v1.5%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](./README.md#4-normative-tier-summary-opt-in-posture)
[![Chapter](https://img.shields.io/badge/Chapter-02%20Surfaces-22c55e.svg)](#21-cinema-video-player-reference-contract)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surfaces →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**02b Accessibility & Visual PRs →**](./02b-surface-craft-and-accessibility.md) &nbsp;·&nbsp; [**03 CI Sync →**](./03-ci-cd-architecture-and-contribution-sync.md) &nbsp;·&nbsp; [**04 Interactive State →**](./04-interactive-state-glossary-and-propagation.md)

</div>

---

> [!NOTE]
> **Opt-In Modularity:** Copy only the contracts matching surfaces your app ships; non-UI libraries copy **none**.

## 2.1 Cinema Video Player Reference Contract (`RFC-005-PLAYER-CONTROLS-INTEGRATED`)

> **Examples & Counter-Examples:** [`RFC-005-PLAYER-CONTROLS-INTEGRATED`](../../examples/rfc-005.md#rfc-005-player-controls-integrated)

Streaming video players are uniquely prone to silent visual, fullscreen, input, and subtitle regressions because CSS stacking contexts, Shadow DOM boundaries, native fullscreen APIs, and `TextTrack` lifecycles interact in ways unit tests rarely exercise.

| ID | Category | Behavioral Invariant (`SHOULD` — `MUST` once opted in) | Objective E2E Verification Criterion |
| :--- | :--- | :--- | :--- |
| **`SPEC-VIS-001`** | `visual` | **Integrated Overlay HUD Inside Video Viewport:** Primary transport controls (play/pause, seek scrubber, timecode, volume/mute, captions toggle, fullscreen toggle) **MUST** render overlaid within the video frame bounding box—never detached below the video container or clipped outside the viewport. | `hudRect.top >= videoRect.top`, `hudRect.bottom <= videoRect.bottom`, `hudRect.left >= videoRect.left`, `hudRect.right <= videoRect.right`, and all primary buttons pass visibility + non-zero hit-box checks. |
| **`SPEC-VIS-002`** | `visual` | **Edge-to-Edge Fullscreen Continuity:** Invoking fullscreen (`requestFullscreen()` or platform equivalent) **MUST** place the shared player stage container (holding both `<video>` and the overlay HUD + caption layer) into fullscreen so controls and subtitles remain visible, edge-to-edge, and interactive. | `document.fullscreenElement` contains both `<video>` and the HUD element; HUD bounding rect remains inside `window.innerWidth × window.innerHeight`; exiting fullscreen restores original container bounds cleanly. |
| **`SPEC-VIS-003`** | `visual` | **Auto-Hide Chrome & Caption Glide:** During active unobstructed playback, transport chrome **SHOULD** auto-hide after a bounded inactivity window (`2.5s–4s`), stay pinned while paused/focused/menu-open, and glide active subtitle cues smoothly above the scrub bar when chrome is visible without causing layout shift (`0.00 CLS`). | Moving pointer/pressing key reveals HUD (`data-hud-visible="true"`); subtitle cue container `bottom` offset clears the HUD top edge when visible and glides down cleanly when hidden. |
| **`SPEC-INT-001`** | `interaction` | **Dual-Mode Input Parity (Desktop Keyboard + 10-Foot LRUD):** Desktop playback **MUST** bind standard non-conflicting shortcuts (`Space`/`K` toggle play, `F` fullscreen, `M` mute, `ArrowLeft`/`ArrowRight` seek, `C` captions, `Escape` close popover/exit) while ignoring events when `event.isComposing` is true or focus is inside `INPUT`/`TEXTAREA`/`SELECT`/`contentEditable` (aligned with [RFC-003 Section 2.8 — Device-Lab Hardening](../rfc-003/02-constrained-device-and-api-hardening.md#28-device-lab--hardware-certification-hardening-invariants-must--should)). 10-foot TV surfaces **MUST** keep every transport control reachable via LRUD (`Arrow*`, `Enter`, `Back`) with visible focus rings and deterministic focus recovery after closing any popover/settings menu. | Synthetic keyboard dispatch verifies each shortcut state change + verifies typing inside a search/chat `<input>` does not toggle playback; LRUD traversal reaches every transport button and restores focus to the trigger button after closing a menu. |
| **`SPEC-BIZ-001`** | `business` | **Structured Subtitle Delivery, Fallback & Burn-In Diagnostics:** Subtitle loading, manifest reconciliation, toggling, and rendering **MUST** classify outcomes into inspectable diagnostic states—never collapsing errors or unsupported bitmap tracks into a silent off-state: | Wire-stubbed E2E and unit tests exercise loader states, manifest diffing, ordered fallback, and burn-in recovery actions: |
| | | 1. **`source-unavailable`** *(expected)* — Media item genuinely has zero subtitle tracks (or none for requested language). Log at `info`, show clear non-alarming UI state (*"No subtitles available"*). | `status.code === 'source-unavailable'`, zero `console.error`. |
| | | 2. **`fetch-error`** *(actionable)* — HTTP non-2xx, network timeout, or CORS failure retrieving track file (`.vtt`/`.srt`/`.ttml`). Emit structured `warn`/`error` with HTTP status and surface retryable UI indicator (`action: 'retry'`). | Mock `500`/network error → `status.code === 'fetch-error'` with HTTP/network metadata. |
| | | 3. **`parse-error`** *(actionable)* — Malformed WebVTT/SRT/TTML syntax or unsupported codec/format. Emit structured `error` with parser reason rather than crashing playback. | Malformed VTT payload → `status.code === 'parse-error'`, playback continues uninterrupted. |
| | | 4. **`render-error`** *(actionable)* — Track parsed and attached, but active cues failed to mount/display (e.g., detached overlay host or disabled `TextTrack` mode mismatch). Emit structured `error` diagnostic. | Simulated render host fault → `status.code === 'render-error'`. |
| | | 5. **Manifest Diff, Ordered Sidecar Fallback & Bitmap Burn-In Contract (`SubtitleTrackDeliveryDescriptor`, `SubtitleDiagnosticState`):** Each track **MUST** expose a `SubtitleTrackDeliveryDescriptor` (`fallbackUrls`, `requiresServerBurnIn`, `codec`), reconcile mid-playback track updates via `diffSubtitleTrackManifest`, attempt bounded ordered sidecar fallback (`.vtt -> .ass/.srt`) before failing, and map delivery health to `SubtitleDiagnosticState` (`ok | fallback-active | bitmap-burnin-required | extraction-failed`) with actionable player recovery (`retry` for exhausted fallback/transient extraction failure, `transcode-burn-in` when `requiresServerBurnIn` is true). | `diffSubtitleTrackManifest` preserves active selection across manifests; ordered `.vtt -> .ass/.srt` fallback emits `fallback-active`; exhausted fallback emits `extraction-failed` + `retry`; bitmap track emits `bitmap-burnin-required` + `transcode-burn-in`. |
| **`SPEC-PERF-001`** | `performance` | **3-Viewport Responsive Integrity & Teardown Hygiene:** Player renders with zero horizontal page overflow across Desktop (`1440×900`), Smart TV (`1280×720`), and Mobile (`390×844`), and unmounting cleanly disables `TextTrack` cues and releases media/wake-lock handles ([RFC-003 Section 2.8](../rfc-003/02-constrained-device-and-api-hardening.md#28-device-lab--hardware-certification-hardening-invariants-must--should)). | Headless Chromium viewport sweep confirms `scrollWidth <= innerWidth`, `0` uncaught errors, `0` asset `404`s, and clean teardown on route exit. |

```mermaid
stateDiagram-v2
    [*] --> Idle: Player Mounted
    Idle --> LoadingTrack: User Enables Captions (C / Click / Enter)
    LoadingTrack --> SourceUnavailable: 0 Matching Tracks (Expected Info)
    LoadingTrack --> FetchError: HTTP/Network/CORS Failure (Actionable)
    LoadingTrack --> ParseError: Invalid VTT/SRT/TTML (Actionable)
    LoadingTrack --> Rendering: Valid Cues Parsed
    Rendering --> ActiveVisible: Cues Mounted in Stage Overlay
    Rendering --> RenderError: Overlay Mount / Mode Fault (Actionable)
    ActiveVisible --> ActiveVisible: HUD Show/Hide -> Caption Glide
    ActiveVisible --> Idle: User Disables / Unmount (Cue Teardown)
```

---

## 2.2 Browse, Catalog, Reader, Auth & Paywall Reference Contracts

Non-player user surfaces reuse the exact same lightweight pattern—binding only the 2–4 invariants whose breakage breaks user trust:

### Browse & Catalog Surfaces
- **`SPEC-VIS-CAT-001` — Populated Hydration & Zero Dead Skeletons:** Initial render behind the real subpath prefix hydrates into populated content (or an explicit actionable empty state)—never stalling on an infinite loading spinner or broken artwork `404`s.
- **`SPEC-INT-CAT-001` — Real URL Routing, Deep-Link Hard Reload & Active Tab Affordance:** Navigating between tabs/items updates `window.location.pathname` (`history.pushState`) or TV hash routing, marks the active nav item with `aria-selected="true"` / `aria-current="page"`, and hard-reloading a deep route restores the exact view cleanly.
- **`SPEC-INT-CAT-002` — Empty-Search & Filter Recovery:** Filtering to zero results presents a clear one-action reset control rather than a blank screen.

### Documentation, Reader & Interactive Workbench Surfaces
- **`SPEC-INT-DOC-001` — Anchor Deep Links & Keyboard Navigation:** Section links, tabs, and interactive controls operate cleanly via keyboard without trapping scroll or clipping copyable blocks off-screen.
- **`SPEC-BIZ-DOC-001` — Live Boundary Proof Fidelity (Interactive Demos):** Demos teaching access control, isolation, or routing verify the 4-stage proof loop (Sky-High Overview → Live Scope Projection → Active Adversarial Probe with explicit `ALLOW`/`DENY` trace → Plain-Language Contrast; aligned with [RFC-001 Section 10.6 — Cold-Start Walk-In UX](../rfc-001/04-testing-and-merge-gates.md#106-cold-start-walk-in-ux--progressive-disclosure-standard-should--4-level-governance)).

### Auth, Entitlement & Paywall Surfaces
- **`SPEC-BIZ-AUTH-001` — Tri-State Entitlement Gate (Zero Restricted Flash):** Loading (`undefined`), unauthenticated (`null`), and denied (`false`) states remain strictly distinct so restricted content never flashes before entitlement resolution ([RFC-001 Chapter 03 Section 8.1](../rfc-001/03-readability-and-conventions.md#81-tri-state-async-modeling-must)).
- **`SPEC-BIZ-AUTH-002` — Business-Gate (`BEX-*`) vs. Technical-Crash Separation:** Paywall, geo-restriction, concurrency-limit, and maturity blocks render calm, actionable user prompts classified under `BEX-*` (`info` log level)—never generic crash banners or false-positive P0 alerts.
- **`SPEC-BIZ-AUTH-003` — Session Survival Across Transient Outages:** Single-flight token refresh preserves user sessions across transient `5xx`/`429` backend blips while cleanly signing out on terminal `401`/`403` revocation ([RFC-003 Section 2.6](../rfc-003/README.md)).

---

## 2.3 Cross-Portfolio & Live Demo Parity Contract

Whenever a flagship demo or companion site is featured in a public portfolio ([RFC-001 Section 10.8 — Cinema-Grade UI Craft](../rfc-001/04b-ci-pipelines-and-scorecard.md#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic)), opting into a minimal `3–5` invariant `spec/product-spec.json` guarantees zero prototype rot:

- **`SPEC-VIS-PORT-001` — Adaptive Viewport Chrome:** Floating top bar on Desktop (`1440×900`), collapsed rail on 10-foot TV (`1280×720`), bottom bar/drawer on Mobile (`390×844`) with zero horizontal overflow.
- **`SPEC-PERF-PORT-001` — Subpath & Canonical Origin Freshness:** Built `dist/` serves cleanly behind its production subpath prefix with `0` unexpected `404`s and stamps the merged source commit SHA into `version.json`.
- **`SPEC-INT-PORT-001` — 30-Second Walk-In Value Verification:** A cold visitor can trigger and verify the demo's primary interactive capability within `< 30 seconds` from the initial populated state without external credentials.

---

## 2.4 Deterministic Container-Aware Display Matrix & Element-Level Box-Containment Floor (`MUST` for User-Facing Frontends — `RFC-005-NO-INLINE-STYLES` / `RFC-005-THEME-TOKENS`)

> **Examples & Counter-Examples:** [`RFC-005-NO-INLINE-STYLES`](../../examples/rfc-005.md#rfc-005-no-inline-styles) · [`RFC-005-THEME-TOKENS`](../../examples/rfc-005.md#rfc-005-theme-tokens)

### Problem Statement

Passing a single page-level viewport check (`document.documentElement.scrollWidth <= window.innerWidth`) creates a false sense of security. Four concrete frontend layout and visual-integrity failures routinely escape green CI builds and reach end users:

1. **One-Shot Boot & Raw-Viewport Drift (Resize Amnesia):** Frontends that branch once at boot time or read raw `window.innerWidth` / `navigator.userAgent` directly break whenever a user resizes a browser window, rotates a tablet, enters split-screen multitasking, or embeds a surface inside a narrow container—either clipping desktop columns inside a narrow pane or failing to restore full desktop chrome when expanded back.
2. **Vertical Viewport Clipping:** Width-only breakpoints ignore short viewports (`height < 520px`, such as landscape phones, docked developer consoles, or split-screen laptops), clipping hero headlines, primary CTAs, and modal footers off-screen.
3. **10-Foot TV & Console Spatial Mismatch:** Treating Smart TVs and living-room consoles as generic `1280px` desktops leaves sub-`48px` pointer hit targets and unnavigable top bars instead of D-pad-friendly collapsed icon rails.
4. **Element-Level "Slop" Hidden Under `0px` Page Overflow:** A page can report `0px` horizontal document overflow while individual SVG `<text>` diagram labels overflow or kiss (`< 4px` inner margin) their enclosing `<rect>` containers, HTML buttons/pills/cards/headers silently clip or escape their parent bounding box, or content cards remain permanently stuck at `opacity: 0` after route loads or filter transitions.
5. **Flash of Unstyled Content (FOUC) on First Paint:** Deferring base theme styling until JavaScript executes—or mounting critical stylesheets late in `<body>`—flashes a harsh white or unstyled Times New Roman frame on cold loads before hydration completes, breaking perceived polish before the user even interacts.

### Plain-Language Key Terms

- **Deterministic Display Matrix (`(DeviceContext, ContainerDimensions, OverrideOptions?) -> ResolvedDisplayLayout`):** A pure, side-effect-free layout resolver taking device capabilities, live container width/height, and an optional toggleable `strictBinding` feature flag / override input so identical inputs always produce the exact same navigation chrome, grid density, hit-target floor, and diagram orientation.
- **Toggleable `strictBinding` Feature Flag (`displayMatrix.strictBinding`):** A runtime boolean switch (default `true`) that locks the UI to live container-driven resolution in production while allowing designers, QA engineers, DevTools, or users to flip `strictBinding: false` (or pass `?layout=<mode>` / `?layoutScale=<0..1>`) to inspect discrete layout modes or scrub continuously across the entire `0 → 1` width range on demand—and flip back to `strictBinding: true` (`?layout=auto`) to immediately restore automatic tracking.
- **Continuous `0 → 1` Dogfooding Scale (`overrideScale ∈ [0, 1]`):** A normalized scalar mapping smoothly across `[minWidth, maxWidth]` (defaulting to `[320px, 1920px]` via `width = Math.round(320 + clamp01(t) * 1600)`), enabling both real-time DevTools/Workbench scrubber dogfooding and automated continuous-sweep E2E checks across mid-breakpoint transitions.
- **Bidirectional Resize Invariant:** Shrinking a container below a breakpoint smoothly transitions to compact mobile layout, and growing it back past desktop width deterministically restores desktop layout—with **zero page reload** and **zero layout oscillation**.
- **Element-Level Box-Containment Floor (Anti-Slop Gate):** Automated headless-browser assertions inspecting individual SVG `<text>`/`<rect>` geometry, HTML child-to-parent bounding rectangles, and post-transition card opacity across mobile, tablet, and desktop widths (and continuous `t ∈ [0, 1]` sweeps)—catching visual clipping that page-level `scrollWidth` misses.
- **Zero-FOUC First Paint (`FOUC` — Flash of Unstyled Content):** Rendering the initial painted frame already styled in the app's target theme background, typography, and layout shell—using render-blocking inline critical theme CSS in `<head>` plus head-mounted stylesheets—so zero white or unstyled Times New Roman frames ever flash even before JavaScript boots.

### Normative Deterministic Display Matrix (`MUST` — `RFC-005-DISPLAY-MATRIX`)

> **Examples & Counter-Examples:** [`RFC-005-DISPLAY-MATRIX`](../../examples/rfc-005.md#rfc-005-display-matrix)

Every user-facing web, mobile, and Smart TV/console frontend **MUST** resolve its layout deterministically from **both** `DeviceContext` (populated strictly inside `platform/` per [RFC-001 Section 4.1](../rfc-001/01-architecture-and-isolation.md)) **and** live `ContainerDimensions` measured via `ResizeObserver` + CSS Container Queries (`@container`)—never via one-shot boot-only checks or brittle raw `window.innerWidth` checks alone—while exposing a toggleable `displayMatrix.strictBinding` feature flag with discrete mode and continuous `0 → 1` dogfooding scale overrides:

- **`DeviceContext` Inputs:** `clientClass` (`'tv' | 'console' | 'desktop' | 'tablet' | 'mobile'`), `inputMode` (`'dpad' | 'pointer' | 'touch'`), `reducedMotion` (`boolean`), and `lowMemoryMode` (`boolean`).
- **`ContainerDimensions` Inputs:** Live container `width` and `height` (`ResizeObserver` coalesced via `requestAnimationFrame` + CSS `@container` queries).
- **Supported `DisplayLayoutMode` Union:** `'mobile-compact' | 'tablet-split' | 'desktop-standard' | 'desktop-wide' | 'tv-10ft' | 'tv-compact'`.

| Resolved Profile (`DisplayLayoutMode`) | Trigger `(DeviceContext, ContainerDimensions)` | Navigation Chrome | Grid & Diagrams | Min Hit Target | Height Clamp (`height < 520px`) |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`tv-10ft`** | `clientClass` in `tv \| console` or `inputMode === 'dpad'`, and `width >= 1280px` | `collapsed-rail` (expands on D-pad left focus) | `4–6` cols · `horizontal` diagrams | `>= 48px` | `heroDensity: 'compact'` |
| **`tv-compact`** | `clientClass` in `tv \| console` or `inputMode === 'dpad'`, and `width < 1280px` | `collapsed-rail` | `3–4` cols · `horizontal` diagrams | `>= 48px` | `heroDensity: 'compact'` |
| **`mobile-compact`** | Non-TV/console & non-`dpad`, and `width < 640px` | `bottom-bar` + slide-out drawer | `1`-col grid · `stacked` diagrams | `>= 44px` | `heroDensity: 'compact'` |
| **`tablet-split`** | Non-TV/console & non-`dpad`, and `640px <= width < 1024px` | `top-bar` (or collapsible drawer) | `2`-col grid · `stacked` diagrams | `>= 40px` | `heroDensity: 'compact'` |
| **`desktop-standard`** | Non-TV/console & non-`dpad`, and `1024px <= width < 1440px` | Floating translucent `top-bar` | `3–4` cols · `horizontal` diagrams | `>= 36px` | `heroDensity: 'compact'` |
| **`desktop-wide`** | Non-TV/console & non-`dpad`, and `width >= 1440px` | Floating translucent `top-bar` | `4–6` cols · `horizontal` diagrams | `>= 36px` | `heroDensity: 'compact'` |

Six behavioral invariants govern the Display Matrix (**`SPEC-VIS-LAY-001`**):

1. **Pure Dual-Input Resolution (`MUST`):** Layout profile selection **MUST** be a pure function `(DeviceContext, ContainerDimensions, OverrideOptions?) -> ResolvedDisplayLayout` with zero direct `navigator.userAgent` reads or one-shot boot-only locks inside views/components.
2. **Bidirectional Resize Invariant (`MUST`):** When `strictBinding: true` (default), shrinking an active container below `< 640px` **MUST** transition cleanly to `mobile-compact` (`bottom-bar`/drawer navigation, `1`-column grid, stacked diagrams), and growing the same container back to `>= 1024px` **MUST** deterministically restore `desktop-standard` (or `desktop-wide` at `>= 1440px`) (`top-bar`, multi-column grid, horizontal diagrams) with **zero page reload** and **zero layout oscillation**.
3. **Height-Aware Clamping (`MUST`):** Any viewport or container with `height < 520px` **MUST** switch `heroDensity: 'compact'` so hero headlines, metadata, and primary CTAs never clip vertically.
4. **10-Foot TV & Console Mapping (`MUST`):** `tv`, `console`, and `dpad` contexts **MUST** resolve `tv-10ft` (`>= 1280px`, `collapsed-rail`, `>= 48px` hit targets) or `tv-compact` (`< 1280px`, `collapsed-rail`, `>= 48px` hit targets)—never falling back to pointer-only desktop spacing.
5. **Toggleable `strictBinding` Feature Flag & Explicit Override Escape Hatch (`MUST`):** The Display Matrix **MUST NOT** lock users, designers, or QA into an un-overridable strict binding. Model the escape hatch as a **toggleable feature flag** (`displayMatrix.strictBinding`, default `true`) paired with explicit override inputs following strict **3-tier deterministic precedence**:
   - **Precedence 1 — Programmatic / UI Runtime Override (`overrideSource: 'api'`):** Toggling `strictBinding: false` (via `FeatureFlags`, DevTools/UI toggle, or `setStrictBinding(false)`) unlocks explicit discrete `overrideMode?: DisplayLayoutMode | null` (`setOverrideMode(mode)`) or continuous `overrideScale?: number | null` (`[0, 1]`) selection.
   - **Precedence 2 — Optional URL Query Override (`overrideSource: 'query'`):** Passing `?layout=<DisplayLayoutMode>` or `?layoutScale=<0..1>` implicitly unlocks `strictBinding: false` to force a discrete mode or scaled width for QA, design review, or live demos; passing `?layout=auto` (or calling `setStrictBinding(true)` / `setOverrideMode(null)`) immediately restores live automatic container-driven resolution.
   - **Precedence 3 — Automatic Deterministic Display Matrix (`overrideSource: 'none'`):** Default when `strictBinding: true` or no override is active (`resolveDisplayLayout(deviceContext, containerDimensions)` tracking live `ResizeObserver` dimensions).
   - **Observable Contract & DOM Reflection (`MUST`):** `ResolvedDisplayLayout` **MUST** expose `strictBinding: boolean`, `isOverridden: boolean`, and `overrideSource: 'api' | 'query' | 'none'`, and the observed container **MUST** reflect `data-layout-strict="true|false"` and `data-layout-override="true|false"` so UI chrome, DevTools, and E2E assertions always know whether layout resolution is automatic or overridden.
6. **Continuous `0 → 1` Dogfooding Scale (`MUST`):** When `strictBinding: false`, in addition to discrete `overrideMode` selection, the Display Matrix **MUST** accept a **continuous normalized `0 → 1` scale input** (`overrideScale: number` clamped to `[0, 1]`, plus URL query `?layoutScale=<0..1>`) mapping linearly across `[minWidth, maxWidth]` (defaulting to `[320px, 1920px]`, i.e., `width = Math.round(320 + clamp01(t) * 1600)`). This unlocks both **interactive human dogfooding** (scrubbing a `0 → 1` slider in DevTools or Workbench to inspect every pixel width across breakpoint transitions in real time) and **automated continuous-sweep E2E verification** (sampling `t ∈ [0, 1]` across the entire width continuum instead of only two magic viewport widths) so mid-breakpoint text escapes and awkward header wraps are caught immediately.

### Normative Element-Level Box-Containment Floor (`MUST` — `RFC-005-BOX-CONTAINMENT`)

> **Examples & Counter-Examples:** [`RFC-005-BOX-CONTAINMENT`](../../examples/rfc-005.md#rfc-005-box-containment)

Viewport-level `document.documentElement.scrollWidth <= window.innerWidth` is **not** sufficient to prove visual integrity. Automated headless E2E suites and post-deploy live-origin regression checks (aligned with [RFC-001 Section 10.12](../rfc-001/04b-ci-pipelines-and-scorecard.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) **MUST** enforce the **Element-Level Box-Containment Floor (`SPEC-VIS-BOX-001`)** across **mobile (`390px`)**, **tablet (`768px`)**, and **desktop (`1280px` / `1440px`)** breakpoints:

1. **`0` SVG `<text>` Overflows or Margin Kissing (`MUST`):** Every visible SVG `<text>` label enclosed inside a `<rect>` node **MUST** sit strictly inside its enclosing `<rect>` with at least **`4px` of inner padding** on all sides (`textRect.left >= boxRect.left + 4`, `textRect.right <= boxRect.right - 4`, `textRect.top >= boxRect.top + 4`, `textRect.bottom <= boxRect.bottom - 4`).
2. **`0` Escaping or Silently Clipped HTML Controls (`MUST`):** Zero visible HTML interactive controls, cards, pills, badges, or headers may escape their parent container bounds (`childRect.right > parentRect.right + 1`) or overflow horizontally inside a non-scrollable container (`el.scrollWidth > el.clientWidth + 1` where computed `overflow-x` is not intentionally `auto` or `scroll`).
3. **`0` Visible Content Cards Stuck at `opacity: 0` (`MUST`):** After initial route load, viewport resize, or category/search filter switching settles, zero rendered content cards or primary section containers may remain trapped at computed `opacity === 0` (preventing broken scroll-reveal observers or interrupted filter animations).
4. **Zero-FOUC First Paint (`MUST`):** User-facing HTML entrypoints **MUST** ship render-blocking inline critical theme CSS inside `<head>` (setting root theme surface/background, foreground text color, and font stack) paired with `<head>`-mounted stylesheets, verified in headless E2E / post-deploy checks **with JavaScript blocked** so `0` unstyled white or default Times New Roman frames ever flash prior to hydration.

```mermaid
flowchart LR
    DEV["DeviceContext (clientClass, inputMode, reducedMotion, lowMemory)"] --> MATRIX["Deterministic Display Matrix Pure Layout Resolver"]
    DIM["Live ContainerDimensions (ResizeObserver + @container width & height)"] --> MATRIX
    FLAG["Feature Flag strictBinding: true = live container, false = mode or 0..1 scale"] --> MATRIX
    MATRIX --> TV["tv-10ft / tv-compact (collapsed-rail, >=48px targets)"]
    MATRIX --> MOB["mobile-compact (<640px, bottom-bar, 1-col, stacked)"]
    MATRIX --> DESK["tablet-split / desktop-standard / desktop-wide (top-bar, multi-col)"]
    MATRIX --> HGT["Height Clamp (<520px, heroDensity: compact)"]
    TV --> GATE["Element-Level Containment Gate (390/768/1280/1440px + 0..1 sweep)"]
    MOB --> GATE
    DESK --> GATE
    HGT --> GATE
    GATE --> FLOOR["0 SVG Text Overflows (<4px pad), 0 HTML Box Escapes (>+1px), 0 Stuck Cards, Zero-FOUC"]
```

### Quantitative & Qualitative Before-vs-After Impact Analysis

*Baseline assumptions: `3–5` user-facing web/TV apps or interactive showcase demos maintained by a `6–10` engineer frontend team (`$135/hr` blended rate), `~30–40` UI/UX PRs/month across mobile (`390px`), tablet (`768px`), desktop (`1280px`/`1440px`), and Smart TV (`1280×720`) targets, running on existing headless Chromium CI runners (`$0` commercial visual-diff SaaS licensing).*

| Dimension | Status Quo (One-Shot `innerWidth` + Page-Only `scrollWidth`) | With Section 2.4 (Display Matrix + Element-Level Box Containment) | Conservative Annual / Operational Delta |
| :--- | :--- | :--- | :--- |
| **Escaped Clipping, SVG Overflow & Stuck-Opacity Defects** | `15–30%` of responsive/diagram PRs leak clipped pills, kissing SVG labels, or `opacity: 0` cards past page-level `scrollWidth` checks | `0%` escaped containment regressions across `390px`, `768px`, `1280px`, and `1440px` breakpoints | **Eliminates silent element-level visual slop** |
| **Bidirectional Resize & Split-Screen Reliability** | Shrinking/expanding windows leaves stale chrome or clipped heroes until manual page reload | Pure `(DeviceContext, ContainerDimensions)` resolver transitions smoothly down & back up with `0` reloads | **`100%` deterministic live container adaptation** |
| **Manual Responsive QA & Hotfix Rework** | `~55–120 eng-hrs/yr` (`$7.4K–$16.2K/yr`) spent manually resizing viewports, filing clipping bugs, and hotfixing prod CSS | `~5–10 eng-hrs/yr` maintaining one pure resolver + automated DOM containment assertions | **`~50–110 eng-hrs/yr` (`$6.7K–$14.8K/yr`) reclaimed** |
| **Product & Visual Craft Perception (Qualitative)** | Clipped header pills, overflowing diagram boxes, and invisible filtered cards make apps feel like brittle prototypes | Crisp geometric containment across every viewport and device class with zero brittle pixel-diff lock-in | **Category-peer visual rigor without pixel noise** |
| **Incremental CI Compute & Maintenance Cost** | `$0` baseline | `~5–15s/run` inside existing headless Chromium E2E / post-deploy smoke suite (`$0` SaaS fees) | **`$0` SaaS OpEx · Payback `< 2 weeks`** |

> **Explicit Trade-Offs & Where *Not* to Adopt:**
> - **Exempt Scope (`N/A`):** Pure utility libraries, CLI packages, IaC-only stacks, backend-only microservices, and `< 2 week` throwaway prototypes do **not** implement the Display Matrix or browser containment assertions.
> - **Intentional Horizontal Scrollers:** Carousels, wide code blocks, and data tables that explicitly declare `overflow-x: auto` or `overflow-x: scroll` are excluded from the non-scrollable `el.scrollWidth > el.clientWidth + 1` check (while their outer container still honors parent bounds).
> - **Trade-Off:** Requires wrapping diagram/card containers with `ResizeObserver` / CSS `@container` hooks and running one deterministic DOM geometry sweep across `390px`, `768px`, and `1280px`/`1440px` in headless Chromium.

---

## Where to Go Next

- **Status:** You have completed **Chapter 02a** — Media, Surface & Display Matrix Contracts (Sections 2.1–2.4).
- **Previous:** [**← Chapter 01 — Canonical Thin Product Contract Schema**](./01-canonical-product-spec-schema.md)
- **Next:** [**Chapter 02b — Cognitive Accessibility, Guided Discovery & Before/After Visual Evidence →**](./02b-surface-craft-and-accessibility.md)
- **Hub:** [**🏠 Engineering RFC Hub →**](../../README.md)
