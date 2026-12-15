<div align="center">

# RFC-002: Build-Once Runtime Base-Path, Subpath Edge Routing & Packaged Smart TV Delivery

**Standardizes single-artifact promotion across root domains, ephemeral PR subpaths, canary channels, and packaged `file://` Smart TV WebViews.**

![RFC-002](https://img.shields.io/badge/RFC--002-v1.1%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Twelve-Factor](https://img.shields.io/badge/Standard-Twelve--Factor%20V-22c55e.svg)

[<kbd>&nbsp;RFC Hub&nbsp;</kbd>](../../README.md) [<kbd>&nbsp;RFC-001&nbsp;</kbd>](../rfc-001/README.md) [<kbd>&nbsp;RFC-003&nbsp;</kbd>](../rfc-003/README.md)

</div>

---

## 1. Problems Solved (BLUF)

1. **Compile-Time Path Lock-In:** Baking `PUBLIC_URL` or Vite `base` at build time forces separate artifacts per environment (`dev`, `stg`, `prd`, PR previews), invalidating QA sign-off and breaking [Twelve-Factor Factor V](https://12factor.net/build-release-run).
2. **Preload Scanner Race on Dynamic Subpaths:** Injecting `<base href>` after HTML parsing starts lets the browser preload scanner fire `<script src="./entry.js">` against the wrong root path.
3. **Cache Poisoning & Missing Asset Masking:** Rewriting nonexistent `.js`/`.css` requests to `index.html` hides broken chunk deploys behind `200 text/html` responses; long-caching `index.html` strands users on stale bundles.
4. **Smart TV Packaged App & Legacy Engine Drift:** Samsung Tizen (`.wgt`) and LG webOS (`.ipk`) run over `file://` or `widget://` protocols on legacy Chromium 53–70 engines lacking `globalThis` and ES2022 syntax.

---

## 2. Normative Requirements (`MUST` / `SHOULD`)

### 2.1 Deterministic Runtime Base-Path Precedence (`MUST`)
Every SPA runtime **MUST** resolve its mount prefix dynamically at boot in strict priority order:
1. Explicit programmatic override
2. `window.__BUILD_ONCE_BASE_PATH__`
3. `<meta name="build-once-base-path" content="...">`
4. Matched URL mount patterns (`/previews/pr-<n>`, `/releases/<id>`)
5. Root fallback `'/'`

### 2.2 Packaged TV & Legacy Browser Safety (`MUST`)
- Packaged protocols (`file:`, `widget:`, `tizen:`, `webos:`, `capacitor:`) **MUST** resolve relative static assets via `./` and route redirects via `#/` hash URLs.
- Open redirects (`//evil.example`, `javascript:`) **MUST** be sanitized at the redirect resolver boundary.
- Runtime base-path libraries **MUST** ship an ES2017 `./legacy` export that does not assume `globalThis`.

### 2.3 Edge Routing & Split-Cache Invariants (`MUST`)
- Bare subpath mounts (`/previews/pr-142`) **MUST** return `302` to trailing-slash canonical mounts (`/previews/pr-142/`).
- Missing files containing a static extension (`.js`, `.css`, `.png`, `.json`) **MUST** return `404` and **MUST NOT** rewrite to `index.html`.
- Hashed assets **MUST** carry `Cache-Control: public, max-age=31536000, immutable`; HTML entrypoints and `version.json` **MUST** use short revalidated caching (`max-age=300` or `no-store` when preview-gated).
- Preview-token gating **MUST** respond `403` (`Cache-Control: no-store`) to unauthenticated `/previews/*` requests, exchange valid `?preview_token=...` for an `HttpOnly; Secure; SameSite=Lax` cookie, and `302` with the token stripped from the URL.
- **Preview SEO Isolation (`MUST`):** Every `/previews/*` response (both `200` preview mounts and `403` gated denials) **MUST** emit `X-Robots-Tag: noindex, nofollow` so ephemeral staging/PR builds are never indexed by search engines.
- **Ephemeral Preview Billing Hygiene (`SHOULD` — Tier 2 Soft Heuristic):** S3 artifact buckets hosting `/previews/*` **SHOULD** enforce automated S3 Lifecycle expiration (`14–30` days) and PR-close prefix cleanup so forgotten preview artifacts never accumulate unbounded storage bills.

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
