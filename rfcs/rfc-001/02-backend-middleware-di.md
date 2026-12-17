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
* **MUST NOT:** Write `if (device.manufacturer === 'Samsung' && device.version === '4.0') { buffer = 15; }` inside playback or UI code.
* **MUST:** Define typed, JSDoc-documented **Capability Profiles** (`VideoCapabilityProfile`) in `types/device.ts` with named presets in `constants/device.ts` (`DEFAULT_VIDEO_CAPABILITY_PROFILE`, `LOW_SPEC_VIDEO_CAPABILITY_PROFILE`), attach them inside `getDeviceContext`, and consume **only** the profile flags (`reduceVideoMemory`, `legacyDeviceCompatibility`, `adVideoMaxResolution`, `adVideoMaxBitrate`).
* **Cross-Reference JSDoc (`SHOULD`):** Document non-obvious capability fields with `@property` tags and `{@link ...}` pointers to the consuming engine module.

### 6.3 Backend Adapter Dependency Injection on Clients (`MUST`)
* All client domain features (catalog, detail, search, watchlist, playhead, profiles, auth, playback manifest resolution) **MUST** consume a single normalized `MediaBackendContract` injected at Tier 4, never raw vendor DTOs.
* Swapping backends (e.g., proprietary OTT API vs. open media server API vs. in-memory/MSW mock) **MUST** require zero edits to UI components, controllers, or views.
* Wire-format quirks (snake_case keys, pagination wrappers, image URL transforms) **MUST** be normalized at the adapter boundary.

### 6.4 Registry Maps & Build-Time Variant Overrides (`SHOULD`)
* Dispatch platform context factories through an explicit lookup map (`DEVICE_CONTEXT_GETTERS[contextKey]`) rather than sprawling `switch` blocks.
* Where a constrained platform requires excluding sibling platform bundles at compile time, file-suffix resolution overrides (`contextGetters.<target>.ts`) **MAY** be used while preserving identical exported signatures.

### 6.5 Legacy & Constrained Runtime Safety (`MUST`)
Code targeting Smart TVs, consoles, or embedded browsers:
* **MUST** import deterministic polyfills first in the Tier 4 entrypoint before any application code.
* **MUST NOT** call modern host APIs (`window.crypto.randomUUID`, `globalThis`, vendor globals `window.tizen`/`window.webOS`/`window.VIZIO`/`window.Hisense`) without presence guards and graceful fallbacks.
* **MUST** wrap external script loaders and optional platform side effects in isolated `try/catch` blocks that log warnings and degrade safely to the default context.
* **MUST NOT** rely solely on raw `{ once: true }` DOM event-listener options on legacy Smart TV WebViews without explicit teardown/removal emulation, and **MUST** isolate multi-controller gamepad/input state per `gamepad.index` with deadzone/repeat gating.
* **Legacy-Safe `Error.cause` Assignment (`MUST` — Tier 1):** Browser and legacy-compatible `Error` subclasses (`HttpApiError`) **MUST** assign `this.cause = cause` explicitly as an instance property rather than relying solely on ES2022 `super(message, { cause })`, which older ES2017 Smart TV WebViews silently drop.
* **Bi-Directional (RTL) Layout & Viewport-Clamped Overlays (`SHOULD` — Tier 2):** Interactive UI controls (seekbars, progress overlays, content rating badges, menus) **SHOULD** use CSS logical properties (`inset-inline-start`, `inset-inline-end`, `border-inline-start`), respect `dir="rtl"` in horizontal scrubbing/navigation math, clamp floating previews within viewport bounds, and declare explicit foreground/background contrast pairs across orientation and theme transitions.

### 6.6 Backend Middleware-Injected Service Architecture (`MUST`)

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

---

## Where to Go Next

- **Progress:** **Chapter 2 of 5 complete** (Client Capability Contracts, Legacy Runtime Safety & Backend Middleware DI).
- **Navigation:** [**← Previous: Chapter 01 — Architecture & Isolation**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**Next: Chapter 03 — Readability, Topologies & Control Flow →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
