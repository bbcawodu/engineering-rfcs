<div align="center">

# PM-001: UI Styling, Slider & Cross-Feature Regression Wave (Inaugural Goodhart Audit)

**Inaugural blameless post-mortem analyzing five real live UI, layout, theming, and WebGL regressions that slipped past `100/100` RFC scores and `94%` test coverage — and the structural fixes eliminating all five Goodhart's Law proxy traps.**

[![Post-Mortem: PM-001](https://img.shields.io/badge/Post--Mortem-PM--001%20Active-f59e0b.svg)](#3-goodharts-law-audit-five-measured-proxy-traps)
[![Governing Spec: RFC-004 v1.2](https://img.shields.io/badge/RFC--004-v1.2%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Tracking: engineering-rfcs #29](https://img.shields.io/badge/Tracking-Issue%20%2329-6366f1.svg)](https://github.com/bbcawodu/engineering-rfcs/issues/29)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📄 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ 5 Goodhart Traps →**](#3-goodharts-law-audit-five-measured-proxy-traps) &nbsp;·&nbsp; [**📊 Quantitative ROI →**](#4-quantitative-before-vs-after-impact-analysis) &nbsp;·&nbsp; [**🛠️ Upgrades & Tickets →**](#5-concrete-process-upgrades--linked-tracking-issues)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-001` |
| **Date** | `2026-12-18` |
| **Trigger Type** | `CI-Blind Escape` (user-reported live regressions that passed green CI) + `3-Strike Recurring UI Error Class` |
| **Severity** | `P0` (interactive controls broken on live demo & Light Mode illegible) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Surface Area** | `@openwebclient/ui-kit`, `@openwebclient/ui-catalog`, `@openwebclient/ui-ecosystem`, workbench & consumer demo apps (`4` repositories) |
| **Detection Latency** | `~2–6 hours` post-merge (missed by `< 3 min` green CI; caught only during live interactive human inspection) |
| **Status** | `Active Remediation` (tracked via `openwebclient#45`–`#49` and `engineering-rfcs#29`) |

### Executive Summary (Plain English)

Imagine a car factory whose dashboard lights stay 100% green because its sensors check whether the steering wheel *exists* rather than whether turning it actually turns the wheels. That is **Goodhart's Law** (*"When a measure becomes a target, it ceases to be a good measure"*) — and it is exactly what happened during this week's rapid UI/styling rollout:

- **What automated CI reported:** `100/100` RFC compliance score, `94%` unit/integration coverage, `0` WebGL console errors, and `Box Leaks: 0 · PASS` on the automated `0 → 1` responsive sweep.
- **What a real human experienced live:** Dragging the `<sbc-layout-inspector>` width slider snapped dead mid-drag (and clobbered values on Safari); `16px` slider thumbs were painful to grab on touchscreens; `main#main` did not scale cleanly under inspection; clicking the `TV 10ft` preset permanently locked the layout so subsequent `Run 0->1 Sweep` runs reported `Box Leaks: 0` while stuck in `tv-10ft` at full desktop width; switching to Light Mode washed out text and borders behind `162` hardcoded dark-mode `rgba(255,255,255,...)` literals; and a WebGL shader silently underflowed `1/42000` to `0.0` under `precision mediump float` (`fp16`) with zero console errors.
- **Core structural lesson:** Green proxy checks (`dispatchEvent`, static scorecards, single-feature happy paths, console-error silence) gave false confidence while masking five real user-facing failures. Closing the gap requires shifting from **synthetic proxy tests** to **outcome-level verification** (real pointer drags, cross-feature state transition matrices, semantic theme tokens, mount-once patch-in-place DOM updates, and `highp` numerical invariants) paired with an **adaptive, signal-driven Goodhart Audit cadence** that prunes both gamed proxies and dead-weight rules.

---

## 1. Timeline & Detection Latency

| Phase | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| **T+0** | Rapid feature rollout shipped Display Matrix (`#37`), `<sbc-layout-inspector>` (`#39`), Guided Tour & 6-Role Lens (`#41`), and Dark ↔ Light Display Themes (`#43`) | PR Merge Gate (`green`) + `100/100` RFC score + `94%` coverage | Every automated PR gate reported `PASS` in `< 3 min` |
| **T+3m** | Packages published & live demos deployed | Post-deploy smoke checks (`green`, `0` console errors) | Automated live checks saw `0` JS exceptions and `0px` page overflow |
| **T+2h–6h** | Human interactive live review dragged the layout slider, switched TV preset → desktop sweep, toggled Light Mode, and inspected WebGL shader output | Manual real-browser exploratory QA (Desktop + Safari) | **CI-Blind Window (`2–6 hrs`):** All 5 live regressions surfaced immediately under real user interactions |
| **T+6h** | Structural codebase audit quantified exact blast radius (`68` `innerHTML =` components, `162` hardcoded white-alpha literals, `3×–4×` UI duplication across `4` repos) | Static grep + Shadow DOM & shader inspection | Confirmed systemic root causes rather than isolated typos |
| **T+7h** | Filed coordinated structural remediation backlog (`openwebclient#45`–`#49`, `engineering-rfcs#29`) and codified adaptive Goodhart Audit standard (`RFC-004 Section 4.5`) | Issue tracker + RFC amendment | Moves all 5 defect classes from manual discovery to automated prevention |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did broken sliders, post-TV preset locks, washed-out Light Mode, and silent WebGL corruption reach live users?**
   - Because components wiped their Shadow DOM via `innerHTML =` on every state change (killing live pointer drags and Safari `range.value`), the layout inspector never released `tv-10ft` preset locks during sweeps, `162` style rules hardcoded dark-mode `rgba(255,255,255,...)` literals instead of semantic `--sbc-*` tokens, and shader math relied on `mediump` (`fp16`) precision for `1/42000`.
2. **Why did green CI (`100/100` RFC score, `94%` coverage, `0` console errors, `Box Leaks: 0`) fail to stop any of these 5 bugs?**
   - Because each automated check verified an **easy-to-satisfy proxy** instead of the **real user outcome**: synthetic `dispatchEvent(new Event('input'))` bypassed pointer capture; the `0 → 1` sweep checked box leaks without verifying the resolved layout mode actually changed; coverage/RFC linters did not scan for `innerHTML` wipes or hardcoded white-alpha theme leaks; and WebGL `fp16` underflow never throws a JS console error.
3. **Why were our tests structured around isolated happy-path proxies?**
   - Because Tier-1 unit/smoke tests checked each feature in isolation (`Theme Toggle` alone, `TV Preset` alone, `Sweep` alone) rather than testing **boundaries** (min/max values, `fp16` precision floors, `>= 36–44px` touch targets) and **cross-feature state transitions** (`TV Preset → 0→1 Sweep`, `Light Mode + active slider drag`).
4. **Why did the same styling and DOM anti-patterns spread across `68` components and `4` repositories?**
   - Because there was no canonical `PatchableElement` base class (forcing components onto `innerHTML =` full re-renders), no shared `<sbc-slider>`, `<sbc-theme-toggle>`, `<sbc-guided-tour>`, or `<sbc-persona-lens>` exports in `@openwebclient/ui-kit` (leading to `3×–4×` copy-paste drift across `4` repos), and no semantic-token lint floor banning raw dark-mode white-alpha literals.
5. **Why did our governance framework not surface these proxy gaps before they compounded into a 5-bug wave?**
   - Because while `RFC-001`..`RFC-005` enforced strong forward rules, we lacked a formal **Post-Mortem & Goodhart's Law Invariant Audit** feedback loop that systematically compares *"what passed green"* against *"what broke for real humans"* and prunes both weak proxies and ceremonial rules.

---

## 3. Goodhart's Law Audit: Five Measured Proxy Traps

```mermaid
flowchart LR
    PROXY["Green CI Proxies\n(100/100 RFC, 94% Cov,\n0 Console Errors, Synthetic Events)"] -->|"Goodhart Gap\n(Proxy != User Reality)"| ESCAPE["5 Real Live Escapes\n(Dead Sliders, TV Lock, Light Washout,\nfp16 Underflow, Cross-Feature Drift)"]
    ESCAPE --> AUDIT["PM-001 Goodhart Audit\n(RFC-004 Section 4.5)"]
    AUDIT --> OUTCOME["Outcome-Level Gates\n(Real CDP Pointer Drags, 4-Tier Matrix,\nPatchableElement, Semantic Tokens, highp)"]
    AUDIT --> PRUNE["Bidirectional Pruning\n(Reject Blind Weekly Cron &\nBrittle Pixel-Diff Lock-In)"]
```

### Summary Comparison Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (Measured False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Synthetic `dispatchEvent(new Event('input'))` unit tests (`PASS`) | Real pointer drags died mid-gesture due to `innerHTML` teardown; Safari clobbered `range.value`; `16px` slider thumbs failed touch-target accessibility; `main#main` failed to scale under layout inspection | Real Chromium DevTools Protocol *(CDP)* pointer-down/move/up drag continuity with zero DOM node identity destruction, `>= 36–44px` hit targets, and verified live container scaling | Ship `PatchableElement` + hardened `<sbc-slider>` (`openwebclient#45`) |
| **2** | `Run 0->1 Sweep` badge reporting `Box Leaks: 0 · PASS` | Clicking the `TV 10ft` preset locked the inspector in `tv-10ft` mode; running `Run 0->1 Sweep` afterward stayed pinned at full desktop width in `tv-10ft` and falsely printed `Box Leaks: 0 · PASS` | Sweep MUST release preset locks and assert actual mode/width progression (`mobile-compact` → `tablet-split` → `desktop-standard` → `desktop-wide`) rather than static `0` leaks | Release TV preset lock + verify cross-feature state transitions (`openwebclient#45`, `#48`) |
| **3** | `100/100` RFC score & `94%` test coverage | `68` UI components still wiped Shadow DOM via `innerHTML =`; `162` hardcoded dark-mode `rgba(255,255,255,...)` literals washed out Light Mode; core UI systems (`theme-toggle`, `guided-tour`, `persona-lens`) were duplicated `3×–4×` across `4` repos | `0` interactive `innerHTML` state wipes, `0` hardcoded white-alpha theme leaks (computed Light/Dark contrast `>= 4.5:1`), and `1×` single-source exports in `@openwebclient/ui-kit` | Tokenize `162` literals (`#46`), export canonical widgets (`#47`), migrate `44` catalog/ecosystem components (`#49`) |
| **4** | WebGL `0` console errors & `0` uncaught `pageerror`s | Fragment shader declared `precision mediump float` (`fp16` half-precision); computing `1/42000` (`~2.38 × 10^-5`, below `fp16` minimum normal `6.10 × 10^-5`) silently underflowed to `0.0`, corrupting rendered output with zero JS errors | Explicit `precision highp float` (or scaled normalized math) backed by real rendered canvas pixel-value assertions verifying non-zero expected luminance/chroma | Upgrade shader precision + add real pixel-probe verification (`openwebclient#48`) |
| **5** | Isolated Tier-1 happy-path feature tests (`PASS`) | Every individual feature passed in isolation while state combinations (`TV preset → 0→1 sweep`, `Light Mode + active drag`, extreme bounds) broke live | **Sculta-inspired 4-Tier Opaque-Box Matrix**: Tier 1 feature contracts + Tier 2 boundaries + Tier 3 cross-feature state transitions + Tier 4 real CDP drag/pixel/contrast probes | Ship 4-Tier UI Verification Gate (`openwebclient#48`) & codify adaptive Goodhart Audit (`engineering-rfcs#29`) |

---

### Deep Dive on Each Trap

#### Trap 1 — Synthetic `dispatchEvent` vs. Real Pointer Drags (`openwebclient#45`)
- **Plain-English Analogy:** Testing a door by telephoning the latch to say *"pretend someone pushed you"* instead of actually pushing the handle.
- **Exact Failure Mechanics:** Calling `input.dispatchEvent(new Event('input'))` in a unit test invokes the event listener synchronously and passes even if the handler immediately executes `this.shadowRoot.innerHTML = ...`. In a real browser, replacing `innerHTML` destroys the `<input type="range">` DOM node mid-drag, instantly cancelling pointer capture on Chromium and clobbering `range.value` on Safari. Simultaneously, `16px` slider thumbs fell far below the `>= 36–44px` hit-target floor, and `main#main` ignored the inspector's simulated container width.
- **Structural Fix:** Introduce a mount-once `PatchableElement` base class (updating text/attributes/CSS variables in place without replacing DOM nodes) and a hardened `<sbc-slider>` primitive, verified by real CDP `mouse.down → mouse.move → mouse.up` pointer drags that assert DOM node identity (`before === after`) across every drag frame.

#### Trap 2 — False-Green `Run 0->1 Sweep` Locked in `tv-10ft` (`openwebclient#45`, `#48`)
- **Plain-English Analogy:** A thermometer taped inside a refrigerator reporting *"safe temperature!"* while the kitchen oven is on fire.
- **Exact Failure Mechanics:** Selecting the `TV 10ft` preset set an explicit mode lock (`tv-10ft`). Subsequent clicks on `Run 0->1 Sweep` did not clear that discrete preset override before sweeping `0 → 1`, leaving the page locked in `tv-10ft` at full desktop width—where zero elements overflowed, so the badge cheerfully reported `Box Leaks: 0 · PASS`.
- **Structural Fix:** Clear discrete preset locks atomically when initiating a continuous `0 → 1` sweep, and require the sweep harness to assert that `data-layout-mode` actually visits every expected breakpoint (`mobile-compact`, `tablet-split`, `desktop-standard`, `desktop-wide`) during the run.

#### Trap 3 — `100/100` RFC Score & `94%` Coverage Hiding `68` `innerHTML` Wipes, `162` White-Alpha Literals & `3×–4×` Duplication (`openwebclient#46`, `#47`, `#49`)
- **Plain-English Analogy:** Getting an `A+` on a spelling test while writing the essay in white ink on white paper.
- **Exact Failure Mechanics:** Existing AST/coverage gates measured strict TypeScript, file LOC, and branch execution—all green (`100/100`, `94%`). Yet a targeted codebase audit exposed:
  - **`68` UI components** still rebuilding their entire Shadow DOM with `innerHTML =` on state updates (wiping focus, scroll positions, animations, and active pointer gestures),
  - **`162` hardcoded dark-mode `rgba(255,255,255,...)` literals** baked directly into component styles—invisible or washed out the moment a user flipped to Light Mode, and
  - **Core UI systems (`theme-toggle`, `guided-tour`, `persona-lens`) duplicated `3×–4×` across `4` repositories**, multiplying every styling fix by 4× and guaranteeing cross-site visual drift.
- **Structural Fix:** Replace all `162` white-alpha literals with semantic `--sbc-*` theme tokens verified by automated Light/Dark contrast probes (`openwebclient#46`), export canonical `<sbc-theme-toggle>`, `<sbc-guided-tour>`, and `<sbc-persona-lens>` primitives and delete consumer duplicates (`openwebclient#47`), and migrate the remaining `44` catalog/ecosystem components onto mount-once patch-in-place rendering (`openwebclient#49`).

#### Trap 4 — WebGL `0` Console Errors vs. `fp16` `mediump` Underflow of `1/42000` (`openwebclient#48`)
- **Plain-English Analogy:** A calculator that silently displays `0` instead of an error when dividing by a large number—no alarm bells ring, yet every calculation downstream is wrong.
- **Exact Failure Mechanics:** In GLSL ES (`precision mediump float`), 16-bit half-precision floats (`fp16`) have a minimum positive normal value of `2^-14 ≈ 6.10 × 10^-5` (and GPU hardware frequently flushes subnormals to zero). Evaluating `1.0 / 42000.0` (`≈ 2.38 × 10^-5`) underflowed straight to `0.0`. Because GPU shader precision underflow produces zero JavaScript exceptions and zero `console.error` lines, standard E2E error-free smoke checks passed 100% green while rendering corrupted visual frames.
- **Structural Fix:** Enforce `precision highp float` (or pre-normalized uniform scaling) for small-denominator shader math and add real rendered pixel-readback assertions in the Tier-4 opaque-box gate (`openwebclient#48`).

#### Trap 5 — Isolated Feature Tests vs. Sculta-Inspired 4-Tier Opaque-Box Matrix (`openwebclient#48`)
- **Plain-English Analogy:** Testing a parachute's straps, fabric, and ripcord separately on a workbench without ever pulling the ripcord while wearing the pack.
- **Exact Failure Mechanics:** Testing each capability in isolation missed every interaction bug that only appears across feature boundaries (`TV preset → 0→1 sweep`, `Light Mode + theme tokens + active slider drag`).
- **Structural Fix:** Adopt a **Sculta-inspired 4-Tier Opaque-Box UI Verification Gate** (`openwebclient#48`):
  1. **Tier 1 — Core Feature Contracts:** Every primary feature renders and responds cleanly.
  2. **Tier 2 — Boundary & Extreme Values:** Min/max slider bounds (`0.0`, `1.0`), short viewports (`< 520px`), `>= 36–44px` hit targets, and `highp` numerical floors.
  3. **Tier 3 — Cross-Feature State Transition Matrix:** Pairwise state combinations (`TV Preset → 0→1 Sweep`, `Dark → Light → Drag`, `Guided Tour → Route Change`).
  4. **Tier 4 — Real Interaction, Pixel & Contrast Probes:** Real CDP pointer drags (verifying DOM node stability), computed WCAG Light/Dark contrast checks, and rendered canvas pixel assertions.

---

## 4. Quantitative Before-vs-After Impact Analysis

*Baseline assumptions: Multi-repo UI ecosystem (`4` active frontend repos, `~25–35` UI PRs/month, `$125/hr` blended engineering rate, conservative ranges; `$0` commercial visual-QA SaaS fees).*

| Dimension | Before PM-001 (Proxy-Only Gates) | After PM-001 (Outcome-Level Gates + Adaptive Goodhart Audit) | Conservative Delta |
| :--- | :--- | :--- | :--- |
| **Live UI Regression Detection Latency** | `2–6+ hours` (manual live QA after green CI) | `< 3 minutes` (caught pre-merge in 4-Tier CDP/Matrix E2E) | **`> 95%` faster detection** |
| **Interactive Slider / Shadow DOM Wipes** | `68` components wiping DOM via `innerHTML =` | `0` interactive components wiping DOM (`PatchableElement` rollout) | **`100%` elimination of mid-drag pointer teardown** |
| **Light-Mode Theme Leaks** | `162` hardcoded `rgba(255,255,255,...)` literals | `0` raw dark-mode white-alpha literals (`--sbc-*` tokens + contrast gate) | **`100%` elimination of Light-Mode washout** |
| **Cross-Repo UI Widget Duplication** | `3×–4×` duplicated across `4` repos | `1×` canonical `@openwebclient/ui-kit` exports | **`~65–75%` less duplicate widget maintenance** |
| **Audit Ceremony Cost** | Either `0` audits (blind escapes) OR blind weekly cron (`~26–52 hrs/yr` wasted on quiet weeks) | Adaptive signal-driven triggers + signal-gated monthly safety net (`0` issues on quiet months) | **`~45–95 eng-hrs/yr` (`$5.6K–$11.9K/yr`) reclaimed · `0` audit theater** |

> **Where *Not* to Apply Heavy UI Gates:** Pure backend services, CLI tools, IaC stacks, and specification-only repositories remain **explicitly exempt (`N/A`)** from the 4-Tier UI Verification Gate (`RFC-005` opt-in boundary). Only the lightweight adaptive Goodhart Audit principle (`RFC-004 Section 4.5`) applies org-wide—and opens zero issues during quiet cycles.

---

## 5. Concrete Process Upgrades & Linked Tracking Issues

Every root cause from `PM-001` is bound to a concrete structural issue (zero hand-waving or one-off band-aids):

- **Pillar 1 — RFC Standard & Signal-Gated Audit Workflow (`bbcawodu/engineering-rfcs#29`):** Codify **RFC-004 Section 4.5 — Post-Mortem & Goodhart's Law Invariant Audit** (adaptive event/throughput/signal-gated monthly cadence + bidirectional pruning), publish `POST_MORTEM_TEMPLATE.md` and `PM-001`, and deploy `.github/workflows/goodhart-invariant-audit.yml`:
  https://github.com/bbcawodu/engineering-rfcs/issues/29
- **Pillar 2 — Patchable DOM Base, Hardened Slider & TV Lock Fix (`openwebclient/openwebclient#45`):** Add `PatchableElement` mount-once patch-in-place base class, hardened `<sbc-slider>` (`>= 36–44px` hit targets, Safari-safe value binding), and release `<sbc-layout-inspector>` post-TV preset lock:
  https://github.com/openwebclient/openwebclient/issues/45
- **Pillar 2 — Semantic Theme Token Sweep (`openwebclient/openwebclient#46`):** Replace all `162` hardcoded dark-mode `rgba(255,255,255,...)` literals with semantic `--sbc-*` theme tokens:
  https://github.com/openwebclient/openwebclient/issues/46
- **Pillar 2 — Single-Source Canonical Widget Exports (`openwebclient/openwebclient#47`):** Export canonical `<sbc-theme-toggle>`, `<sbc-guided-tour>`, and `<sbc-persona-lens>` from `@openwebclient/ui-kit` and delete `3×–4×` consumer duplicates across all `4` repos:
  https://github.com/openwebclient/openwebclient/issues/47
- **Pillar 3 — Sculta-Inspired 4-Tier UI Verification Gate (`openwebclient/openwebclient#48`):** Ship automated Tier 1–4 UI verification covering boundaries, cross-feature state transition matrices, real CDP pointer drags, `highp`/pixel probes, and WCAG Light/Dark contrast checks:
  https://github.com/openwebclient/openwebclient/issues/48
- **Pillar 2 — Complete `innerHTML` Wipe Elimination (`openwebclient/openwebclient#49`):** Migrate the remaining `44` `ui-catalog` and `ui-ecosystem` components from `innerHTML` wipes to mount-once patch-in-place rendering:
  https://github.com/openwebclient/openwebclient/issues/49

---

## 6. Bidirectional Rule Pruning Assessment (Inaugural Baseline)

Consistent with the **Bidirectional Pruning Rule** ([RFC-004 Section 4.5](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)), `PM-001` explicitly rejected ceremonial over-corrections alongside tightening weak proxies:

| Candidate / Existing Rule | Assessment | Decision | Rationale |
| :--- | :--- | :---: | :--- |
| **Blind weekly/bi-weekly cron audit issues** | Creates recurring empty issues during quiet sprints (`0` escapes, `< 10` PRs) and trains contributors to ignore audit tickets | **Rejected / Replaced** | Replaced with event-driven + throughput (`10–15` PRs) + signal-gated 1st-Monday monthly workflow (exits `0` silently on quiet months) |
| **Blocking full-screen golden pixel-diff screenshots** | High false-positive churn on harmless typography/spacing improvements (`RFC-005` anti-lock-in guardrail) | **Kept Excluded** | Replaced with targeted Tier-4 semantic assertions (CDP drag continuity, WCAG contrast ratios, WebGL non-zero pixel probes, and diff-scoped PR screenshots) |
| **Synthetic `dispatchEvent('input')` alone as slider verification** | False-negative proxy that missed real pointer teardown and Safari `range.value` clobber | **Superseded** | Supplemented with real CDP pointer-drag E2E checks asserting DOM node preservation (`openwebclient#48`) |
| **Static `Box Leaks: 0` sweep badge without mode-progression check** | False-negative proxy that stayed green while locked in `tv-10ft` | **Tightened** | Must verify preset lock release and actual transition across all layout modes (`openwebclient#45`, `#48`) |

---

## Where to Go Next

- **Status:** You have completed **PM-001 — UI Styling, Slider & Cross-Feature Regression Wave** (the inaugural Goodhart's Law Post-Mortem).
- **Need to write the next post-mortem?** Start from the reusable [**Post-Mortem & Goodhart's Law Audit Template →**](./POST_MORTEM_TEMPLATE.md).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Section 4.5 (Goodhart Audit Standard) →**](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) &nbsp;·&nbsp; [**🎯 RFC-005 (Product & Display Matrix Contracts) →**](../../rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
