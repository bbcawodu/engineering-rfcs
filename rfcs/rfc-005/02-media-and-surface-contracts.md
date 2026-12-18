<div align="center">

# RFC-005 / 02: Reference Media & Surface Contracts

**Copy-ready behavioral baseline contracts for Cinema Video Players, Browse/Catalog/Reader/Auth/Paywall surfaces, and Portfolio Live Demos — copy only the invariants matching surfaces your app actually ships.**

[![RFC-005 v1.0](https://img.shields.io/badge/RFC--005-v1.0%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](./README.md#4-normative-tier-summary-opt-in-posture)
[![Chapter](https://img.shields.io/badge/Chapter-02%20Surfaces-22c55e.svg)](#21-cinema-video-player-reference-contract)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surface Contracts →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**03 CI & Governance Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)

</div>

---

> [!NOTE]
> **Opt-In Modularity:** These contracts are **reference building blocks**, not a monolithic checklist. A media composer copies the Cinema Video Player + Catalog invariants; a security showcase demo copies only the Auth/Boundary + Portfolio Parity invariants; a non-UI library copies **none**.

---

## 2.1 Cinema Video Player Reference Contract

Streaming video players are uniquely prone to silent visual, fullscreen, input, and subtitle regressions because CSS stacking contexts, Shadow DOM boundaries, native fullscreen APIs, and `TextTrack` lifecycles interact in ways unit tests rarely exercise.

| ID | Category | Behavioral Invariant (`SHOULD` — `MUST` once opted in) | Objective E2E Verification Criterion |
| :--- | :--- | :--- | :--- |
| **`SPEC-VIS-001`** | `visual` | **Integrated Overlay HUD Inside Video Viewport:** Primary transport controls (play/pause, seek scrubber, timecode, volume/mute, captions toggle, fullscreen toggle) **MUST** render overlaid within the video frame bounding box—never detached below the video container or clipped outside the viewport. | `hudRect.top >= videoRect.top`, `hudRect.bottom <= videoRect.bottom`, `hudRect.left >= videoRect.left`, `hudRect.right <= videoRect.right`, and all primary buttons pass visibility + non-zero hit-box checks. |
| **`SPEC-VIS-002`** | `visual` | **Edge-to-Edge Fullscreen Continuity:** Invoking fullscreen (`requestFullscreen()` or platform equivalent) **MUST** place the shared player stage container (holding both `<video>` and the overlay HUD + caption layer) into fullscreen so controls and subtitles remain visible, edge-to-edge, and interactive. | `document.fullscreenElement` contains both `<video>` and the HUD element; HUD bounding rect remains inside `window.innerWidth × window.innerHeight`; exiting fullscreen restores original container bounds cleanly. |
| **`SPEC-VIS-003`** | `visual` | **Auto-Hide Chrome & Caption Glide:** During active unobstructed playback, transport chrome **SHOULD** auto-hide after a bounded inactivity window (`2.5s–4s`), stay pinned while paused/focused/menu-open, and glide active subtitle cues smoothly above the scrub bar when chrome is visible without causing layout shift (`0.00 CLS`). | Moving pointer/pressing key reveals HUD (`data-hud-visible="true"`); subtitle cue container `bottom` offset clears the HUD top edge when visible and glides down cleanly when hidden. |
| **`SPEC-INT-001`** | `interaction` | **Dual-Mode Input Parity (Desktop Keyboard + 10-Foot LRUD):** Desktop playback **MUST** bind standard non-conflicting shortcuts (`Space`/`K` toggle play, `F` fullscreen, `M` mute, `ArrowLeft`/`ArrowRight` seek, `C` captions, `Escape` close popover/exit) while ignoring events when `event.isComposing` is true or focus is inside `INPUT`/`TEXTAREA`/`SELECT`/`contentEditable` (aligned with [RFC-003 Section 2.8 — Device-Lab Hardening](../rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should)). 10-foot TV surfaces **MUST** keep every transport control reachable via LRUD (`Arrow*`, `Enter`, `Back`) with visible focus rings and deterministic focus recovery after closing any popover/settings menu. | Synthetic keyboard dispatch verifies each shortcut state change + verifies typing inside a search/chat `<input>` does not toggle playback; LRUD traversal reaches every transport button and restores focus to the trigger button after closing a menu. |
| **`SPEC-BIZ-001`** | `business` | **Structured 4-State Subtitle & Track Diagnostics:** Subtitle loading, toggling, and rendering **MUST** classify outcomes into four distinct, inspectable diagnostic states—never collapsing errors into a silent off-state: | Wire-stubbed E2E tests exercise all 4 outcomes and assert exact structured `code`, `severity`, and user-visible status feedback: |
| | | 1. **`source-unavailable`** *(expected)* — Media item genuinely has zero subtitle tracks (or none for requested language). Log at `info`, show clear non-alarming UI state (*"No subtitles available"*). | `status.code === 'source-unavailable'`, zero `console.error`. |
| | | 2. **`fetch-error`** *(actionable)* — HTTP non-2xx, network timeout, or CORS failure retrieving track file (`.vtt`/`.srt`/`.ttml`). Emit structured `warn`/`error` with HTTP status and surface retryable UI indicator. | Mock `500`/network error → `status.code === 'fetch-error'` with HTTP/network metadata. |
| | | 3. **`parse-error`** *(actionable)* — Malformed WebVTT/SRT/TTML syntax or unsupported codec/format. Emit structured `error` with parser reason rather than crashing playback. | Malformed VTT payload → `status.code === 'parse-error'`, playback continues uninterrupted. |
| | | 4. **`render-error`** *(actionable)* — Track parsed and attached, but active cues failed to mount/display (e.g., detached overlay host or disabled `TextTrack` mode mismatch). Emit structured `error` diagnostic. | Simulated render host fault → `status.code === 'render-error'`. |
| **`SPEC-PERF-001`** | `performance` | **3-Viewport Responsive Integrity & Teardown Hygiene:** Player renders with zero horizontal page overflow across Desktop (`1440×900`), Smart TV (`1280×720`), and Mobile (`390×844`), and unmounting cleanly disables `TextTrack` cues and releases media/wake-lock handles ([RFC-003 Section 2.8](../rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should)). | Headless Chromium viewport sweep confirms `scrollWidth <= innerWidth`, `0` uncaught errors, `0` asset `404`s, and clean teardown on route exit. |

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

Whenever a flagship demo or companion site is featured in a public portfolio ([RFC-001 Section 10.8 — Cinema-Grade UI Craft](../rfc-001/04-testing-and-merge-gates.md#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic)), opting into a minimal `3–5` invariant `spec/product-spec.json` guarantees zero prototype rot:

- **`SPEC-VIS-PORT-001` — Adaptive Viewport Chrome:** Floating top bar on Desktop (`1440×900`), collapsed rail on 10-foot TV (`1280×720`), bottom bar/drawer on Mobile (`390×844`) with zero horizontal overflow.
- **`SPEC-PERF-PORT-001` — Subpath & Canonical Origin Freshness:** Built `dist/` serves cleanly behind its production subpath prefix with `0` unexpected `404`s and stamps the merged source commit SHA into `version.json`.
- **`SPEC-INT-PORT-001` — 30-Second Walk-In Value Verification:** A cold visitor can trigger and verify the demo's primary interactive capability within `< 30 seconds` from the initial populated state without external credentials.

---

## Where to Go Next

- **Status:** You have completed **Chapter 02 of 03** — Reference Media & Surface Contracts.
- **Previous:** [**← Chapter 01 — Canonical Thin Product Contract Schema**](./01-canonical-product-spec-schema.md)
- **Next:** [**Chapter 03 — CI/CD, Architecture & Contribution Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)
- **Hub:** [**🏠 Engineering RFC Hub →**](../../README.md)
