<div align="center">

# RFC-001 / 01: Architecture, Layer Isolation & Build-Once Invariants

**Sections 4, 5, and 9 — Zero-Platform-Awareness, plugin decoupling, 4-tier granularity, and runtime environment independence.**

![RFC-001 v2.5](https://img.shields.io/badge/RFC--001-v2.5%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-01%20Architecture-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

## 4. Architectural Invariants & Layer Isolation

### 4.1 The Zero-Platform-Awareness Law (`MUST`)

**Rule Examples:** [`RFC-001-ZERO-PLATFORM-LEAK`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-platform-leak)

> **Invariant:** Shared UI components, domain logic, routing, state reducers, and core media orchestration **MUST NOT** inspect `navigator.userAgent`, `window.<vendorApi>`, `process.env.TARGET_PLATFORM`, or branch on `device === '...'` / `backend === '...'`.

All platform, device, OEM, and vendor-backend knowledge **MUST** be strictly quarantined to **four explicit boundary modules**:
1. **Device / Platform Capability Slice** (`DeviceInfo` / `PlatformContext`) — detection, hardware limits, native callbacks, lifecycle hooks, platform UI slots.
2. **Backend Adapter Boundary** (`MediaBackendContract` / API adapters) — wire protocol, auth headers, response normalization.
3. **Observability & Telemetry Adapters** (`Analytics`, `QoS`, `ErrorReporter`) — vendor SDK wiring.
4. **Runtime Configuration / Feature Flags** (`Config`, `FeatureFlags`) — environment endpoints and rollout switches.

Every other module in the repository **MUST** branch **only on declarative capability flags, typed capability profiles, or injected callbacks/slots**—never on platform identity strings.

```mermaid
flowchart TD
    subgraph Entry["Tier 4: App Shell, Plugin Registration & Staged Bootstrap"]
        B["bootstrap() — Polyfills + Linear Runtime Setup"]
        S1["Stage 1: External Scripts / Runtime Host-to-Env Config Gate"]
        S2["Stage 2: Store / Focus / Plugin Registration Gate"]
        S3["Stage 3: Platform & Device Capability Gate"]
        S4["Stage 4: Dependent Modules & Router"]
        B --> S1 --> S2 --> S3 --> S4
    end

    subgraph Views["Tier 3: Thin View Composers"]
        V["View Composer (Declarative Wiring Only — Zero Fetch / Zero Platform Checks)"]
    end

    subgraph Bus["Lateral Spine: Plugin Registry & Typed Event Buses"]
        REG["modulesRegister({ name, install, destroy })"]
        EB1["eventBusPlayer"]
        EB2["eventBusAds"]
        EB3["eventBusApp / TTS / Navigation"]
    end

    subgraph Subsystems["Tier 2: Isolated Domain Plugins & Subsystems"]
        P1["Video Element Wrapper"]
        P2["Playback Engine Adapter"]
        P3["Player Core UI & Controls"]
        P4["Catalog & Watchers Plugin"]
        P5["Analytics & QoS Subscribers"]
        P6["Ads Manager & Skip Cues"]
        P7["Playhead / Watch History Plugin"]
        P8["Policy Gates (Maturity / Paywall / Concurrency)"]
        P9["Error Manager & Overlay"]
    end

    subgraph Contracts["Tier 1: Quarantined Capability & Backend Boundaries"]
        DC["DeviceContext Contract (Safe Defaults + Per-Platform Overrides)"]
        BC["BackendContract (DI Adapters + Boundary Normalizers)"]
        CFG["Runtime Config & Build-Once Base-Path Resolver"]
    end

    S4 --> V
    V --> REG
    V --> EB1
    V --> EB2
    V --> EB3
    Subsystems <--> Bus
    Subsystems -->|"Selectors & Capability Flags Only"| DC
    Subsystems -->|"DI Interface Only"| BC
    Subsystems --> CFG
```

### 4.2 Unidirectional Dependency Rule (`MUST`)

**Rule Examples:** [`RFC-001-UNIDIRECTIONAL-DEPENDENCIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-unidirectional-dependencies)

* **Tier 1 (Atomic Utilities, Types, Enums, Constants, Fixtures):**
  * **MUST NOT** import from Tiers 2, 3, or 4.
* **Tier 2 (Domain Slices, Plugins, UI Components, Event Subscribers):**
  * **MAY** import from Tier 1 and typed contracts (`selectors`, `types`, `EventBus`).
  * **MUST NOT** import from Views (Tier 3) or App Bootstrap (Tier 4).
  * **MUST NOT** directly import sibling feature plugins across domains (e.g., `PlaybackEngine` **MUST NOT** import `WatchHistory`, `RichPresence`, `Analytics`, or `Paywall`).
* **Tier 3 (Views / Composers):**
  * Wire Tier 2 subsystems together declaratively via hooks/controllers and Event Buses.
  * **MUST NOT** contain raw `fetch()` calls, complex DTO parsing, MSE/DRM manipulation, or vendor SDK logic.
* **Tier 4 (App Entry / Composer / Target Release Packager):**
  * Register plugins with explicit validated config and select platform/backend adapters.
  * Boot the staged pipeline and delegate build-once/base-path/deploy mechanics to dedicated platform packages.

### 4.3 Event-Bus Lateral Decoupling (`MUST`)

**Rule Examples:** [`RFC-001-EVENT-BUS-DECOUPLING`](../../examples/rfc-001-arch-and-types.md#rfc-001-event-bus-decoupling)

When multiple orthogonal concerns react to the same domain lifecycle (e.g., playback triggering analytics, QoS beacons, watch-history checkpoints, rich presence, ad breaks, maturity gates, concurrent-stream checks, and TTS announcements):
* Subsystems **MUST** communicate via scoped, typed Event Buses (e.g., `eventBusPlayer`, `eventBusAds`) rather than direct imperative cross-calls.
* Each subscriber **MUST** own its registration and symmetric teardown (`unsubscribe` / `clearTimeout` / `removeEventListener`) and **MUST** fail safely without crashing the core playback path.
* Removing or swapping any subscriber (e.g., sunsetting a presence feature or swapping an analytics vendor) **MUST** require editing only the Tier 3/Tier 4 composition wiring—zero edits to the playback engine or shared UI components.

### 4.4 Self-Registering Plugin Lifecycle & Named Reactive Watchers (`MUST`)

**Rule Examples:** [`RFC-001-PLUGIN-LIFECYCLE`](../../examples/rfc-001-arch-and-types.md#rfc-001-plugin-lifecycle)

For modular client ecosystems (media players, editors, multi-surface shells) composed from independently published packages:
* **Plugin Factory Contract (`MUST`):** Each feature package exports a factory `(hostContext, config) => Plugin` that:
  1. Synchronously validates `config` (throwing `TypeError` on missing required endpoints/keys),
  2. Registers its own isolated state slice/namespace (`registerModule('namespace', slice)`), and
  3. Registers its lifecycle hooks with the core host via an explicit `{ name, install(), destroy() }` contract (`modulesRegister`).
* **Watcher Orchestration Layer (`SHOULD`):** Multi-step reactive dependency chains (e.g., `routeSlug → fetchEpisode → fetchVideos → selectVideo → watchLanguageSwitch`) **SHOULD** live in a dedicated `watchers/` (or `orchestrators/`) directory rather than scattered across UI components:
  * Each watcher pairs a pure **named** readiness validator (`<step>RequiredStateValidate(context)`) with a **named** guarded handler (`watchThen<Action>(context)`).
  * Every watcher registration returns an explicit teardown handle that **MUST** be captured and invoked unconditionally in `destroy()`.
* **Named Functions for Debuggability (`SHOULD`):** Use named function expressions (`function validateEpisodeSlug()`, `async function _injectDependencies()`) inside watchers, middleware, and async callbacks so production stack traces identify the exact failing step instead of `(anonymous)`.

### 4.5 Explicit Package Boundaries, Barrel Elimination & Clean Tarball Hygiene (`MUST`)

Three complementary structural invariants prevent bundle bloat, init cycles, accidental deep-import coupling, and leaked test/source artifacts in published npm packages:

1. **No Internal-Only `index.ts` Barrels (`MUST` — `RFC-001-NO-INTERNAL-BARRELS`, [`RFC-001-NO-INTERNAL-BARRELS`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-internal-barrels)):**
   * Internal-only `index.ts` / `index.mts` barrel files are **PROHIBITED** inside packages and applications.
   * An `index.ts` file is permitted **only** when it is explicitly declared as a public entrypoint in its owning `package.json` `"exports"` map (or listed in a reviewed configuration allowlist). Intra-package imports **MUST** target direct leaf modules (`./foo.ts`), never internal folder barrels (`./sub/index.ts`).
2. **Explicit Subpath Exports & Ban on Wildcard `"./*"` Exports (`MUST` — `RFC-001-EXPLICIT-PACKAGE-BOUNDARIES`, [`RFC-001-EXPLICIT-PACKAGE-BOUNDARIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-explicit-package-boundaries)):**
   * Publishable (non-private) packages **MUST** declare explicit `"exports"` entrypoints and subpaths.
   * Catch-all wildcard export keys (`"./*"`, `"./**"`, `"./dist/*"`) are **PROHIBITED** because they expose arbitrary compiled internals under `dist/` and make internal file reorganization a breaking change. Cross-package imports **MUST** use declared `"exports"` subpaths only.
