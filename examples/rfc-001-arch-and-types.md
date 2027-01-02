# RFC-001 Examples & Counter-Examples: Architecture, DI & Type Safety

## RFC-001-TS-NO-ANY

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```ts
export function parsePayload(raw: any): string {
  return raw.id;
}
```

**Example (Good):**
```ts
export function parsePayload(raw: unknown): string {
  if (typeof raw === 'object' && raw !== null && 'id' in raw && typeof raw.id === 'string') {
    return raw.id;
  }
  throw new TypeError('Invalid payload');
}
```

## RFC-001-TS-NO-SUPPRESSION

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```ts
// @ts-ignore
const total: number = computeTotal(items);
```

**Example (Good):**
```ts
const total: number = computeTotal(items.filter(isPricedItem));
```

## RFC-001-NO-DOUBLE-CAST

> **Rule:** [RFC-001 (§4.16)](../rfcs/rfc-001/01-architecture-and-isolation.md#416-sound-type-guards--boundary-parsers-must--rfc-001-sound-type-guards)

**Counter-Example (Bad):**
```ts
const cfg = rawJson as unknown as AppConfig;
```

**Example (Good):**
```ts
if (!isAppConfig(rawJson)) throw new TypeError('Invalid AppConfig');
const cfg: AppConfig = rawJson;
```

## RFC-001-NO-NON-NULL

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```ts
const first = items.find((i) => i.active)!;
```

**Example (Good):**
```ts
const first = items.find((i) => i.active);
if (!first) throw new Error('No active item found');
```

## RFC-001-NO-EMPTY-CATCH

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```ts
try {
  await syncCache();
} catch {}
```

**Example (Good):**
```ts
try {
  await syncCache();
} catch (err: unknown) {
  logger.warn('Cache sync skipped', { err });
}
```

## RFC-001-NO-REFLECT-ANY-ESCAPE

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#411-no-reflectobject-any-escapes-must--rfc-001-no-reflect-any-escape)

**Counter-Example (Bad):**
```ts
const el = document.querySelector('custom-card');
Reflect.set(el as object, 'title', 'Hello');
```

**Example (Good):**
```ts
const el = document.querySelector('custom-card');
if (el instanceof CustomCardElement) {
  el.title = 'Hello';
}
```

## RFC-001-NO-DUCK-TYPE-CLONES

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#412-no-hand-copied-like-duck-type-clones-must--rfc-001-no-duck-type-clones)

**Counter-Example (Bad):**
```ts
// Duplicated locally instead of importing UserRecord
interface UserRecordLike { id: string; email: string; }
```

**Example (Good):**
```ts
import type { UserRecord } from '@acme/identity/types';
export type UserSummary = Pick<UserRecord, 'id' | 'email'>;
```

## RFC-001-SOUND-TYPE-GUARDS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#416-sound-type-guards--boundary-parsers-must--rfc-001-sound-type-guards)

**Counter-Example (Bad):**
```ts
function isUser(v: unknown): v is User {
  return typeof v === 'object' && v !== null && 'id' in v;
}
const asUser = (v: unknown): User => v as User;
```

**Example (Good):**
```ts
function parseUser(v: unknown): User {
  if (typeof v !== 'object' || v === null) throw new TypeError('Expected object');
  const rec = v as Record<string, unknown>;
  if (typeof rec['id'] !== 'string' || typeof rec['role'] !== 'string') {
    throw new TypeError('Invalid User fields');
  }
  return { id: rec['id'], role: rec['role'] };
}
```

## RFC-001-STRICT-TSCONFIG

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)

**Counter-Example (Bad):**
```json
// Missing apps/<app>/tsconfig.json; root/test tsconfig omits workspace source customConditions
{ "compilerOptions": { "strict": false, "noImplicitAny": false } }
```

**Example (Good):**
```json
// apps/web/tsconfig.json — local IDE discoverability + workspace source condition
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "customConditions": ["@openclient/source"]
  }
}
```

## RFC-001-STRONGLY-TYPED-FIRST

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)

**Counter-Example (Bad):**
```bash
set -euo pipefail
curl -s "$URL" | grep '"status"' | sed 's/.*://g'
```

**Example (Good):**
```ts
// Typed Node >= 22.18 erasable .ts CLI
const res = await fetch(url);
const data: HealthPayload = parseHealthPayload(await res.json());
```

