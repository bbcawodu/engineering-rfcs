<div align="center">

# RFC-001 / 05: Anti-Patterns & Binary Enforcement Checklist

**Sections 12 and 13 — Concrete Before/After refactors and binary PR/AI review checklist.**

![RFC-001 v2.20](https://img.shields.io/badge/RFC--001-v2.20%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-05%20Checklist-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**04c Post-Deploy & FSM →**](./04c-post-deploy-and-delivery-fsm.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

## 12. Concrete Anti-Patterns & Repository Gap Audit (Before vs. After)

Applying `RFC-001` exposes why shallow file splitting still misses the true abstraction bar across client component libraries, application composers, and platform/backend repositories:

### Gap 1: Platform Capabilities & Signal-Separated Detection (`G1` / `P1` → `R1`)
* **Before (Shallow Split — Non-Compliant):**
  * `src/platform/profiles.js` or `detectPlatform.js` combines UA checks, vendor API checks, and static capability objects.
  * UI and player components inspect `platform.id === 'tizen'` directly.
* **After (RFC-001 Compliant):**
  * Canonical `src/slices/deviceInfo/` housing `types/`, `enums.js`, `constants/device.js` (`DEFAULT_VIDEO_CAPABILITY_PROFILE`, `LOW_SPEC_VIDEO_CAPABILITY_PROFILE`), `state/initialState.js` (safe no-op defaults), and atomic `selectors/index.js`.
  * `supportedDevices/contextGetters.js`, `supportedDevices/default/`, and per-platform folders (`tizen/`, `webos/`, `vidaa/`, `playstation/`, `xbox/`), each with `deviceDetection/{index,userAgent,deviceAPI}.js`, atomic `get*.js` probes, `getDeviceContext.js`, and co-located `__tests__/`.

### Gap 2: Player Subsystems as Self-Registering Event-Bus Plugins (`G3` / `P3` → `R3`)
* **Before (Shallow Split — Non-Compliant):**
  * `src/player/` wires engine setup, ads, QoS telemetry, playhead persistence, skip-cues, and error mapping directly behind one shared player controller.
* **After (RFC-001 Compliant):**
  * Core `videoPlayer` exposes `modulesRegister({ name, install, destroy })` plus scoped `eventBusPlayer` and `eventBusAds`.
  * Independent domain slices (`video-element`, `player-engine`, `player-core-ui`, `player-catalog` + `watchers/`, `player-analytics`, `player-qos`, `player-ads-manager`, `player-watch-history`, `player-skip-cues`, `error-manager`, `policy-gates`) validate config with `TypeError`, register their own state namespace, subscribe via named handlers, and tear down deterministically in `destroy()`.

### Gap 3: Staged Bootstrap Pipeline & Two-Tier Validation (`G6` / `P6` → `R6`, `R8`)
* **Before (Shallow Split — Non-Compliant):**
  * A single monolithic `bootstrap/initApp.js` runs env resolution, backend creation, store setup, router setup, and DOM mount inside one imperative function.
  * Missing startup config fails late or silently; malformed background telemetry throws unhandled exceptions.
* **After (RFC-001 Compliant):**
  * Discrete single-gate stages (`bootstrap` → `mountApp` → `initStoreAndFocus` → `initDeviceInfo` → `initDeviceDependentModules` → `appRouter`).
  * Fail-fast `TypeError` validation on every factory/config boundary paired with non-fatal `console.warn(new TypeError(...))` guards on background telemetry actions.

### Gap 4: State Selectors, Parametric Factories, 5-Tier Errors & Co-Located Fixtures (`G5`, `G7`, `G8` → `R5`, `R7`, `R8`)
* **Before (Shallow Split — Non-Compliant):**
  * Direct nested property access (`state.device.profile`) and copy-pasted slot getters.
  * Raw `Error(message)` strings mixing business blocks with technical faults.
  * Tests only in top-level `tests/` using ad-hoc inline object literals.
* **After (RFC-001 Compliant):**
  * Atomic `selectors/index.js` and parametric factories (`createEpisodeGetters`) with greppable comments above computed keys.
  * Five-tier `ErrorManager` separating `BusinessRestrictionErrorCodes` (`BEX-*`) from technical alerts with automatic route/service prefixes.
  * Domain-owned `__fixtures__/*.fixtures.js` (`mockFactory`) and 1:1 co-located `__tests__/` alongside top-level edge/CDP E2E suites.

### Gap 5: Backend / CLI Tooling Middleware DI & Envelopes (`G4` / `P4` → `R4`)
* **Before (Shallow Split — Non-Compliant):**
  * Handlers and CLI commands instantiate SDK clients inline (`new S3Client()`, `new SomeService(process.env...)`).
  * Ad-hoc response and error payloads duplicated across files.
* **After (RFC-001 Compliant):**
  * Typed `createServices(config)` factory + immutable `injectDependencies` middleware.
  * Thin controllers delegating to one service method and returning uniform `{ code, type, message, data? }` envelopes.
  * Partial-failure-tolerant `Promise.all` fan-out and `sut`-structured unit tests with reusable SDK stub helpers.

### Gap 6: Deterministic Module & Package Placement (`5`-Axis Protocol)
* **Before (Ad-Hoc Placement — Non-Compliant):**
  * Placing a `dev-test-ci` fixture builder, `build-time` codegen script, or `0`-edge disconnected helper inside a `prod-runtime` client/runtime package or barrel, bumping production bundle size and leaking Node-only imports.
* **After (RFC-001 Compliant):**
  * Route every module through the 5-axis placement protocol ([Chapter 01: Section 4.6](./01-architecture-and-isolation.md#46-deterministic-module--package-placement-protocol-must--should)): isolate `build-time`/`dev-test-ci` modules in upstream build/test governance packages (`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`), match runtime contract and DAG LCA reach, apply the dependency-hull gravity rule, and verify zero disconnected `0`-edge islands (`RFC-001-PLACEMENT-COHESION`).

### Gap 7: Generic Catch-All Buckets & Upside-Down Asset Sprawl
* **Before (Generic Bucket & Centralized Sprawl — Non-Compliant):**
  * Dumping unrelated helpers, `skills`, `templates`, or `schemas` into catch-all `@scope/utils`, `shared/`, or `common/` buckets that reach upside-down into downstream packages outside their dependency graph.
* **After (RFC-001 Compliant):**
  * Name packages and top-level directories after their owning domain unless allowlisted with rationale or passing a thin polymorphic registry predicate (`RFC-001-NO-GENERIC-BUCKETS`; [Chapter 01: Section 4.7](./01-architecture-and-isolation.md#47-domain-named-packages--anti-generic-bucket-boundary-should--rfc-001-no-generic-buckets)), and co-locate cross-cutting assets with their closest domain owner composed upward via dependency-inverted polymorphic providers (`RFC-001-DOMAIN-OWNED-CO-LOCATION`; [Chapter 01: Section 4.8](./01-architecture-and-isolation.md#48-domain-owned-asset-co-location--dependency-inverted-composition-should--rfc-001-domain-owned-co-location)).

### Gap 8: Conflated Toolchain Engines, Odd-Major Floors & Pure-JS Upper Bounds
* **Before (Broken Engine Contract — Non-Compliant):**
  * Publishing pure-JS libraries with hard upper bounds (`<23`, `22.x`), odd-major Node floors (`21`/`23`/`25`), untested `engines.node` floors, or `node:*` imports inside browser/edge/TV packages, or bumping consumer `engines` just to match repo `devEngines`.
* **After (RFC-001 Compliant):**
  * Classify packages under the 3-Class Engine Matrix ([Chapter 01: Section 4.9](./01-architecture-and-isolation.md#49-build--runtime-engine-selection-guide--3-class-policy-must--should)): separate consumer `engines` from `devEngines` + `.nvmrc`, use tested even-LTS floors justified only by native APIs/polyfill removal, forbid `node:*` in Class A (`RFC-001-RUNTIME-ENGINE-HYGIENE`), and ban hard upper bounds on pure-JS/TS packages (`RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND`).
* **Informational Note (Advisory, Non-Enforced):** When weighing exact static pins (`"1.2.3"`) vs. caret ranges (`"^1.2.3"`) in `package.json`, keeping caret ranges (`^`, respecting npm `0.x` minor-locking) on published library `dependencies` paired with range-based `peerDependencies` avoids diamond duplication, bundle bloat, Custom Element / reactive store singleton collisions, and cascading patch-release churn. In private applications, committed lockfiles (`package-lock.json` + `npm ci`) guarantee full transitive determinism, while exact direct-dep pins remain an optional preference when trading higher patch-PR churn for tighter direct-dep drift visibility. Any enforcement check is strictly opt-in and disabled by default across all repositories.

---

## 13. Enforcement & Compliance Audit Checklist

Use this binary checklist in every PR review, refactor plan, or AI agent prompt (`PASS` = every applicable item satisfied):

### Client Architecture, Plugins & Isolation
- [ ] Zero `navigator.userAgent`, `window.<vendor>`, or `platform === '...'` checks outside `DeviceInfo`, `BackendAdapter`, `Analytics/QoS`, or `Config`.
- [ ] Discriminants repeated `>= 2` files or crossing module/network/DOM boundaries lift to frozen `as const` L0 enum-objects + `createEnumGuard`/`createEnumParser` and closed-world `Record<ClosedEnum, ...>` maps (executed bottom-up `L0 → L1 → L2` from a read-only AST scan), while standard DOM/HTML/CSS tokens (`'div'`, `'click'`, `'hidden'`, `'change'`), one-off UI prose, and test-only mocks stay inline (`RFC-001-TOTAL-COUPLED-REGISTRIES`, `RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES`).
- [ ] All platform-specific behavior is consumed via declarative capability flags, `VideoCapabilityProfile`, injected callbacks, or injected UI slots.
- [ ] Cross-cutting subsystems self-register via `{ name, install, destroy }` and communicate over typed Event Buses with symmetric teardown—zero direct cross-imports between sibling feature plugins.
- [ ] Multi-step reactive flows live in `watchers/` using named validators (`*RequiredStateValidate`) and named handlers (`watchThen*`) with full teardown in `destroy()`.
- [ ] Backend wire formats are normalized at the DI adapter boundary; zero raw vendor DTO keys leak into UI or domain state.

### Backend Middleware DI, Services & Pipelines
- [ ] Routers compose pure middleware chains (`gateway → initConfig → injectDependencies → controller`) with zero business logic.
- [ ] Services are created once in `createServices(config)` with constructor-injected collaborators and passed immutably via `event.dependencies`—zero inline `new Service(process.env...)` or direct `process.env.*` reads in `controllers/`.
- [ ] Controllers validate inputs with early-return `createFailedResponse`, call one service method, map known errors to standardized `{ code, type, message, data? }` envelopes, and rethrow unknown 5xx errors.
- [ ] Retries enforce `maxTrys`/`tryCount` ceilings, never retry `429` or corrupt credentials, and auto-remediate corrupt/exhausted tokens; batch `Promise.all` fan-outs isolate per-item errors; bounded archive ingestion decompresses in memory with file-only filtering and explicit MIME/encoding classification ([Chapter 02: Section 6.6 — Backend DI](./02-backend-middleware-di.md#66-backend-middleware-injected-service-architecture-must)).
- [ ] Legacy TV/console code never relies solely on raw `{ once: true }` listeners without explicit teardown, isolates multi-controller input by `gamepad.index`, assigns `this.cause` explicitly on `Error` subclasses (never relying solely on ES2022 `super(msg, { cause })`), and uses RTL-safe CSS logical properties + viewport-clamped overlays ([Chapter 02: Section 6.5 — Legacy Safety](./02-backend-middleware-di.md#65-legacy--constrained-runtime-safety-must)).
- [ ] External/cross-repo HTTP services maintain a contract-first `open-api.yaml` verified by an automated route-parity test ([Chapter 02: Section 6.6 — Backend DI](./02-backend-middleware-di.md#66-backend-middleware-injected-service-architecture-must)); event-driven storage defines composite sort keys and documented consistency/TTL semantics.

### Granularity, Topology, Naming & Control Flow
- [ ] Domains follow the canonical client slice or backend service directory topology ([Chapter 03: Section 7.1 — Directory Topologies](./03-readability-and-conventions.md#71-canonical-directory-topologies-should-boundary-isolation-must)) and naming grammar ([Section 7.2 — Naming Grammar](./03-readability-and-conventions.md#72-naming-grammar-must-for-boundaries-should-for-internal-helpers)).
- [ ] Opted-in browser SPA `src/` roots follow the closed feature-first allowlist (`app/`, `routes/`, `features/`, `components/`, `shared/`, optional `assets/`, `__tests__/`, `__fixtures__/`, plus root `index.ts` and `main.ts`), with per-route/per-feature barrels and one-way `app → routes → features → components → shared` imports (`RFC-001-SPA-SRC-TOPOLOGY`, `RFC-001-SPA-LAYER-BOUNDARIES`; [Chapter 03: Section 7.1.1 — Browser SPA Application `src/` Topology](./03-readability-and-conventions.md#711-browser-spa-application-src-topology)).
- [ ] User-browsable documentation/hub directories (for example `docs/post-mortems/` and `docs/` quadrants) ship a concise landing `README.md` with purpose, relative-link index, and navigation guidance, while generated/leaf/test/helper/trivial folders stay exempt (`RFC-001-DIRECTORY-LANDING-README`; [Chapter 06: Section 15.6](./06-atomic-doc-and-pr-budgets.md#156-curated-directory-landing-readmes-should--rfc-001-directory-landing-readme)).
- [ ] No junk-drawer `*Utils` files combining multiple signal sources (`deviceDetection/{index,userAgent,deviceAPI}`).
- [ ] Symmetrical domain accessors use parametric factories with greppable comments above computed keys.
- [ ] Every capability context spreads `...initialState.<context>` first with safe no-op defaults; all consumers read state via atomic `select*` selectors.
- [ ] Startup/factory boundaries throw `TypeError` on missing config; background telemetry/enrichment actions warn (`console.warn`, never `console.error`) + early-return; expected business gates log at `info`; zero silent empty `catch {}` blocks exist in non-test production code ([Chapter 03: Section 8.2 — Two-Tier Validation](./03-readability-and-conventions.md#82-two-tier-boundary-validation--linear-control-flow-must)).
- [ ] Async values preserve tri-state semantics (`undefined` vs. `null` vs. resolved); client errors use the 5-tier `ErrorManager` taxonomy; external data guards iterables before looping, renders empty collections cleanly, heals missing required node properties centrally at ingestion, and quarantines corrupt entries ([Chapter 03: Section 8.4 — Self-Healing Boundaries](./03-readability-and-conventions.md#84-self-healing-boundaries-corruption-quarantine--partial-failure-fan-out-must)).
- [ ] Zero compile-time base-path/env lock-in; dynamic assets/entry scripts route through the build-once runtime resolver; bootstrap executes as linear gated stages.
- [ ] Non-test modules target `<= 150 LOC` (`SHOULD`, cohesion review trigger) and stay `<= 250 LOC` (`MUST`, hard anti-monolith ceiling) with at most one exported class per file ([Chapter 01: Section 5.1 — Four-Tier Granularity](./01-architecture-and-isolation.md#51-the-four-tier-module-granularity-table--two-threshold-size-policy)).
- [ ] Cross-package imports resolve the narrowest declared `package.json` `"exports"` subpath (`prefer-subpath-import`) rather than root `.` barrels; deep cross-layer imports (`>= 2` parent hops) use Node `#*` subpath imports; published libraries never emit `tsconfig.json` `paths`/`baseUrl` aliases (`RFC-001-SUBPATH-ABSOLUTE-IMPORTS`, `RFC-001-GRANULAR-SUBPATH-IMPORTS`; [Chapter 03: Section 7.6 — Import Specifier Policy](./03-readability-and-conventions.md#76-module-import-specifier-policy-must--should)).
- [ ] Zero wildcard namespace imports (`import * as ns`, except explicit `node:*` / `typescript` / documented dynamic UI group loader allowlists) and zero wildcard re-exports (`export * from '...'` and `export type * from '...'` across **both** local `./`/`../`/`#` barrels and external packages—use explicit named `export { ... }` / `export type { ... }` declarations everywhere) (`no-namespace-import`, `no-wildcard-reexport`); type-only symbols use `import type` (`strict-type-only-imports`) for `0 B` runtime edges; and intra-slice imports use direct leaf files (`./foo.ts`) rather than `./index.ts` or `.` (`no-self-barrel-import`, `RFC-001-NO-INTERNAL-BARRELS`): cross-package uses narrowest `"exports"` subpath, cross-feature uses `features/<name>/index.ts` or `#*` subpaths ([Chapter 03: Section 7.6](./03-readability-and-conventions.md#76-module-import-specifier-policy-must--should)).
- [ ] Zero internal-only `index.ts` barrels (`RFC-001-NO-INTERNAL-BARRELS`); `index.ts` exists only where declared in `package.json` `"exports"`, and intra-package consumers import leaf modules or `#*` subpaths directly.
- [ ] Every new or moved module satisfies the 5-Axis Deterministic Placement Protocol ([Chapter 01: Section 4.6](./01-architecture-and-isolation.md#46-deterministic-module--package-placement-protocol-must--should)): `dev-test-ci` and `build-time` modules stay outside `prod-runtime` packages/barrels (`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`), match the target runtime environment contract, land at DAG LCA reach + minimal dependency-hull wave, and introduce zero `0`-edge disconnected islands or unwarranted prod bundle growth (`RFC-001-PLACEMENT-COHESION`).
- [ ] Packages and top-level directories avoid generic catch-all names (`utils`, `helpers`, `common`, `shared`, `misc`, `core`, `skills`, `general`) unless explicitly allowlisted with rationale or passing a thin polymorphic registry/index predicate (`RFC-001-NO-GENERIC-BUCKETS`; [Chapter 01: Section 4.7](./01-architecture-and-isolation.md#47-domain-named-packages--anti-generic-bucket-boundary-should--rfc-001-no-generic-buckets)).
- [ ] Cross-cutting assets (`skills`, `templates`, `schemas`) co-locate with their closest domain owner and compose upward via dependency-inverted polymorphic providers with zero upside-down out-of-graph references and bounded non-domain bucket sprawl (`RFC-001-DOMAIN-OWNED-CO-LOCATION`; [Chapter 01: Section 4.8](./01-architecture-and-isolation.md#48-domain-owned-asset-co-location--dependency-inverted-composition-should--rfc-001-domain-owned-co-location)).
- [ ] Prefer arrow functions (`const fn = (...) => ...`) over un-scoped `function` declarations/expressions when configured via `lint.functions.strictness` (`0..1`), while preserving prototype `classMethods`, generators, overloads, `asserts` predicates, explicit `this:` parameters, and legacy shims (`RFC-001-PREFER-ARROW-FUNCTIONS`; [Chapter 01: Section 5.4](./01-architecture-and-isolation.md#54-arrow-first-functions-explicit-structural-exceptions--continuous-filter-domain-should--rfc-001-prefer-arrow-functions)).
- [ ] Non-private packages declare explicit `"exports"` without `"./*"` catch-all wildcards (`RFC-001-EXPLICIT-PACKAGE-BOUNDARIES`), ship tight `"files"` allowlists with negative `!dist/...` exclusions, strip `@openclient/source` during publish staging, and pass `npm pack --dry-run --json` with `0` leaked source/test/fixture/map/secret files (`RFC-001-CLEAN-NPM-TARBALL`).
- [ ] Every package obeys the 3-Class Engine Policy ([Chapter 01: Section 4.9](./01-architecture-and-isolation.md#49-build--runtime-engine-selection-guide--3-class-policy-must--should)): `engines` (consumer floor) is separated from `devEngines` + `.nvmrc` (dev/CI toolchain), odd-major Node floors (`21`/`23`/`25`) are forbidden, declared floors are tested in CI, floor bumps justify native APIs/polyfill removal (not V8 speed), and Class A browser/edge/TV packages align ES target + `browserslist` with zero `node:*` imports (`RFC-001-RUNTIME-ENGINE-HYGIENE`).
- [ ] Pure-JS/TS packages declare zero hard upper `engines.node` bounds (`<`, `<=`, `22.x`, `^22`), reserving upper bounds strictly for native C++/ABI `gypfile` addons (`RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND`; [Chapter 01: Section 4.9](./01-architecture-and-isolation.md#49-build--runtime-engine-selection-guide--3-class-policy-must--should)).
- [ ] Code, CLI utilities, CI helpers, IaC, and automation default to **strongly-typed-first** languages and strict modes across all ecosystems: strict erasable `.ts` on Node `>= 22.18` with zero unnecessary `.js`/`.mjs`/`.cjs` files (`RFC-001-NO-UNNECESSARY-JS-FILES`), PEP 484/604 strictly typed Python (`mypy --strict`/`pyright`), and typed CLIs instead of untyped Bash/zsh once logic exceeds `~30` lines or parses JSON/APIs ([Chapter 03: Section 7.7 — Strongly-Typed-First](./03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)).
- [ ] Exported domain interfaces, object types, and lookup/config object constants carry concise intent-driven JSDoc (zero tautological noise comments); functions place fail-fast guards before allocation and separate logical phases with semantic blank lines ([Chapter 03: Section 7.5 — Semantic Readability](./03-readability-and-conventions.md#75-semantic-readability-statement-ordering--object-contract-documentation-must--should)).
- [ ] Zero tracked secrets, hardcoded workstation paths, or `.DS_Store` files in working trees or commit history prior to publishing.
- [ ] Zero hardcoded relative (`../<sibling>/...`) or workstation-absolute sibling-repository paths in authored scripts, configs, or workflows; shared tooling resolves via installed package binaries (`RFC-001 Section 7.8`).

### Testing & Operational Verification
- [ ] 1:1 co-located `__tests__/` exist on client slices and mirrored `__tests__/unit/` + `__mocks__/` on backend services, using `sut` and deterministic `beforeEach` resets.
- [ ] Shared domain mocks use `mockFactory<T>(defaults)(overrides)` inside `__fixtures__/`; factory tests assert every omitted required config key throws `TypeError`.
- [ ] Tests follow expressive behavioral grammar (`describe -> it('should ... when ...')`, one scenario per `it`, zero coverage theater), cover all four behavioral quadrants, and span Unit + Integration/CDK-IAM + Headless E2E tiers.
- [ ] CI enforces explicit reviewable coverage safety floors (`lines >= 80%`, `branches >= 75%`, `functions >= 80%`, zero `autoUpdate: true` drift), anti-snapshot-bloat behavioral specs, strict TS, RFC-001 v2.6 AST lint (`0` empty catches, `0` controller `process.env`), `.nvmrc` toolchain pinning, PR quality contract, and secret/publish-safety scans, backed by `main` branch protection rulesets rejecting non-compliant PRs.
- [ ] Client changes are verified on a live deployed preview (or full edge-parity server) across happy and sad paths, satisfying all sections of the PR Quality Contract.
- [ ] Deployable SPAs, demos, and cross-repo mirrors execute the **Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate ([Chapter 04c: Section 10.12](./04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must))**: post-merge `main` gate green, `<origin>/version.json` SHA parity polling matched, deep-link HTML fallback verified, live headless Chromium smoke passed (`0` console/page errors, `0` HTTP `>= 400` assets, hydrated DOM, `0px` desktop/mobile overflow, interactive probes green), and every workflow run for the exact merged SHA audited with failures triaged; all managed repos enforce `delete_branch_on_merge=true` + `Protect main`.
- [ ] Tracked issues advance through the **Deterministic 5-Phase (5-State) Ticket Delivery Lifecycle FSM ([Chapter 04c: Section 10.12.5](./04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must))**: strictly `1` active mutually exclusive CI-driven `delivery:*` label (`delivery:in-progress` → `delivery:merged-pending-prod` → `delivery:verification-failed` [auto-reopening `#N` + run URL] / `delivery:remediating` → `delivery:live-verified` with verified live URL or package version + commit SHA). Verification tiers/floors (`agentic`, `dev`, `qa`) remain orthogonal SHA-bound ledger state—never disjoint `delivery:*` labels; `delivery:live-verified` requires only the configured stage floor (default `agentic`) at the verified SHA, with the Project `Verification` field as an advisory projection (`Section 10.12.6`).
- [ ] Ticket-first atomic issue created or claimed in the repository where the code lives **before** opening the PR and linked with `Closes #<N>` (or a human-applied narrow exemption for an urgent hotfix / infra or multi-repo slice tracked via `Refs #<N>`; agents never self-apply `chore:no-ticket`/`hotfix` to routine PRs).
- [ ] Assign-at-start honored: backlog creation/planning left issues unassigned; at work start (before code/branch/PR/state mutation) the executor assigned/claimed the issue, kept ownership through handoff, and left other-assignee work unchanged (`RFC-001 Section 10.4`, `RFC-006 Section 4.1`).
- [ ] Atomic tasks satisfy the Composite Blast-Radius Ladder (`<= 3` effort points `S`/`M`, `1–2` repos, `<= 8` ACs), respect `TASK_EXCEEDS_SOFT_CAP` / `TASK_SHOULD_BE_EPIC` / `TASK_SIZING_CALIBRATION_DRIFT` advisories, or document `## Indivisible Rationale` (`reason`, `owner`, `review/expiry`) (`Section 15.5`).
- [ ] Plan/ticket gate honored for new agent tasks: ticket creation (unassigned) → concise plan with ticket links and explicit approval question in the user-visible message → **END TURN**; file-only/tool-log-only plans did not count; implementation and ticket claiming began only after a fresh explicit user directive approving that plan/ticket (`RFC-004 Section 3.3`).
- [ ] Clickable references used for issues/PRs, files, RFC sections, commits, and URLs in responses/handoffs/durable docs; no bare `#N` or fabricated links; documentation links default to a new tab where the format supports it, falling back to a new window, then same-tab with a copyable URL where neither is possible (`RFC-004 Section 4.9`).
- [ ] Ordered handoffs/merge queues persist exact linked targets, dependency rationale, prerequisites, stop conditions, post-step verification, plan-only consent note, and a concrete valid example **before** reporting a multi-target fan-out ready; pin/context completion verifies local installed-state parity or reports `install:local` pending approval (`RFC-004 Section 4.10`); visible work-log baseline (checkpoint/phase, commands + brief why, result/evidence, next; completion end-state summary) is shown at each meaningful checkpoint in the user-visible message and derived answers/handoffs include observable `Commands/Method` + `Progress/Checkpoints` provenance there with first-use teaching notes and no fabricated progress/hidden reasoning; tool output/files alone never satisfy communication (`Section 4.11`). When published packages change, the queue also includes the package release/publish PR (e.g. `chore(release): version packages` / `changeset-release/main`) as the publish approval gate with post-publish verification and fresh approval.
- [ ] Workflow stage DAGs are explicit with correctness gates preceding dependent steps, fail-closed behavior on failure/cancellation/timeout/skip, no cross-workflow races, preserved parallel independent checks, and explicit human-approved skip exceptions (`Section 10.4.1`).
- [ ] Universal skills/tools/tasks are canonically inventoried/indexed, harness-portable, reuse-first with repeated (`>=2`) workflows promoted, usage-audited with recorded dispositions, gap-closed, and mechanically validated for stale references/pins/orphans/install drift (`RFC-004 Section 4.13`).
- [ ] Workstation hygiene respected: minimal single-source profiles, intentional bounded daemons, durable `status`/`teardown` contract outside `/tmp`, local advisory metrics only (`RFC-004 Section 4.8`).

### Invariant Governance, Efficiency Heuristics & Granular Repo Sync ([Overview Section 14.1](./README.md#141-active-amendment-v25-invariant-based-governance-predicate-calibration-post-departure-guardrails--granular-repo-sync))
- [ ] Every newly introduced rule explicitly declares whether it is a **Hard Structural Invariant (`MUST`, mechanically verified)**, a **Soft Heuristic (`SHOULD`, cohesion/efficiency review trigger)**, or **Provisional** (preventing Goodhart's Law and premature `0 → 1` lock-in).
- [ ] Repo docs pass automated hero-tab and relative-link checks (`audit_doc_hero.py`); live external claims satisfy Link-Content Correspondence (`audit_external_links.py`).
- [ ] Interactive demos, `DEMO.md` walkthroughs, and pedagogical boundary docs satisfy the **Overview-to-Isolation Boundary Proof Minimum Bar (`SHOULD`)**: Sky-High Control-Plane Baseline → Per-Site/Group/Role Isolation Projection (Allowed vs. Blocked) → Active Adversarial Boundary Probe with exact policy/condition trace → Plain-Language Blast-Radius Contrast.
- [ ] Deployable SPAs and live demos pass an automated headless-browser subpath routing & hydration E2E gate (`0` unexpected asset `404`s, real URL routing, deep-subpath reload recovery).
- [ ] User-facing apps, RFCs, and consoles satisfy the **4-Level Cold-Start Walk-In UX Standard ([Chapter 04: Section 10.6](./04-testing-and-merge-gates.md#106-cold-start-walk-in-ux--progressive-disclosure-standard-should--4-level-governance))**: non-empty initial state, 30-second guided path, plain-language jargon definitions, clickable `Section N — Topic` links, clear Where-to-Go-Next footers, Before-vs-After contrast, falsifiable audit trace, and human 30-second cold-stranger walkthrough before release.
- [ ] Token-efficiency and cloud/API billing optimization are reviewed iteratively at milestone/release intervals (`SHOULD` — Tier 2 Soft Heuristic) without weakening Tier 1 invariants.
- [ ] RFC updates are rolled out to applicable repos via **controllable, granular per-invariant slices** backed by automated verification—never destructive big-bang sweeps.

---

## Where to Go Next

- **Status:** **Chapter 5 of 5 complete — you have reached the end of RFC-001** and now have the full coding style, architecture, testing, Cold-Start UX, and PR compliance checklist.
- **Navigation:** [**← Previous: Chapter 04 — Semantic Testing & Merge Gates**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**Next Specification: RFC-002 — Build-Once SPA Delivery →**](../rfc-002/README.md) &nbsp;·&nbsp; [**🏠 All Engineering RFCs →**](../../README.md)
