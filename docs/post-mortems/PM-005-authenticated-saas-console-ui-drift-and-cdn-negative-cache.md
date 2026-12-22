<div align="center">

# PM-005 — Authenticated SaaS Console UI Drift (4-Strike) & Custom-Domain CDN Negative-Cache Escape

**Blameless post-mortem & Goodhart's Law audit: four consecutive manual web-console walkthroughs drifted from live authenticated SaaS dashboards despite `search_web` verification against official vendor docs, and `curl /version.json` reported `HTTP 200` on `https://bradleyawodu.com/` while real browsers hit a Fastly-cached `HTTP 404 Site Not Found` under compressed `Accept-Encoding` headers.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%203.5%20%26%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Delivery Gate: RFC-001 §10.12](https://img.shields.io/badge/RFC--001-Section%2010.12-22c55e.svg)](../../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-005` |
| **Date** | `2026-12-22` |
| **Trigger Type** | `3-Strike Error Class` (4th occurrence of SaaS web-console UI walkthrough drift) + `CI-Blind Escape` (custom-domain `404 Site Not Found` in real browser after `curl /version.json` `HTTP 200`) |
| **Severity** | `P2` (human operator friction across 4 console flows; `~11 minutes` cached `404` on newly attached `https://bradleyawodu.com/` under browser `Accept-Encoding` headers) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `bbcawodu/engineering-rfcs`, `bbcawodu/ai-context`, `bbcawodu/portfolio`, `build-once-spa/Build-Once-SPA-Platform` |
| **Detection Latency** | Immediate on each manual UI walkthrough (`4` strikes); `T+11m` on `https://bradleyawodu.com/` cached `404` (caught by human browser load after `curl /version.json` passed) |
| **Status** | `Verified Closed` (`RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES` codified; `ai-context` L0/modules synced; `verify_live_origins.ts` upgraded to `9/9` real headless-Chrome permanent origins including `https://bradleyawodu.com/`) |

### Executive Summary (Plain English)

