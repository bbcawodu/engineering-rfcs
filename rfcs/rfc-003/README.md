<div align="center">

# RFC-003: Zero-Trust Client Auth, Least-Privilege Serverless IAM & Authoritative Media Leases

**Defines the server-only security boundary for Smart TV/console activation, OAuth 2.1 replay protection, DynamoDB concurrency leases, KMS edge signing, and AWS IAM blast-radius isolation.**

![RFC-003](https://img.shields.io/badge/RFC--003-v1.2%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Security](https://img.shields.io/badge/IAM-Zero%20Wildcards-FF9900.svg)

[<kbd>&nbsp;RFC Hub&nbsp;</kbd>](../../README.md) [<kbd>&nbsp;RFC-001&nbsp;</kbd>](../rfc-001/README.md) [<kbd>&nbsp;RFC-002&nbsp;</kbd>](../rfc-002/README.md)

</div>

---

## 1. Problems Solved (BLUF)

1. **Untrusted 10-Foot Devices & Refresh-Token Hijacking:** Smart TVs and consoles cannot hold OAuth secrets safely, and password entry via D-pad fails UX and security bars. Static refresh tokens allow silent session theft.
2. **Bypassable Client Entitlements & Stream Limits:** Client-side paywall, maturity, geo, and concurrent-stream gates are trivially defeated in browser DevTools.
3. **Signing Key Exposure & Over-Privileged Serverless IAM:** Storing JWT/CloudFront private keys in Lambda env vars and attaching wildcard `dynamodb:*` / `Resource: "*"` IAM policies turns one handler bug into full account compromise.
4. **Hot-Path Partner Token Decay & Audit Leaks:** Refreshing external partner OAuth tokens during playback adds tail latency; naive logs leak tokens and PII.
5. **Cascading Partner Fan-Out Failures, Stale Pub/Sub Sockets & Orphaned PR Stacks:** Fanning out partner mutations across multiple linked accounts fails healthy siblings when one token is revoked; naive WebSocket broadcasts accumulate dead `410 Gone` DynamoDB rows and overwrite concurrent edits; un-ordered PR stack teardown leaves behind replicated edge/billing leaks.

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
- DynamoDB single-table access **MUST** be restricted via `ForAllValues:StringLike` on `dynamodb:LeadingKeys` (`DEVICE#*`/`TOKEN#*` vs. `LEASE#*` vs. `VAULT#*`).
- Asymmetric signing KMS keys (`SIGN_VERIFY`) and symmetric vault encryption KMS keys (`ENCRYPT_DECRYPT`, automatic key rotation enabled) **MUST** be separate keys with non-overlapping IAM grants.
- CI/CD deployments **MUST** authenticate via **GitHub Actions OIDC** locked to `repo:<org>/<repo>:ref:refs/heads/<branch>` and constrained by an explicit **IAM Permission Boundary** (zero static AWS access keys).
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
- [ ] Unit and dual-mode wire integration tests verify RFC 8628, OAuth 2.1 replay family revocation, `kid` multi-key JWKS rotation, `<= 900s` JWT TTL enforcement, `BEX-*` gates, proactive vault encryption/remediation, 3-bucket partner fan-out isolation, checksum-guarded sync with `410 Gone` subscriber pruning, OpenAPI route parity, and recursive audit redaction.
