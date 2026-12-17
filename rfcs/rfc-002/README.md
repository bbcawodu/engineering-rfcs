<div align="center">

# RFC-002: Build-Once Runtime Base-Path, Subpath Edge Routing & Packaged Smart TV Delivery

**Standardizes single-artifact promotion across root domains, ephemeral PR subpaths, canary channels, and packaged `file://` Smart TV WebViews.**

![RFC-002](https://img.shields.io/badge/RFC--002-v1.5%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Twelve-Factor](https://img.shields.io/badge/Standard-Twelve--Factor%20V-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001: Style & Testing →**](../rfc-001/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003: Zero-Trust IAM & APIs →**](../rfc-003/README.md)

</div>

---

## 1. Problems Solved (BLUF)

> **Key Terms (Formal & Plain Language):**
> - **Normative (`MUST` / `SHOULD`):** Formal IETF RFC 2119 requirement levels — *in plain English, `MUST` is a hard rule enforced by automated tests, and `SHOULD` is a strong default you only skip with a documented reason.*
> - **Build-Once Artifact Promotion (Twelve-Factor Factor V):** Compiling one immutable release bundle per commit SHA and configuring environments at runtime — *in plain English, build the app once and promote that exact tested bundle from PR preview → staging → production instead of rebuilding per environment.*
> - **Preload Scanner Race:** The browser's speculative HTML parser fetching scripts/styles before a late-running `<base href>` script executes — *in plain English, if the URL prefix is set too late, the browser looks for JS files in the wrong folder and renders a blank page.*
> - **Topological Publish-Before-Consume:** Publishing internal packages strictly from base libraries upward (Layer 0 → Layer 1 → Layer 2) — *in plain English, publish foundational packages first so downstream repos never fail `npm ci` trying to download versions that do not exist yet.*

1. **Compile-Time Path Lock-In:** Baking `PUBLIC_URL` or Vite `base` at build time forces separate artifacts per environment (`dev`, `stg`, `prd`, PR previews), invalidating QA sign-off and breaking [Twelve-Factor Factor V](https://12factor.net/build-release-run).
2. **Preload Scanner Race on Dynamic Subpaths:** Injecting `<base href>` after HTML parsing starts lets the browser preload scanner fire `<script src="./entry.js">` against the wrong root path.
3. **Cache Poisoning & Missing Asset Masking:** Rewriting nonexistent `.js`/`.css` requests to `index.html` hides broken chunk deploys behind `200 text/html` responses; long-caching `index.html` strands users on stale bundles.
4. **Smart TV Packaged App & Legacy Engine Drift:** Samsung Tizen (`.wgt`) and LG webOS (`.ipk`) run over `file://` or `widget://` protocols on legacy Chromium 53–70 engines lacking `globalThis` and ES2022 syntax.
5. **Unpublished-Package CI Breaks & Clean-Checkout Drift:** Referencing unpublished internal packages (`^0.1.0`) in downstream CI causes `E404`, running `typecheck` on a clean monorepo checkout before workspace `.d.ts` emit triggers `TS2307`, and `../<sibling-repo>/...` script paths fail on standalone CI runners.

### 1.2 Quantitative Cost, Engineering-Time & Comparative Adoption Analysis (`SHOULD` — [RFC-001 Section 10.7](../rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic))

*Baseline assumptions: 12-engineer frontend/platform team, conservative `$100/hr` blended engineering rate, 4 target environments/enclaves (`dev`, `PR previews`, `staging/regulated`, `prod`), 8–10 releases/month.*

| Pain Point / Dimension | Status Quo (Per-Env Rebuilds + Enterprise PaaS) | With `RFC-002` (Build-Once S3 OAC + CloudFront JS 2.0) | Conservative Annual Delta |
| :--- | :--- | :--- | :--- |
| **Per-Environment & Air-Gap Rebuilds** | `4×` CI rebuilds + repeated QA/ATO hash re-verification (`~35–45 eng-hrs/mo`) | `1` SHA-256 verified artifact adapting base-path at runtime (`0` rebuilds) | **`420–540 eng-hrs/yr`** (`~$42K–$54K/yr`) reclaimed |
| **Enterprise PaaS + HIPAA/GovCloud Hosting** | `$30K–$54K/yr` SaaS seat/BAA markups or `$2K–$4K/mo` idle staging/NAT Gateways | Private S3 OAC + CloudFront JS 2.0 + 14d preview expiry (`0` NAT Gateways) | **`$30K–$50K/yr`** direct infra/SaaS savings (`$0.05–$1.50/mo` static floor) |
| **Shared Staging Queue & PR Review Bottlenecks** | Engineers wait in shared staging queues (`~40–55 eng-hrs/mo` blocked) | Instant gated `/previews/pr-<n>/` subpaths on 1 shared CDN | **`480–660 eng-hrs/yr`** (`~$48K–$66K/yr`) velocity recovered |
| **Upfront Adoption Investment** | `$0` immediate change | `~2–4 eng-days` to wire `@build-once-spa/*` adapter + CDK construct | Payback in **< 1 month** |

> **Where *Not* to Adopt (Explicit Trade-Off):** If your application is a single-tenant marketing site deployed to one fixed root domain with zero PR preview gating, zero subpath mounts, and zero regulated residency constraints, standard static hosting without runtime base-path resolution is simpler.

---

## 2. Normative Requirements (`MUST` / `SHOULD`)

### 2.1 Deterministic Runtime Base-Path Precedence (`MUST`)
Every SPA runtime **MUST** resolve its mount prefix dynamically at boot in strict priority order:
1. Explicit programmatic override
2. `window.__BUILD_ONCE_BASE_PATH__`
3. `<meta name="app-base-path" content="...">` (must appear in `<head>` before the inline bootstrap `<script>`)
4. Matched URL mount patterns (`/previews/pr-<n>`, `/releases/<id>`)
5. Root fallback `'/'`

### 2.2 Packaged TV & Legacy Browser Safety (`MUST`)
- Packaged protocols (`file:`, `widget:`, `tizen:`, `webos:`, `capacitor:`) **MUST** resolve relative static assets via `./` and route redirects via `#/` hash URLs.
- Open redirects (`//evil.example`, `javascript:`) **MUST** be sanitized at the redirect resolver boundary.
- Runtime base-path libraries **MUST** ship an ES2017 `./legacy` export that does not assume `globalThis`.
- Intra-app transitions **SHOULD** use SPA/hash navigation (reserving hard document reloads strictly for cross-app/cross-origin exits) with idempotent `visibilitychange` resume teardown.

### 2.3 Edge Routing & Split-Cache Invariants (`MUST`)
- Bare subpath mounts (`/previews/pr-142`) **MUST** return `302` to trailing-slash canonical mounts (`/previews/pr-142/`).
- Missing files containing a static extension (`.js`, `.css`, `.png`, `.json`) **MUST** return `404` and **MUST NOT** rewrite to `index.html`.
- Hashed assets **MUST** carry `Cache-Control: public, max-age=31536000, immutable`; HTML entrypoints and `version.json` **MUST** use short revalidated caching (`max-age=300` or `no-store` when preview-gated).
- Preview-token gating **MUST** respond `403` (`Cache-Control: no-store`) to unauthenticated `/previews/*` requests, exchange valid `?preview_token=...` for an `HttpOnly; Secure; SameSite=Lax` cookie, and `302` with the token stripped from the URL.
- **Preview SEO Isolation (`MUST`):** Every `/previews/*` response (both `200` preview mounts and `403` gated denials) **MUST** emit `X-Robots-Tag: noindex, nofollow` so ephemeral staging/PR builds are never indexed by search engines.
- **Ad-Blocker-Resilient Browser Asset Bundling (`MUST`):** Browser SPA releases **MUST** bundle ES modules into neutral asset filenames (e.g., `browserEntry.js`, `assets/workbench-app.js`) so EasyList / EasyPrivacy filters never block static imports containing `/analytics.js`, `/ads/*`, `/vast*`, or `/telemetry*`, and optional boot scripts (`shaka-player`, runtime config) **MUST** attach `onerror` fallbacks so the SPA never white-screens.
- **Ephemeral Preview Billing Hygiene (`SHOULD` — Tier 2 Soft Heuristic):** S3 artifact buckets hosting `/previews/*` **SHOULD** enforce automated S3 Lifecycle expiration (`14–30` days) and PR-close prefix cleanup so forgotten preview artifacts never accumulate unbounded storage bills.

### 2.4 Injectable Package Registry & Topological Publish-Before-Consume (`MUST` / `SHOULD`)
- **Toolchain Version Determinism (`SHOULD` — Tier 2 Soft Heuristic):** Every Node/TypeScript repository **SHOULD** pin its exact runtime baseline via a root `.nvmrc` aligned with `package.json` `"engines"` across local dev and CI workflows to eliminate cross-machine `package-lock.json` churn.
- **Self-Contained Clean-Checkout Typecheck (`MUST` — Tier 1):** Monorepo root `typecheck` scripts **MUST** emit internal workspace `.d.ts` declarations (`build:packages`) prior to downstream workspace typechecking so clean CI checkouts never fail with `TS2307`.
- **Zero Sibling-Repo CI Paths (`MUST` — Tier 1):** Downstream repositories **MUST NOT** depend on `../<sibling-repo>/...` paths in CI scripts; shared governance CLIs (`check-quality`, `lint`, `coverage-gate`) **MUST** be shipped inside published Layer 0 packages (`@build-once-spa/deploy-cli`).
- **Filesystem-to-Package Bijection (`MUST` for Multi-Package Repos):** Every published granular package **MUST** live in its own real workspace directory (`packages/<pkg>/package.json` + `packages/<pkg>/src/`) rather than being sliced synthetically from a shared `src/` tree into `dist-packages/`, so inspecting the filesystem immediately reveals exact package ownership (e.g., `packages/ui-catalog/src/account/SbcAuthGate.ts` → `@openwebclient/ui-catalog`) and cross-package imports use real bare package specifiers enforced by TypeScript.
- **Package Inspectability & Source Navigation (`MUST` / `SHOULD`):**
  - Every publishable TypeScript npm package emitting `"declarationMap": true` **MUST** include `.d.ts.map`, `.js.map`, matching `"src"` TypeScript files in `"files"`, and `"repository": { "type": "git", "url": "...", "directory": "..." }` so IDE **Go to Definition (`F12`)** from any `node_modules` install resolves directly to exact `.ts` source lines rather than compiled `.d.ts` stubs.
  - Multi-package repositories **SHOULD** declare an `"@openclient/source"` export condition on package `"exports"` entries and provide a package-impact CLI (`npm run graph:impact -- <file-or-pkg>`) + multi-root `.code-workspace` so engineers immediately see package ownership and downstream blast radius.
- **Iterative Topological Publish-Before-Consume Rollout (`SHOULD` — Tier 2 Soft Heuristic):** Roll out internal npm packages strictly in topological dependency order—**Layer 0** (`@build-once-spa/*` platform & CLIs) → publish & CI-verify → **Layer 1** (`@openclient/*` / shared libraries) → publish & CI-verify → **Layer 2** (consumer apps)—so downstream CI never references unpublished versions.
- **Injectable Registry Tiers (`SHOULD` — Tier 2 Soft Heuristic):** Support three registry tiers through a single `--registry` / `NPM_REGISTRY_URL` boundary:
  1. **Local dev/CI dry-run:** Local Verdaccio (`$0`, zero network).
  2. **Public OSS portfolio:** **npmjs.org** with GitHub Actions OIDC Trusted Publishing (`id-token: write`, `--provenance`, `$0`, zero `.npmrc` friction for consumers).
  3. **Private enterprise / IaC-managed:** **AWS CodeArtifact** provisioned via CDK (`CodeArtifactRegistryConstruct`: domain, repository, `public:npmjs` upstream proxy, scoped least-privilege IAM read/publish policies, zero wildcard `*` ARNs).

| Failure Mode (Before) | Invariant-Driven End State (After) |
| :--- | :--- |
| Clean CI `typecheck` fails (`TS2307`) because gitignored `dist/*.d.ts` files do not exist yet | Root `typecheck` emits workspace packages first (`build:packages`), deterministic on fresh clones |
| Downstream repos call `node ../build-once-spa-platform/tools/...` and break in standalone CI | Governance CLIs (`check-quality`, `lint`, `coverage-gate`) ship inside `@build-once-spa/deploy-cli` |
| Downstream repos pin `^0.1.0` before upstream packages exist on the registry (`E404`) | Topological Layer 0 → 1 → 2 publish-and-verify rollout against npmjs OIDC or CodeArtifact IaC |

### 2.5 Cloud-Agnostic Delivery Contract & Multi-Cloud Provider Mapping (`SHOULD` — Tier 2 Soft Heuristic)
- **Vendor-Neutral Host Contracts (`SHOULD`):** Model static SPA hosting, edge routing, cache policies, and artifact lifecycle expiry via portable TypeScript contracts (`SpaHostingSpec` + `CloudLifecycleSpec`) so application code, CLIs, and smoke tests never couple to a single cloud vendor. Bind each target cloud through a thin native IaC/deploy adapter rather than a leaky lowest-common-denominator wrapper.

| Portable Capability | AWS Adapter (Reference CDK) | GCP Adapter | Cloudflare Adapter | Heroku / Fly.io / GitHub Pages |
| :--- | :--- | :--- | :--- | :--- |
| **Private Artifact Store** | S3 Bucket (`BLOCK_ALL` + lifecycle expiry) | Cloud Storage Bucket (Uniform access + lifecycle) | R2 / Pages Asset Store | GitHub Pages artifact / Container image + S3/R2 |
| **Subpath Edge Router & Cache** | CloudFront OAC + CloudFront JS 2.0 | Cloud CDN + URL Map / Load Balancer | Cloudflare Workers / Pages `_redirects` | Caddy / Nginx static router / `404.html` SPA fallback |
| **Preview Gating & SEO Isolation** | CloudFront viewer-request cookie + `X-Robots-Tag: noindex` | IAP / Edge Auth + custom response header | Cloudflare Access / Worker header injection | HTTP Basic / middleware + `X-Robots-Tag: noindex` |
| **Artifact Registry** | AWS CodeArtifact (`CodeArtifactRegistryConstruct`) | GCP Artifact Registry (npm) | Public npmjs OIDC / Private registry | Public npmjs OIDC / GitHub Packages |

- **Injectable Static Host Stamping (`SHOULD`):** Delegate platform-specific base-path `<meta>` injection and SPA fallback artifacts (`404.html` + `.nojekyll` on GitHub Pages, `_redirects` on Cloudflare Pages/Netlify, edge-routed `index.html` on S3/CloudFront) to a single platform CLI (`npx build-once-spa stamp-static --dist dist --platform <id> --base-path <path>`) rather than duplicating inline shell/Node snippets across CI workflows.

### 2.6 Constrained-Device UI Memory Reclamation & Bounded Telemetry (`SHOULD` — Tier 2 Soft Heuristic)
- **Viewport Reclamation for Heavy Surfaces (`SHOULD`):** Media-heavy UI components (`SbcResponsiveImage`, `SbcCarousel`, `SbcRecyclerRail`) **SHOULD** coordinate through a single shared `IntersectionObserver` (`createViewportReclaimer`) with a hysteresis overscan band (`rootMargin: '320px 0px'`), eviction cooldown (`>= 1000ms` cancelling on scroll reversal), locked container dimensions (`min-height` / `aspect-ratio` + CSS `content-visibility: auto`) for `0.00` CLS, and a **focus-pin invariant** (`isPinned`) so active D-pad/keyboard focus is never evicted.
- **Universal Deterministic Teardown (`MUST`):** Every Custom Element inheriting `BaseElement` **MUST** abort pending signals, run registered cleanups, disconnect observers, stop `<video>`/`<audio>` decoders, and clear `<img>` `src`/`srcset` on `disconnectedCallback()`, exposing live residency counters (`getComponentMemoryStats`) for diagnostics.
- **Bounded Telemetry Ring Buffers (`SHOULD`):** Client operational telemetry (`createOpsSignalsClient`, `createTelemetryPipeline`) **SHOULD** enforce hard queue ceilings (`maxQueueSize`), strip PII, target neutral ad-blocker-safe endpoints (`/v1/ops/signals`), and flush via `navigator.sendBeacon` on `pagehide` so long offline sessions never leak JS heap memory.
- **RTL Logical Layout & Viewport-Clamped Overlays (`SHOULD`):** Interactive player overlays, rating badges, and scrub previews **SHOULD** use CSS logical properties (`inset-inline-start`, `inset-inline-end`, `border-inline-start`) and viewport-clamped bounds (`max-width: calc(100% - ...)`) so RTL locales and narrow/rotated screens never invert or clip controls.

---

## 3. Delivery Flow

```mermaid
flowchart LR
    BUILD["Compile Once per Commit SHA + Stamp version.json"] --> S3["S3 Prefix (/previews/pr-N/ or /releases/vX/)"]
    S3 --> CF["CloudFront JS 2.0 Viewer-Request Router"]
    CF -->|"Hashed Asset"| IMM["1-Year Immutable Cache"]
    CF -->|"Deep Link (No Ext)"| HTML["index.html (Short Revalidated Cache)"]
    CF -->|"Missing Static Ext"| NF["404 (Never Rewrite to HTML)"]
    HTML --> BOOT["Runtime Base-Path Resolver + Headless Smoke Verify"]
```

---

## 4. Verification Checklist

- [ ] Single artifact promotes unchanged from `/previews/pr-<n>/` to `/releases/<id>/` and `/`.
- [ ] Bare subpath normalization, deep-link refresh, missing static asset `404`, and `version.json` SHA matching pass via live edge verification.
- [ ] Preview gating, `X-Robots-Tag: noindex, nofollow` preview SEO isolation, S3 preview lifecycle expiration, and canary cache-key isolation verified against both CloudFront CDK assertions and a local edge simulator.
- [ ] Packaged `file://` fallback and ES2017 `./legacy` emit verified in CI.
- [ ] Clean-checkout `typecheck` (with wiped `packages/*/dist`), zero `../` sibling CI script paths, and topological registry publish dry-run / OIDC provenance verified in CI.

---

## Where to Go Next

- **Status:** **End of RFC-002 (Specification 2 of 3 complete)** — you now have the full build-once SPA runtime, subpath edge routing, preview gating, and topological npm publishing standard.
- **Navigation:** [**← Previous: RFC-001 — Coding Style & Testing**](../rfc-001/README.md) &nbsp;·&nbsp; [**Next Specification: RFC-003 — Zero-Trust Auth, Client APIs & Serverless IAM →**](../rfc-003/README.md) &nbsp;·&nbsp; [**🏠 All Engineering RFCs →**](../../README.md)