## RFC-001-NO-UNNECESSARY-JS-FILES

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)

**Counter-Example (Bad):**
```text
scripts/release-check.mjs   # untyped JS in a strict TS repo
```

**Example (Good):**
```text
scripts/release-check.ts    # strict erasable TypeScript executed natively by Node
```

## RFC-001-EXHAUSTIVE-TYPED-REGISTRIES

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-TOTAL-COUPLED-REGISTRIES`](#rfc-001-total-coupled-registries)

**Counter-Example (Bad):**
```ts
const ROUTE_MAP: Record<string, string> = { home: '/', settings: '/settings' };
```

**Example (Good):**
```ts
type RouteId = 'home' | 'settings';
const ROUTE_MAP = { home: '/', settings: '/settings' } as const satisfies Record<RouteId, string>;
```

## RFC-001-NO-SYNONYM-ALIASES

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#711-no-pure-identity-synonym-aliases-or-11-pass-through-wrappers-should--rfc-001-no-synonym-aliases)

**Counter-Example (Bad):**
```ts
export type AccountId = UserId;
export const fetchAccount = (id: AccountId) => fetchUser(id);
```

**Example (Good):**
```ts
import { fetchUser, type UserId } from '@acme/users';
export { fetchUser, type UserId };
```

## RFC-001-ZERO-PLATFORM-LEAK

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md)

**Counter-Example (Bad):**
```ts
// Inside features/player/controls.ts
const isTv = navigator.userAgent.includes('SmartTV');
```

**Example (Good):**
```ts
// Populated inside platform/device-context.ts and injected via DeviceContext
const isTv = deviceContext.capabilities.isTv;
```

## RFC-001-NO-CONTROLLER-ENV

> **Rule:** [RFC-001 (02-backend-middleware-di.md)](../rfcs/rfc-001/02-backend-middleware-di.md)

**Counter-Example (Bad):**
```ts
// Inside controllers/billing.ts
export function handleCharge() {
  const key = process.env.STRIPE_KEY;
}
```

**Example (Good):**
```ts
// Config read once in bootstrap and injected via dependencies
export function handleCharge(deps: { billingKey: string }) {
  return chargeWithKey(deps.billingKey);
}
```

## RFC-001-SELECTOR-ONLY-STATE

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md)

**Counter-Example (Bad):**
```ts
const activeId = store.getState().session.activeUserId;
```

**Example (Good):**
```ts
const activeId = selectActiveUserId(store.getState());
```

## RFC-001-NO-CYCLES

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md)

**Counter-Example (Bad):**
```text
auth/session.ts -> billing/invoice.ts -> auth/session.ts
```

**Example (Good):**
```text
auth/session.ts -> shared/types.ts <- billing/invoice.ts
```

## RFC-001-MODULARITY-CEILING

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md)

**Counter-Example (Bad):**
```text
src/orders/order-processor.ts   # 340 LOC monolithic module
```

**Example (Good):**
```text
src/orders/validate-order.ts    # 95 LOC
src/orders/calculate-tax.ts     # 80 LOC
```

## RFC-001-MODULARITY-TARGET

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-MODULARITY-CEILING`](#rfc-001-modularity-ceiling)

**Counter-Example (Bad):**
```text
src/reports/formatter.ts        # 215 LOC mixing CSV, JSON, and PDF formatting
```

**Example (Good):**
```text
src/reports/format-csv.ts       # 65 LOC
src/reports/format-json.ts      # 55 LOC
```

## RFC-001-NO-SIBLING-SHIMS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md)

**Counter-Example (Bad):**
```text
src/auth.ts
src/auth/login.ts
```

**Example (Good):**
```text
src/auth/index.ts
src/auth/login.ts
```

## RFC-001-ONE-CLASS-PER-FILE

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md)

**Counter-Example (Bad):**
```ts
export class HttpClient {}
export class RetryPolicy {}
```

**Example (Good):**
```ts
// http-client.ts exports only HttpClient; retry-policy.ts exports only RetryPolicy
export class HttpClient {}
```

