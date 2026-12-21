<div align="center">

# RFC-003: Zero-Trust Client Auth, Least-Privilege Serverless IAM & Authoritative Media Leases

**Defines the server-only security boundary for Smart TV/console activation, OAuth 2.1 replay protection, DynamoDB concurrency leases, KMS edge signing, and AWS IAM blast-radius isolation.**

![RFC-003](https://img.shields.io/badge/RFC--003-v1.7%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Security](https://img.shields.io/badge/IAM-Zero%20Wildcards-FF9900.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001: Style & Testing →**](../rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002: Build-Once SPA →**](../rfc-002/README.md) &nbsp;·&nbsp; [**📺 Chapter 02: Device-Lab & API Hardening →**](./02-constrained-device-and-api-hardening.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](../rfc-004/README.md)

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
Moved to dedicated annex **[Chapter 02 — Constrained-Device & Client API Hardening (Section 2.6)](./02-constrained-device-and-api-hardening.md#26-standardized-client-side-api-consumption-session-hygiene--openapi-parity-must--should)** to keep every RFC chapter within the `RFC-001 §15.1` word budget.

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
Moved to dedicated annex **[Chapter 02 — Constrained-Device & Client API Hardening (Section 2.8)](./02-constrained-device-and-api-hardening.md#28-device-lab--hardware-certification-hardening-invariants-must--should)** (covering all 16 Smart TV, WebView, FairPlay TTL, EME teardown, `TextTrack`, QoE ring-buffer, MSE low-memory & Screen Wake Lock invariants).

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
