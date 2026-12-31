<div align="center">

# PM-016 — Abstraction Tangling, Zombie Deprecations, Tested-But-Unwired Primitives & Pre-`await` Shell Mutation

**Blameless architectural & Goodhart's Law audit (`RFC-004 §4.5`): analyzing five structural failure modes surfaced in `openwebclient/packages/app-kit` (`createMediaBootPreset.ts`, `mountOpenClientShell.ts`) that routinely pass lint and strict typecheck — tested-but-unwired primitives, phase bleed, zombie `@deprecated` exports, hidden singleton double-wiring, and published-spec vs. unfixed-core mutation.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Prior Audit: PM-015](https://img.shields.io/badge/Prior%20Audit-PM--015-22c55e.svg)](./PM-015-ouroboros-template-drift-and-stale-context-cascade.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-016` |
| **Date** | `2026-12-31` |
| **Trigger Type** | `3-Strike Error Class` / `CI-Blind Escape` (architectural audit of `@openclient/app-kit` boot & shell lifecycle) |
| **Severity** | `P1` (abstraction tangling, SSR/test impurity, zombie deprecations, and non-atomic route commits) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient`, `engineering-rfcs`, `build-once-spa-platform`, `best-media-software-system-ever` |
| **Detection Latency** | Multiple release cycles after `RFC-005 §4.7` publication (caught via deep architectural audit rather than lint/typecheck) |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#234`](https://github.com/bbcawodu/engineering-rfcs/issues/234) and [`bbcawodu/engineering-rfcs#233`](https://github.com/bbcawodu/engineering-rfcs/issues/233)) |

### Executive Summary (Plain English)

- **What real contributors and users experienced:** App-kit boot wiring (`createMediaBootPreset.ts`) required callers to pass 5 fragmented routing props even though clean route-compiler primitives already existed, headless `services()` touched DOM shell elements (`getShellElements()`), `@deprecated` route exports (`ALL_APP_ROUTES`, `APP_ROUTE_MANIFEST`) remained imported by internal source files with no sunset bound, singletons were wired twice, and `mountOpenClientShell.ts` mutated shell attributes (`data-active-view`, `data-layout-variant`, `data-panel`) *before* `await viewRegistry.load(...)` completed.
- **What automated CI/dashboards reported:** TypeScript (`tsc --strict`), ESLint, and unit tests all reported `PASS` because the unused primitives (`bindRouteLoaders`, `compileRoutes`) had passing isolated unit tests, `@deprecated` JSDoc tags carry zero mechanical enforcement by default, and no check verified that `services()` stayed DOM-free or that shell attributes waited for async route resolution.
- **Core structural lesson:** Lint and isolated unit tests measure local syntax and isolated function correctness, not **end-to-end wiring**, **phase purity**, **in-repo deprecation hygiene**, or **post-spec core adoption**; deprecations must be AST-enforced against self-consumption and unbounded shims (`RFC-001 §7.4`), and published RFC invariants must be back-ported to core shells in the same wave.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `T+0` | `bindRouteLoaders` and `compileRoutes` added with unit tests; `RFC-005 §4.7` (Atomic Route Commits) published | Unit test suite (`green`) | Baseline `T+0` — isolated unit tests passed without production callers |
| `T+1` | `createMediaBootPreset.ts` and `mountOpenClientShell.ts` continue using 5 fragmented routing props, `@deprecated` internal constants, and pre-`await` DOM mutations | `tsc --strict` & ESLint (`green`) | **CI-Blind Window:** Zero lint/AST checks for unwired primitives, `@deprecated` self-consumption, or pre-`await` DOM mutation |
| `2026-12-31` | Architectural audit of `openwebclient/packages/app-kit` surfaces all 5 failure classes | Manual architectural audit | Filed `#233` (`RFC-001 §7.4` tightening) and `#234` (`PM-016`) |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did `app-kit` accumulate fragmented routing props, DOM-coupled `services()`, zombie `@deprecated` exports, double-wired singletons, and pre-`await` shell mutations while CI stayed green?**
   - Five distinct structural gaps slipped past standard lint/typecheck: (a) tested-but-unwired primitives (`bindRouteLoaders`, `compileRoutes`); (b) phase bleed (`services()` calling `getShellElements()` twice for DOM `spatialNav`); (c) zombie `@deprecated` exports (`ALL_APP_ROUTES`, `APP_ROUTE_MANIFEST`) still self-consumed internally; (d) hidden singleton double-wiring (`getComponentMemoryStats()`, `getDefaultViewportReclaimer()` hardcoded in both `services()` and `mount()`); and (e) published `RFC-005 §4.7` spec not back-ported into `mountOpenClientShell.ts`.
2. **Why did unit tests pass for `bindRouteLoaders` and `compileRoutes` when zero production callers wired them?**
   - Unit tests imported and exercised those helpers directly, creating a 100%-covered dead-code illusion while `app.ts` and `createMediaBootPreset.ts` kept the 5-prop legacy path.
3. **Why did `ALL_APP_ROUTES` and `APP_ROUTE_MANIFEST` remain `@deprecated` and self-consumed indefinitely?**
   - `RFC-001 §7.4` (`RFC-001-BACKWARDS-COMPAT-ADDITIVE`) was advisory (`SHOULD`, `semantic`) with no AST gate forbidding in-repo non-test imports of `@deprecated` symbols or requiring a replacement + finite sunset bound.
4. **Why did `services()` bleed into DOM and duplicate singleton wiring with `mount()`?**
   - `services()` and `mount()` lacked an explicit headless-vs-DOM phase boundary and shared composition-root injection, so `getShellElements()` and memory/reclaimer singletons were resolved ad hoc in both phases.
5. **Why did `mountOpenClientShell.ts` still mutate `data-active-view`, `data-layout-variant`, and `data-panel` before `await viewRegistry.load(...)` after `RFC-005 §4.7` shipped?**
   - Publishing the RFC spec was not coupled to an immediate audit/back-port of existing core shell implementations (`mountOpenClientShell.ts`), leaving a published-spec vs. unfixed-core gap.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Isolated unit tests PASS on `bindRouteLoaders` & `compileRoutes` | Zero production callers wired them; `app.ts` & `createMediaBootPreset.ts` still passed 5 fragmented routing props | Production reachability: every exported helper has `>= 1` non-test caller or is deleted | Wire `compileRoutes` / `bindRouteLoaders` in `app-kit` & remove fragmented props |
| **2** | `services()` unit tests & `tsc` PASS | `services()` called `getShellElements()` twice for DOM `spatialNav`, breaking headless SSR/test purity | `0` DOM/element lookups inside headless `services()` phase | Split headless `services()` from DOM `mount()` phase |
| **3** | `@deprecated` JSDoc present on `ALL_APP_ROUTES` & `APP_ROUTE_MANIFEST` | Internal non-test modules still imported them with no replacement or finite sunset bound (zombie deprecation) | `0` in-repo non-test imports of `@deprecated` exports; every external shim has `Use <X> instead` + `sunset:` / `tracking:` | Tighten `RFC-001 §7.4` (`bbcawodu/engineering-rfcs#233`) |
| **4** | Memory & viewport reclaimer tests PASS | `getComponentMemoryStats()` & `getDefaultViewportReclaimer()` hardcoded twice across `services()` and `mount()` | Single composition-root wiring passed cleanly between phases | Inject shared telemetry/reclaimer handles once at boot |
| **5** | `RFC-005 §4.7` published green | `mountOpenClientShell.ts` still mutated `data-active-view`, `data-layout-variant`, and `data-panel` before `await viewRegistry.load(...)` | Shell attributes commit strictly *after* `await viewRegistry.load(...)` resolves | Commit shell attributes atomically post-`await` in `mountOpenClientShell.ts` |

### Linked Tracking Issues

- `bbcawodu/engineering-rfcs#233` — `RFC-001 §7.4` additive-first deprecation, zero self-consumption, and structured sunset contracts: `https://github.com/bbcawodu/engineering-rfcs/issues/233`
- `bbcawodu/engineering-rfcs#234` — `PM-016` architectural post-mortem: `https://github.com/bbcawodu/engineering-rfcs/issues/234`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Upgraded [`RFC-001 §7.4` (`RFC-001-BACKWARDS-COMPAT-ADDITIVE`, `MUST`, `hybrid`)](../../rfcs/rfc-001/03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-must--should) in `v2.85` to mandate additive-in-place evolution first, zero in-repo non-test self-consumption of `@deprecated` exports, and structured `@deprecated` sunset contracts (`Use <Replacement> instead` + `sunset:` or `tracking:`).
- **Pillar 2 — Shared Primitives / Libraries (`@openclient/app-kit`):** Wire `compileRoutes` and `bindRouteLoaders` as the single boot routing path, keep `services()` strictly headless (zero `getShellElements()` calls), inject `getComponentMemoryStats()` / `getDefaultViewportReclaimer()` once, and defer `data-active-view` / `data-layout-variant` / `data-panel` commits until after `await viewRegistry.load(...)`.
- **Pillar 3 — Automated Verification Gate (CI / AST):** Enforce AST checks in `@build-once-spa/governance` for zero in-repo `@deprecated` self-consumption and structured sunset metadata (`sunset:` / `tracking:`), failing CI once a sunset bound expires.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `GEMINI.md`, templates):** Require same-PR caller migration for any `@deprecated` symbol and prohibit leaving newly tested primitives unwired in production entrypoints.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Audit Wave) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-001-BACKWARDS-COMPAT-ADDITIVE` | `MUST` (upgraded from `SHOULD`) | Catches zombie `@deprecated` exports & unbounded shims | `Keep` (tightened) | Folded AST-enforced zero self-consumption and sunset bounds under existing ID (zero new rule IDs) |
| `RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT` | `MUST` | Catches pre-`await` `data-active-view` / `data-panel` shell mutations | `Keep` | Requires back-porting to `mountOpenClientShell.ts` |
| Unbounded advisory `@deprecated` prose | Legacy `SHOULD` | `0` mechanical catches; enabled zombie exports | `Prune` | Replaced by structured `@deprecated` sunset contract (`MUST`, `hybrid`) |

---

## Where to Go Next

- **Status:** `Active Remediation` — tracked in [`bbcawodu/engineering-rfcs#233`](https://github.com/bbcawodu/engineering-rfcs/issues/233) and [`bbcawodu/engineering-rfcs#234`](https://github.com/bbcawodu/engineering-rfcs/issues/234).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001 §7.4 →**](../../rfcs/rfc-001/03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-must--should) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔁 PM-015 →**](./PM-015-ouroboros-template-drift-and-stale-context-cascade.md)
