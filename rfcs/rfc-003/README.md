<div align="center">

# RFC-003: Zero-Trust Client Auth, Least-Privilege Serverless IAM & Authoritative Media Leases

**Defines the server-only security boundary for Smart TV/console activation, OAuth 2.1 replay protection, DynamoDB concurrency leases, KMS edge signing, and AWS IAM blast-radius isolation.**

![RFC-003](https://img.shields.io/badge/RFC--003-v1.7%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Security](https://img.shields.io/badge/IAM-Zero%20Wildcards-FF9900.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001: Style & Testing →**](../rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002: Build-Once SPA →**](../rfc-002/README.md) &nbsp;·&nbsp; [**📺 Device-Lab Hardening →**](#28-device-lab--hardware-certification-hardening-invariants-must--should) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](../rfc-004/README.md)

</div>

---

## 1. Problems Solved (BLUF)

> **Key Terms (Formal & Plain Language):**
> - **Zero-Trust Security:** A security model that assumes no implicit trust in any client device, browser, or network, requiring explicit cryptographic authentication and authorization on every request — *in plain English, never trust the browser or TV; verify every single call on the server before returning data or streams.*
> - **Normative (`MUST` / `SHOULD`):** Formal IETF RFC 2119 requirement levels — *in plain English, `MUST` is a non-negotiable rule checked by CI tests, and `SHOULD` is a strong default you can override with justification.*
> - **Least-Privilege IAM & `LeadingKeys` ABAC:** Attribute-Based Access Control scoping each AWS Lambda's IAM role to exact DynamoDB key prefixes and API actions — *in plain English, every backend function only holds the key to its own locked drawer, so a bug in one function cannot read another function's data.*
> - **RFC 8628 Device Authorization & OAuth 2.1 Replay Revocation:** Standardized second-screen code login paired with single-use rotating refresh tokens tracked by `familyId` — *in plain English, sign in on TV using a 6-character code/QR on your phone, and if a thief ever replays an old refresh token, the server instantly revokes the entire session.*
> - **KMS Asymmetric Signing & Envelope Encryption:** Signing JWTs inside AWS Key Management Service hardware (`kms:Sign`) and encrypting stored partner tokens with a separate rotated symmetric key — *in plain English, private signing keys never exist in app memory, and stored third-party tokens stay unreadable even if someone dumps the database.*
> - **Single-Flight Refresh:** Deduplicating simultaneous `401` token refreshes behind one shared in-flight Promise — *in plain English, if 5 API calls expire at the same instant, refresh the token once and replay all 5 instead of hammering the auth server 5 times.*
> - **Denial-of-Wallet:** Abuse or runaway retry loops driving unbounded serverless billing — *in plain English, capping timeouts, concurrency, and retries so a bug or attacker cannot run up a surprise AWS bill.*
> - **EME / CDM / TEE (`Encrypted Media Extensions` / `Content Decryption Module` / `Trusted Execution Environment`):** W3C browser DRM APIs backed by hardware-isolated decryption slots on Smart TV SoCs — *in plain English, the TV chip's secure vault that decrypts licensed video; each TV only has a small fixed number of vault slots, so failing to close one locks out later playback.*
> - **MSE (`Media Source Extensions`):** W3C JavaScript API for feeding segmented audio/video buffers into `<video>` — *in plain English, how streaming apps feed video chunks into browser memory; timeline gaps can freeze hardware decoders if gap-jump recovery loops infinitely.*
> - **CJK IME (`Input Method Editor`):** Operating-system text composition layer for multi-keystroke scripts (Chinese, Japanese, Korean), indicated by `KeyboardEvent.isComposing` — *in plain English, when a user is mid-composition typing characters, global remote or keyboard shortcuts must stay out of the way.*
> - **OEM Store Certification (Samsung Tizen Seller Office / LG webOS Seller Lounge):** Mandatory real-hardware QA gates enforced by Smart TV manufacturers prior to store publication — *in plain English, strict TV checklists verifying remote media keys, Back-button exit dialogs, background suspend/resume, and clean media teardown; failing a single check delays store release by 1–2 weeks.*
> - **FairPlay Streaming & CKC (`Content Key Context`):** Apple WebKit's hardware DRM handshake in which an application certificate wraps a Server Playback Context (`SPC`) challenge to receive a `CKC` license blob — *in plain English, Safari and Apple TV's encrypted playback handshake; caching the application certificate forever breaks playback whenever the server rotates keys.*
> - **NTP (`Network Time Protocol`) Clock Skew:** Drift between a TV's local hardware clock (often stale after a cold power-on before network time sync completes) and authoritative server UTC time — *in plain English, a freshly booted TV may report the wrong time, making valid DRM licenses look prematurely expired.*
> - **W3C Screen Wake Lock & QoE (`Quality of Experience`) Ring Buffer:** Browser/TV APIs (`navigator.wakeLock`, `webapis.appcommon.setScreenSaver`) preventing display dim/sleep during long-form video, paired with a fixed-capacity circular queue bounding offline telemetry memory — *in plain English, keeping the TV screen awake during a movie and capping queued logs so an extended Wi-Fi drop never triggers an out-of-memory crash.*

1. **Untrusted 10-Foot Devices & Refresh-Token Hijacking:** Smart TVs and consoles cannot hold OAuth secrets safely, and password entry via D-pad fails UX and security bars. Static refresh tokens allow silent session theft.
2. **Bypassable Client Entitlements & Stream Limits:** Client-side paywall, maturity, geo, and concurrent-stream gates are trivially defeated in browser DevTools.
3. **Signing Key Exposure & Over-Privileged Serverless IAM:** Storing JWT/CloudFront private keys in Lambda env vars and attaching wildcard `dynamodb:*` / `Resource: "*"` IAM policies turns one handler bug into full account compromise.
4. **Hot-Path Partner Token Decay & Audit Leaks:** Refreshing external partner OAuth tokens during playback adds tail latency; naive logs leak tokens and PII.
5. **Cascading Partner Fan-Out Failures, Stale Pub/Sub Sockets & Orphaned PR Stacks:** Fanning out partner mutations across multiple linked accounts fails healthy siblings when one token is revoked; naive WebSocket broadcasts accumulate dead `410 Gone` DynamoDB rows and overwrite concurrent edits; un-ordered PR stack teardown leaves behind replicated edge/billing leaks.
6. **Unstandardized Client API Consumption & Fragile Auth Recovery:** Direct `fetch` calls in views, ad-hoc token prop-drilling, mixed `async/await` + `.then()/.catch()`, swallowed generic errors, and naive `401` catch blocks that wipe user sessions during transient `5xx`/`429` backend outages cause silent lockouts, untriageable UI errors, and hung TV/browser requests.
7. **Smart TV Hardware Certification Rejections & WebView Runtime Traps:** Desktop Chrome testing masks real hardware failure classes on Samsung Tizen, LG webOS, Chromium 53–68 WebViews, and Safari/iOS WebKit—including synchronous `SecurityError` crashes on bare `localStorage` access, unregistered TV remote playback keys, silent root-Back exits that fail OEM store QA, unpaused decoders leaking across `visibilitychange` suspends, hung EME/CDM teardown promises exhausting hardware DRM slots (`QuotaExceededError`), silent `NotAllowedError` autoplay rejections, infinite MSE gap-jump loops, smooth-scroll focus drift, repeating intro auto-skips, unhandled native `avplay` `INVALID_STATE` exceptions, stale FairPlay application certificates bricking playback on rotation, cold-boot NTP clock skew masquerading as cryptic `EXPIRED` DRM errors, Chromium 53–68 / WebKit `TextTrack` orphan cue heap leaks, unbounded offline QoE beacon queues causing OOM crashes, MSE `SourceBuffer` `QuotaExceededError` buffer exhaustion, and mid-movie screensaver dim-outs.

### 1.2 Quantitative Cost, Engineering-Time & Comparative Adoption Analysis (`SHOULD` — [RFC-001 Section 10.7](../rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic))

*Baseline assumptions: 10–15 engineer streaming/SaaS org, conservative `$125/hr` blended backend/security rate, AWS `us-east-1` on-demand serverless pricing (zero idle NAT Gateways, DynamoDB `PAY_PER_REQUEST`).*

| Security / Operational Dimension | Status Quo (Shared IAM, Static Keys, Idle VPCs) | With `RFC-003` (Zero-Trust Serverless & `LeadingKeys` ABAC) | Conservative Annual Delta |
| :--- | :--- | :--- | :--- |
| **Idle Auth/VPC Infra Floor** | Always-on auth instances + 2-AZ NAT Gateways (`~$150–$450/mo` idle floor) | ARM64 Node.js 24 Lambda + HTTP API v2 + DynamoDB TTL (`~$1–$8/mo` low-traffic floor; `$0` NAT) | **`~$1.8K–$5.3K/yr`** baseline infra savings per env |
| **IAM Audit & Blast-Radius Remediation** | Manual IAM review + ad-hoc fixes (`~16–24 Senior/SecOps hrs/mo`) | Automated CDK IAM assertions + `LeadingKeys` ABAC + `0` IAM Access Analyzer findings | **`192–288 eng-hrs/yr`** (`~$24K–$36K/yr`) + cross-tenant breach containment |
| **Static Key Rotation & Credential Leaks** | Quarterly `AKIA*` key rotation + incident scramble (`~8–16 eng-hrs/quarter`) | AWS IAM Identity Center SSO (humans) + GitHub OIDC Permission Boundary (CI) | **`32–64 eng-hrs/yr`** + **0** long-lived static secrets |
| **Transient `5xx`/`429` Auth Outage Support Load** | Naive `401` catch wipes sessions -> mass Smart TV re-logins & support tickets | Single-flight refresh isolating terminal `4xx` from transient `5xx`/`429` | **Eliminates mass-logout cascades** during brief upstream blips |
| **Upfront Adoption Investment** | `$0` immediate change | `~3–5 eng-days` to wire isolated roles, KMS keys, and CDK assertions | Payback in **< 1 quarter** (instant on first prevented breach/outage) |

> **Where *Not* to Adopt (Explicit Trade-Off):** Internal-only single-user prototypes with no external tenants, no regulated data, and no production SLA do not need split KMS keys or DynamoDB `LeadingKeys` ABAC until promoted beyond local dev.

---

## 2. Normative Security & IAM Invariants (`MUST`)

### 2.1 Device Activation & OAuth 2.1 Replay Revocation (`MUST`)
- 10-foot devices **MUST** authenticate via **RFC 8628 Device Authorization Grant** (`POST /v1/device-auth/{start,approve,token}`) using single-use, TTL-bounded codes.
- Refresh tokens **MUST** be stored exclusively as cryptographic hashes (SHA-256) bound to a `familyId` and monotonic `generation`.
- Presenting any already-rotated or revoked refresh token **MUST** immediately revoke the entire `familyId`, return `401 TOKEN_REUSE_REVOKED`, and emit a `HIGH`-severity redacted audit event.

### 2.2 Authoritative Concurrency Leases & Edge Signing (`MUST`)
- Playback authorization **MUST** enforce `BEX-PREMIUM-REQUIRED`, `BEX-MATURED-CONTENT`, `BEX-GEO-LOCATION` (`403`), and DynamoDB TTL-backed `BEX-STREAM-LIMIT-REACHED` (`429`) on the server before issuing playback/DRM JWTs and CloudFront Signed Cookies.
- Production JWT and CloudFront policy signatures **MUST** execute via **AWS KMS asymmetric `kms:Sign`** (`ECC_NIST_P256`) so private signing keys never enter runtime memory; public verification keys are published on `/.well-known/jwks.json`.
- **Key Rotation & JWT Lifetime Bounds (`MUST`):** Every signed JWT header **MUST** carry `kid`, `/.well-known/jwks.json` **MUST** support publishing overlapping active and retiring public keys during KMS rotation (preventing global viewer lockouts), and short-lived access/playback JWTs **MUST** enforce a hard maximum TTL (`<= 900s` / `15 min`).

### 2.3 Per-Function Least-Privilege IAM & OIDC Boundaries (`MUST`)
- Every Lambda function **MUST** own an isolated IAM role with **zero** wildcard actions (`*` / `service:*`) and **zero** wildcard resources (`*`).
  - **Reasoned exception (`rfc-allow`):** a few AWS APIs mandate `Resource: "*"` (e.g., `sts:GetServiceBearerToken`, which must be scoped by an `sts:AWSServiceName` condition instead). Suppress the scanner for exactly that line with `// rfc-allow RFC-003-NO-WILDCARD-IAM: <non-empty reason>` on the line directly above it. The reason is required (an empty reason never suppresses), scope is the next line only and only that rule ID, and every active `rfc-allow` is reviewed in the RFC-004 §4.5 Goodhart audit. Never obfuscate code to dodge the pattern.
- DynamoDB single-table access **MUST** be restricted via `ForAllValues:StringLike` on `dynamodb:LeadingKeys` (`DEVICE#*`/`TOKEN#*` vs. `LEASE#*` vs. `VAULT#*`) paired with `Null: { "dynamodb:LeadingKeys": "false" }` so missing-key requests never evaluate vacuously true.
- Serverless Lambda runtimes **MUST** track active LTS releases (**Node.js 24 `NODEJS_24_X`** or newer) and migrate proactively before AWS deprecation windows.
- Asymmetric signing KMS keys (`SIGN_VERIFY`) and symmetric vault encryption KMS keys (`ENCRYPT_DECRYPT`, automatic key rotation enabled) **MUST** be separate keys with non-overlapping IAM grants.
- **Org-Scale Credential Onboarding (`MUST`):**
  - **Human Engineers & Admins:** Authenticate exclusively via **AWS IAM Identity Center (AWS SSO)** (`aws configure sso` / `aws sso login --sso-session <org>`) mapped to least-privilege Permission Sets (`PlatformAdmins`, `Developers`, `ReadOnlyAuditors`) — **never** use the AWS Root user (`arn:aws:iam::<acct>:root`) for CLI/CDK operations and **never** create long-term `AKIA*` IAM User access keys.
  - **CI/CD Deployments:** Authenticate exclusively via **OIDC Federation** (`token.actions.githubusercontent.com`) locked to `repo:<org>/<repo>:ref:refs/heads/<branch>` and constrained by an explicit **IAM Permission Boundary** (zero static AWS access keys stored in CI secrets).
- **Denial-of-Wallet & Billing Blast-Radius Bounds (`MUST` / `SHOULD`):**
  - Public auth/lease Lambda endpoints and async Stream/SNS workers **MUST** enforce explicit timeout/memory bounds, API throttling or concurrency caps, and a dead-letter queue (DLQ) on async refresh consumers so retry storms or abuse cannot trigger runaway billing loops.
  - Serverless stacks **SHOULD** (Tier 2 Soft Heuristic) avoid idle NAT Gateways, use DynamoDB `PAY_PER_REQUEST` with TTL item pruning, and undergo periodic billing-usage optimization reviews.

### 2.4 Proactive Partner Vault Refresh & Redacted Auditing (`MUST`)
- Third-party OAuth credentials **MUST** be KMS-encrypted at rest with proactive TTL (`expiresAt - refreshBuffer`) fanning out via DynamoDB Stream → SNS → async refresh worker.
- Refresh workers **MUST NOT** retry `429` rate limits, **MUST** enforce `maxRefreshRetries`, and **MUST** auto-remediate corrupt tokens (`invalid_grant` / retry exhaustion) by deleting the stored record.
- Structured security audit logs **MUST** recursively redact tokens, secrets, cookies, passwords, and ciphertexts.

### 2.5 Multi-Account Partner Fan-Out, Checksum-Guarded Sync & Ephemeral Teardown (`MUST` / `SHOULD`)
- **Fault-Isolated Multi-Account Fan-Out (`MUST`):** When fanning out outbound partner API mutations (e.g. rich presence or multi-account webhooks) across multiple linked accounts for a single user, services **MUST** isolate per-account execution (`Promise.allSettled`), classify upstream failures into three strict buckets (**transient bounded retry**, **insufficient-scope fail-fast** preserving the stored credential for re-consent, and **corrupt/revoked credential self-healing delete**), and return a structured partial-failure summary so one revoked account never blocks healthy siblings.
- **Checksum-Guarded Optimistic Sync & Self-Pruning Pub/Sub Broadcast (`MUST`):** Serverless state-sync and WebSocket channel broadcast services **MUST** verify deterministic canonical checksums before applying mutations (rejecting drift with `409 Conflict`), isolate subscription rows inside a dedicated `dynamodb:LeadingKeys` partition (`CHANNEL#*`), and auto-delete stale subscribers returning `410 Gone` during fan-out delivery.
- **Ordered Ephemeral PR Teardown (`SHOULD` — Tier 2 Soft Heuristic):** Ephemeral per-PR serverless environments **SHOULD** wire a `pull_request: [closed]` GitHub OIDC teardown workflow that detaches replicated edge/distribution dependencies in reverse order before stack deletion, backed by S3 Lifecycle expiry so zero orphaned PR resources leak cloud spend.

### 2.6 Standardized Client-Side API Consumption, Session Hygiene & OpenAPI Parity (`MUST` / `SHOULD`)
- **Centralized DI Transport & Zero Raw `fetch` in UI (`MUST`):** UI components and views **MUST NOT** call raw `fetch` directly, mutate ad-hoc `window.*` user globals, or pass raw bearer tokens through component props/arguments. All HTTP requests **MUST** traverse a centralized typed DI HTTP client reading auth headers from scoped session state/selectors and enforcing explicit request cancellation/timeout bounds (`AbortSignal` + `timeoutMs`).
- **Domain-Distinguishable Errors with Legacy-Safe Preserved `cause` (`MUST`):** Client API transports and domain adapters **MUST** throw structured, domain-distinguishable errors (`HttpApiError` carrying `domain`, `status`, `code`, `retryable`, and explicit instance-assigned `this.cause` so ES2017 Smart TV WebViews never drop root causes when `super(message, { cause })` is unsupported) so UI error screens display stable diagnostic error codes and log each terminal failure once without duplicate console noise.
- **Log-Level Severity Separation (`SHOULD` — Tier 2 Soft Heuristic):** Log non-critical background enrichment/telemetry failures (watch-history ticks, skip cues, presence) at `warn` and expected business restriction gates (`BEX-*`) at `info`—reserving `error` strictly for genuine technical failures and unrecoverable crashes.
- **Terminal `4xx` vs. Transient `5xx`/`429` Auth-Failure Isolation (`MUST`):** Single-flight `401` token refresh **MUST** classify refresh failures using both root `error.status` and `error.cause?.status`: only terminal `4xx` responses (`status >= 400 && status < 500 && status !== 408 && status !== 429`) clear local session credentials and trigger `onSessionExpired`. Transient `5xx`, `429`, or network outages **MUST** preserve the user's session so temporary backend blips never force mass sign-outs.
- **Revoke-Before-Delete & Explicit Stage Origin Allowlists (`MUST`):** Sign-out and third-party account unlink flows **MUST** call upstream revocation before clearing local session/token records (and backend multi-token unlink flows **MUST** only delete tokens whose upstream revocation succeeded or returned already-revoked); backend CORS configs **MUST** specify explicit per-stage origin allowlists (zero credentialed `*` wildcards).
- **Pure `async/await` & Required vs. Degraded Parallelism (`SHOULD` — Tier 2 Soft Heuristic):** Client services and state thunks **SHOULD** avoid mixing `async/await` with `.then()/.catch()`, use `Promise.all` for required parallel fetches, and use `Promise.allSettled` with structured `warn` logging for non-critical enrichments (playheads, skip cues, badges) so optional endpoint failures degrade gracefully without crashing primary screens.
- **OpenAPI 3.1 Contract Parity & Surfaced Docs (`MUST`):** Every HTTP backend service **MUST** maintain an authoritative OpenAPI 3.1 (`*.yaml`) spec verified by automated route-parity tests and surfaced directly in the repository `README.md` with plain-English flow explanations and interactive Swagger/Redoc links.

### 2.7 Cloud-Agnostic Control-Plane Ports & Multi-Cloud Security Mapping (`SHOULD` — Tier 2 Soft Heuristic)
- **Hexagonal Cloud Ports + Thin Native IaC Adapters (`SHOULD`):** Domain security services (RFC 8628 device auth, OAuth 2.1 rotation, stream leases, partner vault, OTT edge API) **MUST** consume vendor-neutral TypeScript ports (`KeyValueStore`, `AsymmetricSigner`, `EnvelopeCipher`, `EventPublisher`, `CloudSecurityPlaneSpec`) so the entire business & security core runs unchanged across AWS, GCP, Heroku, Cloudflare, or local Node.js. Keep IAM, KMS, and OIDC wiring in thin native provider IaC modules so cloud-specific least-privilege controls are never diluted into lowest-common-denominator wildcards.

| Portable Control-Plane Port | AWS Adapter (Reference CDK) | GCP Adapter | Heroku / Fly.io / Self-Hosted Adapter |
| :--- | :--- | :--- | :--- |
| **TTL Key-Value Store (`KeyValueStore`)** | DynamoDB Single-Table + `LeadingKeys` ABAC + TTL | Firestore / Memorystore + IAM / security rules | PostgreSQL / Redis with TTL + per-role DB schemas |
| **Asymmetric Signer (`AsymmetricSigner`)** | AWS KMS `ECC_NIST_P256` (`kms:Sign` only) | GCP Cloud KMS Asymmetric Sign (`EC_SIGN_P256`) | HashiCorp Vault Transit Engine / HSM |
| **Vault Cipher (`EnvelopeCipher`)** | Separate rotated AWS KMS Symmetric Key | Separate rotated GCP Cloud KMS Symmetric Key | Vault Transit / KMS-backed envelope key |
| **Async Event Bus + DLQ (`EventPublisher`)** | DynamoDB Stream → SNS → SQS DLQ | Eventarc / Cloud Pub/Sub + Dead-Letter Topic | Redis Streams / BullMQ / RabbitMQ + DLQ |
| **Compute & API Edge** | API Gateway HTTP API v2 + ARM64 Lambda | Cloud Run / Cloud Functions + API Gateway | Heroku Web Dyno / Fly.io Machine + TLS proxy |
| **CI Deploy Identity** | GitHub OIDC + IAM Permission Boundary | Workload Identity Federation (WIF) | Short-lived OIDC / scoped deploy token |

### 2.8 Device-Lab & Hardware Certification Hardening Invariants (`MUST` / `SHOULD`)

#### Problem Statement: Why Desktop QA Fails Smart TV & WebView Hardware
Web applications that pass desktop Chromium CI routinely fail real Smart TV device-lab testing and OEM store certification (**Samsung Tizen Seller Office**, **LG webOS Seller Lounge**) as well as constrained **Chromium 53–68 WebViews** and **Apple WebKit / Safari/iOS** environments. Unlike desktop browsers with abundant RAM and permissive APIs, TV WebViews enforce mandatory remote-key registration, strict root-Back exit confirmation dialogs, explicit hardware-decoder suspend/resume on OS overlay transitions, scarce hardware TEE/CDM decryption slots, stateful native player lifecycles (`webapis.avplay`), tight `SourceBuffer` memory ceilings, and OS screensaver timers—the exact hardware failure classes documented across public streaming runtimes (`Shaka Player`, `hls.js`, `dash.js`, Apple WebKit FairPlay Streaming, and W3C Screen Wake Lock). Discovering these defects during OEM store submission or post-launch field telemetry triggers costly 1–2 week reject-fix-resubmit cycles and blocks multi-platform launches.

#### Before-vs-After OEM Certification Rejection Risk Analysis (`SHOULD` — [RFC-001 Section 10.7](../rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic))

*Baseline assumptions: 6–10 engineer multi-surface streaming client team shipping quarterly releases across Samsung Tizen, LG webOS, Chromium 53–68 TV WebViews, and Safari/iOS WebKit; conservative `$125/hr` blended client/QA engineering rate; 1–2 week OEM review turnaround per Samsung Seller Office / LG Seller Lounge rejection cycle.*

| Device-Lab / Certification Dimension | Status Quo (Desktop-First Assumptions) | With `RFC-003 Section 2.8` Hardware-Hardening Invariants | Conservative Per-Cycle & Annual Delta |
| :--- | :--- | :--- | :--- |
| **OEM Store Certification Rejection Loops** | 1–2 rejections per TV release (missing Back exit modal, unregistered media keys, background audio leak) -> `1–2 wks` calendar delay + `~24–40 eng-hrs` triage/resubmission per cycle | Deterministic boot, input, root-Back exit modal, and `visibilitychange` lifecycle contracts verified before submission | **`~96–160 eng-hrs/yr`** (`~$12K–$20K/yr`) + **4–8 weeks/yr** calendar launch time saved |
| **Hardware DRM / CDM & FairPlay Reliability** | Hung `MediaKeySession.close()` TEE slots (`QuotaExceededError`), immortal FairPlay cert caches bricking playback on rotation, cryptic `EXPIRED` errors on NTP-lagging TVs | Bounded `<= 1500ms` EME teardown, `6h` FairPlay cert TTL + single `401`/`403`/`412` auto-refresh retry, `> 60s` HTTP `Date` `drm:clock-skew-detected` diagnostics | **Eliminates post-exit DRM lockouts, cert-rotation outages & NTP misdiagnoses** |
| **Long-Session TV Memory & OOM Containment** | Retained `TextTrack` cues on Chromium 53–68 / WebKit, unbounded offline QoE queues during Wi-Fi drops, unrecovered MSE `SourceBuffer` `QuotaExceededError` stalls | Explicit `textTracks` disable + cue removal on teardown, `maxQueueSize` (`500`) QoE ring buffer with `droppedCount`, low-memory `safeSeekOffset`/`manifest.retryParameters` + structured recovery signals | **Prevents binge-session TV OOM crashes** and lowers low-RAM playback fatal rate |
| **Private Safari / Locked WebView Boot Crashes** | Bare `localStorage.getItem()` throws synchronous `SecurityError` before first paint -> white screen | Canary-probed `try/catch` Web Storage wrapper with deterministic in-memory fallback | **0 storage-boot white screens** across private Safari & sandboxed WebViews |
| **10-Foot Playback, Wake Lock & Focus Regressions** | Silent `NotAllowedError` autoplay stalls, infinite MSE gap-jump loops, smooth-scroll focus drift, repeating intro skips, `avplay` `INVALID_STATE` crashes, mid-movie screensavers | Explicit autoplay recovery, capped gap-jump + stall watchdog, non-smooth TV scroll + `recoverFocus()`, one-shot skip ledger, guarded `avplay`, W3C/Tizen Screen Wake Lock | **`~40–72 eng-hrs/yr`** (`~$5K–$9K/yr`) saved in device-lab repro & hotfix cycles |
| **Upfront Adoption Investment** | `$0` immediate change | `~3–5 eng-days` to codify shared storage, input, visibility, DRM, memory, wake-lock, and player-guard primitives | Payback on the **very first avoided OEM rejection cycle** |

> **Where *Not* to Adopt (Explicit Trade-Off):** Purely server-rendered internal admin tools or desktop-only CLIs that never ship to Smart TV stores, mobile WebViews, or EME/MSE media surfaces do not need Tizen `avplay`, TV remote key registration, FairPlay cert rotation, or EME/MSE teardown wrappers—though the Safe Web Storage Boot Guard (#1) and Bounded QoE Telemetry Ring-Buffer Cap (#14) remain good defensive practices for any browser client.

#### Sixteen Clean-Room Hardware-Proven Invariants

1. **Safe Web Storage Boot Guard (`MUST`):**
   All reads and writes to `localStorage` and `sessionStorage` **MUST** be wrapped in `try/catch` behind a write/delete canary probe (`setItem` + `removeItem`) that falls back transparently to a process-scoped in-memory `Map` when browser storage throws `SecurityError` or `QuotaExceededError`. *Plain-language why:* Private-browsing Safari, third-party iframes, and restricted Smart TV WebViews can throw synchronous exceptions the moment code touches `window.localStorage`, causing an unrecoverable white screen before the app boots.
2. **Hardware Media-Key Registration & IME-Safe Input Guards (`MUST`):**
   Samsung Tizen builds **MUST** register hardware remote playback keys at boot via `tizen.tvinputdevice.registerKeyBatch` (`MediaPlay`, `MediaPause`, `MediaPlayPause`, `MediaStop`, `MediaRewind`, `MediaFastForward`) and map platform return/exit/stop keycodes (`10009` Tizen Return, `10182` Tizen Exit, `413` MediaStop; `461` LG webOS Back, `413` Stop). Global D-pad and shortcut `keydown` listeners **MUST** return early whenever `event.isComposing === true` (active CJK IME composition) or when `document.activeElement` is a text-editing control (`INPUT`, `TEXTAREA`, `SELECT`, or `isContentEditable`). *Plain-language why:* Tizen swallows dedicated remote transport keys until explicitly registered, and global D-pad traps break on-screen keyboards and CJK text entry if they hijack active typing sessions.
3. **Root-Back Exit Confirmation Contract (`MUST`):**
   Pressing the Back key (`10009` on Tizen, `461` on webOS, or `Escape` on 10-foot keyboard profiles) while on the application's root screen **MUST** open a focus-trapped Exit Confirmation modal with explicit **Confirm** (invoking the platform exit call, e.g., `tizen.application.getCurrentApplication().exit()` or `window.close()`) and **Cancel** (closing the dialog and restoring prior focus) actions. Applications **MUST NOT** exit silently on a single Back press or leave D-pad focus stranded outside the modal. *Plain-language why:* Both Samsung Tizen Seller Office and LG webOS Seller Lounge mandate an explicit exit confirmation dialog on the root screen and reject builds that terminate abruptly or trap focus.
4. **App Visibility Suspend/Resume Lifecycle (`MUST`):**
   Client runtimes **MUST** subscribe to W3C Page Visibility (`visibilitychange`) and `pagehide` events to pause active HTML5/MSE decoders, invoke native `webapis.avplay.suspend()` on hide and `webapis.avplay.restore()` on resume when running Samsung Tizen AVPlay, flush pending telemetry beacons (`navigator.sendBeacon` or bounded keepalive transport), and restore D-pad focus cleanly when returning from TV home menus, screensavers, or system overlays. *Plain-language why:* Leaving hardware audio/video decoders active when the user switches to a TV system menu violates OEM certification rules, leaks background audio, and frequently leaves focus lost upon return.
5. **Bounded EME/CDM Session Teardown (`MUST`):**
   Closing W3C EME `MediaKeySession` handles (`session.close()`) and detaching `video.setMediaKeys(null)` during stream exit or error cleanup **MUST** race each step against a bounded timeout (`<= 1500ms`) coordinated through `Promise.allSettled`. *Plain-language why:* Hardware TEE/CDM firmware on older Smart TVs can hang `session.close()` indefinitely during network or decoder faults; an unbounded `await` deadlocks navigation teardown and leaks finite hardware CDM slots until subsequent streams fail with `QuotaExceededError`.
6. **Explicit Autoplay Policy Handling (`SHOULD` — Tier 2 Soft Heuristic):**
   Calling `video.play()` **SHOULD** handle returned promise rejections explicitly: when a `NotAllowedError` occurs (Safari/iOS WebKit, Chromium, or embedded TV autoplay restrictions), the player **SHOULD** emit a structured `autoplay-blocked` diagnostic signal and either present an explicit user-gesture play affordance or execute a deterministic muted-autoplay retry rather than silently swallowing the rejection. *Plain-language why:* Swallowing `NotAllowedError` leaves viewers staring at a frozen poster frame with no play prompt and zero telemetry explaining why playback never started.
7. **Bounded Gap-Jump Loop Guard & Decoder Stall Watchdog (`SHOULD` — Tier 2 Soft Heuristic):**
   MSE buffer gap-jump recovery **SHOULD** enforce a strict per-window maximum jump cap (for example, `<= 3` jumps within a rolling `10s` window) before escalating to a stream-error recovery path, paired with a hardware-decoder stall watchdog that monitors `currentTime` progress while `readyState >= HAVE_CURRENT_DATA` and emits a structured stall/recovery signal when hardware decoding freezes. *Plain-language why:* Corrupted segments or timestamp discontinuities can trap naive gap-jumpers in an infinite seek-thrash loop, while TV hardware decoders occasionally freeze silently without firing HTML5 `stalled` or `error` events.
8. **Legacy-TV Safe `scrollIntoView` & Focus Recovery (`SHOULD` — Tier 2 Soft Heuristic):**
   Spatial-navigation scroll helpers **SHOULD** wrap `element.scrollIntoView(options)` in `try/catch` (falling back to boolean/manual `scrollTop` positioning for older TV WebViews that reject options dictionaries), disable `behavior: 'smooth'` on constrained TV device profiles, and expose a deterministic `recoverFocus()` entrypoint for reclaiming focus after modal, toast, or OS overlay dismissal. *Plain-language why:* Smooth scrolling animates asynchronously while rapid D-pad key repeats query `getBoundingClientRect()`, causing spatial focus to drift onto off-screen cards or drop to `document.body`.
9. **One-Shot MediaSegment Auto-Skip (`SHOULD` — Tier 2 Soft Heuristic):**
   Automated intro, recap, or credits auto-skip logic **SHOULD** record every already-skipped `MediaSegment` identifier inside a per-playback-session `Set` and skip each segment at most once per session. *Plain-language why:* Without a per-session skipped-segment ledger, a viewer who intentionally rewinds back into an intro or recap is immediately bounced forward again in an inescapable auto-skip loop.
10. **Native Player State-Machine Fault Isolation (`MUST`):**
    Integrations wrapping stateful native Smart TV media players (such as Samsung Tizen `webapis.avplay`) **MUST** guard `stop()`, `close()`, `suspend()`, and `restore()` against `INVALID_STATE` exceptions across valid state transitions (`NONE`, `IDLE`, `READY`, `PLAYING`, `PAUSED`) and deterministically reset internal handle state whenever `prepareAsync` rejects. *Plain-language why:* Native TV player APIs throw fatal `INVALID_STATE` errors if `stop()` or `close()` runs after an aborted `prepareAsync`, leaving the hardware playback pipeline wedged for every subsequent video until the app restarts.
11. **FairPlay Certificate TTL & Auto-Rotation Retry (`MUST`):**
    Apple WebKit FairPlay Streaming application certificates **MUST** expire via a bounded in-memory TTL (default `6h`) and expose explicit cache invalidation plus a single automatic certificate-refresh and CKC retry on `401`, `403`, or `412` license-exchange failures (grounded in Apple WebKit FairPlay, `Shaka Player`, and `hls.js` certificate lifecycle patterns). *Plain-language why:* Caching a FairPlay application certificate indefinitely bricks playback for every active Safari/WebKit session the moment the DRM server rotates certificates until the viewer manually restarts the app.
12. **Smart TV Cold-Boot Clock-Skew Detection (`SHOULD` — Tier 2 Soft Heuristic):**
    DRM license exchanges **SHOULD** compare the HTTP `Date` response header against the local device epoch (`|server - local| > 60s`) and emit a structured `drm:clock-skew-detected` diagnostic signal carrying the measured delta. *Plain-language why:* Smart TVs waking from a cold power-on frequently lag behind NTP time synchronization by minutes or years; without explicit clock-skew telemetry, valid DRM responses surface as cryptic `EXPIRED` license errors instead of actionable clock-sync diagnostics.
13. **HTML5 `TextTrack` Orphan Cue Cleanup on Media Teardown (`MUST`):**
    Media teardown routines (`BaseElement.teardownMediaElements()` and player drivers) **MUST** set every attached `media.textTracks[i].mode = 'disabled'` and remove attached `VTTCue`/`TextTrackCue` objects via `removeCue()` before resetting `src` or detaching the element (a known memory-retention workaround across `Chromium 53–68` WebViews, `WebKit`, `hls.js`, and `dash.js`). *Plain-language why:* Legacy Smart TV Chromium 53–68 and WebKit WebViews retain detached subtitle cue arrays in native heap across episode switches, leaking megabytes over multi-hour binge sessions until the OS kills the tab.
14. **Bounded QoE Telemetry Ring-Buffer Cap (`MUST`):**
    All QoE and playback beacon transports (`createQoeBeaconTransport`) **MUST** enforce a hard `maxQueueSize` ring-buffer cap (default `500` events), evicting the oldest queued records while tracking cumulative `droppedCount` accounting when offline or facing sustained transport failures. *Plain-language why:* Smart TVs have tight 256 MB–512 MB browser process budgets; if home Wi-Fi drops for 30 minutes and telemetry buffers grow without bound, the app exhausts RAM and crashes mid-playback or immediately on reconnect.
15. **`SourceBuffer` `QuotaExceededError` & Low-Memory Manifest Retry Hardening (`SHOULD` — Tier 2 Soft Heuristic):**
    MSE and `Shaka Player` / `hls.js` / `dash.js` configurations for constrained Smart TV profiles **SHOULD** enforce conservative low-memory `safeSeekOffset` and `manifest.retryParameters` bounds and emit structured `playback:quota-exceeded` and `playback:decode-error` signals to drive active buffer eviction or rendition step-down recovery. *Plain-language why:* Desktop MSE buffer defaults routinely exceed Smart TV hardware `SourceBuffer` quotas on high-bitrate streams; surfacing structured quota/decode signals lets the player evict back-buffer or step down bitrate instead of stalling fatally.
16. **Screen Wake Lock During Active Playback (`SHOULD` — Tier 2 Soft Heuristic):**
    Long-form video playback **SHOULD** acquire W3C Screen Wake Lock (`navigator.wakeLock.request('screen')`) or Samsung Tizen native screen-saver suppression (`webapis.appcommon.setScreenSaver(SCREEN_SAVER_OFF)`), automatically re-acquire the lock whenever `visibilitychange` transitions back to `visible` during active playback, and release deterministically on `pause`, `ended`, or component unmount. *Plain-language why:* Without an active wake lock (and automatic re-acquisition after OS overlay dismissal), Smart TVs and mobile browsers dim or launch the system screensaver right in the middle of a movie or live event.

---

## 3. IAM Isolation Verification

```mermaid
flowchart LR
    AUTH["DeviceAuthRole (DEVICE# / TOKEN# + kms:Sign)"] --> DDB["DynamoDB Single-Table (LeadingKeys ABAC)"]
    LEASE["PlaybackLeaseRole (LEASE# + kms:Sign)"] --> DDB
    OTT["OttEdgeRole (OTT_CATALOG# / OTT_USER# + kms:Sign)"] --> DDB
    VAULT["OAuthVaultRole (VAULT# + kms:Encrypt)"] --> DDB
    WORKER["OAuthRefreshWorkerRole (VAULT# + kms:Encrypt/Decrypt)"] --> DDB
    AUTH --> KMS1["SigningKey (P-256)"]
    LEASE --> KMS1
    OTT --> KMS1
    VAULT --> KMS2["VaultEncryptionKey (Symmetric Rotated)"]
    WORKER --> KMS2
```

---

## 4. Verification Checklist

- [ ] Synthesized CloudFormation passes automated `aws-cdk-lib/assertions` checking zero `*` actions/resources, `dynamodb:LeadingKeys` partition locks, split KMS permissions, OIDC Permission Boundary attachment, API throttling / DLQ / Lambda bounds, and zero idle NAT Gateways.
- [ ] Unit and dual-mode wire integration tests verify RFC 8628, OAuth 2.1 replay family revocation, `kid` multi-key JWKS rotation, `<= 900s` JWT TTL enforcement, `BEX-*` gates, proactive vault encryption/remediation, 3-bucket partner fan-out isolation, checksum-guarded sync with `410 Gone` subscriber pruning, standardized client `HttpApiError` (`cause` + `AbortSignal`/`timeoutMs` + terminal-4xx vs transient-5xx/429 session isolation), OpenAPI 3.1 route parity, and recursive audit redaction.
- [ ] Device-lab and client unit/E2E tests verify Section 2.8 hardware-hardening invariants: canary-guarded Web Storage fallback, Tizen `registerKeyBatch` + IME/input-safe D-pad guards, focus-trapped root-Back Exit Confirmation modal, `visibilitychange`/`pagehide` suspend/resume + beacon flush, `<= 1500ms` bounded `Promise.allSettled` EME teardown, explicit `NotAllowedError` autoplay handling, capped MSE gap-jump + decoder stall watchdog, legacy-safe `scrollIntoView` + `recoverFocus()`, one-shot `MediaSegment` auto-skip ledger, `INVALID_STATE`-isolated native `avplay` cleanup, FairPlay `6h` TTL cert cache with single `401`/`403`/`412` auto-refresh retry, `> 60s` HTTP `Date` `drm:clock-skew-detected` diagnostics, `TextTrack` disable + cue removal on teardown, `createQoeBeaconTransport` `maxQueueSize` (`500`) ring-buffer cap with `droppedCount`, low-memory MSE/Shaka `safeSeekOffset`/`manifest.retryParameters` with `playback:quota-exceeded`/`playback:decode-error` signals, and W3C `navigator.wakeLock` / Tizen `setScreenSaver` lifecycle management.

---

## Where to Go Next

- **Status:** **End of RFC-003 (Specification 3 of 4 complete) — proceed to RFC-004 for AI Usage & Agentic Governance.**
- **What to Do Next:**
  - Continuing the specification suite? Read [**RFC-004 — AI Usage, Agentic Governance & Verification Invariants →**](../rfc-004/README.md)
  - Reviewing a PR? Jump directly to the [**Binary PR Compliance Checklist (RFC-001 Chapter 05) →**](../rfc-001/05-checklist-and-anti-patterns.md#13-enforcement--compliance-audit-checklist)
  - Running automated CI scoring? Inspect the [**Executable Rule Manifest (`rules/rfc-manifest.json`) →**](../../rules/rfc-manifest.json)
- **Navigation:** [**← Previous: RFC-002 — Build-Once SPA Delivery**](../rfc-002/README.md) &nbsp;·&nbsp; [**Next: RFC-004 — AI Governance →**](../rfc-004/README.md) &nbsp;·&nbsp; [**🏠 Back to Engineering RFC Hub →**](../../README.md)
