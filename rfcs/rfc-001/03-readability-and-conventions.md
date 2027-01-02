<div align="center">

# RFC-001 / Chapter 03: Topologies, Naming, Semantic Readability (Section 7.5) & Defensive Control Flow

**Sections 7 and 8 — Canonical slice layouts, causal statement order, contract JSDoc, tri-state async, and 5-tier error taxonomy.**

![RFC-001 v2.13](https://img.shields.io/badge/RFC--001-v2.13%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-03%20Readability-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

## 7. Canonical File Topologies, Naming & Barrel Specification

### 7.1 Canonical Directory Topologies (`SHOULD`, Boundary Isolation `MUST`)

**Rule Examples:** [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](../../examples/rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

Full domain slices and backend services **SHOULD** follow the canonical directory layouts below; small single-purpose packages **MAY** flatten unused subdirectories provided layer isolation, explicit barrel `index.ts` exports, and zero junk-drawer `*Utils` monoliths (**`MUST`**) are preserved.

#### Nested `package.json`, Filesystem-to-Package Bijection & Domain Documentation Boundary (`MUST` / `SHOULD`)
* **Filesystem-to-Package Bijection (`SHOULD` — Tier 2 Soft Heuristic; `MUST` for Multi-Package npm Repos):** Multi-package repositories publishing granular npm packages **MUST** mirror their exact published package graph directly on the filesystem via real npm workspaces (`packages/<pkg-dir>/package.json` + `packages/<pkg-dir>/src/`) rather than projecting virtual packages from a flat `src/` tree via build-time file-slicing or regex import-rewriting scripts. Every file path (e.g., `packages/ui-catalog/src/account/SbcAuthGate.ts`) then immediately declares its owning atomic package (`@openwebclient/ui-catalog`), enables native TypeScript dependency-boundary enforcement, and eliminates brittle source-map rewriting.
* **True Publishable Package Roots (`MUST`):** Place a standalone `package.json`, `tsconfig.json`, and `README.md` at each workspace package root under `packages/<pkg>/`, and keep root `src/` (if retained for umbrella backward compatibility) strictly as thin re-export barrels.
* **Import Depth & Subpath Boundary (`SHOULD` — `RFC-001-SUBPATH-ABSOLUTE-IMPORTS`, `MUST` — `RFC-001-GRANULAR-SUBPATH-IMPORTS`):** Allow `./` and single-level `../` (`maxRelativeDepth: 1`), flag `../../` or deeper traversals, standardize cross-layer imports on Node `package.json` `"imports"` (`#<layer>/...`) and narrowest `@scope/pkg/<subpath>` exports, forbid compiler-only `tsconfig.json` `paths`/`baseUrl`, and uphold `dist-legacy/` browser/npm compatibility per [Section 7.6](#76-module-import-specifier-policy-must--should).

#### Feature / Domain-Level Type Modules (`types.ts` / `types/`) (`SHOULD`, Leaf Purity & Mutual Exclusion `MUST` — `RFC-001-DOMAIN-TYPE-MODULES`)

**Rule Examples:** [`RFC-001-DOMAIN-TYPE-MODULES`](../../examples/rfc-001-readability-and-gates.md#rfc-001-domain-type-modules)

* **Conditional Promotion Ladder (`SHOULD`):** Organize TypeScript domain interfaces and discriminated unions at any feature, slice, or layer folder level using three graduated tiers instead of ad-hoc `*Types.ts` filenames (e.g., `fooTypes.ts`):
  1. **Inline (`0` shared exported types):** Pure styling, static presets, or a single private file-local helper type stay inline — never create empty boilerplate `types.ts` files.
  2. **Single `<folder>/types.ts` (`<= 150 LOC`):** When a folder defines shared or exported domain contracts (e.g., consumed by `>= 2` sibling modules or part of its public barrel contract), declare them in `<folder>/types.ts` and re-export them from `<folder>/index.ts` (`export type { ... } from './types.ts';`).
  3. **Domain `<folder>/types/` Directory (`> 150 LOC`):** When contracts outgrow `150` LOC or span distinct sub-domains, promote to `<folder>/types/<domain>.ts` + `<folder>/types/index.ts`, re-exported via parent `<folder>/index.ts`, and delete `<folder>/types.ts`.
* **Mutual Exclusion (`MUST`):** Never keep both `<folder>/types.ts` and `<folder>/types/` in the same directory (`RFC-001-NO-SIBLING-SHIMS`).
* **Leaf-Only Purity (`MUST`):** `types.ts` and `types/*.ts` **MUST** contain only `type`, `interface`, and `import type` declarations — zero runtime functions, executable constants, classes, or side effects — preventing circular runtime initialization and guaranteeing zero bundle overhead.

#### A. Client Vertical-Slice / Feature Package Topology
```text
<FeatureOrDomainSlice>/
├── index.ts                     # Public barrel or self-registering plugin factory (explicit exports)
├── package.json                 # Package boundary & explicit dependency manifest
├── types/                       # (or types.ts <= 150 LOC; also at nested feature/layer folders declaring shared types)
├── enums.ts                     # Closed string/numeric enums (zero magic strings)
├── constants/                   # Immutable presets, defaults, keys, API URLs, capability profiles
├── state/                       # Initial state & safe no-op capability defaults
├── actions/                     # Async commands/thunks + explicit pending/fulfilled/rejected transitions
├── reducers/ (or mutations/)    # Pure synchronous state transitions
├── slice/                       # Declarative slice assembly (~10–25 LOC) + pure slice utils
├── selectors/ (or getters/)     # Atomic named selectors / parametric getter factories
├── watchers/                    # Named reactive state-graph orchestrators (install + destroy handles)
├── hooks/ (or controllers/)     # One file per behavioral hook/controller + co-located __tests__/
├── api/                         # Pure HTTP/transport calls separated from state actions
├── supportedDevices/            # (Platform slice only) default/ + <platform>/ mirror topology
│   ├── contextGetters.ts
│   ├── getCurrentDeviceContext.ts
│   ├── default/
│   └── <platform>/
│       ├── index.ts
│       ├── getDeviceContext.ts
│       ├── deviceDetection/{index,userAgent,deviceAPI}.ts
│       ├── get<Capability>.ts
│       ├── hooks/ (or controllers/)
│       ├── uiComponents/
│       └── __tests__/
├── uiComponents/ (or views/)    # Bounded UI components + 1:1 __tests__/
├── utils/                       # Pure T1 functions + 1:1 __tests__/
└── __fixtures__/                # Reusable mockFactory<T> builders exported for downstream tests
```

#### B. Backend Microservice Topology
```text
<DomainService>/
├── open-api.yaml                # Contract-first HTTP API specification
├── serverless.yaml (or infra/)  # Infrastructure-as-code (functions, streams, topics, tables)
├── config/                      # Stage-scoped declarative config (zero hardcoded secrets)
├── src/
│   ├── router/index.ts          # Pure middleware-to-controller composition
│   ├── middleware/              # Cross-cutting middleware (injectDependencies, auth, cors)
│   ├── lib/                     # Dependency wiring adapters (setupDependencies)
│   ├── controllers/
│   │   ├── constants/index.ts   # createSuccessfulResponse / createFailedResponse envelopes
│   │   ├── apis/                # Thin HTTP controllers (validate -> delegate -> map status)
│   │   └── streamEvents/        # Thin async Stream / SNS / SQS controllers
│   ├── services/                # index.ts (createServices factory) + Domain Service classes
│   ├── types/                   # dependencies.ts, event.ts, config.ts, errors.ts
│   ├── utils/                   # Pure stream/buffer/compression/formatting helpers
│   ├── __mocks__/               # Shared SDK & HTTP client test doubles (aws-sdk, axios)
│   └── __tests__/unit/          # Mirroring controllers/, services/, utils/ 1:1
```

#### 7.1.1 Browser SPA Application `src/` Topology (`RFC-001-SPA-SRC-TOPOLOGY` / `RFC-001-SPA-LAYER-BOUNDARIES`)

**Rule Examples:** [`RFC-001-SPA-SRC-TOPOLOGY`](../../examples/rfc-001-readability-and-gates.md#rfc-001-spa-src-topology) · [`RFC-001-SPA-LAYER-BOUNDARIES`](../../examples/rfc-001-readability-and-gates.md#rfc-001-spa-layer-boundaries)

**Problem & Intuition:** Browser SPAs that grow organically accumulate competing homes for the same responsibilities—bootstrap and shell code at the root, binders split between `views/` and `controllers/`, renderers in both `components/` and `views/`, and ad-hoc domain folders. A contributor has to guess where new code belongs, one feature change sprawls across global layers, and cycles or accidental cross-feature coupling creep in. This topology keeps the number of top-level choices small enough to answer four placement questions in order: boot/shell → `app/`; screen/URL → `routes/`; domain behavior → `features/<domain>/`; shared UI or kernel → `components/` or `shared/`. Every layer is optional until needed—never create empty boilerplate folders, and small single-screen apps use only `app/`, one `routes/` screen, the one or two real `features/`, and `shared/`.

**Canonical Tree (`RFC-001-SPA-SRC-TOPOLOGY`):**

```text
<app>/src/
├── index.ts                 # public barrel — explicit exports only
├── main.ts                  # thin browser bootstrap (imports app/; test-exempt)
├── app/                     # composition root & app shell
│   ├── app.ts               # mount/create app, providers, dependency wiring
│   ├── appRender.ts         # root shell render (if string-rendered SPA)
│   ├── appHelpers.ts
│   ├── routes.ts            # URL → route table (or app/router.ts)
│   ├── router/              # optional history/route matcher helpers
│   ├── controllers/         # app-wide shell bindings only (e.g. global event delegates)
│   ├── theme/               # theme + display-matrix bridge glue (optional)
│   └── __tests__/
├── routes/                  # one folder per route/screen; thin composition layer
│   └── <route-name>/        # e.g. routes/home/, routes/systems/, routes/details/
│       ├── index.ts         # route barrel
│       ├── <name>View.ts    # screen renderer/view (or render<Name>.ts)
│       ├── <name>Controller.ts  # route-specific DOM bindings (only if needed)
│       └── __tests__/
├── features/<domain>/       # vertical domain slices; self-contained
│   ├── index.ts             # public façade (only entry other layers may import)
│   ├── components/          # feature UI/rendering (optional)
│   ├── controllers/         # feature binders/commands/keyboard/input (optional)
│   ├── state/               # slice/store/reducers/actions/selectors (optional)
│   ├── api/                 # feature transport/probes/clients (optional)
│   ├── data/                # feature static datasets/catalogs/copy (optional)
│   ├── types.ts | types/    # leaf-only contracts (RFC-001-DOMAIN-TYPE-MODULES)
│   ├── styles/              # feature-specific style modules (optional)
│   └── __tests__/
├── components/              # reusable app-wide presentational UI/render helpers (domain-agnostic)
├── shared/                  # cross-cutting kernel — imports external packages/built-ins only
│   ├── api/                 # generic HTTP/transport/probe clients
│   ├── state/               # optional shared store/selectors (device/theme/session/notifications)
│   ├── platform/            # browser/device/storage/media capability adapters
│   ├── config/              # explicit defaults, feature flags, specs
│   ├── data/                # global static catalogs/glossaries/presets
│   ├── styles/              # design tokens + global/base CSS-in-TS modules
│   ├── types.ts | types/    # leaf-only contracts (RFC-001-DOMAIN-TYPE-MODULES)
│   ├── utils/               # pure helpers
│   └── __tests__/
├── assets/                  # optional static app assets (artwork, fonts, icons)
├── __tests__/               # cross-layer integration/contract tests only
└── __fixtures__/            # shared test fixtures only
```

**Layer Responsibilities & Placement Decision Tree:**

| Layer / File | Owns | May Import |
| :--- | :--- | :--- |
| `app/` | Composition root, shell render, providers/wiring, URL→route table, app-wide bindings/theme bridge | `routes/`, `features/`, `components/`, `shared/` |
| `routes/<route-name>/` | One screen/URL: route view, route-specific controller, route tests | `features/`, `components/`, `shared/` (never sibling routes) |
| `features/<domain>/` | Self-contained domain UI, state, controllers, API, data, types, styles + `index.ts` façade | `components/`, `shared/` (never another feature's internals) |
| `components/` | Reusable presentational UI/render helpers with zero domain knowledge | `shared/` |
| `shared/` | Cross-cutting kernel (`api`, `state`, `platform`, `config`, `data`, `styles`, `types`, `utils`) | External packages/built-ins only |
| `main.ts` | Thin browser bootstrap; build/HTML entry configs point here | `app/` only |
| `index.ts` | Public barrel; explicit re-exports only | Nothing executable |
| `assets/`, `__tests__/`, `__fixtures__/` | Optional static assets, cross-layer integration/contract tests, shared test fixtures | Per their test/asset role |

```text
New code?
├─ Bootstraps/mounts the app or wires shell/routes/providers? → app/
├─ Renders a URL/screen and composes features?                → routes/<route-name>/
├─ Owns domain behavior/state/UI for one business capability? → features/<domain>/
├─ Reusable presentational UI with zero domain knowledge?     → components/
└─ Cross-cutting transport/platform/config/data/styles/types/utils? → shared/<layer>/
```

**Placement, Naming & Import Rules (`MUST` for the closed allowlist, entries, barrels and one-way imports; `SHOULD` for internal file naming):**
- **Closed Top-Level Allowlist:** Direct children of a configured SPA `src/` root are only `app/`, `routes/`, `features/`, `components/`, `shared/`, optional `assets/`, `__tests__/`, `__fixtures__/`, plus root files `index.ts` and `main.ts`. No other root files or ad-hoc directories.
- **Single Entry + Barrel:** `src/main.ts` is browser bootstrap only (mounts `app/`); `src/index.ts` is the public barrel; build/HTML entry configs point at `main.ts`.
- **One Screen Per Route Folder:** `routes/<route-name>/` owns that screen's view, route-specific controller (only if needed), and tests; route folders do not import sibling route folders. Route and feature folders are kebab-case; files use camelCase/PascalCase per [Section 7.2 — Naming Grammar](#72-naming-grammar-must-for-boundaries-should-for-internal-helpers).
- **Feature Façade:** Every `features/<domain>/` has `index.ts`; other layers import only via that façade (no deep paths into another feature). Feature internals reuse the same sublayer names (`components/`, `controllers/`, `state/`, `api/`, `data/`, `types.ts` or `types/`, `styles/`).
- **Dependency Direction (`RFC-001-SPA-LAYER-BOUNDARIES`):** `app/** → routes/** → features/** → components/** → shared/**`; lower layers never import higher ones; `features` never import each other's internals (cross-feature composition happens in `routes/` or `app/`); `shared` imports only external packages/built-ins (and its own submodules); `main.ts → app/` only; `index.ts` re-exports only. Import specifiers follow [Section 7.6 — Module Import Specifier Policy](#76-module-import-specifier-policy-must--should).
- **Colocation & Types:** 1:1 mirrored unit tests `<dir>/__tests__/<name>.test.ts` stay next to their modules; barrels (`index.ts`) exist in every non-root TS directory; no sibling shims (`RFC-001-NO-SIBLING-SHIMS` unchanged); shared contracts use the leaf-only `types.ts` / `types/` ladder in [Section 7.1 — Feature / Domain-Level Type Modules](#feature--domain-level-type-modules-typests--types-should-leaf-purity--mutual-exclusion-must--rfc-001-domain-type-modules).
- **Naming Grammar:** Retention of existing [Section 7.2](#72-naming-grammar-must-for-boundaries-should-for-internal-helpers) verbs—`create*` factories, `select*` selectors, `bind*`/`*Controller` controllers, `render*`/`*View` view/render modules, `*Data`/`*Styles` pure catalogs.

**Opt-In Enforcement & Migration Policy (`RFC-001-SPA-SRC-TOPOLOGY` `MUST` / `RFC-001-SPA-LAYER-BOUNDARIES` `SHOULD`):**
- **Config Contract:** Mechanical lint is opt-in through `lint.structure.spaSrcTopology` on `@build-once-spa/governance`: `mode: 'off' | 'audit' | 'enforce'` (default `'off'`), `roots` (default `['src']`), `allowedRootDirs` (default `['app', 'routes', 'features', 'components', 'shared', 'assets', '__tests__', '__fixtures__']`), and `allowedRootFiles` (default `['index.ts', 'main.ts']`).
- **Mode Semantics:** `off` keeps non-opted repositories green; `audit` reports findings without failing `lint`/`quality:check` for migration PRs; `enforce` exits non-zero with deterministic `file:line` findings carrying the rule IDs. `RFC-001-SPA-SRC-TOPOLOGY` (`MUST`, engine `ast`, `astRule: spa-src-topology`) validates the closed top-level allowlist, `index.ts` + `main.ts` presence, and per-route/per-feature `index.ts` barrels; `RFC-001-SPA-LAYER-BOUNDARIES` (`SHOULD`, engine `ast`, `astRule: spa-layer-boundaries`) validates the one-way import matrix, route isolation, and feature façade imports. Mirrored tests and barrel boundaries delegate to existing `RFC-001-GRANULAR-COLOCATED-UNIT-TESTS` and `RFC-001-NO-INTERNAL-BARRELS` checks.
- **Adoption & Exceptions:** Adopt in slices—enable `audit`, relocate files, then switch to `enforce` once findings reach zero—preserving existing route URLs, exports, tests, build targets, and visuals (pure source-tree relocation, never behavior redesign). Narrow documented exceptions live in `allowedRootDirs`/`allowedRootFiles` or a `rfc-allow` annotation tied to a linked sunset issue. This policy applies only to opted-in browser SPA roots, not backend services or non-SPA packages, and adds no framework/builder/runtime dependency.

### 7.2 Naming Grammar (`MUST` for Boundaries, `SHOULD` for Internal Helpers)

**Rule Examples:** [`RFC-001-NAMING-GRAMMAR`](../../examples/rfc-001-readability-and-gates.md#rfc-001-naming-grammar)

Architectural boundary symbols (`select*`, `is*`/`getIs*`, `mock*`, `create*` factories) **MUST** follow the naming grammar below; internal stylistic verb prefixes (`watchThen*`, `initDeps*`) **SHOULD** follow it where they improve scanability without pedantic verbosity:

| Symbol Kind | Required Naming Pattern | Examples |
| :--- | :--- | :--- |
| **Pure getter / probe** | `get<Noun>` | `getBaseName`, `getScreenSize`, `getAdsConfig`, `getCurrentDeviceContext` |
| **Pure boolean predicate** | `getIs<Condition>` or `is<Condition>` | `getIsTizenUserAgent`, `getIsSamsungTVDevice`, `isCorruptTokenError`, `isOnScreenKeyboardEnabled` |
| **State selector** | `select<FieldOrDerived>` | `selectDeviceContext`, `selectVideoCapabilityProfile`, `selectIsFetchDeviceInfoDone` |
| **Parametric factory** | `create<Domain><Kind>` | `createEpisodeGetters`, `createActions`, `createServices`, `createSuccessfulResponse`, `createFailedResponse` |
| **Reactive hook (React/Vue)** | `use<VerbOrNoun>` | `useGetSkipEvents`, `useLoadPlayhead`, `useAudioIsPremiumOrUnavailable`, `useScreensaverCallback` |
| **Plain-JS reactive controller** | `create<Domain>Controller` | `createPlayheadController`, `createSkipEventsController`, `createMediaBackendAdapter` |
| **Named watcher & validator** | `watchThen<Action>` / `<step>RequiredStateValidate` | `watchThenGetCurrentEpisodeVideos`, `continueWatchingRequiredStateValidate` |
| **Async initializer / loader** | `init<Target>` / `load<Target>` / `setup<Target>` | `initDepsFetchDeviceInfo`, `loadTizenScripts`, `setupDependencies`, `setupUncaughtErrorHandler` |
| **Client bootstrap gate / view** | `<StageVerb><ExactResponsibility>` / `<Domain>View` | `MountApp`, `InitStoreFocusApp`, `InitDeviceInfo`, `InitDeviceInfoDependentModules`, `TVVideoPlayerView` |
| **Backend handler / controller / service** | `<action>Handler` / `<action>Controller` / `<Domain>Service` | `setRichPresenceHandler`, `setRichPresenceController`, `RichPresenceService`, `AuthService` |
| **Test fixtures & SUT** | `mock<DomainType>` / `sut` | `mockDeviceContext`, `mockPlayerContent`, `let sut;` |
| **Constant / preset / code list** | `UPPER_SNAKE_CASE` | `DEFAULT_VIDEO_CAPABILITY_PROFILE`, `DEVICE_CONTEXT_GETTERS`, `CORRUPT_TOKEN_CODES`, `ROUTE_CATEGORIES` |

### 7.3 Atomic Selector Boundary (`MUST`)

**Rule Examples:** [`RFC-001-SELECTOR-ONLY-STATE`](../../examples/rfc-001-arch-and-types.md#rfc-001-selector-only-state)

* Consumers **MUST NOT** traverse nested state trees (`state.deviceInfo.deviceContext.isTTSEnabled`).
* Every slice **MUST** expose atomic named selectors (`selectIsTTSEnabled`, `selectVideoCapabilityProfile`, `selectIsFetchDeviceInfoDone`) composed cleanly from root slice selectors.
* Derived readiness predicates (`status !== Status.IDLE && status !== Status.LOADING`) **MUST** live in `selectors/` (or `getters/`), never duplicated in views.

### 7.4 Backwards Compatibility, Additive Evolution & Deprecation Discipline (`MUST` / `SHOULD`)

**Rule Examples:** [`RFC-001-BACKWARDS-COMPAT-ADDITIVE`](../../examples/rfc-001-readability-and-gates.md#rfc-001-backwards-compat-additive)

**Problem & Intuition:** Silent breaking changes across shared packages, design tokens, CLI flags, URL query parameters, or wire envelopes cascade across downstream apps and bookmarks—turning a 10-minute library tweak into hours of multi-repo fire-fighting. Conversely, marking internal or pre-`1.0` exports `@deprecated` while the repository's own source files continue importing them ("zombie deprecations") creates permanent dead weight without a migration path.

Across **public APIs, npm package exports, CLI flags, CSS custom properties (`var(--token, fallback)`), URL query parameters, config schemas, and wire contracts**, changes **MUST** obey the following deprecation and additive-evolution contract (`RFC-001-BACKWARDS-COMPAT-ADDITIVE`):

1. **Additive-In-Place First (`SHOULD`):** Do not deprecate an API when an additive backwards-compatible change (optional field, default parameter, function overload, delegating wrapper, or CSS fallback `var(--sbc-surface-card, #14161f)`) resolves the need without breaking callers.
2. **Zero In-Repo Self-Consumption (`MUST` — AST-Enforced):** A repository **MUST NOT** mark an export `@deprecated` while its own non-test source files still import it. Migrate all in-repo callers to the replacement in the same PR so `@deprecated` shims exist strictly for external downstream consumers.
3. **Structured `@deprecated` Sunset Contract (`MUST` — AST-Enforced):** Every external `@deprecated` shim **MUST** declare both:
   - a concrete backwards-compatible replacement (`Use <Replacement> instead`), and
   - a finite sunset bound (`sunset: <semver|YYYY-MM-DD>` or `tracking: #<issue>`), failing CI once the bound expires.
   Revisit open shims during [RFC-004 Section 4.5 — Goodhart's Law Invariant Audits](../rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should) and delete them once downstream consumers migrate.
4. **Explicit Breaking-Change Protocol (`SHOULD`):** When a breaking change is genuinely justified (security fix, architectural simplification, or executing a planned shim sunset), ship all three together:
   - **Explicit notice** in the PR summary, `CHANGELOG.md`, and affected package `README.md` Data Contract;
   - **Migration path / shim** (codemod, dual-accept parser, or clear before/after snippet) where appropriate; and
   - **SemVer alignment** (major bump `>= 1.0.0`, or explicit minor breaking note on `0.x` packages) propagated across downstream consumers per [Section 10.11 — Six-Class Ecosystem Propagation Matrix](./04b-ci-pipelines-and-scorecard.md#1011-six-class-ecosystem-propagation-matrix-should--tier-2-soft-heuristic).

> **Where *Not* to Over-Shim:** Private internal module helpers (non-exported), unreleased feature branches, and `< 2 week` throwaway prototypes do **not** require deprecation shims—delete dead internal code cleanly rather than accumulating unnecessary compatibility layers.

### 7.5 Semantic Readability, Statement Ordering & Object Contract Documentation (`MUST` / `SHOULD`)

**Rule Examples:** [`RFC-001-SEMANTIC-READABILITY`](../../examples/rfc-001-readability-and-gates.md#rfc-001-semantic-readability)

Mechanical formatters preserve token hygiene, not cognitive flow. To prevent both dense "walls of code" and subjective PR style bikeshedding, this specification separates **bot-enforced objective floors (`MUST`)** from **collaborative readability guidance (`SHOULD`)**:

#### A. Canonical Top-Down Module Section Order (`SHOULD`)
Every non-barrel source module **SHOULD** read predictably from external dependencies and domain contracts down to implementation:
1. **Imports** (external packages → internal modules → `import type` declarations).
2. **Module constants & named parameters** (eliminating inline magic numbers such as scoring weights or retry caps).
3. **Exported domain types, interfaces & contracts** (annotated with intent-level JSDoc).
4. **Internal types & narrow pure helpers** (small single-purpose T1 predicates/normalizers).
5. **Exported public functions, factories, or class** (at most one exported class per file).

#### B. Causal Statement Order (`MUST`) & Vertical Paragraphing (`SHOULD`)
Treat every function body like short technical prose made of distinct logical paragraphs separated by a single blank line:
1. **Fail-Fast Guards First (`MUST`):** Check preconditions and early returns **before** allocating accumulators, mutating state, or computing derived intermediates (`if (!input || input.disabled) return [];` comes *before* `const results = [];`).
2. **Phase-Separated Paragraphs (`SHOULD`):** Separate distinct cognitive phases with one blank line:
   * **Phase 1 — Preconditions / Guards** (validation, early returns)
   * *(blank line)*
   * **Phase 2 — Input Normalization & Local Setup** (defaults, destructuring, accumulators)
   * *(blank line)*
   * **Phase 3 — Core Computation / Branching** (inside multi-step loops, separate candidate filtering, geometry/derivation, and scoring/commit)
   * *(blank line)*
   * **Phase 4 — Side Effects / State Commit & Final Return**
3. **Dense-Block Ceiling (`MUST` / `SHOULD`):**
   * Any unbroken run of **`>= 10` consecutive executable statements** without a blank line **SHOULD** be broken into semantic paragraphs or extracted into a T1 helper.
   * Automated AST linters **MUST** enforce an objective ceiling of **`>= 12` consecutive executable statements** inside a function/loop block (ignoring pure declarative object/array/template literals) so walls of code are caught mechanically before human review.

#### C. Intent-Driven Object & Contract Comments (`MUST` / `MUST NOT`)
* **Exported Domain Objects & Contracts (`MUST` / `SHOULD`):** Every exported `interface`, exported object-shape `type`, and public configuration/schema object constant **MUST** carry a concise 1–3 line JSDoc (`/** ... */`) explaining **what boundary or domain concept it models, its key invariants, or why it exists**; self-evident internal lookup maps (`HTTP_STATUS = { OK: 200 }`) **SHOULD** omit redundant JSDoc per the Anti-Noise Rule below.
* **Non-Obvious Field Semantics (`SHOULD`):** Add inline property JSDoc **only** when units, coordinate origins, duck-typed runtime compatibility, sentinel semantics, or external wire constraints are not self-evident from the identifier and type (e.g., viewport pixel origin, inclusive/exclusive bounds, legacy Smart TV duck-typing).
* **Anti-Noise Rule (`MUST NOT`):** Never write tautological comments that restate the symbol name or type (`/** The id */ id: string;`, `// return actions`). Comment **why, units, invariants, and trade-offs**—never syntax.

#### D. Collaborative PR Review Governance
* **Automated Floor (`MUST` — Blocking):** Missing exported contract JSDoc, dense executable blocks (`>= 12` lines), magic numbers, and guard-after-allocation defects are enforced by CI/AST checks—never debated manually.
* **Expressive Paragraphing (`SHOULD` — Non-Blocking `nit:`):** Fine-grained line-break placement below the automated ceiling is reviewed collaboratively as optional `nit:` feedback rather than a merge blocker.

#### E. Canonical Before vs. After Reference

**Before (Dense, Guard-After-Allocation, Undocumented Contracts, Magic Number):**
```ts
export interface GamepadSnapshotLike {
  index?: number;
  connected?: boolean;
  buttons?: ReadonlyArray<{ pressed?: boolean } | null | undefined>;
  axes?: ReadonlyArray<number>;
}

export function extractGamepadActions(
  gamepad: GamepadSnapshotLike | null | undefined,
  previousButtons: ReadonlyArray<boolean> = [],
): ExtractedGamepadAction[] {
  const actions: ExtractedGamepadAction[] = [];
  if (!gamepad || gamepad.connected === false) return actions;
  const gamepadIndex = typeof gamepad.index === 'number' ? gamepad.index : undefined;
  const deadzone = DEFAULT_GAMEPAD_DEADZONE;
  const axisAction = resolveAxisDirection(gamepad.axes, deadzone);
  if (axisAction) {
    actions.push({ action: axisAction, source: 'gamepad-axis', gamepadIndex });
  }
  return actions;
}
```

**After (Contract JSDoc, Guard-First Causal Order, Semantic Paragraphing):**
```ts
/**
 * Duck-typed subset of the DOM `Gamepad` snapshot so input extraction runs
 * deterministically in headless tests and legacy TV/console runtimes.
 */
export interface GamepadSnapshotLike {
  /** Zero-based hardware slot index used to isolate state across simultaneous controllers. */
  index?: number;
  connected?: boolean;
  buttons?: ReadonlyArray<{ pressed?: boolean } | null | undefined>;
  /** Normalized analog stick axes in `[-1, 1]` where `[0]` is horizontal and `[1]` is vertical. */
  axes?: ReadonlyArray<number>;
}

export function extractGamepadActions(
  gamepad: GamepadSnapshotLike | null | undefined,
  previousButtons: ReadonlyArray<boolean> = [],
): ExtractedGamepadAction[] {
  if (!gamepad || gamepad.connected === false) return [];

  const actions: ExtractedGamepadAction[] = [];
  const gamepadIndex = typeof gamepad.index === 'number' ? gamepad.index : undefined;
  const deadzone = DEFAULT_GAMEPAD_DEADZONE;

  const axisAction = resolveAxisDirection(gamepad.axes, deadzone);
  if (axisAction) {
    actions.push({ action: axisAction, source: 'gamepad-axis', gamepadIndex });
  }

  return actions;
}
```

### 7.6 Module Import Specifier Policy (`MUST` / `SHOULD`)

**Problem & Intuition:** Root-barrel (`import { ... } from '@scope/pkg'`), wildcard namespace imports (`import * as ns from '@scope/pkg'`), and wildcard re-exports (`export * from '...'` / `export type * from '...'`) pull unrelated transitive modules into consumer graphs—causing `> 20 KB` gzip bundle bloat, silent public API leakage, symbol collisions, unnecessary TypeScript/AST compiler work, and circular initialization pressure. `RFC-001-SUBPATH-ABSOLUTE-IMPORTS` validates `../` traversal depth and `package.json` `"imports"` mappings, and `RFC-001-NO-INTERNAL-BARRELS` bans internal-only `index.ts` barrels outside declared `package.json` `"exports"`, so this section adds four complementary granular-import rules (`RFC-001-GRANULAR-SUBPATH-IMPORTS`) that enforce narrowest-subpath tree-shaking.

Choosing between relative, subpath, and package imports depends on the **module boundary** and **runtime target** (Node ESM + published TypeScript libraries vs. bundled apps):

| Boundary | Normative Specifier | Example | Rationale |
| :--- | :--- | :--- | :--- |
| **Cross-package (with granular `"exports"`)** | Narrowest `@scope/pkg/<subpath>` (`MUST` — `RFC-001-GRANULAR-SUBPATH-IMPORTS`) | `import { loadConfig } from '@build-once-spa/governance/config';` | Avoids root `.` mega-barrels so bundlers and Node ESM load only the module graph defining the symbol. |
| **Cross-package (single-entry package)** | Bare `@scope/pkg` name (`MUST`) | `import { resolveBasePath } from '@build-once-spa/runtime-base-path';` | Enforces explicit `package.json` dependency edges and prevents reaching into private sibling internals (`../../packages/...`). |
| **Cross-feature / cross-slice (`<= 1` parent hop)** | Explicit public slice entrypoint (`MUST` — `RFC-001-NO-INTERNAL-BARRELS`, `RFC-001-SUBPATH-ABSOLUTE-IMPORTS`) | `import { selectIsReady } from '#selectors/ready';` or direct leaf module | Only declared `package.json` `"exports"` barrels are permitted; internal-only `index.ts` re-exports are prohibited so dependencies stay acyclic and tree-shakeable. |
| **Intra-slice (same directory / domain)** | Direct sibling leaf file `./foo.ts` (`MUST` — `no-self-barrel-import`) | `import { parseEntry } from './parseEntry.ts';` | Never import `./index.ts` or `.` from a sibling in the same directory; prevents intra-slice init cycles and preserves tree-shaking. |
| **Cross-layer / `>= 2` parent hops (`../../` or deeper)** | Node.js `package.json` `"imports"` `#<layer>/...` (`SHOULD`) | `import { createStore } from '#core/store';` | Standard `package.json` `"imports"` works natively in Node 22+, TypeScript `NodeNext`, Vite, and Webpack 5 while eliminating brittle `../../` traversals. |
| **Compiler-only aliases (`tsconfig.json` `paths` / `baseUrl`)** | Forbidden (`MUST NOT` in published libs; `SHOULD NOT` anywhere) | `@/core/store` *(prohibited)* | `tsc` does **not** rewrite `paths`/`baseUrl` in emitted `dist/` ESM files and Node native type-stripping ignores them, crashing downstream consumers at runtime. |

#### Granular Subpath & Zero-Bloat Import Rules (`MUST` on New/Modified Files — `RFC-001-GRANULAR-SUBPATH-IMPORTS`)

**Rule Examples:** [`RFC-001-GRANULAR-SUBPATH-IMPORTS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-granular-subpath-imports)

Automated AST lint (`RFC-001-GRANULAR-SUBPATH-IMPORTS`, configurable `mode: 'error'`, `scope: 'new-files' | 'all'`) enforces four rules together:

1. **Cross-Package Narrowest Subpath (`prefer-subpath-import`, `MUST`):** When an imported package declares granular subpaths in `package.json` `"exports"` (e.g., `@openwebclient/primitives/env`, `@openwebclient/ui-kit/lazy-registry`, `@build-once-spa/governance/config`), consumers **MUST** import from the narrowest subpath defining the symbol rather than the package root `.` barrel.
2. **No Wildcard Namespace Imports or Wildcard Re-Exports (`no-namespace-import` & `no-wildcard-reexport`, `MUST NOT`):**
   * `import * as ns from '<pkg>'` is **PROHIBITED** except on explicit allowlists (Node built-ins `node:*`, `typescript`, or documented dynamic UI group loaders). Use explicit named imports (`import { a, b } from '<pkg>/<subpath>';`).
   * **All** wildcard re-exports (`export * from '...'` and `export type * from '...'`) are **PROHIBITED**—for **both** local intra-package `./`, `../`, and `#` barrels **and** external packages. Declare explicit named `export { ... }` and `export type { ... }` lists everywhere so static analyzers, bundlers, and reviewers eliminate silent public API leakage, symbol collisions, and transitive compiler graph bloat.
3. **Strict `import type` for Type-Only Symbols (`strict-type-only-imports`, `MUST`):** Specifiers used exclusively in TypeScript type positions **MUST** use `import type` (or inline `type` modifiers under `verbatimModuleSyntax`). Type-only contract packages (such as Tier-1 `@build-once-spa/contracts` and Tier-2 `@openwebclient/data-types`) then produce **`0 B` runtime dependency edges** and strip cleanly under Node native type-stripping.
4. **Intra-Slice vs. Cross-Slice Import Resolution (`no-undeclared-barrel-file` / `RFC-001-NO-INTERNAL-BARRELS`, `MUST`):**
   * **Cross-package:** Import the narrowest declared `package.json` `"exports"` subpath (never `"./*"` catch-all exports).
   * **Cross-slice / intra-package:** Import the target leaf module directly or a package `#*` subpath; internal-only `index.ts` barrels are **PROHIBITED**.
   * **Intra-slice (same directory / domain):** Import the direct sibling leaf file (`./foo.ts`), never `.` or `./index.ts`.

* **`dist-legacy/` Browser & npm Compatibility Guardrails (`SHOULD`):** When emitting legacy browser/Smart TV targets (`dist-legacy/`) alongside Node/ESM `dist-lib/`, ensure `#<layer>/...` subpath imports and `@scope/pkg` bare specifiers resolve cleanly through the bundler and `package.json` `"exports"`/`"imports"` conditional maps without relying on `tsconfig.json` `paths`/`baseUrl` or leaking unresolved `#*` specifiers into ES2017/browser-global `dist-legacy/` outputs.

#### Cross-Repo Dependency Ingestion Policy (`SHOULD` — Tier 2 Soft Heuristic)
* Cross-repo npm dependencies in `package.json` **SHOULD** be declared as **registry semver ranges** (`"^x.y.z"`) ingested via `npm install` against an injectable registry (local Verdaccio for fast incremental development; GitHub Packages, AWS CodeArtifact, Artifactory, or npmjs for CI/production) rather than relative `file:../` symlinks.
* **Why This Balances Speed & Enterprise Readiness:** Local Verdaccio publishing preserves fast incremental iteration without sacrificing real tarball verification (`"files"` whitelists, `"exports"` maps, compiled `dist/` emit, lockfile integrity hashes, and production parity). Relative `file:` references **MAY** be used only inside single-repo workspace examples or temporary local spikes, never as the resting state of independent consumer repos.

### 7.7 Language-Agnostic Strongly-Typed-First Code, Scripts & Automation (`SHOULD` — Tier 2 Soft Heuristic)

**Rule Examples:** [`RFC-001-STRONGLY-TYPED-FIRST`](../../examples/rfc-001-arch-and-types.md#rfc-001-strongly-typed-first)

#### Problem Statement
Authoring application modules, CLI utilities, CI verification helpers, IaC, or release automation in untyped dynamic scripts (`.js`/`.mjs`/`.cjs`, unannotated Python, or complex multi-branch Bash/zsh) bypasses static contract verification—allowing CLI flag typos, schema drift, `undefined`/`None` dereferences, and malformed JSON/API payloads to fail only when CI or production runs, even when modern toolchains support zero- or low-friction strict typing out of the box.

#### Normative Ecosystem Defaults (`SHOULD`)
Across **all** language ecosystems, **strongly prefer statically/strongly typed languages and strict-typed modes over untyped dynamic scripts** whenever practical with zero or minimal friction:

| Ecosystem | Strongly-Typed-First Default (`SHOULD`) | Narrowly Scoped Exceptions |
| :--- | :--- | :--- |
| **JavaScript / Node.js** | Strict erasable TypeScript (`*.ts`, including `scripts/*.ts` run natively on Node `>= 22.18` via built-in type-stripping with zero build step and checked by `npm run typecheck`, zero `: any` / `as any` / `@ts-*` escapes). Unnecessary `.js`, `.mjs`, and `.cjs` files are prohibited; every retained JS file MUST carry a documented rationale (`RFC-001-STRONGLY-TYPED-FIRST`, [`RFC-001-NO-UNNECESSARY-JS-FILES`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-unnecessary-js-files)). | Thin `package.json#bin` entry shims where Node's loader requires a JS entrypoint (e.g., `bin/cli.mjs` delegating to compiled `dist/`), or third-party config/legacy adapters whose loader genuinely cannot consume `.ts`. |
| **Python** | Full PEP 484/604 static type annotations (`from __future__ import annotations`, explicit parameter & return types, `dataclass` / `TypedDict` / `Protocol`), checked via `mypy --strict` or `pyright`. | Throwaway interactive notebooks or `< 25` line one-off scratch snippets outside shared repositories. |
| **Shell / Ops Automation** | Replace untyped Bash/zsh with typed TypeScript, Python (strictly annotated), Go, or Rust CLIs as soon as logic exceeds simple command chaining (`> ~30` lines, or any JSON parsing, branching, retries, or network API calls). | Thin `<= 30`-line wrapper scripts purely chaining CLI invocations or setting environment/PATH plumbing. |
| **General Cross-Stack Rule** | Whenever a strongly typed option is practical with zero/minimal friction, default to it so contract bugs fail at compile/typecheck time rather than in CI or production. | Legacy runtimes unable to support strict typing (e.g., Node `< 22.18` without a build step) or disposable `< 2 week` spikes. |

#### Strict `tsconfig.json`, Workspace Source Conditions & IDE Discoverability (`RFC-001-STRICT-TSCONFIG`)

**Rule Examples:** [`RFC-001-STRICT-TSCONFIG`](../../examples/rfc-001-arch-and-types.md#rfc-001-strict-tsconfig)

**Problem & Intuition:** In monorepos where workspace packages export compiled `dist/` artifacts for consumers alongside a custom source condition (such as `"@openclient/source"`) in `package.json#exports`, any app or test `tsconfig.json` that omits `customConditions` (or fails to inherit it from the shared base config) resolves workspace imports against stale `dist/*.d.ts` files instead of live `src/*.ts`—causing `tsc` and IDEs to miss local edits or fail on clean checkouts. Likewise, when an `apps/<app>/` directory contains `.ts` files without a local `apps/<app>/tsconfig.json`, TypeScript language servers and targeted `tsc -p` runs fall back to root defaults and lose app-specific compiler settings and source-condition resolution.

* **Strict Compiler Flags (`SHOULD`):** Every `tsconfig.json` **SHOULD** enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noPropertyAccessFromIndexSignature`, and `verbatimModuleSyntax`.
* **Workspace Source-Condition Inheritance (`MUST` when workspace packages expose a source condition):** Whenever workspace packages declare a custom source condition in `package.json#exports` (e.g., `"@openclient/source"`), workspace app and test `tsconfig.json` files **MUST** inherit or declare that condition in `compilerOptions.customConditions` (via `"extends"` or explicitly when overriding arrays).
* **IDE `tsconfig.json` Discoverability (`MUST` for `apps/<app>/`):** Every `apps/<app>/` directory containing `.ts` files **MUST** provide a local `apps/<app>/tsconfig.json` (extending the workspace base tsconfig) so IDEs and `tsc -p` discover the app's compiler options and source conditions automatically.

**Before (Missing `apps/<app>/tsconfig.json` and Omitted `customConditions`):**
```json
// apps/web/ has src/*.ts but NO apps/web/tsconfig.json
// tsconfig.test.json omits customConditions, resolving stale dist/*.d.ts
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "noEmit": true
  },
  "include": ["src/**/*.test.ts"]
}
```

**After (Local `apps/<app>/tsconfig.json` + Inherited Source `customConditions`):**
```json
// apps/web/tsconfig.json — discovered directly by IDEs and `tsc -p apps/web/tsconfig.json`
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "customConditions": ["@openclient/source"],
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

### 7.8 No Hardcoded Sibling-Repository Paths & Package-Resolved CLIs (`MUST`)

**Rule Examples:** [`RFC-001-NO-SIBLING-REPO-PATHS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-no-sibling-repo-paths)

#### Problem Statement
CI runners, clean checkouts, and external contributors clone one repository at a time rather than a developer's local parent workspace folder. Authored scripts, config files, and GitHub/GitLab workflow definitions that invoke executables or import assets through hardcoded relative sibling traversal (`../sibling-platform-repo/packages/cli/bin/cli.mjs`) or workstation-specific absolute paths (`/Users/<user>/.../sibling-repo`) pass locally by accident and fail immediately in CI or on any other machine while bypassing published package contracts.

#### Normative Rule (`MUST`)
* Authored scripts, build/test configurations, CI workflows, and source modules **MUST NOT** reference sibling repositories via relative parent-directory traversal (`../<sibling-repo>/...`, `../../<sibling-repo>/...`) or workstation-specific home paths (`/Users/...`, `/home/...`, `C:\Users\...`).
* **Cross-Repo CLI Execution (`MUST`):** Invoke shared tooling exclusively via declared `devDependencies`/`dependencies` and package-resolved binaries (`npx @scope/cli`, `npm exec`, or `./node_modules/.bin/<cli>`), backed by an injectable npm registry when consuming pre-release or private builds.

### 7.9 Runtime Version Floor & Latest Feasible Versions (`SHOULD` — `RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST`)

**Rule Examples:** [`RFC-001-RUNTIME-ENGINE-HYGIENE`](../../examples/rfc-001-readability-and-gates.md#rfc-001-runtime-engine-hygiene)

* **Single-Source Committed Floor (`SHOULD`):** Every managed repository **SHOULD** declare its minimum runtime version consistently in `.nvmrc` and `package.json#engines` (or matching toolchain manifest) rather than relying on developer-local globals, following the 3-Class Engine Selection Policy in [Chapter 01: Section 4.9](./01-architecture-and-isolation.md#49-build--runtime-engine-selection-guide--3-class-policy-must--should) (`RFC-001-RUNTIME-ENGINE-HYGIENE`, `RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND`).
* **Latest Feasible Baseline With Constrained-Device Exceptions (`SHOULD`):** Workspaces and dependencies **SHOULD** track the latest feasible LTS/stable runtime and package versions unless pinned to an older target by a documented compatibility constraint (such as Smart TV ES2017 / legacy WebView caps or AWS Lambda runtime support windows) with owner and review cadence.
* **Allowed Narrow Exceptions:** Checked-in test fixtures (`__tests__/`, `tests/`, `__fixtures__/`), historical post-mortems/changelogs, or explicit repository-level `lint.siblingPaths.allowedFiles` allowlist entries reviewed with a documented reason (for example, local workstation installer scripts).

```ts
// Non-compliant: assumes a sibling checkout next to this repo on disk
execFileSync('node', ['../sibling-platform-repo/packages/cli/bin/cli.mjs', 'lint']);

// Compliant: resolves the pinned package installed in node_modules
execFileSync('npx', ['@scope/cli', 'lint']);
```

### 7.10 Exhaustive Typed Registries, Constant Maps & Single-Scheme Storage Keys (`MUST` — `RFC-001-EXHAUSTIVE-TYPED-REGISTRIES`)

**Rule Examples:** [`RFC-001-TOTAL-COUPLED-REGISTRIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries)

Route, loader, handler, and component registries typed as `Partial<Record<UnionId, ...>>` or `Record<string, ...>` allow missing handlers and typoed keys to pass `tsc` silently.

* **Exhaustive Maps (`MUST`):** Finite domain registries (`*Routes`, `*Loaders`, `*Registry`, `*Handlers`, `*Views`) **MUST** use exhaustive `Record<UnionId, ...>` or `satisfies Record<UnionId, ...>` with computed `[ENUM.KEY]` property keys (never bare string keys like `'force-update': ...`) rather than `Partial<Record<...>>` or loose `Record<string, ...>` (`exhaustive-typed-registries`).
* **Frozen Constant Contracts (`MUST`):** Exported `*_EVENTS`, `*_TAGS`, `*_ROUTES`, and single-scheme `STORAGE_KEYS` maps **MUST** use `as const` (or `Object.freeze({ ... } as const)`).
* **Exemptions:** Open-ended user/API dictionaries (`Record<string, JsonValue>`) in `serializers/`, `parsers/`, and `tests/`.

### 7.11 No Pure Identity Synonym Aliases or 1:1 Pass-Through Wrappers (`SHOULD` — `RFC-001-NO-SYNONYM-ALIASES`)

**Rule Examples:** [`RFC-001-NO-SYNONYM-ALIASES`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-synonym-aliases)

* **Ban Identity Synonyms (`SHOULD`):** App and downstream layers **SHOULD NOT** re-export pure identity type synonyms (`export type AppFoo = SharedFoo;`) or 1:1 pass-through wrapper functions that forward identical parameters unchanged (`no-synonym-aliases`).
* **Exemptions:** Type aliases that specialize generics (`AppRouteMatch<WorkbenchRouteDefinition>`), wrappers that bind defaults or adapt types, and `@deprecated` SemVer migration aliases with a removal target.

### 7.12 Regex Constants & Stateless Flags (`SHOULD` / `MUST` — `RFC-001-REGEX-CONSTANTS-AND-STATELESS-FLAGS`)

**Rule Examples:** [`RFC-001-REGEX-CONSTANTS-AND-STATELESS-FLAGS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-regex-constants-and-stateless-flags)

* **Hoist Repeated or Non-Trivial Domain Regexes (`SHOULD`):** Regular expressions repeated across `>= 2` call sites or encoding non-trivial domain syntax (URI/protocol matchers, auth tokens, codec/header parsers, route patterns) **SHOULD** be hoisted into named module-level `UPPER_SNAKE_CASE` constants rather than re-allocated inside functions or hot loops. Keep trivial single-use character-class splits and trims (such as `/\s+/` or `/,/`) inline so simple string helpers stay readable.
* **Ban Stateful `/g` or `/y` Module-Level Regexes (`MUST NOT`):** Module-level regex constants **MUST NOT** carry global (`/g`) or sticky (`/y`) flags when passed to `.test()` or `.exec()` without an explicit `regex.lastIndex = 0` reset before each call—or use stateless `String.prototype.matchAll()` / a locally constructed `new RegExp(...)` instead. Because `/g` and `/y` mutate `lastIndex` on every match, shared module constants silently alternate between `true` and `false` across consecutive calls.

---

## 8. Control Flow, State Invariants & Defensive Programming

### 8.1 Tri-State Async Modeling (`MUST`)

**Rule Examples:** [`RFC-001-TRI-STATE-ASYNC`](../../examples/rfc-001-readability-and-gates.md#rfc-001-tri-state-async)

Async data and entitlement states **MUST** distinguish three semantically different values:

| Value | Semantic Meaning | Example |
| :--- | :--- | :--- |
| `undefined` | **Not yet resolved / loading / unknown** | `withAds = account ? !account.isPremium : undefined` (`undefined` MUST NOT be treated as `false`!) |
| `null` | **Explicitly failed / absent after resolution** | `skipEvents === null` (API fetch threw), `upNextContent === null` (confirmed no next episode) |
| Concrete value (`T`, `[]`, `true`, `false`) | **Resolved valid domain state** | `skipEvents = []` (feature disabled or empty), `withAds = true` |

### 8.2 Two-Tier Boundary Validation & Linear Control Flow (`MUST`)

**Rule Examples:** [`RFC-001-NO-EMPTY-CATCH`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-empty-catch) · [`RFC-001-SEMANTIC-READABILITY`](../../examples/rfc-001-readability-and-gates.md#rfc-001-semantic-readability)

* **Tier A — Fatal Startup / Factory Validation (`MUST throw TypeError`):**
  * Plugin factories (`VideoPlayerCatalog(context, config)`, `RichPresence(context, config)`), store initializers, and service constructors **MUST** validate required configuration synchronously and throw an explicit `TypeError` naming every required field (`config must contain titleServiceBase, playbackServiceBase, ...`).
* **Tier B — Non-Fatal Background / Telemetry Runtime Validation (`MUST warn + early return`):**
  * Non-critical background actions (e.g., watch-history progress ticks, skip cues, presence pings, analytics beacons) **MUST** validate every required payload field (`!payload.videoId`, `!Number.isFinite(payload.checkpoint)`), log `console.warn(...)` (never `console.error`), and return cleanly so malformed telemetry **never** crashes playback or pollutes technical error alerts.
* **Log-Level Severity Separation (`SHOULD` — Tier 2):** Reserve `error`-level logging strictly for unrecoverable technical crashes and P0 faults; emit optional/degraded enrichment failures (skip cues, watch history, presence) at `warn`, and expected business restriction gates (paywall, maturity, geo-lock) at `info`.
* **Zero Silent Empty `catch {}` Blocks (`MUST NOT` — Tier 1):** Non-test production code **MUST NOT** contain empty `catch {}` blocks that silently swallow failures. Every `catch` block must either recover with an explicit return/fallback, log at the appropriate severity, rethrow a typed domain error, or document why ignoring is provably safe.
* **Strict Equality (`MUST` — Tier 1):** Prefer strict equality (`===` / `!==`) over loose coercive equality (`==` / `!=`).
* **Linear Guard Clauses (`SHOULD` / `MUST`):**
  * Entrypoints, controllers, hooks, and watchers **SHOULD** use flat early-return guard clauses (`max nesting depth <= 2`) and **MUST NOT** exceed nesting depth `3` (avoiding artificial micro-helper extraction for legitimate `for → if → try` loops).
* **Transport-Aware Lifecycle & Idempotency Guards (`MUST`):**
  * Page-unload teardown requests (`beforeunload` / `unload`) **MUST** use unload-safe browser primitives (`fetch` with keepalive / `sendBeacon`, not `axios`) with an inline comment explaining why, guarded by an idempotency boolean (`let clearRequestSent = false`) and paired with symmetric `removeEventListener` cleanup.

### 8.3 Five-Tier Structured Client Error Taxonomy (`MUST`)

**Rule Examples:** [`RFC-001-FIVE-TIER-ERROR-TAXONOMY`](../../examples/rfc-001-readability-and-gates.md#rfc-001-five-tier-error-taxonomy)

Raw untyped `throw new Error('Something failed')` is **PROHIBITED** in production client paths. Surfaced errors **MUST** be classified across five orthogonal enums inside a dedicated `ErrorManager` slice:

1. **Category (`ErrorCategories`):** `API`, `APPLICATION_CRASH`, `ERROR_SCREEN`, `NETWORK`, `ADS`, `VIDEO_PLAYER`, `DEEPLINK`, `VOICE_SEARCH`.
2. **Service Code (`ErrorCodesService`):** Short 2–4 char deterministic service code (`AS`, `BS`, `CDS`, `HS`, `WHS`, `WLS`, `GE`) surfaced on user error screens for instant support triage.
3. **Application Error Code (`AppErrorCodes`):** Enumerated technical failure code (`LOAD_ERROR`, `PLAY_STREAM_ERROR`, `CONTENT_ID_MISSING`, `ADS_BLOCKED_OR_FAILED`).
4. **Business Restriction Code (`BusinessRestrictionErrorCodes`):** Explicitly separated `BEX-*` taxonomy (`BEX-MATURED-CONTENT`, `BEX-PREMIUM-REQUIRED`, `BEX-GEO-LOCATION`, `BEX-STREAM-LIMIT-REACHED`, `BEX-COMING-SOON-CONTENT`). **Business restrictions MUST NOT trigger technical P0/crash alerts.**
5. **Route Prefix Map (`ErrorPrefixes` + `ROUTE_CATEGORIES`):** Maps active route (`/video` → `PL`, `/detail` → `CD`, `/watchlist` → `WL`) automatically onto error codes.

### 8.4 Self-Healing Boundaries, Corruption Quarantine & Partial-Failure Fan-Out (`MUST`)

**Rule Examples:** [`RFC-001-SELF-HEALING-BOUNDARIES`](../../examples/rfc-001-readability-and-gates.md#rfc-001-self-healing-boundaries)

1. **Self-Healing Data Boundaries & Central Node Hydration:**
   * Route all external, persisted, or user-authored graph/document/DTO data through a single normalization boundary (`addMissingPropsToNode`, `normalizeCatalogItem`) **regardless of entry path** (creation, paste, hydration, or remote sync) so required defaults are guaranteed present before rendering.
   * Heal missing structural invariants with safe typed defaults so downstream renderers never crash.
   * Emit an explicit diagnostic log (never swallow silently) and surface non-blocking feedback when user-authored state is repaired.
2. **Iterable & Empty-Collection Boundary Safety (`MUST` — Tier 1):**
   * Guard untrusted external or stream-unmarshalled payloads before iteration (`Array.isArray(items)` or `Symbol.iterator in Object(items)`).
   * Every screen or rail consumer (home feeds, continue watching, watchlists) **MUST** treat empty or absent collections (`[]` / `undefined`) as valid first-class states without blocking initial mount.
3. **Defensive Corruption Quarantine (`markCorruptVideos`):**
   * Mark and filter malformed entries in multi-item upstream payloads (video source lists, catalog rails) rather than throwing on the first bad item.
   * Emit a loud structured diagnostic error (`ALL VIDEOS CORRUPTED ERROR: ...`) only when zero healthy candidates remain.
4. **Partial-Failure-Tolerant Batch Fan-Out:**
   * Inside `Promise.all(items.map(...))` fan-outs (multi-token updates, SNS/Stream batches), wrap each item in an isolated `try/catch` so one failure never aborts healthy siblings.
   * Log full structured upstream context (`error.response?.data`) per failed item.
   * Collect errors into an `errors[]` array and rethrow `errors[0]` only after the batch settles (or skip per-record in idempotent stream workers).

---

## Where to Go Next

- **Progress:** **Chapter 3 of 5 complete** (Canonical Topologies, Naming, Semantic Readability & Defensive Control Flow).
- **Navigation:** [**← Previous: Chapter 02 — DI & Backend**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**Next: Chapter 04 — Semantic Testing, Merge Gates & Cold-Start UX →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
