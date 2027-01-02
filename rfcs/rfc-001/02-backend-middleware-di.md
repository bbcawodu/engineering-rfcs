<div align="center">

# RFC-001 / 02: Dependency Injection, Capability Contracts & Backend Architecture

**Section 6 — Client safe-default capability contracts, legacy TV safety, and serverless Middleware-DI pipelines.**

![RFC-001 v2.5](https://img.shields.io/badge/RFC--001-v2.5%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-02%20DI%20%26%20Backend-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

## 6. Dependency Injection, Capability Contracts & Backend Architecture

### 6.1 Client Safe-Default + Spread-Override Capability Contract (`MUST`)

**Rule Examples:** [`RFC-001-SAFE-DEFAULT-CAPABILITY-CONTRACT`](../../examples/rfc-001-arch-and-types.md#rfc-001-safe-default-capability-contract)

Every client capability contract (`DeviceContext`, `AppConfiguration`) **MUST** define a complete, immutable `initialState` where **every callback, hook, async loader, and UI slot has a safe no-op or standard-browser fallback**:

```ts
export const initialState: DeviceInfoState = {
  deviceContext: {
    id: NOT_SET_CONSTANT,
    manufacturer: NOT_SET_CONSTANT,
    model: NOT_SET_CONSTANT,
    isNativeKeyboardPresent: true,
    isTTSEnabled: false,
    isAnOldDevice: false,
    videoCapabilityProfile: DEFAULT_VIDEO_CAPABILITY_PROFILE,
    DRMs: [DRM.WIDEVINE],
    widevineCert: DEFAULT_WIDEVINE_CERTIFICATE,
    // Safe no-op defaults for every injected lifecycle callback & UI slot:
    exitAppCallback: () => window.close(),
    onLoggedInCallback: () => {},
    onLoggedOutCallback: () => {},
    useScreensaverCallback: () => {},
    loadDeviceScripts: async () => {},
    speakUsingTTS: defaultSpeakUsingTTS,
    errorFallback: undefined,
    NetworkDetectorSlot: PassThroughContainer,
    SystemUIProviderSlot: PassThroughContainer,
    SplashBootstrapSlot: DefaultDeviceBootstrap,
  },
  fetchDeviceInfoStatus: Status.IDLE,
};
```

Every platform adapter (`supportedDevices/<platform>/getDeviceContext.ts`) **MUST** spread `...initialState.deviceContext` first and override **only** the diverging capabilities:

```ts
export const getDeviceContext = async (): Promise<ContextDevice> => {
  const isAPIPresent = getIsTizenAPIPresent();
  const isLegacyModel = getIsLegacyTizenUserAgent();

  return {
    ...initialState.deviceContext,
    manufacturer: 'Samsung',
    deployedInstance: DeployedDevice.TIZEN,
    isAnOldDevice: isLegacyModel,
    videoCapabilityProfile: isLegacyModel
      ? LOW_SPEC_VIDEO_CAPABILITY_PROFILE
      : DEFAULT_VIDEO_CAPABILITY_PROFILE,
    widevineCert: null, // Let MSE engine fetch certificate dynamically on Samsung hardware
    exitAppCallback,
    useScreensaverCallback,
    loadDeviceScripts: loadTizenScripts,
    errorFallback: isAPIPresent ? TizenErrorFallback : initialState.deviceContext.errorFallback,
    NetworkDetectorSlot: TizenNetworkDetector,
  };
};
```

### 6.2 Declarative Capability Profiles Over Identity Conditionals (`MUST`)

**Rule Examples:** [`RFC-001-ZERO-PLATFORM-LEAK`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-platform-leak)

* **MUST NOT:** Write `if (device.manufacturer === 'Samsung' && device.version === '4.0') { buffer = 15; }` inside playback or UI code.
* **MUST:** Define typed, JSDoc-documented **Capability Profiles** (`VideoCapabilityProfile`) in `types/device.ts` with named presets in `constants/device.ts` (`DEFAULT_VIDEO_CAPABILITY_PROFILE`, `LOW_SPEC_VIDEO_CAPABILITY_PROFILE`), attach them inside `getDeviceContext`, and consume **only** the profile flags (`reduceVideoMemory`, `legacyDeviceCompatibility`, `adVideoMaxResolution`, `adVideoMaxBitrate`).
* **Cross-Reference JSDoc (`SHOULD`):** Document non-obvious capability fields with `@property` tags and `{@link ...}` pointers to the consuming engine module.

### 6.3 Backend Adapter Dependency Injection on Clients (`MUST`)

**Rule Examples:** [`RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL`](../../examples/rfc-001-arch-and-types.md#rfc-001-maximal-universal-port-kernel)

* All client domain features (catalog, detail, search, watchlist, playhead, profiles, auth, playback manifest resolution) **MUST** consume a single normalized `MediaBackendContract` injected at Tier 4, never raw vendor DTOs.
* Swapping backends (e.g., proprietary OTT API vs. open media server API vs. in-memory/MSW mock) **MUST** require zero edits to UI components, controllers, or views.
* Wire-format quirks (snake_case keys, pagination wrappers, image URL transforms) **MUST** be normalized at the adapter boundary.

### 6.4 Registry Maps & Build-Time Variant Overrides (`SHOULD`)

**Rule Examples:** [`RFC-001-TOTAL-COUPLED-REGISTRIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries)

* Dispatch platform context factories through an explicit lookup map (`DEVICE_CONTEXT_GETTERS[contextKey]`) rather than sprawling `switch` blocks.
* Where a constrained platform requires excluding sibling platform bundles at compile time, file-suffix resolution overrides (`contextGetters.<target>.ts`) **MAY** be used while preserving identical exported signatures.

### 6.5 Legacy & Constrained Runtime Safety (`MUST`)

**Rule Examples:** [`RFC-003-ES2017-ERROR-CAUSE`](../../examples/rfc-003.md#rfc-003-es2017-error-cause) · [`RFC-003-CONSTRAINED-DEVICE-RESILIENCE`](../../examples/rfc-003.md#rfc-003-constrained-device-resilience)

Code targeting Smart TVs, consoles, or embedded browsers:
* **MUST** import deterministic polyfills first in the Tier 4 entrypoint before any application code.
* **MUST NOT** call modern host APIs (`window.crypto.randomUUID`, `globalThis`, vendor globals `window.tizen`/`window.webOS`/`window.VIZIO`/`window.Hisense`) without presence guards and graceful fallbacks.
* **MUST** wrap external script loaders and optional platform side effects in isolated `try/catch` blocks that log warnings and degrade safely to the default context.
* **MUST NOT** rely solely on raw `{ once: true }` DOM event-listener options on legacy Smart TV WebViews without explicit teardown/removal emulation, and **MUST** isolate multi-controller gamepad/input state per `gamepad.index` with deadzone/repeat gating.
* **Legacy-Safe `Error.cause` Assignment (`MUST` — Tier 1):** Browser and legacy-compatible `Error` subclasses (`HttpApiError`) **MUST** assign `this.cause = cause` explicitly as an instance property rather than relying solely on ES2022 `super(message, { cause })`, which older ES2017 Smart TV WebViews silently drop.
* **Bi-Directional (RTL) Layout & Viewport-Clamped Overlays (`SHOULD` — Tier 2):** Interactive UI controls (seekbars, progress overlays, content rating badges, menus) **SHOULD** use CSS logical properties (`inset-inline-start`, `inset-inline-end`, `border-inline-start`), respect `dir="rtl"` in horizontal scrubbing/navigation math, clamp floating previews within viewport bounds, and declare explicit foreground/background contrast pairs across orientation and theme transitions.

### 6.6 Backend Middleware-Injected Service Architecture (`MUST`)

**Rule Examples:** [`RFC-001-NO-CONTROLLER-ENV`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-controller-env)

All HTTP APIs, BFF facades, and event-driven serverless microservices **MUST** enforce a strict four-layer separation (`Router → Middleware DI → Thin Controller → Domain Service`):

```mermaid
flowchart LR
    REQ["HTTP / API Gateway / Stream / SNS Event"] --> MW1["Gateway / CORS Middleware"]
    MW1 --> MW2["initConfig (Secrets + Stage Config)"]
    MW2 --> MW3["injectDependencies(setupDependencies)"]
    MW3 -->|"event + immutable dependencies"| CTRL["Thin Controller (Validate -> Delegate -> Map Envelope)"]
    CTRL --> SVC["Domain Service Class (Constructor-Injected Collaborators)"]
    SVC --> DB["Storage (DynamoDB / SQL) & Upstream APIs"]
    DB -.->|"Proactive TTL Expiry -> Stream -> SNS"| WORKER["Async Event Controller"]
    WORKER --> SVC
```

1. **Declarative Router (`src/router/index.ts`) (`MUST`):**
   * Composes handlers exclusively via middleware pipelines (`applyMiddleware(apiGateway(...), initConfig(cfg), injectDependencies(setupDependencies), controller)`). Contains **zero** business logic, validation, or SDK instantiation.
2. **Immutable Middleware Dependency Injection (`src/middleware/injectDependencies.ts` + `src/services/index.ts`) (`MUST`):**
   * Services are wired ONCE in a typed `createServices(config): Promise<Services>` factory using explicit constructor injection (`new RichPresenceService(config, tableName, authService)`), typed by `src/types/dependencies.ts`.
   * The `injectDependencies` middleware attaches dependencies immutably (`return next({ ...event, dependencies })`).
   * **Prohibited Anti-Pattern (`MUST NOT`):** Repeatedly instantiating `new SomeService(process.env.X, ...)` or reading `process.env.*` directly inside `controllers/`—this couples handlers directly to environment variables, breaks unit test isolation, and is mechanically rejected by the RFC-001 AST linter.
3. **Thin Controllers & Standardized Envelopes (`src/controllers/`) (`MUST`):**
   * Controllers perform **only three operations**:
     1. Parse and validate inputs with immediate early-return `createFailedResponse("Invalid Request", "<exact field message>", 400)`.
     2. Invoke **one** domain method on `event.dependencies.<service>`.
     3. Return a standardized JSON envelope via shared helpers (`createSuccessfulResponse(message, data, statusCode)` / `createFailedResponse(type, message, statusCode)` with uniform shape `{ code, type, message, data? }`), translating known domain/upstream errors (`instanceof DynamoDbItemNotFound` → `404`, corrupt token → `498`, insufficient scope → `490`, rate limited → `429`) and **rethrowing unknown errors** so infrastructure alarms capture real 5xx faults.
   * Every external or cross-repo HTTP service **MUST** maintain a contract-first `open-api.yaml` verified against its declared routes by an automated route-parity test (internal single-consumer helpers **SHOULD** maintain one).
4. **Domain Services & Bounded Retry/Remediation (`src/services/`) (`MUST`):**
   * Own storage access, upstream API clients, and domain invariants.
   * Classify known upstream error codes in explicit readonly arrays (`CORRUPT_TOKEN_CODES`, `INSUFFICIENT_SCOPE_TOKEN_CODES`) queried via boolean predicates (`isCorruptTokenError`, `isInsufficientScopeTokenError`).
   * Retries **MUST** enforce an explicit attempt ceiling (`maxTrys`, `tryCount`), **MUST NOT** retry rate limits (`429`) or corrupt credentials, and **MUST** trigger automatic remediation (deleting corrupt credentials or revoking exhausted tokens) before throwing.
5. **Event-Driven Serverless Pipelines & Storage Conventions (`SHOULD`):**
   * Use single-table composite sort keys (`sk = "${prefix}-${upstreamService}-${id}"`) with explicit consistency flags (`ConsistentRead: true`, `ScanIndexForward: true`) annotated with concise *why* comments (`// wait for writes to complete before reading`).
   * For expiring external credentials, prefer **proactive TTL-driven background refresh** (`ttl = now + expiresIn - REFRESH_BUFFER`) emitting DynamoDB Stream → SNS → async refresh worker rather than blocking hot user requests.
   * **In-Memory Streaming Archive & Asset MIME Safety (`SHOULD` — Tier 2):** Serverless asset/package ingestion handlers **SHOULD** decompress bounded archives in memory (avoiding `/tmp` exhaustion), skip non-file directory entries and reject path traversal (`..`), assign explicit MIME types, and classify text (`utf8` for `.js`, `.json`, `.html`, `.css`, `.svg`) vs. binary encodings deterministically.

### 6.7 Total Coupled Registries & Closed-World Domain Closure (`MUST` — `RFC-001-TOTAL-COUPLED-REGISTRIES`)

**Rule Examples:** [`RFC-001-TOTAL-COUPLED-REGISTRIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries)

`RFC-001-EXHAUSTIVE-TYPED-REGISTRIES` guarantees that a *single* table covers every member of a union (`Record<KeyUnion, Handler>`), **but leaves a blind spot whenever two or more tables are coupled across a boundary** (e.g., `routes` ↔ `viewRegistry`, `navItems` ↔ `routes`, error codes ↔ recovery copy, CLI commands ↔ handlers, events ↔ payloads, state machines ↔ UI renderers). When paired tables use uncoupled `string` or independent generic keys, or when a dispatcher silently falls back to a default entry (`return core.home`) on a missing key, miswired or missing handlers pass `tsc` and mask bugs as silent wrong-route redirects.

All coupled registries **MUST** enforce **Closed-World Domain Closure** (*"Make Illegal Cross-Table States Unrepresentable"*) via a 3-tier structural hierarchy:

1. **Tier 1 — Cohesive Fusion (Preferred when no bundle split is needed):** Co-locate paired data and behavior in one definition (`defineRoute({ id, path, load })` or a single discriminated registry) so two tables cannot drift.
2. **Tier 2 — Generic Type-Locked Pairing / Categorical Span (`<TKey extends string>`):** When code-splitting or layering separates metadata from lazy loaders, lock both parameters under one shared generic type parameter at the composition boundary (`createSpaBootPipeline<TEnv, TCtx, TView extends string>`), making both tables total projections over the same finite key domain `K`.
3. **Tier 3 — Fail-Fast Boot Totality + Zero Silent Fallback:** Assert `assertAllKeysCovered(source, target)` at startup and throw a typed error (`UnknownRegistryKeyError`) on any missing *registered* key—**never** silently return a default fallback entry inside a registry lookup. Unmatched-input fallbacks (e.g., unknown URL path → `404` or default route) belong strictly in the outer parser/router *before* keys enter the closed-world registry.
4. **Closed-World Action & Event Dispatch Channels:** Store reducer maps (`Record<TAction, Reducer>`), `store.dispatch(...)` action types, and CustomEvent/EventBus channels **MUST** export a frozen canonical constant map + union (`STORE_ACTIONS`, `BuiltInStoreActionType`) and exhaustive typed reducer/handler table—**never** loose `Record<string, Reducer>` paired with raw `'DOMAIN/ACTION'` string literals at call sites.
5. **Closed-World Discriminator Enum-Objects (`as const`):** Every closed-world runtime discriminator union (`>= 2` string literals, excluding open-world `(string & {})` unions) **MUST** be declared as a single frozen `as const` enum-object (`/*#__PURE__*/ Object.freeze({ ... } as const)`) with its TS union derived via `(typeof OBJ)[keyof typeof OBJ]` (Node native type-stripping safe; TS `enum` forbidden) and optional `Object.values(OBJ)` tuple for validators/OpenAPI schemas—call sites **MUST** reference `OBJ.<KEY>`, and `Record<ClosedEnum, T>` lookup maps **MUST** use computed `[OBJ.KEY]` property keys rather than bare string keys (`'force-update': ...`).
6. **No Loose String-Literal Dispatch Chains:** `>= 3`-branch `if/else-if` or `switch` dispatch chains comparing a loose `string` identifier against raw string literals (`if (cmd === 'download') ...`) **MUST** be replaced by a frozen `as const` command/action map + derived union and exhaustive handler table.
7. **L0 Literal/Object Lifting Criterion (`>= 2` Files / Cross-Boundary):**
   * String discriminants repeated `>= 2` times across files or crossing module, network, or DOM boundaries (custom events, route paths/view IDs, error codes, FSM statuses, provider flavors, storage/query keys, target keys, header/IAM prefixes) **MUST** lift into frozen `as const` L0 enum-objects paired with 1-line guards/parsers (`createEnumGuard` / `createEnumParser`).
   * Inline config or dispatch objects duplicated across `>= 2` modules or typed as open `Record<string, ...>` **SHOULD** lift to L0 closed-world `Record<ClosedEnum, ...>` definitions.
8. **Anti-Over-Abstraction Boundary (`MUST NOT` Lift):** Do **NOT** lift standard DOM/HTML/CSS tokens (`'div'`, `'click'`, `'hidden'`, `'change'`), one-off human-facing UI prose/labels, test-only mock strings, or pedagogical inline literals where direct readability beats indirection.
9. **Bottom-Up Dependency-Order Sweep & Deterministic AST Audit:** Before sweeping a codebase, run a read-only TypeScript AST scan (`>= 2`-file string discriminants, duplicated `>= 3`-key object signatures across `>= 2` files, and open `Record<string, ...>` dispatch maps) to rank candidates, then execute lifts bottom-up (`L0 contracts → L1 platform/shared → L2 apps`) so downstream consumers bind to canonical L0 exports without circular dependencies.
10. **Canonical Config Defaults & Anti-Over-Abstraction Boundary (`SHOULD` — `RFC-001-CANONICAL-CONFIG-DEFAULTS`, `astRule: "no-repeated-config-defaults"`, `defaultMode: "warn"`, [`RFC-001-CANONICAL-CONFIG-DEFAULTS`](../../examples/rfc-001-arch-and-types.md#rfc-001-canonical-config-defaults)):** Domain/config default literals (timeouts, retry counts, backoff durations, cache TTLs, buffer/chunk limits, pagination caps, ports, and threshold constants) repeated across `>= 2` files or modules **SHOULD** lift into a single frozen canonical config-defaults object (`/*#__PURE__*/ Object.freeze({ ... } as const)`). **Anti-Over-Abstraction Boundary (`MUST NOT` lift):** Exclude trivial structural/math literals (`-1`, `0`, `1`, `2`, `10`, `100`), array/tuple indices, bitmasks (`0x...`, `1 << n`), and single-use local bounds where inline readability beats indirection.
11. **Callsite Semantic Provenance:** See [`RFC-001 §4.21`](./01-architecture-and-isolation.md#421-strict-closed-world-state--parameter-types-with-l0-runtime-enum-objects-must--rfc-001-strict-closed-param-and-state-types) for preserving domain ownership when binding call sites to L0 enum-objects.

### 6.8 Production Bundle Purity: Zero Test or Mock Leakage (`MUST` — `RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE`)

**Rule Examples:** [`RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE`](../../examples/rfc-001-arch-and-types.md#rfc-001-no-test-or-mock-in-prod-bundle)

Production application bundles **MUST NOT** import or emit test runners, mock servers, synthetic data generators, Storybook stories, or test fixtures. Because bundlers follow any reachable import and partial lint or `tsconfig` rules leave cracks, production purity **MUST** be enforced across **3 mechanical layers**:

1. **Static AST Import Boundary (`ast`):** Non-test production source files **MUST NOT** import `__tests__`, `__fixtures__`, `__mocks__`, `*.test.*`, `*.spec.*`, `*.stories.*`, `*-mock`, `*-conformance`, or test/mock packages (`msw`, `@faker-js/faker`, `vitest`, `jest`, `node:test`). Dedicated demo or dev-sandbox apps **MAY** opt in explicitly via `allowMockImports` in governance config; production app shells **MUST NOT**.
2. **Build `tsconfig*.json` Exclusion:** Non-test `tsconfig*.json` files emitting build artifacts **MUST** exclude `**/__tests__/**`, `**/*.test.*`, `**/*.spec.*`, and `**/*.stories.*`.
3. **Post-Build `dist/` & Bundle-Manifest Origin Gate (`hybrid`):** Pre-deploy `dist/` scans **MUST** verify `0` emitted test/fixture/mock files (`mockServiceWorker.js`, `*.test.*`, `*.stories.*`) and `0` forbidden mock-package markers in the bundle manifest.

#### Four Real-World Production-Bundle Leakage Failure Modes

| Failure Mode | Why Partial Defense Cracks | Structural Fix |
| :--- | :--- | :--- |
| **1. Misclassified `dependencies` & Barrel-Hidden Imports** | Placing mock packages in `dependencies` (instead of `devDependencies`) or re-exporting `export * from './mocks'` through a barrel bypasses naive `no-extraneous-dependencies` and shallow single-file lint checks. | Keep mock/test packages strictly in `devDependencies`, ban internal mock re-exports via AST import boundary, and forbid `export *` barrels. |
| **2. Runtime Feature Flags Defeating Compile-Time DCE** | Checking `if (config.enableMocks)` at runtime instead of a compile-time constant (`import.meta.env.DEV`) prevents Vite/Webpack/Terser from dead-code-eliminating the mock graph from production chunks. | Gate dev-only wiring exclusively behind compile-time constants (`import.meta.env.DEV`) or separate build entrypoints—never runtime config flags. |
| **3. Missing Test/Story Exclusions in Build `tsconfig`** | Omitting test/story exclusions emits `*.test.js` or `*.stories.js` into `dist/`, and direct fixture imports from `src/` are still followed by the bundler regardless of `tsconfig` `exclude`. | Exclude `**/__tests__/**`, `**/*.test.*`, `**/*.spec.*`, and `**/*.stories.*` in every build `tsconfig*.json` **and** enforce the AST import boundary. |
| **4. Size-Only Budgets Without Module-Origin Allowlists** | A `30 KB` mock or `mockServiceWorker.js` asset ships silently to CDN as long as total bundle KB stays under budget. | Pair byte budgets with a post-build `dist/` and bundle-manifest origin scanner that fails on any forbidden test/mock module or worker file. |

### 6.9 Coupled Domain Error Registries & Derived HTTP Statuses (`MUST` — `RFC-001-COUPLED-ERROR-REGISTRIES`)

**Rule Examples:** [`RFC-001-COUPLED-ERROR-REGISTRIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-coupled-error-registries) · [`RFC-001-TOTAL-COUPLED-REGISTRIES`](../../examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries)

When a `DomainError` constructor or factory accepts a raw inline HTTP status code alongside an error code (`throw new DomainError(ErrorCode.NOT_FOUND, 404, 'Missing')`), different handlers inevitably emit conflicting HTTP statuses (`400` vs. `404` vs. `422`) and inconsistent default messages for the same domain failure.

1. **1:1 Coupled Error Descriptor Registry (`MUST`):** Every domain `*ErrorCode*` frozen `as const` enum-object **MUST** be coupled `1:1` to an exhaustive `Readonly<Record<ErrorCode, ErrorDescriptor>>` using computed `[ERROR_CODE.KEY]` property keys that centrally declare `httpStatus` and `defaultMessage`.
2. **No Raw Inline HTTP Status Codes at `throw` Sites (`MUST NOT`):** `DomainError` constructors and factories **MUST NOT** accept raw inline HTTP status codes at `throw` sites; callers pass the `ErrorCode` (and optional contextual detail/cause), and `DomainError` derives `httpStatus` and `defaultMessage` directly from the coupled descriptor registry.

### 6.10 Closed-World Literal & Census Boundary (`MUST` — `RFC-001-CLOSED-LITERAL-BOUNDARY`)

**Rule Examples:** [`RFC-001-CLOSED-LITERAL-BOUNDARY`](../../examples/rfc-001-arch-and-types.md#rfc-001-closed-literal-boundary)

Unclassified inline string and numeric literals scattered across runtime modules silently recreate untyped protocols, brittle DOM selectors, uncoupled dictionary keys, magic timeouts, and inconsistent error messages. Conversely, naive "ban all literals" rules generate false-positive noise on language primitives and single-source-of-truth (SSOT) catalogs. Static and hybrid literal audits **MUST** classify every AST literal node under a closed-world census boundary:

1. **Five Scattered Runtime Literal Classes (in Precedence Order):**
   * **`PROTOCOL_TRANSPORT` (`MUST`):** Wire/HTTP methods, status codes, headers, content types, URL/API paths, storage/query keys, and RPC/event channel strings outside L0 protocol, route, or transport SSOT catalogs.
   * **`UI_DOM_INTERACTION` (`MUST`):** Custom `data-*` attributes, `sbc-*` / `app:*` custom-element/event contracts, non-trivial CSS selectors, ARIA roles/states, and keyboard event keys outside dedicated UI/DOM adapter registries or component boundary constants. Explicitly defers to `§6.7.8`: trivial built-in HTML tag names and standard WebIDL/DOM event names (`'div'`, `'span'`, `'click'`, `'hidden'`, `'change'`) **MUST NOT** be flagged or lifted.
   * **`UNTYPED_DISCRIMINANT_OR_KEY` (`MUST`):** String discriminants, finite state/action tags, error codes, and `Record<string, ...>` property keys that belong in frozen `as const` L0 enum-objects referenced via computed `[ENUM.KEY]` keys.
   * **`MAGIC_NUMERIC_CONFIG` (`MUST`):** Domain timeouts, retry counts, backoff durations, buffer/cache caps, ports, and threshold numbers scattered across runtime modules outside frozen `*_DEFAULTS` configuration objects.
   * **`DIAGNOSTIC_LOG_MESSAGE` (`MUST` for domain/API/CLI errors & structured telemetry; `SHOULD` / audited for internal debug assertions):** Human-facing error messages, structured telemetry event strings, and CLI diagnostics that **MUST** derive from coupled error or telemetry registries rather than ad-hoc inline prose.
2. **Two Explicit Closed-World Boundary Exemptions:**
   * **`STRUCTURAL_OR_SSOT`:** Module import/export specifiers, TypeScript type-level literals, `Object.freeze({ ... } as const)` SSOT catalog definitions themselves, and test/fixture data.
   * **`LANGUAGE_PRIMITIVE`:** `typeof` comparison strings (`'string'`, `'object'`, `'function'`, `'undefined'`, `'boolean'`, `'number'`), 1-character separators and short delimiters (`''`, `','`, `'/'`, `':'`, `' '`, `', '`), base integers (`0`, `1`, `-1`, `2`), stringified ARIA/DOM booleans (`'true'`, `'false'`), standard encodings (`'utf8'`, `'hex'`, `'base64'`), and trivial built-in HTML tags/events (`'div'`, `'span'`, `'click'`, `'hidden'`, `'change'`) per `§6.7.8`.
3. **100.0% Zero-Silent-Drop Accounting Invariant (`MUST`):** Every AST literal node in a scanned module **MUST** be accounted for exhaustively across the 5 scattered classes, the 2 boundary exemption buckets, or an explicit `UNCLASSIFIED_RESIDUAL` bucket such that `sum(5 classes + 2 boundary buckets + UNCLASSIFIED_RESIDUAL) === 100%` of AST literal nodes—zero silent drops are permitted.

---

## Where to Go Next

- **Progress:** **Chapter 2 of 5 complete** (Client Capability Contracts, Legacy Runtime Safety & Backend Middleware DI).
- **Navigation:** [**← Previous: Chapter 01 — Architecture & Isolation**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**Next: Chapter 03 — Readability, Topologies & Control Flow →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