3. **Fail-Closed `package.json` `"files"` & Clean npm Tarballs (`MUST` — `RFC-001-CLEAN-NPM-TARBALL`, [`RFC-001-CLEAN-NPM-TARBALL`](../../examples/rfc-001-readability-and-gates.md#rfc-001-clean-npm-tarball)):**
   * Every non-private package **MUST** declare an explicit `"files"` allowlist in `package.json` paired with negative exclusions for test/build artifacts (`!dist/**/__tests__/**`, `!dist/**/__fixtures__/**`, `!dist/**/*.test.*`, `!dist/**/*.spec.*`, `!dist/**/*.tsbuildinfo`, `!dist/**/*.map` unless an explicit `inlineSources` opt-in is configured).
   * Packed tarballs audited via `npm pack --dry-run --json` **MUST NOT** ship raw `src/` directories (without an explicit pure-TS opt-in), tests, fixtures (`__fixtures__/`), sourcemaps, local ledgers (`HANDOFF*`, `*.log`), or credentials/env files (`.env*`, `*.pem`, `*.key`, `.npmrc`, `*.local.*`).
   * Monorepo-only development conditions (such as `@openclient/source`) **MUST** be stripped from staged `package.json` `"exports"` and `"imports"` during release publish staging so published manifests point solely to shipped `./dist/*` files.

### 4.6 Deterministic Module & Package Placement Protocol (`MUST` / `SHOULD`)

**Rule Examples:** [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](../../examples/rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

Ad-hoc module placement leaks build/test helpers into production client bundles, induces dependency cycles, and strands orphan utilities in the wrong package wave. Every new or relocated module **MUST** pass the following **5-Axis Decision Procedure** in order:

| Axis | Allowed Domain / Rule | Normative Constraint |
| :--- | :--- | :--- |
| **1. Lifecycle Partition** | `prod-runtime` \| `build-time` \| `dev-test-ci` | **`MUST` (`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`):** `dev-test-ci` and `build-time` modules **MUST NOT** live in `prod-runtime` packages or barrels (for example, place a test-harness or manifest-check helper in an upstream build/test governance package, never in a production client/runtime package). |
| **2. Runtime Environment Contract** | `isomorphic-pure` \| `browser-dom` \| `node-cli` \| `cloud-iac` | **`MUST`:** Target packages **MUST** share or subsume the module's host API contract so `node:*` FS/process or IaC imports never contaminate `isomorphic-pure` or `browser-dom` bundles. |
| **3. Consumer Reach (DAG LCA)** | Lowest Common Ancestor in multi-repo dependency DAG | **`SHOULD`:** Place shared code at the lowest common ancestor package serving all consumers without reverse DAG edges or forcing unrelated siblings onto a leaf consumer. |
| **4. Dependency Hull (Gravity Rule)** | Lowest topological wave with minimal import superset | **`SHOULD`:** Drop each module to the lowest topological wave whose declared dependency set is a minimal superset of the module's imports, avoiding upward drift into heavier runtime layers. |
| **5. Graph Cohesion & Bundle Delta** | Intra-package edge connectivity & bundle ceiling | **`SHOULD` (`RFC-001-PLACEMENT-COHESION`, static graph check):** Detect `0`-edge disconnected islands (zero inbound and zero outbound intra-package edges to the package's graph) and block dev or unrelated modules from bumping production bundle ceilings. |

### 4.7 Domain-Named Packages & Anti-Generic-Bucket Boundary (`SHOULD` — `RFC-001-NO-GENERIC-BUCKETS`)

**Rule Examples:** [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](../../examples/rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

Generic catch-all package and top-level directory names (`utils`, `helpers`, `common`, `shared`, `misc`, `core`, `skills`, `general`) obscure ownership boundaries and become magnetic junk drawers that pull unrelated dependencies into every consumer's transitive graph.

* **Domain-Named Boundaries (`SHOULD`):** Name packages and top-level repository/package directories after the concrete domain capability they own (e.g., `telemetry-sdk`, `media-playback`, `schema-validation`) rather than generic catch-all buckets.
* **Configurable Enforcement & Explicit Exemptions (`off | warn | enforce`):** Automated AST lint (`no-generic-buckets`) flags catch-all package and top-level directory names unless one of two explicit contracts holds:
  1. **Rationale-Backed Allowlist:** Configured explicitly with a non-empty `rationale` (plus owner/review cadence) — for example, a documented cross-cutting kernel such as `src/shared/` inside an opted-in [Section 7.1.1 Browser SPA `src/` topology](./03-readability-and-conventions.md#711-browser-spa-application-src-topology) or a slice-internal `utils/` subfolder.
  2. **Thin Polymorphic Registry / Index Predicate:** The entrypoint passes a pure, thin polymorphic registry or re-export index predicate (declaring interface contracts and delegating registration to domain-owned providers with zero accumulated domain implementations).

### 4.8 Domain-Owned Asset Co-Location & Dependency-Inverted Composition (`SHOULD` — `RFC-001-DOMAIN-OWNED-CO-LOCATION`)

**Rule Examples:** [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](../../examples/rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

Centralizing cross-cutting assets (such as AI/operator `skills`, code/doc `templates`, or validation `schemas`) into a single non-domain bucket detaches them from the code that evolves them, forces upside-down references into downstream packages outside the bucket's dependency graph, and concentrates unrelated domains into one brittle directory.

* **Closest Domain Owner Co-Location (`SHOULD`):** Co-locate cross-cutting assets (`skills`, `templates`, `schemas`) directly alongside the closest domain package or slice that owns the underlying contract and verification suite.
* **Dependency-Inverted Polymorphic Composition (`SHOULD`):** Compose domain-owned assets upward into aggregators, registries, or CLIs through dependency-inverted polymorphic provider interfaces (the consumer defines a narrow provider contract; each domain package exports a conforming provider registered at the composition root).
* **No Upside-Down Out-of-Graph References & Bounded Sprawl (`SHOULD`, `off | warn | enforce`):** Static graph checks (`domain-owned-co-location`) flag upside-down references targeting packages outside the owning package's declared dependency graph and enforce configurable bounds on single non-domain bucket sprawl.

### 4.9 Build & Runtime Engine Selection Guide & 3-Class Policy (`MUST` / `SHOULD`)

**Rule Examples:** [`RFC-001-RUNTIME-ENGINE-HYGIENE`](../../examples/rfc-001-readability-and-gates.md#rfc-001-runtime-engine-hygiene)

Misconfigured `package.json#engines` fields break downstream installs, block Node LTS upgrades, or leak `node:*` APIs into browser and TV bundles. Every package **MUST** govern build and runtime targets via six factors and the 3-Class Matrix (`RFC-001-RUNTIME-ENGINE-HYGIENE`, `RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND`):

1. **Runtime (`engines`) vs. Dev/CI (`devEngines` + `.nvmrc`) Separation (`MUST`):** `engines` declares the *minimum supported consumer runtime*; `devEngines` and `.nvmrc` pin the *repo build/CI toolchain* (e.g., Node `>= 22.18` for native `.ts`). Never bump consumer `engines` merely to match dev tooling.
2. **No Upper Bounds on Pure-JS/TS (`MUST` — `RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND`):** Pure-JS/TS packages **MUST NOT** set upper bounds (`<23`, `<=22`, `22.x`, `^22`) in `engines.node`; use open `>=` floors. Reserve upper bounds strictly for native C++/ABI `gypfile` addons (`binding.gyp`).
3. **Even-LTS Alignment & Zero Odd-Major Floors (`MUST`):** Align Node floors to active/maintenance even LTS lines (`20`, `22`, `24`). Odd-major releases (`21`, `23`, `25`) **MUST NOT** appear in `engines.node`.
4. **Justified Floor Bumps Only (`SHOULD`):** Raise `engines.node` only to remove polyfills or require native APIs (`fetch`/`WebStreams`, `require(esm)`, native `.ts`)—never for V8 speed alone.
5. **Untested Floor = Broken Contract (`MUST`):** Every declared `engines.node` floor **MUST** execute in CI.
6. **Browser/Edge/TV Hygiene (`MUST` / `SHOULD`):** Browser, edge, and TV packages **MUST** forbid `node:*` runtime imports and **SHOULD** align `tsconfig.json#target` and `browserslist` to the lowest supported WebView/browser.
7. **Dependency Specifier Guidance (Advisory):** Libraries are advised to use caret (`^`) `dependencies` (avoiding diamond bloat and singleton collisions) paired with `peerDependencies`; private apps rely on committed lockfiles (`npm ci`), with static direct pins optional. Any check stays disabled by default.

| Class | Scope | `engines.node` Floor & Bound | `devEngines` / `.nvmrc` | Target, `browserslist` & Imports |
| :--- | :--- | :--- | :--- | :--- |
| **Class A: Browser / Edge / Isomorphic** | UI components, client SDKs, pure-TS utils | Omit or open `>=` even-LTS (`0` upper bounds) | Repo LTS pin for build/test only | ES2017–ES2022+ `target` + `browserslist`; zero `node:*` imports |
| **Class B: Node CLI / Plugin / Server** | CLIs, bundler plugins, governance tools, APIs | Open `>=` even-LTS matching native APIs; upper bound **only** if `gypfile` C++ addon | `.nvmrc` + `devEngines.runtime` matching CI floor | Node ESM `NodeNext`/`ES2022+`; tested at floor in CI |
| **Class C: Private Apps & Roots** | Deployable SPAs, composers, private roots (`"private": true`) | Matches repo toolchain (`>=22.18.0`); no pure-JS upper bounds | `.nvmrc` + `devEngines` (`onFail: "error"`) in CI | App `browserslist` + build-once runtime bundle |

### 4.10 Shared-Core + Isolated Harness First -> Consumer Fan-Out (`SHOULD` — `RFC-001-SHARED-CORE-HARNESS-FIRST`)

**Rule Examples:** [`RFC-001-SHARED-CORE-HARNESS-FIRST`](../../examples/rfc-001-readability-and-gates.md#rfc-001-shared-core-harness-first)

Building shared capabilities directly inside a downstream product application couples reusable contracts to app-specific routing, state, or deployment assumptions—making every second consumer expensive and forcing slow, flaky full-app test suites to carry unit/integration coverage. Conversely, authoring a shared library without an isolated proving ground hides integration defects until downstream release. Reusable capabilities **SHOULD** follow a three-layer progression:

1. **Shared Core (Consumer-Agnostic Contract & DI):** Author the capability in a standalone, consumer-agnostic package or module with explicit dependency-inverted interfaces (`ports`/`adapters`) and zero knowledge of concrete downstream consumers.
2. **Isolated Reference Harness (Deterministic Proving Ground):** Exercise the shared core in a minimal, self-contained reference harness before touching downstream apps. The harness serves two roles:
   - *Decoupling Litmus Test:* If the shared core cannot boot and pass behavioral checks inside the isolated harness without importing consumer state, auth, or routing, the core boundary is leaking.
   - *Fast, Flake-Free Verification Layer:* Run deterministic unit, contract, and headless integration checks against the harness without booting full downstream product stacks.
3. **Versioned Consumer Fan-Out (Dependency-Ordered Releases & Thin Adapters):** Once verified in the isolated harness, publish or tag the shared core topologically and wire thin consumer adapters in downstream applications (paired with [RFC-004 Section 3.8 — Classified Consumer Fan-Out](../rfc-004/README.md#38-planning-stage-shared-dependency-attribution--classified-consumer-fan-out-must)).

| Domain | Layer 1: Shared Core | Layer 2: Isolated Reference Harness | Layer 3: Consumer Fan-Out |
| :--- | :--- | :--- | :--- |
| **UI & Design Systems** | Framework-agnostic primitives, Web Components, tokens | Component workbench / storybook / headless DOM harness | Product web & TV apps via thin view adapters |
| **SDKs & Client Libraries** | Protocol client, typed models, transport interfaces | In-memory conformance harness / wire-mock suite | CLI, web, and backend service consumers |
| **Backend & APIs** | Domain services, middleware, storage ports | Local API emulator / deterministic contract test server | Production microservices & edge workers |
| **Cloud & IaC** | Composable IaC constructs & capability contracts | Ephemeral sandbox stack / `synth` + policy assertions | Staging & production environment stacks |
| **CLIs & Tooling** | Pure command/AST core & schema validators | Temporary fixture repos / clean-room temp dirs | Downstream CI workflows & local developer CLIs |

* **Rule-of-Two Single-Consumer Carve-Out:** When only one consumer exists and no second consumer is planned, do not over-abstract prematurely into a separate package; extract to a shared core + isolated harness once a second consumer, external contract, or independent release cadence emerges.
* **Anti-Harness-Leakage Guardrail:** Production bundles and published packages **MUST NOT** import harness-only mocks, fixture servers, or dev workbenches; keep harness code in dev-only or workspace-only boundaries (`devDependencies`, `apps/workbench/`, `__fixtures__/`).
* **Exploration Escape Hatch:** Time-boxed (`< 2 week`) spikes or throwaway prototypes **MAY** explore directly inside a single sandbox before extracting to a shared core and harness, provided any durable capability is refactored into the three-layer model before multi-consumer adoption.

### 4.11 No Reflect/Object Any-Escapes (`MUST` — `RFC-001-NO-REFLECT-ANY-ESCAPE`)

**Rule Examples:** [`RFC-001-NO-REFLECT-ANY-ESCAPE`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-reflect-any-escape)

Using `Reflect.get({ ... }, ...)`, `Reflect.set(root, ...)`, or `const holder: object = el` to launder DOM/WebIDL or domain types bypasses `no-any` and `no-double-cast` checks, causing silent property and WebIDL brand mismatches at runtime.

* **Ban (`MUST`):** Source modules **MUST NOT** use `Reflect.get`, `Reflect.set`, `Reflect.construct`, or `const holder: object =` widening wrappers on DOM/WebIDL or domain objects to bypass TypeScript property checks (`no-reflect-any-escape`).
* **Typed Custom Elements (`MUST`):** Modules registering `customElements.define('sbc-*', ...)` **MUST** declare `HTMLElementTagNameMap` entries and narrow dynamic inputs with `instanceof` or explicit runtime type guards.
* **Exemptions:** Quarantined DOM-guard boundary modules (`**/domGuards.ts`, `**/platform/**`) and explicit legacy-fallback unit tests (`**/*.test.ts`).

### 4.12 No Hand-Copied `*Like` Duck-Type Clones (`MUST` — `RFC-001-NO-DUCK-TYPE-CLONES`)

**Rule Examples:** [`RFC-001-NO-DUCK-TYPE-CLONES`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-duck-type-clones) · [`RFC-001-SOUND-TYPE-GUARDS`](../../examples/rfc-001-arch-and-types.md#rfc-001-sound-type-guards)

Duplicating canonical workspace interfaces as local `*Like` structural clones causes silent contract drift when the upstream type evolves.

* **Canonical Imports (`MUST`):** Downstream packages and apps **MUST** import canonical domain types via `import type` from the owning package instead of hand-copying `*Like` structural clones (`>= 70%` property overlap with an existing reachable workspace type).
* **Exemptions:** True non-DOM / OEM dependency-inversion ports (e.g., `TizenAvplayLike`, `ShakaPlayerLike`, `MediaElementLike`) annotated with `@port` JSDoc inside `**/ports/**` or `**/platform/**`, or minimal `<= 2`-member utility interfaces (e.g., `DisposableLike`).

### 4.13 Workspace Dependency & Directory Hygiene (`MUST` — `RFC-001-WORKSPACE-DEP-AND-DIR-HYGIENE`)

**Rule Examples:** [`RFC-001-WORKSPACE-DEP-AND-DIR-HYGIENE`](../../examples/rfc-001-readability-and-gates.md#rfc-001-workspace-dep-and-dir-hygiene)

* **Declared Workspace Imports (`MUST`):** Every workspace package import (`@scope/pkg`) in `packages/<name>/src/**` **MUST** be declared in `packages/<name>/package.json` (`dependencies` or `peerDependencies`; `devDependencies` permitted for `test/**`).
* **No Ghost Package Directories (`MUST`):** Every immediate subdirectory of `packages/*` **MUST** contain a valid `package.json`; stale `dist/`-only ghost directories are forbidden (`workspace-dep-and-dir-hygiene`).
* **Shared Test Harnesses (`SHOULD`):** Consolidate duplicated `>= 40` LOC test harness helpers across sibling packages into a shared test-support subpath.

### 4.14 Single Lifecycle Ownership & Boot-Pipeline Teardown (`MUST` — `RFC-001-SINGLE-LIFECYCLE-OWNER`)

**Rule Examples:** [`RFC-001-SINGLE-LIFECYCLE-OWNER`](../../examples/rfc-001-arch-and-types.md#rfc-001-single-lifecycle-owner)

Self-referential initializer closures (`const x = fn({ ... x ... })`) capture `x` in the Temporal Dead Zone (TDZ), throwing `ReferenceError` at runtime or binding stale uninitialized references. Similarly, attaching duplicate `pagehide` -> `dispose()` listeners or disposing a parent boot pipeline from inside a child phase causes inverted teardown order and leaked handles.

* **No Self-Referential Initializer TDZ Closures (`MUST NOT`):** Source modules **MUST NOT** reference a `const` / `let` binding inside its own synchronous initializer call (`const x = fn({ onEvent: () => x.dispose() })`). Construct configuration or a controller handle before wiring callbacks (`single-lifecycle-owner`).
* **Single Boot-Pipeline Lifecycle Owner (`MUST`):** Phases registered inside `createSpaBootPipeline` **MUST** register teardown via the pipeline's `onDispose` callback rather than invoking parent `dispose()` or attaching duplicate `pagehide` -> `dispose()` listeners.

### 4.15 Paired Global Listeners & Disposer Cleanup (`MUST` — `RFC-001-PAIRED-GLOBAL-LISTENERS`)

**Rule Examples:** [`RFC-001-PAIRED-GLOBAL-LISTENERS`](../../examples/rfc-001-arch-and-types.md#rfc-001-paired-global-listeners)

Global `window` and `document` event listeners outlive component unmounts and SPA route transitions unless explicitly removed, accumulating duplicate handlers and retaining detached DOM/player closures in memory.

* **Paired Global Listener Cleanup (`MUST`):** Every non-test `window.addEventListener` or `document.addEventListener` call **MUST** have a paired `removeEventListener`, an `{ signal }` `AbortController` option, or `{ once: true }` (`paired-global-listeners`).
* **RFC-003 Leaf-Service Suspend/Beacon Hook Preservation (`MUST`):** Leaf services implementing `RFC-003` Section 2.8 suspend/beacon hooks (`visibilitychange` / `pagehide` decoder suspend, `sendBeacon` / `keepalive` flush, focus recovery) remain valid when they return an explicit disposer function that invokes `removeEventListener` for every registered listener.

### 4.16 Sound Type Guards & Boundary Parsers (`MUST` — `RFC-001-SOUND-TYPE-GUARDS`)

**Rule Examples:** [`RFC-001-SOUND-TYPE-GUARDS`](../../examples/rfc-001-arch-and-types.md#rfc-001-sound-type-guards)

Under-validated `value is T` predicates, `as*` domain coercion helpers, and `*Like` structural duck-type clones let malformed runtime values pass TypeScript's type checker and fail later with missing properties or silent contract drift.

* **Banned Patterns (`MUST NOT`):**
  * **Partial-field `value is T` predicates:** Type predicates that omit required properties of `T` and falsely narrow `unknown` or union values.
  * **`as*` domain coercion helpers:** Functions such as `asUser` or `asDeviceConfig` that cast or paper over missing/incompatible fields (see [`RFC-001-NO-DOUBLE-CAST`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-double-cast)). Replace with validated `parse*` boundary parsers, canonical lookup by ID, or narrow `Pick<T, ...>` contracts.
  * **`*Like` structural duck-type clones:** Local structural copies of reachable domain types (reinforcing [`RFC-001-NO-DUCK-TYPE-CLONES`](#412-no-hand-copied-like-duck-type-clones-must--rfc-001-no-duck-type-clones)). Import the canonical type `T`, use `Pick<T, ...>`, or name genuine DI boundaries `*Port`. **Exemption:** TypeScript stdlib `ArrayLike` only.
* **Allowed Patterns (`MUST` / `MAY`):** `instanceof` narrowing, discriminated-union tag guards with exhaustive checks, full-field `is*` predicates validating every required property of `T`, `parse*` boundary parsers, and `*Port` DI interfaces.

```ts
// Banned: partial predicate, as* coercion shim, and *Like clone
const isUser = (v: unknown): v is User => typeof v === 'object' && v !== null && 'id' in v;
const asUser = (raw: Partial<User>): User => raw as User;
interface UserLike { id: string; name: string }

// Allowed: full-field is* predicate, parse* boundary parser, Pick<T, ...>, and *Port
const isUser = (v: unknown): v is User =>
  typeof v === 'object' && v !== null && 'id' in v && typeof v.id === 'string' && 'role' in v && typeof v.role === 'string';
const parseUser = (raw: unknown): User => { /* validate every required field or throw */ };
interface AuthStorePort { getUserById(id: string): Promise<Pick<User, 'id' | 'role'> | undefined> }
```

### 4.17 Lazy Non-Entry Route Code-Splitting & Barrel Coalescing Guard (`MUST` — `RFC-001-LAZY-NON-ENTRY-ROUTES`)

**Rule Examples:** [`RFC-001-LAZY-NON-ENTRY-ROUTES`](../../examples/rfc-001-arch-and-types.md#rfc-001-lazy-non-entry-routes)

Eagerly importing every SPA view at the entry point bloats initial JavaScript parse and evaluation time, delays first meaningful paint on constrained devices, and forces users to download code for routes they never visit. Ad-hoc per-file `tsconfig.json` `exclude` denylists drift quickly; instead, enforce a structural **3-Layer Boot-Tier Deferred-Module Boundary**:

* **Layer 1 — Filesystem Separation (`MUST`):** Isolate boot-critical entry modules (`src/app/bootstrap/`) from deferred feature/route modules (`src/app/deferred/` or `*.lazy.ts`) so the directory topology makes the boot boundary explicit.
* **Layer 2 — AST `no-static-deferred-import` Gate (`MUST`):** When an SPA defines `>= 4` routes, only designated `eagerEntryRoutes` (for example `['home']`) **MAY** use static top-level `import` declarations. Boot paths **MUST NOT** statically import `src/app/deferred/` or `*.lazy.ts`; every non-entry route **MUST** use dynamic `await import(...)` (`() => import('../deferred/settings-view.lazy.js')`).
* **Layer 3 — Post-Build Chunk-Origin Assertion (`MUST`):** Release/build verification **MUST** assert `0` deferred-module markers leak into `dist-lib` or initial entry chunks, replacing brittle per-file `tsconfig.json` `exclude` denylists.
* **Shared-Barrel Coalescing Advisory (`SHOULD`):** When `> 6` dynamic route loaders are registered in a single barrel or route-table file, emit an advisory warning and split or co-locate route loaders by domain feature so one module does not become a monolithic fan-out hub. See the [Route Chunk Granularity Trade-Off Matrix](../../examples/rfc-001-arch-and-types.md#rfc-001-lazy-non-entry-routes) for how too-coarse coalescing and over-fine micro-splitting compare against domain-clustered chunks.

```ts
// Bad: static top-level imports for all 4+ SPA routes (or boot path importing deferred/ directly)
import { HomeView } from './bootstrap/home-view.js';
import { SearchView } from './deferred/search-view.lazy.js';
import { SettingsView } from './deferred/settings-view.lazy.js';
import { ProfileView } from './deferred/profile-view.lazy.js';

// Good: 3-Layer Boot-Tier Boundary — bootstrap/ static, deferred/*.lazy.ts via dynamic import() only
import { HomeView } from './bootstrap/home-view.js';
const routeLoaders = {
  home: async () => HomeView,
  search: () => import('./deferred/search-view.lazy.js'),
  settings: () => import('./deferred/settings-view.lazy.js'),
  profile: () => import('./deferred/profile-view.lazy.js'),
} as const;
```

### 4.18 Zero-Dependency Wave-0 Shared Data Contracts (`MUST` — `RFC-001-ZERO-DEP-SHARED-CONTRACTS`)

**Rule Examples:** [`RFC-001-ZERO-DEP-SHARED-CONTRACTS`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-dep-shared-contracts)

Cross-boundary schemas shared between browser clients, constrained devices, Node services, and serverless functions break or bloat consumers when they transitively import runtime SDKs, DOM globals, or Node built-ins—while copy-pasting interfaces across repositories causes silent wire drift.

* **Zero Runtime Dependency Hull (`MUST`):** A Wave-0 shared contract package **MUST** declare `"dependencies": {}` (or omit `"dependencies"`), set `"sideEffects": false`, and expose type-only or pure constant exports so `import type` compiles to `0` runtime bytes across browser, constrained-device, Node, and serverless runtimes.
* **Strict `isomorphic-pure` Purity (`MUST`):** Modules in a Wave-0 contract package **MUST** contain only TypeScript `interface`, `type` aliases, discriminated unions, and pure `as const` literal tables—never DOM/WebIDL references, `node:*` imports, cloud/IaC SDKs, UI frameworks, or runtime I/O.
* **Explicit Domain-Scoped Subpath `exports` (`MUST`):** Package `exports` **MUST** enumerate explicit domain subpaths (such as `./media`, `./auth`) and **MUST NOT** expose `"./*"` catch-all wildcards.
* **Wave-0 vs. Wave-1+ Separation & Additive Evolution (`MUST`):** Keep wire/domain schemas in Wave-0; place runtime validators, `parse*` codecs, fetchers, and conformance harnesses in Wave-1+ packages. Schema changes **MUST** evolve additively ([`RFC-001-BACKWARDS-COMPAT-ADDITIVE`](./05-checklist-and-anti-patterns.md)).
* **Rule-of-Two Carve-Out (`§4.10`, `MUST`):** Only extract contracts into a dedicated Wave-0 package when a schema crosses a runtime boundary (frontend ↔ backend) or serves `>= 2` independently published consumers.

| Approach | Runtime Overhead | Drift Risk | Dependency Hull | When to Use |
| :--- | :---: | :---: | :---: | :--- |
| **Runtime-Coupled Import** | High (pulls SDK/DOM/Node) | Low | Heavy / transitive | Never for cross-runtime contracts |
| **Cross-Repo Copy-Pasted Clone** | `0` bytes | High (silent drift) | `0` | Never for shared wire/domain types |
| **Wave-0 Zero-Dep Types Package** | `0` bytes (`import type`) | Low (single source) | `0` (`"dependencies": {}`) | Cross-boundary or `>= 2` consumers |

### 4.19 Maximal Universal L0 Port Kernels (No UI Provider Branching & No Adapter Stubs) (`MUST` — `RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL`)

**Rule Examples:** [`RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL`](../../examples/rfc-001-arch-and-types.md#rfc-001-maximal-universal-port-kernel)

Multi-provider systems fail in two opposite ways: a **too-small kernel** omits execution-boundary realities (forcing UI controllers to leak vendor stream indices or branch on `provider === 'server-a'`), while a **bloated union** copies vendor wire fields into shared types or forces adapters to throw `NotImplemented` stubs.

* **Maximal Universal Kernel Span (`MUST`):** Multi-provider domain contracts **MUST** define a minimal, complete L0 port kernel using **opaque string IDs** (`audioTrackId`, `subtitleTrackId: string | null`) and **explicit execution-boundary descriptors** (`switchMode: 'in-band' | 'sidecar' | 'server-renegotiate'`) so every target backend (commercial OTT, local/hosted media servers, and test mocks) is spanned without vendor leakage.
* **Zero UI Provider-Identity Branching (`MUST`):** UI and application-kit layers **MUST** dispatch behavior strictly from capability/execution-boundary descriptors on the kernel contract and **MUST NOT** branch on provider identity (`flavor`, `backendId`, `providerId`) or pass vendor wire indices.
* **Zero Adapter `NotImplemented` Stubs (`MUST`):** Every peer adapter implementing a kernel port **MUST** fulfill the kernel contract cleanly (or gate truly optional domains via explicit capability flags) without throwing `NotImplemented` / `NotSupported` stubs on core port calls.

### 4.20 No-Orphan-Deferred-Module Boundary (`MUST` — `RFC-001-NO-ORPHAN-DEFERRED-MODULE`)

**Rule Examples:** [`RFC-001-NO-ORPHAN-DEFERRED-MODULE`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-orphan-deferred-module)

Boot-tier deferred boundaries (`package.json` `"imports"` `#deferred/*` or `*.lazy.ts`) break down when teams stash dead deferred files in generic `src/app/deferred/` folders or wire them only in unit tests.

* **Live Production Callers Required (`MUST`):** Every boot-tier deferred module (`#deferred/*` or `*.lazy.ts`) **MUST** have at least one live production caller in `src/` (zero production callers or test-only wiring is forbidden).
* **Domain-Owned Module Placement (`MUST`):** Deferred modules **MUST** live in domain-owned modules (such as `src/features/<domain>/*.lazy.ts`) rather than generic `src/app/deferred/` lifecycle buckets. See [No-Orphan-Deferred-Module Examples](../../examples/rfc-001-arch-and-types.md#rfc-001-no-orphan-deferred-module).

### 4.21 Strict Closed-World State & Parameter Types with L0 Runtime Enum-Objects (`MUST` — `RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES`)

**Rule Examples:** [`RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES`](../../examples/rfc-001-arch-and-types.md#rfc-001-strict-closed-param-and-state-types)

Finite domain states and parameters collapse into untyped stringly-typed APIs when authored as wide `string`, widened `'a' | 'b' | string` unions, or `Record<string, unknown>` bags—and compile-time-only `export type` definitions in L0 contract packages force downstream consumers to re-declare raw string literals.

* **No Wide `string` on Finite Domain Fields/Params (`MUST NOT`):** Finite state, lifecycle, and dispatch fields or parameters (`status`, `state`, `phase`, `mode`, `playMethod`, `eventName`, `action`) **MUST NOT** be typed as wide `string`.
* **No Widened String Unions (`MUST NOT`):** Closed domain unions **MUST NOT** include `| string` or `(string & {})` escape hatches that defeat exhaustiveness checking.
* **No Untyped `Record<string, unknown>` on Exported Domain Params (`MUST NOT`):** Exported domain functions **MUST NOT** accept untyped `Record<string, unknown>` where a concrete interface or contract exists.
* **L0 Runtime Enum-Object & Guard Upsert Principle (`MUST`):** L0 contract packages (`@build-once-spa/contracts`, `@openwebclient/data-types`, etc.) **MUST** export tree-shakeable `/*#__PURE__*/ Object.freeze({...} as const)` runtime enum-objects and `is<Domain>` runtime type guards alongside their union types (not compile-time-only `export type`) so downstream packages never re-declare raw literals. See [Strict Closed-World State/Param & L0 Enum-Object Examples](../../examples/rfc-001-arch-and-types.md#rfc-001-strict-closed-param-and-state-types).

```ts
// Bad: wide string, widened union, untyped Record, and type-only L0 export
export type PlayMethod = 'direct' | 'hls' | string;
export function startPlayback(opts: Record<string, unknown>, mode: string): void { /* ... */ }

// Good: L0 frozen enum-object + union + runtime guard + concrete contract
export const PLAY_METHOD = /*#__PURE__*/ Object.freeze({ DIRECT: 'direct', HLS: 'hls' } as const);
export type PlayMethod = (typeof PLAY_METHOD)[keyof typeof PLAY_METHOD];
export const isPlayMethod = (v: unknown): v is PlayMethod =>
  v === PLAY_METHOD.DIRECT || v === PLAY_METHOD.HLS;
export interface StartPlaybackOptions { readonly itemId: string; readonly playMethod: PlayMethod; }
export function startPlayback(opts: StartPlaybackOptions): void { /* ... */ }
```

> **Callsite Semantic Provenance (Non-Normative):** When refactoring call sites to consume closed-world L0 enum-objects, preserve the semantic origin of every value—distinct domain concepts that happen to share a runtime string (such as a route key versus an analytics surface tag) stay bound to their own owning enum-object rather than being aliased to an unrelated constant merely because the literal string matches.

---

## 5. Abstraction Level & Granularity Specification

The difference between **shallow splitting** and **true engineering abstraction** is **cohesion per unit of change**: every file exists for **one axis of variation** and **one unit-test boundary**.

### 5.1 The Four-Tier Module Granularity Table & Two-Threshold Size Policy

**Rule Examples:** [`RFC-001-MODULARITY-CEILING`](../../examples/rfc-001-arch-and-types.md#rfc-001-modularity-ceiling)

Line count is a **cohesion heuristic**, not an end in itself. Artificial micro-splitting ("helper explosion") hurts readability just as much as 800-line spaghetti monoliths. `RFC-001` therefore separates a **soft cohesion target** from a **hard anti-monolith ceiling**:

* **Soft Target (`<= 150 LOC`, `SHOULD`):** Healthy default budget for a single-responsibility module. Crossing `150 LOC` triggers an explicit cohesion check during review (*"Does this file hold two independent axes of variation or two test boundaries?"*)—not an automatic CI failure.
* **Hard Ceiling (`<= 250 LOC`, `MUST`):** Non-test modules **MUST NOT** exceed `250 LOC` unless explicitly exempted for generated schemas or static lookup tables. Cohesive single-responsibility modules (e.g., an AWS CDK stack, protocol state machine, or parser) **MAY** occupy `151–250 LOC` when splitting would sever tightly coupled invariants.
* **Non-Negotiable Structural Invariants (`MUST`):** Regardless of line count, every module **MUST** enforce at most one exported class per file, zero junk-drawer `*Utils` monoliths, unidirectional tier imports ([Section 4.2 — Unidirectional Dependency Rule](#42-unidirectional-dependency-rule-must)), and semantic paragraphing ([Chapter 03: Section 7.5 — Semantic Readability](./03-readability-and-conventions.md#75-semantic-readability-statement-ordering--object-contract-documentation-must--should)).

| Tier | Module Archetype | Soft Target (`SHOULD`) | Hard Ceiling (`MUST`) | Responsibility Rule | Testability Requirement |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **T1** | **Atomic Pure Function / Predicate / Parser** | `5–45 LOC` | `120 LOC` | One pure transformation, validator, or boolean predicate (`getIsTizenUserAgent`, `getBaseName`, `getScreenSize`, `markCorruptVideos`). | 100% deterministic unit test; zero DOM/network mocks unless probing host globals. |
| **T2** | **Behavioral Hook / Reactive Controller / Watcher** | `20–90 LOC` | `180 LOC` | One discrete reactive workflow (`useGetSkipEvents`, `useLoadPlayhead`, `createPlayheadController`, `watchThenGetEpisodeVideos`). | 1:1 co-located unit test covering loading (`undefined`), disabled/empty, happy path, and error (`null`) matrix. |
| **T3** | **Capability Context / Domain Service / Slice** | `30–140 LOC` | `250 LOC` | Client: declarative assembly of T1 probes into a typed contract (`getDeviceContext`, `deviceInfoSlice`). Backend: cohesive domain service class owning storage + upstream retry/remediation (`AuthService`, `RichPresenceService`). | Unit test verifying contract invariants, fallback spread, retry ceilings, and error classifications. |
| **T4** | **Staged Gate / Thin Controller / Router / CDK Stack** | `15–150 LOC` | `250 LOC` | **Client Gates & Views**: enforce one readiness invariant or wire buses/hooks/slots. **Backend Router & Controllers / IaC**: compose middleware/resources, validate input, delegate to ONE service method, map errors to response envelopes. | Gate tests (unready vs. ready); controller/IaC tests covering validation, happy path, IAM/resource invariants, and error mapping. |

### 5.2 Granular Decomposition Rules (`MUST` / `SHOULD`)

1. **No Junk-Drawer `*Utils.ts` Monoliths (`MUST NOT` — [`RFC-001-NO-CYCLES`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-cycles)):**
   * **Anti-Pattern:** A single `deviceDetectionUtils.ts` combining user-agent regexes, vendor API checks, hardware queries, and fallback logic for 5 platforms.
   * **Spec:** Decompose by **signal source** inside a dedicated directory:
     ```text
     supportedDevices/<platform>/deviceDetection/
       ├── index.ts          # Compositional boolean predicate combining signals (~10–20 LOC)
       ├── userAgent.ts      # Pure UA token predicates referencing centralized enums (~10–20 LOC)
       ├── deviceAPI.ts      # Pure runtime vendor-API presence checks (~3–15 LOC)
       └── deviceHardware.ts # Optional async hardware/SDK capability probes
     ```
2. **One Capability Probe = One File (`SHOULD` — [`RFC-001-NO-SIBLING-SHIMS`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-sibling-shims)):**
   * Inside `supportedDevices/<platform>/`, each non-trivial capability (`getAdsConfig`, `getAuthDeviceID`, `getIsTTSEnabled`, `getScreenSize`, `getModelDetails`, `exitAppCallback`, `speakUsingTTS`, `load<Platform>Scripts`) **SHOULD** reside in its own atomic file so `getDeviceContext` reads like a scannable declarative manifest.
3. **Single-Responsibility Composition Wrappers (`MUST` — [`RFC-001-ONE-CLASS-PER-FILE`](../../examples/rfc-001-arch-and-types.md#rfc-001-one-class-per-file)):**
   * Every bootstrap stage or provider boundary **MUST** earn its own dedicated file whose name states its exact job (`MountApp`, `InitStoreFocusApp`, `InitDeviceInfo`, `InitDeviceInfoDependentModules`, `AppRouter`, `RouteSwitch`).
4. **Magic Strings & Numbers Prohibited (`MUST NOT`):**
   * User-agent tokens, storage keys, error codes, upstream retry/corrupt status code lists, sort-key prefixes, route prefixes, DRM system names, and fallback sentinels (`NOT_SET_CONSTANT`, `DEFAULT_DEVICE_TYPE`) **MUST** live in `enums.*`, `constants/*`, or named readonly class/module constants.

### 5.3 Higher-Order Parametric Factories with Greppable Symbol Comments (`SHOULD`)

**Rule Examples:** [`RFC-001-PARAMETRIC-FACTORIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-parametric-factories)

When identical domain accessors or transformations repeat across symmetrical state slots (e.g., `currentEpisode*` and `nextEpisode*`):
* **MUST NOT** copy-paste 15 near-identical getters or selectors per slot.
* **SHOULD** write ONE parametric factory (`createEpisodeGetters(slotName = 'currentEpisode')`) that generates the computed keys—**AND MUST place explicit greppable comments above each computed key** so static search (`grep` / IDE global find) continues to locate every generated symbol:
  ```ts
  // currentEpisodeName
  // nextEpisodeName
  [`${episodeToGet}Name`]: function (state, getters, rootState, rootGetters): string {
    ...
  },
  ```

---

### 5.4 Arrow-First Functions, Explicit Structural Exceptions & Continuous Filter Domain (`SHOULD` — `RFC-001-PREFER-ARROW-FUNCTIONS`)

**Rule Examples:** [`RFC-001-PREFER-ARROW-FUNCTIONS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-prefer-arrow-functions)

Standard `function` declarations/expressions bind `this` dynamically at the call site, expose implicit `arguments`, can be called with `new`, and hoist out of source order—making execution depend on *how* a helper is invoked instead of solely its lexical inputs. Defaulting to lexical arrow functions (`const fn = (...) => ...`) eliminates dynamic `this` binding, reinforces `Section 7.5` causal ordering (temporal dead zone), and preserves stack-trace `.name` inference via `const` bindings.

1. **Recommended Syntax (`SHOULD`):** Prefer lexical arrow functions (`const name = (...) => ...` and `export const name = (...) => ...`) for pure functions, callbacks, services, selectors, and helpers.
2. **Explicit Structural Exceptions (`allowedCases` — `MUST` preserve when opted in):** Standard `function` / method syntax **MUST** stay permitted for:
   * `classMethods` (prototype sharing instead of per-instance closures — critical for Smart TV / Web Component memory budgets),
   * `generators` (`function*` and `async function*`),
   * `overloads` (TypeScript multi-signature function overload declarations),
   * `assertsPredicates` (`asserts x is T` assertion signatures),
   * `explicitThisParam` (functions declaring an explicit TypeScript `this:` parameter),
   * `legacyCompatGlobs` (configured ES2017 / legacy host compatibility shims).
3. **Continuous Filter Domain (`strictness: 0.0 -> 1.0`):** Rather than an all-or-nothing toggle, automated AST lint maps a continuous `[0, 1]` strictness parameter (backed by `createContinuousQuantizer`) onto cumulative enforcement tiers paired with `scope: 'changed-lines' | 'new-files' | 'all'`:
   * `0.00` (Advisory telemetry only), `0.25` (Ban inline `FunctionExpression` callbacks), `0.50` (`+` internal helper `FunctionDeclaration`s), `0.75` (`+` exported `FunctionDeclaration`s outside `allowedCases`), `1.00` (`+` require inline `rfc-allow` justification even on `explicitThisParam`).

---

## 9. Build-Once, Environment-Agnostic & Operational Invariants

1. **Zero Compile-Time Environment or Path Lock-In (`MUST`):**
   * SPAs and client libraries **MUST** build once into an environment-agnostic artifact and resolve host-to-environment config (`window.location.host` → runtime `mapConfig`), base paths, public asset URLs, and feature flags dynamically at runtime.
   * **HTML Preload Scanner Invariant (`MUST`):** Entry HTML shells deployed under dynamic subpaths (`/previews/pr-142/items/123`) **MUST NOT** rely on static relative `<script src="./entry.js">` tags that race ahead of inline `<base href>` injection; entry scripts and vendor bundles **MUST** load through a runtime base-path asset resolver helper.
2. **Delegation Over Re-Implementation (`MUST`):**
   * Composer apps and component libraries **MUST** consume shared platform/infrastructure packages (runtime base-path resolver, bundler adapter, IaC hosting construct, deploy/quality CLI) directly and **MUST NOT** fork or duplicate base-path math, hosting definitions, or CI quality contracts locally.
3. **Staged Bootstrap Gate Ordering (`MUST`):**
   * Application startup **MUST** progress through strict ordered gates:
     1. Polyfills & synchronous global handlers (`API`, crash/error handlers, telemetry boot),
     2. External scripts & runtime host/env config (`MountApp`),
     3. Store, Focus Engine, Plugin Registration, Router & Config providers (`InitStoreFocusApp`),
     4. Device/Platform capability detection & vendor script loading (`InitDeviceInfo`),
     5. Device-dependent modules (`Analytics`, `NetworkDetector`, `SystemUI`, `AppRouter`, `OnScreenKeyboard`) (`InitDeviceInfoDependentModules`).
   * No downstream stage **MAY** mount before its upstream readiness predicate is satisfied.
4. **Intra-App SPA Navigation vs. Cross-App Hard Navigation & Visibility Lifecycle (`SHOULD` — Tier 2 Soft Heuristic):**
   * Intra-app route transitions **SHOULD** use client-side SPA/hash routing to avoid full-document reload latency and state loss on Smart TVs; hard document navigation (`window.location.assign` / `replace`) **SHOULD** be reserved strictly for cross-app or cross-origin exits.
   * App resume and `visibilitychange` lifecycle hooks **MUST** guard fallback redirects safely with idempotent teardown so backgrounding/resuming a TV app never traps users in navigation loops.

---

## Where to Go Next

- **See Also (Non-Normative):** [**🧭 Unit of Abstraction & Boundary of Control (L1–L5) →**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md)
- **Progress:** **Chapter 1 of 5 complete** (Isolation, Granularity & Build-Once Runtime).
- **Navigation:** [**← Back to RFC-001 Overview**](./README.md) &nbsp;·&nbsp; [**01b Graph & Boundaries (Advisory) →**](./01b-graph-simplification-and-package-boundaries.md) &nbsp;·&nbsp; [**Next: Chapter 02 — DI, Capability Contracts & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**Skip to PR Checklist (Ch. 05) →**](./05-checklist-and-anti-patterns.md)