## RFC-001-COHESIVE-DIR-BOUNDARIES

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](./rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

**Counter-Example (Bad):**
```text
src/utils-a.ts, src/utils-b.ts, ..., src/utils-z.ts   # 26 flat files in src/
```

**Example (Good):**
```text
src/auth/login.ts, src/billing/invoice.ts, src/telemetry/logger.ts
```

## RFC-001-NO-INTERNAL-BARRELS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#45-explicit-package-boundaries-barrel-elimination--clean-tarball-hygiene-must)

**Counter-Example (Bad):**
```text
src/internal/index.ts   # re-exports internal modules not listed in package.json exports
```

**Example (Good):**
```ts
import { hashToken } from './internal/hash-token.ts';
```

## RFC-001-EXPLICIT-PACKAGE-BOUNDARIES

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#45-explicit-package-boundaries-barrel-elimination--clean-tarball-hygiene-must)

**Counter-Example (Bad):**
```json
{ "exports": { "./*": "./dist/*.js" } }
```

**Example (Good):**
```json
{ "exports": { ".": "./dist/index.js", "./types": "./dist/types.js" } }
```

## RFC-001-NO-GENERIC-BUCKETS

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](./rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

**Counter-Example (Bad):**
```text
packages/helpers/src/misc.ts
```

**Example (Good):**
```text
packages/date-formatting/src/format-iso.ts
```

## RFC-001-DOMAIN-OWNED-CO-LOCATION

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](./rfc-001-readability-and-gates.md#rfc-001-deterministic-module-placement)

**Counter-Example (Bad):**
```text
packages/shared-ui/src/invoice-tax-banner.ts   # domain asset dumped in generic shared UI
```

**Example (Good):**
```text
packages/billing/src/invoice-tax-banner.ts     # owned by billing, composed upward via provider
```

## RFC-001-SINGLE-LIFECYCLE-OWNER

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#414-single-lifecycle-ownership--boot-pipeline-teardown-must--rfc-001-single-lifecycle-owner)

**Counter-Example (Bad):**
```ts
const ctrl = createController({ onError: () => ctrl.dispose() }); // TDZ self-reference
window.addEventListener('pagehide', () => app.dispose());
```

**Example (Good):**
```ts
const ctrl = createController();
bootPipeline.onDispose(() => ctrl.dispose());
```

## RFC-001-PAIRED-GLOBAL-LISTENERS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#415-paired-global-listeners--disposer-cleanup-must--rfc-001-paired-global-listeners)

**Counter-Example (Bad):**
```ts
window.addEventListener('resize', onResize); // never removed
```

**Example (Good):**
```ts
const ac = new AbortController();
window.addEventListener('resize', onResize, { signal: ac.signal });
export const dispose = () => ac.abort();
```

## RFC-001-LAZY-NON-ENTRY-ROUTES

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#417-lazy-non-entry-route-code-splitting--barrel-coalescing-guard-must--rfc-001-lazy-non-entry-routes)

**Counter-Example (Bad):** *(Too Coarse / Static Deferred Import)*
```ts
// 4+ SPA routes statically imported at boot, or boot path importing src/app/deferred/ or *.lazy.ts statically
import { HomeView } from './bootstrap/home-view.js';
import { SearchView } from './deferred/search-view.lazy.js';
import { SettingsView } from './deferred/settings-view.lazy.js';
import { ProfileView } from './deferred/profile-view.lazy.js';
```

**Counter-Example (Bad):** *(Too Fine)*
```ts
// Over-fine micro-splitting: every sub-panel and helper split into separate dynamic chunks
export const routeLoaders = {
  settingsHeader: () => import('./deferred/settings/header.lazy.js'),
  settingsSidebar: () => import('./deferred/settings/sidebar.lazy.js'),
  settingsFooter: () => import('./deferred/settings/footer.lazy.js'),
  settingsForm: () => import('./deferred/settings/form.lazy.js'),
} as const;
```

**Example (Good):** *(3-Layer Boot-Tier Boundary & Domain-Clustered Sweet Spot)*
```ts
// Layer 1: bootstrap/ vs. deferred/*.lazy.ts | Layer 2: AST no-static-deferred-import | Layer 3: 0 deferred markers in dist-lib
import { HomeView } from './bootstrap/home-view.js';
export const routeLoaders = {
  home: async () => HomeView,
  search: () => import('./deferred/search-view.lazy.js'),
  settings: () => import('./deferred/settings-view.lazy.js'),
  profile: () => import('./deferred/profile-view.lazy.js'),
} as const;
```

### Route Chunk Granularity Trade-Off Matrix

| Strategy | First-Click Parse/Eval Tax | Constrained-Device Heap Pressure | Cache Invalidation Blast Radius | Initial Preload-Manifest Overhead |
| :--- | :---: | :---: | :---: | :---: |
| **Initial Cold-Boot Bundle** *(all routes static)* | `0 ms` on click; high cold-boot stall | High (all views resident in heap) | Whole-app hash invalidates on any edit | Minimal manifest, bloated entry JS |
| **Coalesced Shared Barrel** *(`> 6` loaders in 1 hub)* | Medium-high (shared hub pulls siblings) | Medium-high (unused sibling graphs loaded) | Any route edit busts shared chunk | Low manifest, coarse chunking |
| **Over-Fine Micro-Splitting** *(per-widget chunks)* | High RTT/waterfall latency on click | Low per chunk, high metadata churn | Tiny per widget, noisy dependency graph | Bloated preload manifest & chunk map |
| **Domain-Clustered Sweet Spot** *(1 chunk per route domain)* | Low (`1` focused chunk on navigation) | Low (only active domain in heap) | Isolated to edited feature domain | Compact, predictable preload manifest |

## RFC-001-ZERO-DEP-SHARED-CONTRACTS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#418-zero-dependency-wave-0-shared-data-contracts-must--rfc-001-zero-dep-shared-contracts)

**Counter-Example (Bad):**
```ts
// Wave-0 contract package importing runtime validator + Node built-in, or using catch-all exports
import { readFileSync } from 'node:fs';
import { z } from 'zod';
export const MediaItemSchema = z.object({ id: z.string(), title: z.string() });
export type MediaItem = z.infer<typeof MediaItemSchema>;
```

**Example (Good):**
```ts
// Wave-0 package.json: "dependencies": {}, "sideEffects": false, explicit "./media" export
// src/media/item.ts — pure TypeScript types & literal tables only (0 runtime bytes)
export const MEDIA_KINDS = ['movie', 'series', 'audio'] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];
export interface MediaItem {
  readonly id: string;
  readonly kind: MediaKind;
  readonly title: string;
}
```

### Contract Boundary Trade-Off Matrix

| Pattern | Runtime Bundle Impact | Cross-Runtime Safety | Schema Drift Risk | Rule-of-Two Fit |
| :--- | :---: | :---: | :---: | :--- |
| **Runtime-Coupled Import** *(SDK/validator in shared types)* | High (pulls runtime code) | Fails in browser / edge / TV | Low | Never for Wave-0 contracts |
| **Duplicated Cross-Repo Clone** *(copy-pasted interfaces)* | `0` bytes | Safe locally, brittle globally | High (silent wire mismatch) | Anti-pattern once `>= 2` consumers |
| **Wave-0 Zero-Dep Types Package** *(`import type` + `as const`)* | `0` bytes | 100% `isomorphic-pure` | Low (single versioned contract) | Ideal for cross-boundary or `>= 2` consumers |

## RFC-001-TOTAL-COUPLED-REGISTRIES

> **Rule:** [RFC-001 (02-backend-middleware-di.md)](../rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries)

**Counter-Example (Bad):**
```ts
// Uncoupled string keys + silent default fallback mask missing view registrations
const routes: Record<string, string> = { home: '/', settings: '/settings', billing: '/billing' };
const viewRegistry: Record<string, () => Promise<unknown>> = {
  home: () => import('./views/home.js'),
  settings: () => import('./views/settings.js'),
  // 'billing' omitted — tsc passes and silent fallback redirects to home!
};
export function resolveView(key: string) {
  return viewRegistry[key] ?? viewRegistry.home;
}
// Loose reducer map + raw dispatch string silently no-ops on typos:
const reducers: Record<string, (s: unknown, p: unknown) => unknown> = { 'NOTIFICATION/PUSH': (s) => s };
store.dispatch('NOTIFICATIONS/PUSH', { message: 'Saved' });

// Unfrozen bare union + raw >= 3-branch string-literal dispatch chain + bare string keys:
type TrackSwitchMode = 'instant' | 'smooth' | 'keyframe';
const bareKeyHandlers: Record<TrackSwitchMode, () => void> = {
  'instant': () => startPlayback(true),
  'smooth': () => startPlayback(false),
  'keyframe': () => startPlayback(false),
};
function runPlayerCommand(cmd: string, mode: TrackSwitchMode) {
  if (cmd === 'play') return bareKeyHandlers[mode]();
  else if (cmd === 'pause') return pausePlayback();
  else if (cmd === 'seek') return seekPlayback();
}
```

**Example (Good):**
```ts
// Tier 1 Cohesive Fusion or Tier 2 Generic Type-Locked Span (<TKey extends string>) + Fail-Fast Boot
// Plus frozen canonical dispatch constants + exhaustive Record<BuiltInStoreActionType, Reducer>:
export const STORE_ACTIONS = Object.freeze({ NOTIFICATION_PUSH: 'NOTIFICATION/PUSH' } as const);
export type BuiltInStoreActionType = (typeof STORE_ACTIONS)[keyof typeof STORE_ACTIONS];
store.dispatch(STORE_ACTIONS.NOTIFICATION_PUSH, { message: 'Saved' });

// Closed-world frozen `as const` enum-objects + derived unions + exhaustive handler table:
export const TRACK_SWITCH_MODE = /*#__PURE__*/ Object.freeze({
  INSTANT: 'instant',
  SMOOTH: 'smooth',
  KEYFRAME: 'keyframe',
} as const);
export type TrackSwitchMode = (typeof TRACK_SWITCH_MODE)[keyof typeof TRACK_SWITCH_MODE];
export const TRACK_SWITCH_MODES = Object.values(TRACK_SWITCH_MODE);

export const PLAYER_COMMAND = /*#__PURE__*/ Object.freeze({
  PLAY: 'play',
  PAUSE: 'pause',
  SEEK: 'seek',
} as const);
export type PlayerCommand = (typeof PLAYER_COMMAND)[keyof typeof PLAYER_COMMAND];

const COMMAND_HANDLERS: Record<PlayerCommand, (mode: TrackSwitchMode) => void> = {
  [PLAYER_COMMAND.PLAY]: (mode) => startPlayback(mode === TRACK_SWITCH_MODE.INSTANT),
  [PLAYER_COMMAND.PAUSE]: () => pausePlayback(),
  [PLAYER_COMMAND.SEEK]: () => seekPlayback(),
};
export function runPlayerCommand(cmd: PlayerCommand, mode: TrackSwitchMode) {
  return COMMAND_HANDLERS[cmd](mode);
}

// L0 enum guard/parser + Anti-Over-Abstraction boundary (standard DOM tokens stay inline):
export const isPlayerCommand = createEnumGuard(PLAYER_COMMAND);
export const parsePlayerCommand = createEnumParser(PLAYER_COMMAND, 'PlayerCommand');
const btn = document.createElement('button'); // standard DOM/HTML/CSS tokens ('button', 'click', 'hidden') MUST NOT lift
btn.addEventListener('click', () => runPlayerCommand(PLAYER_COMMAND.PLAY, TRACK_SWITCH_MODE.INSTANT));
export class UnknownRegistryKeyError extends Error {
  constructor(registry: string, key: string) {
    super(`Missing key "${key}" in ${registry}`);
  }
}

export function createViewResolver<TKey extends string>(
  routes: Record<TKey, string>,
  views: Record<TKey, () => Promise<unknown>>,
) {
  assertAllKeysCovered(routes, views); // fail-fast at boot
  return (key: TKey) => {
    const loader = views[key];
    if (!loader) throw new UnknownRegistryKeyError('viewRegistry', key);
    return loader;
  };
}
```

## RFC-001-COUPLED-ERROR-REGISTRIES

> **Rule:** [RFC-001 (02-backend-middleware-di.md)](../rfcs/rfc-001/02-backend-middleware-di.md#69-coupled-domain-error-registries--derived-http-statuses-must--rfc-001-coupled-error-registries)

**Counter-Example (Bad):**
```ts
// DomainError accepts raw inline HTTP status codes at throw sites, drifting from the error code
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    public readonly httpStatus: number,
    message: string,
  ) {
    super(message);
  }
}

throw new DomainError('INVOICE_NOT_FOUND', 400, 'Invoice missing'); // wrong status 400 vs 404 elsewhere!
```

**Example (Good):**
```ts
export const BILLING_ERROR_CODE = /*#__PURE__*/ Object.freeze({
  INVOICE_NOT_FOUND: 'INVOICE_NOT_FOUND',
  DUPLICATE_CHARGE: 'DUPLICATE_CHARGE',
} as const);
export type BillingErrorCode = (typeof BILLING_ERROR_CODE)[keyof typeof BILLING_ERROR_CODE];

export interface ErrorDescriptor {
  readonly httpStatus: number;
  readonly defaultMessage: string;
}

export const BILLING_ERROR_REGISTRY: Readonly<Record<BillingErrorCode, ErrorDescriptor>> = Object.freeze({
  [BILLING_ERROR_CODE.INVOICE_NOT_FOUND]: { httpStatus: 404, defaultMessage: 'Invoice not found' },
  [BILLING_ERROR_CODE.DUPLICATE_CHARGE]: { httpStatus: 409, defaultMessage: 'Charge already recorded' },
});

export class DomainError extends Error {
  public readonly httpStatus: number;
  constructor(public readonly code: BillingErrorCode, detail?: string) {
    const descriptor = BILLING_ERROR_REGISTRY[code];
    super(detail ?? descriptor.defaultMessage);
    this.httpStatus = descriptor.httpStatus;
  }
}

throw new DomainError(BILLING_ERROR_CODE.INVOICE_NOT_FOUND);
```

## RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE

> **Rule:** [RFC-001 (02-backend-middleware-di.md)](../rfcs/rfc-001/02-backend-middleware-di.md#68-production-bundle-purity-zero-test-or-mock-leakage-must--rfc-001-no-test-or-mock-in-prod-bundle)

**Counter-Example (Bad):**
```ts
// 1. Barrel-hidden mock import + 2. Runtime flag defeating compile-time DCE
// src/api/index.ts: export * from './mocks';
import { setupWorker } from 'msw/browser';
import { faker } from '@faker-js/faker';

export async function initClient(config: { enableMocks: boolean }) {
  if (config.enableMocks) {
    // Runtime flag keeps msw + faker + mockServiceWorker.js in production dist/
    const worker = setupWorker();
    await worker.start();
  }
  return { sampleName: faker.person.fullName() };
}
```

**Example (Good):**
```ts
// 1. Zero test/mock imports in prod src/ (devDependencies only)
// 2. Compile-time DCE guard (import.meta.env.DEV) if demo opt-in is used
// 3. Build tsconfig.build.json excludes **/__tests__/**, **/*.test.*, **/*.spec.*, **/*.stories.*
// 4. Post-build dist/ & bundle-manifest scanner verifies 0 mockServiceWorker.js / faker / msw markers
export function createProdClient(transport: HttpTransportPort) {
  return { fetchProfile: (id: string) => transport.get(`/profiles/${id}`) };
}
```

## RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL

> **Rule:** [RFC-001 (§4.19)](../rfcs/rfc-001/01-architecture-and-isolation.md#419-maximal-universal-port-kernel-invariant-must)

**Counter-Example (Bad):**
```ts
// UI leaks vendor wire indices and branches on provider identity
if (backendId === 'hosted-server') {
  await backend.resolvePlayback({ subtitleStreamIndex: -1, audioStreamIndex: 2 });
}
```

**Example (Good):**
```ts
// Example (Good):
// UI dispatches purely on canonical L0 execution-boundary descriptors with opaque IDs
if (descriptor.switchMode === 'server-renegotiate') {
  await negotiator.resolveSession({ itemId, audioTrackId: descriptor.id, subtitleTrackId: null, resumePositionSec });
}
```

## RFC-001-NO-ORPHAN-DEFERRED-MODULE

> **Rule:** [RFC-001 (§4.20)](../rfcs/rfc-001/01-architecture-and-isolation.md#420-no-orphan-deferred-module-boundary-must--rfc-001-no-orphan-deferred-module)

**Counter-Example (Bad):**
```ts
// Generic src/app/deferred/ bucket with zero live production callers (imported only in tests)
// src/app/deferred/legacy-wizard.lazy.ts -> never referenced by src/routes/
export function mountLegacyWizard() { /* orphan deferred module */ }
```

**Example (Good):**
```ts
// Domain-owned deferred module with a live production caller via #deferred/* or dynamic import()
// src/features/settings/settings-view.lazy.ts
export const routes = {
  settings: () => import('#deferred/settings-view'),
} as const;
```

## RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES

> **Rule:** [RFC-001 (§4.21)](../rfcs/rfc-001/01-architecture-and-isolation.md#421-strict-closed-world-state--parameter-types-with-l0-runtime-enum-objects-must--rfc-001-strict-closed-param-and-state-types)

**Counter-Example (Bad):**
```ts
// Wide string, widened union, untyped Record, and type-only L0 export
export type PlayMethod = 'direct' | 'hls' | string;
export type SessionStatus = 'idle' | 'active'; // compile-time only: forces raw literals downstream

export function startPlayback(opts: Record<string, unknown>, mode: string): void {
  if (opts['playMethod'] === 'direct' && mode === 'live') { /* ... */ }
}
```

**Example (Good):**
```ts
// L0 contract package exports tree-shakeable frozen enum-object + union type + runtime guard
export const PLAY_METHOD = /*#__PURE__*/ Object.freeze({
  DIRECT: 'direct',
  HLS: 'hls',
} as const);
export type PlayMethod = (typeof PLAY_METHOD)[keyof typeof PLAY_METHOD];
export const isPlayMethod = (v: unknown): v is PlayMethod =>
  v === PLAY_METHOD.DIRECT || v === PLAY_METHOD.HLS;

export interface StartPlaybackOptions {
  readonly itemId: string;
  readonly playMethod: PlayMethod;
  readonly mode: 'vod' | 'live';
}

export function startPlayback(opts: StartPlaybackOptions): void {
  if (opts.playMethod === PLAY_METHOD.DIRECT && opts.mode === 'live') { /* ... */ }
}
```


## RFC-001-CANONICAL-CONFIG-DEFAULTS

> **Rule:** [RFC-001 (02-backend-middleware-di.md)](../rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries)

**Counter-Example (Bad):**
```ts
// Domain config defaults scattered across multiple modules — silent drift when tuned;
// conversely, lifting trivial 0 / 1 / 100 / index literals would be over-abstraction.
// fileA.ts
const retriesA = opts.retries ?? 3;
const timeoutA = opts.timeoutMs ?? 15_000;
// fileB.ts
const retriesB = opts.retries ?? 3;
const timeoutB = opts.timeoutMs ?? 15_000;
```

**Example (Good):**
```ts
// Frozen canonical defaults object for cross-file domain config; trivial literals stay inline.
export const HTTP_CLIENT_DEFAULTS = /*#__PURE__*/ Object.freeze({
  RETRIES: 3,
  TIMEOUT_MS: 15_000,
  BACKOFF_BASE_MS: 250,
} as const);

// Trivial structural/math literals (-1, 0, 1, 2, 10, 100), indices, bitmasks, and single-use local bounds stay inline:
const firstItem = items[0];
const hasFlag = (mask & 0x04) !== 0;
const percent = Math.min(100, Math.max(0, rawScore));
```

## RFC-001-UNIDIRECTIONAL-DEPENDENCIES

> **Rule:** [RFC-001 (§4.2)](../rfcs/rfc-001/01-architecture-and-isolation.md#42-unidirectional-dependency-rule-must)

**Counter-Example (Bad):**
```ts
// Tier 2 playback plugin imports Tier 3 View and sibling Analytics plugin directly
import { PlayerView } from '../views/PlayerView.ts';
import { trackPlay } from '../analytics/tracker.ts';
```

**Example (Good):**
```ts
// Tier 2 plugin imports only Tier 1 contracts and emits on typed EventBus
import type { PlaybackEvent } from '../types/playback.ts';
import { eventBusPlayer } from '../bus/playerBus.ts';
```

## RFC-001-EVENT-BUS-DECOUPLING

> **Rule:** [RFC-001 (§4.3)](../rfcs/rfc-001/01-architecture-and-isolation.md#43-event-bus-lateral-decoupling-must)

**Counter-Example (Bad):**
```ts
// Playback engine calls analytics, watch-history, and paywall directly
function onPlay(id: string): void { analytics.send(id); history.save(id); paywall.check(id); }
```

**Example (Good):**
```ts
// Orthogonal subscribers own their registration and symmetric teardown
const unsub = eventBusPlayer.on('play', ({ id }) => analytics.send(id));
export const destroy = (): void => unsub();
```

## RFC-001-PARAMETRIC-FACTORIES

> **Rule:** [RFC-001 (§5.3)](../rfcs/rfc-001/01-architecture-and-isolation.md#53-higher-order-parametric-factories-with-greppable-symbol-comments-should)

**Counter-Example (Bad):**
```ts
// Copy-pasted getters per slot without parametric factory
const currentEpisodeName = (s: State) => s.currentEpisode.name;
const nextEpisodeName = (s: State) => s.nextEpisode.name;
```

**Example (Good):**
```ts
// Parametric factory with greppable symbol comments above computed keys
// currentEpisodeName / nextEpisodeName
const createEpisodeName = (slot: 'currentEpisode' | 'nextEpisode') => (s: State) => s[slot].name;
```

## RFC-001-SAFE-DEFAULT-CAPABILITY-CONTRACT

> **Rule:** [RFC-001 (§6.1)](../rfcs/rfc-001/02-backend-middleware-di.md#61-client-safe-default--spread-override-capability-contract-must)

**Counter-Example (Bad):**
```ts
// Platform adapter omits defaults, forcing `if (ctx.exitAppCallback)` checks everywhere
export const getTizenContext = () => ({ manufacturer: 'Samsung' });
```

**Example (Good):**
```ts
// Spread safe-default initialState first and override only diverging capabilities
export const getTizenContext = () => ({ ...initialState.deviceContext, manufacturer: 'Samsung', exitAppCallback });
```

## RFC-001-PLUGIN-LIFECYCLE

> **Rule:** [RFC-001 (§4.4)](../rfcs/rfc-001/01-architecture-and-isolation.md#44-self-registering-plugin-lifecycle--named-reactive-watchers-must)

**Counter-Example (Bad):**
```ts
export function mountPlayer(host: Host) {
  host.on('route', () => { /* anonymous watcher, never torn down */ });
}
```

**Example (Good):**
```ts
export const createPlayerPlugin = (host: Host, cfg: PlayerConfig): Plugin => {
  if (!cfg.streamEndpoint) throw new TypeError('Missing streamEndpoint');
  const stop = host.watch(watchThenLoadStream);
  return { name: 'player', install: () => host.registerModule('player', slice), destroy: () => stop() };
};
```

## RFC-001-WIRE-CONTRACT-SEPARATION

> **Rule:** [RFC-001 (01b §2.5)](../rfcs/rfc-001/01b-graph-simplification-and-package-boundaries.md#25-wire-protocol-contracts-vs-transport-vs-execution-separation-should)

**Counter-Example (Bad):**
```ts
// Wave-1 DTO package imports concrete HTTP transport and DOM player engine
import { retryFetch } from '@example/http-transport';
export interface PlaybackSessionDto { id: string; url: string; }
```

**Example (Good):**
```ts
// Pure Wave-1 wire contract: zero transport or execution imports
export interface PlaybackSessionDto { readonly id: string; readonly url: string; }
export const isPlaybackSessionDto = (v: unknown): v is PlaybackSessionDto =>
  typeof v === 'object' && v !== null && typeof (v as PlaybackSessionDto).id === 'string';
```

## RFC-001-CLOSED-LITERAL-BOUNDARY

> **Rule:** [RFC-001 (§6.10)](../rfcs/rfc-001/02-backend-middleware-di.md#610-closed-world-literal--census-boundary-must--rfc-001-closed-literal-boundary)

**Counter-Example (Bad):**
```ts
// Scattered runtime literals across protocol, DOM, discriminant, config, and diagnostic classes
export async function syncSession(btn: HTMLElement, state: Record<string, string>) {
  if (state['mode'] === 'offline') return; // UNTYPED_DISCRIMINANT_OR_KEY
  btn.setAttribute('data-sync-state', 'pending'); // UI_DOM_INTERACTION
  const res = await fetch('/api/v1/session', { method: 'POST' }); // PROTOCOL_TRANSPORT
  if (!res.ok) throw new Error('Session sync failed after 4500ms'); // DIAGNOSTIC_LOG_MESSAGE + MAGIC_NUMERIC_CONFIG
}
```

**Example (Good):**
```ts
// SSOT catalogs + coupled defaults (STRUCTURAL_OR_SSOT) while language primitives stay inline (LANGUAGE_PRIMITIVE)
const SYNC_MODE = /*#__PURE__*/ Object.freeze({ OFFLINE: 'offline' } as const);
const SYNC_ROUTES = /*#__PURE__*/ Object.freeze({ SESSION: '/api/v1/session' } as const);
const SYNC_DEFAULTS = /*#__PURE__*/ Object.freeze({ TIMEOUT_MS: 4_500 } as const);

export function formatParts(parts: readonly string[]): string {
  // LANGUAGE_PRIMITIVE exemptions: typeof 'string', '', ',', 0, 1, 'utf8'
  return parts.filter((p) => typeof p === 'string' && p.length > 0).join(',');
}
```