- **What real users experienced:** Across four manual cloud/registrar setups (GitHub settings, Firebase Console, Cloudflare domain registration, and Cloudflare DNS record editor fields), step-by-step UI instructions cited sidebar paths and form labels that did not match the live authenticated screens. Immediately after attaching `bradleyawodu.com` to Firebase Hosting, opening `https://bradleyawodu.com/` in Chrome returned Firebase's `"Site Not Found"` (`HTTP 404`) even though `curl https://bradleyawodu.com/version.json` had already returned `HTTP 200`.
- **What automated / agent checks reported:** The agent ran `search_web` against official vendor docs (`firebase.google.com`, `developers.cloudflare.com`) and treated vendor-doc UI paths as live ground truth, and ran `curl` against `/version.json` (which bypassed Fastly's cached `Accept-Encoding: gzip, deflate, br, zstd` `404` entry on `/`).
- **Core structural lesson:** Vendor documentation lags live authenticated SaaS dashboards by months, and `curl /version.json` does not test the browser cache key on `/`. **Automate every programmable step via CLI, REST API, or standard declarative import (e.g., RFC 1035 BIND file) first; for human-only web gates, provide account-agnostic deep links + target values/outcomes without guessing sidebar labels; and never declare a custom domain live without real headless-browser verification of `/`.**

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-21` – `2026-12-22 07:45` | Strikes 1 & 2: GitHub settings labels and Firebase Console sidebar (`Hosting & Services` with separate `App Hosting` / `Hosting` vs. docs' `Build > Hosting`) drifted from walkthrough instructions | Human operator | `search_web` vendor docs lagged live authenticated console IA |
| `2026-12-22 08:26` | Strikes 3 & 4: Cloudflare Registrar (`Domains > Registrations > Buy domains` vs. docs' `Domain Registration > Register Domains`) and DNS record form fields (Steps 3–4) drifted from docs | Human operator | Triggered mandatory 3-strike / 4-strike post-mortem commitment |
| `2026-12-22 09:06` | `curl https://bradleyawodu.com/version.json` returned `HTTP 200` (`sha-3599492d`); domain reported live without running headless Chrome on `/` | `curl` probe | Baseline `T+0` — Fastly edge had cached `404` on `/` under `Accept-Encoding: br` during pre-`HOST_ACTIVE` window |
| `2026-12-22 09:11` | Operator opened `https://bradleyawodu.com/` in Chrome and hit `"Site Not Found"` (`HTTP 404`) | Human browser + `verify-live-origin.ts` | **Detection Latency: `T+5m`–`T+11m`**; headless Chrome reproduced `HTTP 404` immediately (`x-cache: HIT`, `vary: x-fh-requested-host, accept-encoding`) |
| `2026-12-22 09:19` | Triggered fresh `live` release (`firebase-hosting.yml` run `51020395314`) purging Fastly's edge cache; `verify-live-origin.ts` passed `HTTP/2 200` (`content-encoding: br`, `0` errors) | Headless Chrome (`verify-live-origin.ts`) | **MTTR: `T+8m`**; all `8` permanent URLs + AWS Security Plane verified live |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did four consecutive SaaS console walkthroughs mismatch the live screens?**
   - The instructions specified multi-level sidebar menu paths and exact form-field labels sourced from official vendor documentation pages.
2. **Why did official vendor documentation (`firebase.google.com`, `developers.cloudflare.com`) disagree with the live UI?**
   - Large SaaS platforms run continuous navigation A/B tests and console IA redesigns that ship weeks or months ahead of public documentation updates, and agents have zero read access to authenticated third-party browser sessions.
3. **Why was the user even sent into a web console for steps like Firebase site creation, custom-domain attachment, and DNS hardening?**
   - The workflow defaulted to writing manual web-UI walkthroughs instead of treating official CLIs (`gcloud`, `gh`), REST APIs (`firebasehosting.googleapis.com/v1beta1`), and standard declarative file imports (IETF RFC 1035 BIND zone files) as the primary execution path.
4. **Why did `https://bradleyawodu.com/` return `HTTP 404` in Chrome right after `curl /version.json` returned `HTTP 200`?**
   - Firebase Hosting's Fastly CDN keys cache entries by `vary: x-fh-requested-host, accept-encoding`. An early browser visit during the `CERT_VALIDATING → HOST_ACTIVE` transition populated a cached `404 Site Not Found` entry for `/` under `Accept-Encoding: gzip, deflate, br, zstd`, whereas `curl /version.json` hit an uncached path with no `Accept-Encoding` header.
5. **Why did our verification flow miss that cached `404` before reporting the custom domain live?**
   - The verification step checked `curl /version.json` instead of running real headless Chromium (`verify-live-origin.ts` / `verify_live_origins.ts`) against the root document `/` of the custom domain, and `verify_live_origins.ts` still pointed at legacy `github.io` URLs rather than `https://bradleyawodu.com/` and `*.web.app`.

---

## 3. Goodhart's Law Audit Table

> **Goodhart's Law (Plain English):** *"When a measure becomes a target, it ceases to be a good measure."* Citing vendor-doc UI strings from `search_web` and checking `curl /version.json` looked "verified" while failing real human operators and real browsers.

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `search_web` against official vendor docs for UI sidebar paths & form fields | Live authenticated GitHub, Firebase, and Cloudflare consoles differed 4 times (`Hosting & Services`, `Domains > Registrations`, DNS editor fields) | **Zero manual console clicks for programmable work**; zero invented/stale UI labels on human-only web gates | Codify `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES`: API/CLI/RFC-import first; direct deep links + target values/invariants/outcomes only for human-only billing/signup/MFA |
| **2** | `curl https://bradleyawodu.com/version.json` returned `HTTP 200` | Real browsers requesting `/` with `Accept-Encoding: br` hit a Fastly-cached `HTTP 404 Site Not Found` | **Real headless-Chrome `HTTP 200` on `/` with `0` asset `404`s and `0px` overflow** across every custom domain & CDN origin | Upgrade `verify_live_origins.ts` to test `https://bradleyawodu.com/` + all `7` `*.web.app` origins + AWS Security Plane (`9/9`); purge CDN via fresh `live` release after `HOST_ACTIVE` if pre-activation `404` was cached |
| **3** | `rules/rfc-manifest.json` parity script passed while `"version"` stayed `"v2.24"` and `README.md` badges showed `6` RFCs / `58` rules | Actual repo had `7` RFCs (`RFC-001`..`RFC-007`), `v2.28` tag, and `70` rules, causing downstream `ai-context` pins and portfolio badges to drift | **Single-source manifest version & rule-count parity** across `rfc-manifest.json`, `README.md`, and `ai-context` configs | Sync `rfc-manifest.json` (`v2.29`, `71` rules), `README.md` badges, and `ai-context` pinned tag (`v2.28` -> `v2.29` post-tag) |

### Linked Tracking Issues

- `bbcawodu/portfolio#46` — GCP Firebase Hosting Spark migration & `bradleyawodu.com` custom domain (`CLOSED`, `delivery:live-verified`):
https://github.com/bbcawodu/portfolio/issues/46

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`bbcawodu/engineering-rfcs`):** Published `PM-005`, amended `RFC-004 Section 3.5` to mandate API/CLI/declarative-import first + deep-link/outcome-only human web gates + real browser `/` verification on custom domains, and registered `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES` (`MUST`) in `rules/rfc-manifest.json` (`v2.29`, `71` rules).
- **Pillar 2 — Declarative & Programmatic Automation (`gcloud`, Firebase REST `v1beta1`, RFC 1035 BIND):** Replace manual console wizards with keyless API calls (`customDomains` REST `v1beta1`) and standard RFC 1035 BIND zone-file imports (`/tmp/cf-dns.txt`) whenever vendor web forms are otherwise required.
- **Pillar 3 — Automated Verification Gate (`ai-context/skills/multi-repo-verify/scripts/verify_live_origins.ts`):** Upgraded `verify_live_origins.ts` to verify all `8` permanent HTTPS SPAs (`https://bradleyawodu.com/`, `https://bbcawodu-portfolio.web.app/`, `https://openwebclient-workbench.web.app/`, `https://openwebclient-media.web.app/`, and all `4` `https://build-once-spa-platform.web.app/*` subpaths) + AWS Security Plane `/healthz` (`9/9` real headless-Chrome + API checks).
- **Pillar 4 — AI Operating Contracts (`bbcawodu/ai-context`):** Upgraded the `MUST` rule in `.ai/core.md` (`L0`) and `.ai/modules/communication-evidence.md`, refreshed `.ai/modules/environment.md` (`2026-12-22`), synced `workspace/core.md`, and installed updated local adapters/skills via `node scripts/install.ts`.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| **"Screen-by-screen vendor-doc UI label prescription"** (sub-clause of Manual UI Walkthroughs) | `MUST` | `0` catches; caused `4` false-precision UI mismatches | **Prune / Replace** | Vendor docs lag live authenticated SaaS consoles; replaced with API/CLI/RFC-import first + direct deep-link & exact target values/invariants/outcomes only |
| **`curl /version.json`-only custom-domain check** | Informal practice | Missed Fastly `Accept-Encoding: br` cached `404` on `/` | **Upgrade** | Replaced with mandatory headless-Chrome `/` verification (`verify-live-origin.ts` / `verify_live_origins.ts`) before claiming any custom domain live |

---

## Where to Go Next

- **Governing Spec:** [**RFC-004 — AI Usage & Verification Invariants →**](../../rfcs/rfc-004/README.md)
- **Prior Post-Mortem:** [**PM-004 — Canonical Root-Domain Mirror Lag & Repo Hygiene →**](./PM-004-canonical-root-mirror-and-repo-hygiene-drift.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
