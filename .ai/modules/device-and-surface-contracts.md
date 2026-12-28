---
description: Smart TV and WebView hardware certification hardening, Display Matrix, Box-Containment, Zero-FOUC, UI PR visual evidence, and atomic doc/PR/task budgets
---

# Device-Lab, Surface Contracts & Atomic Size Budgets

## Device-Lab & Smart TV Hardware Certification Hardening (`MUST`/`SHOULD` — `RFC-003 Section 2.8`)
For Smart TV (Samsung Tizen, LG webOS, Chromium 53–68 WebViews) and Safari/iOS WebKit client code, enforce all 16 invariants:
- Canary-guarded Web Storage with in-memory fallback
- Tizen `registerKeyBatch` media-key registration with IME/text-input guards
- Focus-trapped root-Back Exit Confirmation modals
- `visibilitychange`/`pagehide` decoder suspend + telemetry flush + focus recovery
- `<= 1500ms` bounded `Promise.allSettled` EME teardown
- Explicit `NotAllowedError` autoplay handling
- Capped MSE gap-jump + decoder stall watchdogs
- Legacy-safe `scrollIntoView` + `recoverFocus()`
- One-shot `MediaSegment` auto-skip
- `INVALID_STATE`-isolated native `avplay` teardown
- FairPlay `6h` TTL cert caching with single `401`/`403`/`412` auto-rotation retry
- `> 60s` HTTP `Date` `drm:clock-skew-detected` diagnostics
- `TextTrack` disable + cue removal on media teardown
- `createQoeBeaconTransport` `maxQueueSize` (`500`) ring-buffer caps with `droppedCount`
- Low-memory MSE/Shaka `safeSeekOffset`/`manifest.retryParameters` with `playback:quota-exceeded`/`playback:decode-error` signals
- W3C `navigator.wakeLock` / Tizen `setScreenSaver` lifecycle management.

## Display Matrix, Box-Containment, Zero-FOUC & UI PR Visual Evidence (`MUST`/`SHOULD` — `RFC-005`)
- **Deterministic Display Matrix (`MUST` for user-facing frontends — `RFC-005 Section 2.4`):** Pure `(DeviceContext, ContainerDimensions, OverrideOptions?) -> ResolvedDisplayLayout` via `ResizeObserver` + `@container`, bidirectional `< 640px <-> >= 1024px/1440px` transitions with zero reload/oscillation, `height < 520px` `heroDensity: 'compact'`, `tv-10ft`/`tv-compact` with `collapsed-rail` and `>= 48px` hit targets, toggleable `displayMatrix.strictBinding` feature flag (default `true`) with discrete `overrideMode` and continuous `0 -> 1` `overrideScale` / `?layout` / `?layoutScale` dogfooding escape hatches, and `data-layout-strict`/`data-layout-override` reflection.
- **Element-Level Box-Containment & Zero-FOUC Floor (`MUST`):** `0` SVG `<text>` overflows/`< 4px` margin kissing, `0` HTML parent-box escapes `> +1px` or non-scrollable overflows, `0` cards stuck at `opacity: 0` across `390px`/`768px`/`1280px`/`1440px` and continuous `0 -> 1` sweeps, plus render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked.
- **Before & After Visual Evidence (`RFC-005 Section 2.6`):** Effectively-UI-scoped inline `## Before & After Visual Evidence` for UI source changes AND UI/player dependency bumps or shared-workflow surface changes, with Before/After versions + commit SHAs and hosted URLs outside `main` Git history (unlisted-Gist PNG workflow; never commit PNGs), or narrow `No visual change: <1-line reason>` / `chore:no-ui-visual-change` only when verified pixel-neutral (exempt for pure backend/CLI/IaC/governance/test/docs PRs and non-UI dep bumps).
- **Living Visual Documentation (`RFC-005 Section 2.7`):** Maintain owner/source/last-verified metadata on durable portfolio/README/DEMO visuals with event-first refresh triggers and zero screenshot quotas or pixel-diff locks.
- **Opt-In Thin Product Contract (`SHOULD`):** In repos containing `spec/product-spec.json`, read it before editing UI/player/input/diagnostic code, verify bound `[SPEC-*]` E2E tests post-edit, keep contracts lean (`5–15` behavioral invariants, exempt on non-UI repos), and never weaken or delete a `SPEC-*` invariant solely to pass a failing test without explicit human approval.

## Atomic Doc/PR/Task Budgets & Interactive State Honesty (`SHOULD` — `RFC-001 Chapter 06` & `RFC-005 Chapter 04`)
- Keep individual authored Markdown docs `<= 1,750` words soft / `<= 3,500` hard (`CHANGELOG.md` and generated files exempt).
- Keep atomic PRs `<= 300` lines soft / `<= 750` hard (`spa-app` preset warn `560`, excluding lockfiles/generated/baselines, human-only `chore:large-diff-approved` escape hatch, lossless splitting only).
- Keep atomic tasks within the Composite Blast-Radius Ladder (`<= 3` effort points `S`/`M`, `1–2` repos, `<= 8` ACs; Story `TASK_EXCEEDS_SOFT_CAP`; Epic `TASK_SHOULD_BE_EPIC`; 30d PR calibration `TASK_SIZING_CALIBRATION_DRIFT` > `20%`; warn-first, `## Indivisible Rationale` with reason/owner/review-or-expiry, no auto-split/close/retitle without approval).
- Visibly disable inert UI controls (`aria-disabled` + reason), render programmatic single-source glossary definition tooltips, place Guided Walkthroughs in a dedicated non-occluding layout slot, keep the 6-role persona lens collapsed at top, and ship shared UI/client primitives upstream before propagating to consumers (`RFC-005-GUIDED-ACCESSIBILITY` / `RFC-004-SHARED-DEPENDENCY-FANOUT`).
