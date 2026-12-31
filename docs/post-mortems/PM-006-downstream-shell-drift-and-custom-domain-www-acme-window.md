<div align="center">

# PM-006 — Downstream Consumer Shell-Chrome Drift, `www.` Subdomain Blind Spot & Premature ACME Browser Check

**Blameless post-mortem & Goodhart's Law audit: bumping a shared UI-kit semver range left ~540 lines of forked shell chrome and single-item `/libraries` fallback live in a downstream consumer app despite green CI, apex-only live verification missed a missing `www.` DNS record (`NXDOMAIN`), and understating Firebase custom-domain ACME latency triggered an early browser click-through.**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%203.5%20%26%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Propagation Spec: RFC-005 v1.5](https://img.shields.io/badge/RFC--005-v1.5%20Section%204.5-22c55e.svg)](../../rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#45-shared-component-first-then-propagate-must-on-defects--should-on-new-capabilities)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

**Rule Examples:** [`RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES`](../../examples/rfc-004.md#rfc-004-api-first-and-outcome-only-web-gates)

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-006` |
| **Date** | `2026-12-23` |
| **Trigger Type** | `CI-Blind Escape` (recurring downstream consumer UI/shell drift + `www.` subdomain `NXDOMAIN` escape + premature ACME browser check) |
| **Severity** | `P2` (flagship consumer app visibly lagged upstream workbench shell and routed `/libraries` `Movies` clicks to a single show; `www.bradleyawodu.com` unresolved until DNS import and hit pre-activation `CN=firebaseapp.com` warning + `404` when opened early) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/best-media-software-system-ever`, `openwebclient/openwebclient`, `bbcawodu/portfolio`, `bbcawodu/engineering-rfcs`, `bbcawodu/ai-context` |
| **Detection Latency** | Caught manually across Waves 3–4 (`2nd+` recurrence of downstream UI drift); `T+24h` after apex `bradleyawodu.com` cutover for missing `www.bradleyawodu.com` |
| **Status** | `Active Remediation` (`best-media-software-system-ever#47` & `#48` merged & live-verified; `www.bradleyawodu.com` DNS imported and in Firebase ACME propagation; RFC & `verify_live_origins.ts` `10/10` ratchets staged) |

### Executive Summary (Plain English)

- **What real users experienced:** First, the flagship consumer media app (`openwebclient-media.web.app`) lagged visually behind the upstream component workbench (`openwebclient-workbench.web.app`) — keeping an older top-bar theme button, inline inspector markup, mobile drawer instead of native bottom-bar, and routing clicking **Movies** on `/libraries` to a single film (`Sintel`, mislabeled `SERIES`) instead of a `Movies` collection grid. Second, visiting `www.bradleyawodu.com` failed with `NXDOMAIN` even after `bradleyawodu.com` was live-verified; then, visiting `www.bradleyawodu.com` ~5 minutes after adding Cloudflare DNS records hit Chrome's "Unsafe site" (`CN=firebaseapp.com`) warning and Firebase's `"Site Not Found"` (`404`) page.
- **What automated / agent checks reported:** `best-media-software-system-ever` passed `100/100` `rfc-score`, `97%` coverage, and `5/5` E2E because its tests asserted its own legacy inline shell IDs (`#theme-toggle`, `#bmsse-li-tpl`) after bumping `@openwebclient/ui-kit` semver. Meanwhile, `verify_live_origins.ts` passed `9/9` checks on apex `https://bradleyawodu.com/` without checking `https://www.bradleyawodu.com/`, and the DNS handoff understated Firebase's 5-minute ACME/ownership polling pipeline as `"1–5 minutes"` instead of the observed `15–45 minutes`.
- **Core structural lesson:** Bumping a shared library's semver version does not delete forked consumer shell chrome, apex-only origin checks leave `www.` blind spots, and custom-domain cutovers must never instruct operators to open the hostname in a browser before the agent confirms `hostState === 'HOST_ACTIVE'` and `certState === 'CERT_ACTIVE'` via the read-only hosting API.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-22 08:52` | `www.bradleyawodu.com` custom domain registered on Firebase Hosting (`redirectTarget: "bradleyawodu.com"`), but Cloudflare DNS only received apex `A` records | Hosting API + DNS | `verify_live_origins.ts` (`9/9`) tested apex `bradleyawodu.com` only — `www.` remained `HOST_UNHOSTED` (`NXDOMAIN`) |
| `2026-12-23 18:30` | Upstream `openwebclient#78` (`workbench`) shipped consolidated `<sbc-side-nav>` `Lab ▾` menu, Light Theme top-bar fixes, and `<sbc-layout-inspector>`; `best-media#46` shipped with `100/100` `rfc-score` | PR Merge Gate (`green`) | Baseline `T+0` — consumer app kept ~540 lines of forked shell templates pinned in `spec/product-spec.json` |
| `2026-12-23 19:00` | Human operator noticed clicking **Movies** on `/libraries` opened a single item instead of a movie collection and flagged top-bar/shell lag behind `workbench` | Human review | **Detection Latency: `T+30m`** (2nd+ cross-wave recurrence of downstream UI lag) |
| `2026-12-23 20:45` | Two zero-overlap PRs (`#47` shell chrome parity, `#48` `/libraries/:id` collection views & browse filters) passed CI and merged (`f5f9f0a6`); operator also reported `www.bradleyawodu.com` broken | Human report + live preview | **Detection Latency for `www.`: `T+36h`** |
| `2026-12-23 21:28` | Operator imported RFC 1035 BIND records (`www` `CNAME` + `_acme-challenge.www` `TXT`); handoff estimated `1–5 min`, and operator opened `www.bradleyawodu.com` at `T+4m`, hitting `CN=firebaseapp.com` warning + `404` | Human browser + Firebase REST API | Firebase polls every 5 min (`21:28:51Z -> 21:33:51Z -> 21:38:52Z`, `CERT_PROPAGATING` at `21:41:40Z`); **MTTR: `T+15–35m` async TLS** |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did the consumer app lag visibly behind the upstream workbench even though both consumed `@openwebclient/ui-kit@^0.1.19`?**
   - The consumer app still rendered ~540 lines of local shell templates (`#bmsse-li-tpl`, `#theme-toggle`, `drawer`-only mobile nav, custom top padding) instead of mounting `<sbc-layout-inspector>` and `<sbc-side-nav>`'s consolidated `Lab ▾` / `bottom-bar` primitives.
2. **Why did green CI (`100/100` `rfc-score`, `97%` coverage, `5/5` E2E) fail to catch both the forked shell and the broken `/libraries` click?**
   - Consumer tests and `spec/product-spec.json` asserted the legacy forked IDs (`#theme-toggle`, `#bmsse-li-tpl`), and no E2E or `verify_live_origins.ts` probe clicked a `/libraries` card to verify `contentKind === 'collection'` or compared shell chrome against upstream workbench primitives.
3. **Why did `www.bradleyawodu.com` stay broken (`NXDOMAIN`) after `PM-005` upgraded `verify_live_origins.ts` to `9/9`?**
   - `verify_live_origins.ts` verified the apex domain (`https://bradleyawodu.com/`) and the `*.web.app` origin (`https://bbcawodu-portfolio.web.app/`), omitting `https://www.bradleyawodu.com/` -> `https://bradleyawodu.com/` redirect verification.
4. **Why did the user hit an "Unsafe site" warning and Firebase `"Site Not Found"` (`404`) right after importing the correct Cloudflare DNS records?**
   - Firebase Hosting's custom-domain verifier advances on a 5-minute poll cadence (`OWNERSHIP_MISSING -> OWNERSHIP_PENDING -> HOST_ACTIVE + CERT_PROPAGATING -> CERT_ACTIVE`, observed `15–45` minutes end-to-end). While `HOST_UNHOSTED` and `CERT_VALIDATING`, Firebase's edge serves its fallback `CN=firebaseapp.com` certificate and `404 Site Not Found`.
5. **Why did the handoff cause a premature browser visit during that unsafe window?**
   - The handoff quoted an uncalibrated `"1–5 minutes"` estimate and left verification to the operator instead of stating the empirical `15–45 minute` async window, warning against opening the hostname early (which also risks Fastly `Vary: accept-encoding` `404` negative caching per `PM-005`), and polling `customDomains` read-only from the agent first.

---

## 3. Goodhart's Law Audit Table

> **Goodhart's Law (Plain English):** *"When a measure becomes a target, it ceases to be a good measure."* A semver bump in `package.json`, a `9/9` apex-only smoke check, and a `1–5 min` estimate all looked complete while missing real user behavior.

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Downstream `package.json` bumped to `@openwebclient/ui-kit@^0.1.19` with `100/100` `rfc-score` & `5/5` E2E | Consumer app kept ~540 LOC of forked shell chrome (`#theme-toggle`, inline `#bmsse-li-tpl`, mobile `drawer`) and `/libraries` `Movies` clicked into single item `feature-001` (`SERIES`) | **Zero forked consumer chrome templates after upstream promotion** + live `verify_live_origins.ts` shell & `/libraries/:id` collection assertions | Amend `RFC-005 Section 4.5` (`RFC-005-SHARED-FIRST-PROPAGATION`), merge `#47` & `#48`, and add shell + `/libraries/lib-movies` assertions to `verify_live_origins.ts` |
| **2** | `verify_live_origins.ts` passed `9/9` including apex `https://bradleyawodu.com/` | `https://www.bradleyawodu.com/` returned `NXDOMAIN` (`HOST_UNHOSTED`) for visitors typing `www.` | **Both apex `<domain>` and `www.<domain>` redirect verified** in real headless Chrome (`301` -> apex, valid TLS, `0` errors) | Upgrade `verify_live_origins.ts` to `10/10` with `Portfolio (www Subdomain -> Apex Redirect)` check + `1.1.1.1` fallback when local OS negative DNS cache is stale |
| **3** | Handoff said `"Wait 1–5 minutes for ACME TLS"` after Cloudflare DNS import | Opening `www.bradleyawodu.com` at `T+4m` hit `CN=firebaseapp.com` TLS warning + `404 Site Not Found` and risked Fastly `Vary: accept-encoding` negative cache | **Zero browser visits before `hostState === 'HOST_ACTIVE'` AND `certState === 'CERT_ACTIVE'`** confirmed via read-only hosting API (`15–45m` window) | Amend `RFC-004 Section 3.5` (`RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES`) and `ai-context` L0/modules to mandate API-first polling + pre-activation browser warning |

### Linked Pull Requests & Remediation Commits

- `openwebclient/best-media-software-system-ever#47` — Slice A Workbench shell chrome, `Lab ▾` menu, mobile `bottom-bar`, hero-first tour & shared `<sbc-layout-inspector>` (`MERGED`):
https://github.com/openwebclient/best-media-software-system-ever/pull/47
- `openwebclient/best-media-software-system-ever#48` — Slice B `/libraries/:id` `contentKind: 'collection'` views, animated film kind fix, `/browse` genre & scale filters (`MERGED`):
https://github.com/openwebclient/best-media-software-system-ever/pull/48

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`bbcawodu/engineering-rfcs`):** Published `PM-006`, amended [RFC-005 Section 4.5](../../rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#45-shared-component-first-then-propagate-must-on-defects--should-on-new-capabilities) to require downstream fork deletion, `spec/product-spec.json` selector reconciliation, and collection-route verification during upstream UI propagation waves, amended [RFC-004 Section 3.5](../../rfcs/rfc-004/README.md#35-zero-fabrication-must) to codify the `15–45m` async custom-domain ACME window + no-early-browser-visit guard + `www.` redirect verification, and synchronized `RFC-005-SHARED-FIRST-PROPAGATION` & `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES` in `rules/rfc-manifest.json`.
- **Pillar 2 — Shared Primitives & Consumer Parity (`openwebclient`):** Replaced ~540 lines of forked consumer shell markup in `best-media-software-system-ever` (`#47`, `#48`) with shared `<sbc-side-nav>` `Lab ▾` / `bottom-bar` and `<sbc-layout-inspector hide-trigger>`, and added `/libraries/:id` `contentKind: 'collection'` routing.
- **Pillar 3 — Automated Verification Gate (`verify_live_origins.ts`):** Expanded live headless-Chrome regression from `9/9` to `10/10` checks by adding `Portfolio (www Subdomain -> Apex Redirect)` (`https://www.bradleyawodu.com/` -> `https://bradleyawodu.com/`) and strengthening the `Best-Media Consumer App` probe to verify `<sbc-layout-inspector>`, `Lab ▾`, zero legacy `#theme-toggle`, mobile `bottom-bar`, and `/libraries/lib-movies` collection cards.
- **Pillar 4 — AI Operating Contracts (`bbcawodu/ai-context`):** Updated `.ai/core.md` (`L0`), `.ai/modules/communication-core.md`, `.ai/modules/cloud-ci-and-delivery.md`, `workspace/modules/workspace-rules.md`, and `.ai/modules/environment.md` so future custom-domain cutovers never tell operators to browse early and upstream UI waves always sweep downstream shell forks.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Practice Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| **"Wait 1–5 min then operator checks new custom domain in browser / `/tmp` script"** | Informal handoff practice | `0` catches; caused `CN=firebaseapp.com` warning + `404` confusion + Fastly negative-cache risk | **Prune / Replace** | Replaced with empirical `15–45m` async window, explicit do-not-browse-early warning, and agent read-only `customDomains` API polling until `HOST_ACTIVE` + `CERT_ACTIVE` |
| **Consumer `spec/product-spec.json` assertions pinning legacy local shell fork IDs (`#theme-toggle`, `#bmsse-li-tpl`)** | Repo-local spec | Actively masked downstream UI drift behind green E2E | **Prune / Replace** | Replaced with shared-component contract assertions (`<sbc-layout-inspector>`, `<sbc-side-nav>` `Lab ▾` / `bottom-bar`, `/libraries/:id` collection routing) |

---

## Where to Go Next

- **Governing Specs:** [**RFC-004 Section 3.5 — Zero Fabrication & Web Gates →**](../../rfcs/rfc-004/README.md#35-zero-fabrication-must) &nbsp;·&nbsp; [**RFC-005 Section 4.5 — Shared-First & Fork Deletion →**](../../rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#45-shared-component-first-then-propagate-must-on-defects--should-on-new-capabilities)
- **Prior Post-Mortem:** [**PM-005 — Authenticated SaaS Console UI Drift & CDN Negative Cache →**](./PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
