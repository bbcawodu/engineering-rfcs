<div align="center">

# RFC-003 / 03: Provider-Agnostic Security & Persistence Capability Contracts

**Section 2.7 — Vendor-neutral backend capability ports for TTL Document/KV Persistence, Hardware-Backed Cryptographic KMS, and Secret Management, mapping AWS Serverless (Reference Adapter), GCP (Cloud Run + Firestore + Cloud KMS + Secret Manager), Cloudflare, and Self-Hosted runtimes.**

![RFC-003 v1.8](https://img.shields.io/badge/RFC--003-v1.8%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Multi-Cloud](https://img.shields.io/badge/Adapters-AWS%20%7C%20GCP%20%7C%20Cloudflare-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**← RFC-003 Core**](./README.md) &nbsp;·&nbsp; [**Capability Contracts →**](#1-three-security--persistence-capability-contracts-must--should) &nbsp;·&nbsp; [**Provider Adapter Matrix →**](#2-multi-cloud-security-plane-adapter-matrix) &nbsp;·&nbsp; [**Thin Native IaC Rule →**](#3-why-thin-native-iac-adapters-beat-leaky-multi-cloud-wrappers-should) &nbsp;·&nbsp; [**🚀 RFC-002 Delivery Ports →**](../rfc-002/02-cloud-capability-contracts.md)

</div>

---

## Problem Statement

Hardcoding `aws-sdk` DynamoDB, AWS KMS, and AWS Secrets Manager calls inside domain security services (RFC 8628 device activation, OAuth 2.1 refresh-token family revocation, concurrency stream leases, and partner token vaults) prevents running the security plane on GCP, Cloudflare, or local deterministic wire servers—and forces costly rewrites when cloud economics or enterprise mandates shift.

This chapter defines the **3 stateful and cryptographic backend capability contracts** (capabilities 6–8 alongside the 5 delivery/CI capabilities in [RFC-002 Chapter 02](../rfc-002/02-cloud-capability-contracts.md)). Domain security services **MUST** consume these TypeScript ports via Dependency Injection (`RFC-001 §6`), while AWS Serverless remains the **Reference Production Adapter** alongside GCP, Cloudflare, and self-hosted adapters.

---

## 1. Three Security & Persistence Capability Contracts (`MUST` / `SHOULD`)

### 1.1 `DocumentAndTtlKvStorePort` (`document DB`)
Every persistence adapter backing auth tokens, device codes, stream leases, or partner vaults **MUST** satisfy:
- **Partition-Scoped CRUD & Prefix ABAC (`MUST`):** Every record is keyed under a strict domain partition prefix (`DEVICE#`, `TOKEN#`, `LEASE#`, `VAULT#`, `CHANNEL#`), and each compute role's IAM policy **MUST** restrict access to its own prefix(es) (`DynamoDB LeadingKeys` ABAC on AWS, IAM conditions / Security Rules on GCP Firestore, or Row-Level Security on PostgreSQL).
- **Conditional Optimistic Concurrency (`MUST`):** Mutations support atomic conditional writes (`If-Match` / version / canonical checksum), rejecting concurrent drift with `409 Conflict` and enforcing single-use refresh-token consumption.
- **Native TTL Auto-Expiration (`MUST`):** Expired device codes, session leases, and stale records expire automatically via database-native TTL (`0` unbounded table growth or manual cleanup cron).
- **Async Change-Stream / Event Fan-Out with DLQ (`SHOULD`):** Supports decoupled event publication (`EventPublisher`) for proactive partner token refresh with an explicit Dead-Letter Queue (DLQ) and bounded retries.

### 1.2 `CryptographicKmsPort` (`KMS`)
Every cryptographic signing and vault-encryption adapter **MUST** satisfy:
- **Split Asymmetric Signing vs. Symmetric Encryption (`MUST`):**
  - **`AsymmetricSigner` (`SIGN_VERIFY`):** Signs short-lived (`<= 900s`) JWTs and edge policy tokens inside hardware-isolated KMS (`ECDSA P-256` / `ES256`) so private key material **never** enters application memory, and exposes `getPublicJwks()` with `kid` headers supporting overlapping active + retiring keys during rotation.
  - **`EnvelopeCipher` (`ENCRYPT_DECRYPT`):** Encrypts stored third-party partner OAuth tokens using a **separate** symmetric key with automatic key rotation enabled and non-overlapping IAM grants.
- **Local Wire-Test Determinism (`SHOULD`):** Ships an in-memory `node:crypto` test double implementing the identical `AsymmetricSigner` and `EnvelopeCipher` interfaces so 100% of OAuth 2.1 replay, JWKS rotation, and vault tests run offline in `< 200ms`.

### 1.3 `SecretAndConfigVaultPort` (`secrets`)
Every runtime secret/configuration adapter **MUST** satisfy:
- **Zero Plaintext Secrets in Git or Static Env Snapshots (`MUST`):** Application secrets and partner client credentials are retrieved from a managed secret store at runtime (or injected via short-lived OIDC/secret references) with bounded in-memory TTL caching.
- **Recursive Audit Redaction (`MUST`):** Secret values, tokens, cookies, passwords, and ciphertexts are recursively redacted from all structured logs and error telemetry before emission.
- **Rotation Without Redeploy (`SHOULD`):** Secret rotation is observable via TTL cache refresh or version aliases without rebuilding the application artifact.

---

## 2. Multi-Cloud Security-Plane Adapter Matrix

AWS Serverless is the **Reference Production Adapter** (retained for `openclient-security-plane`), with first-class parity mappings for GCP, Cloudflare, and Self-Hosted environments:

| Capability Port | AWS Adapter *(Reference Production)* | GCP Adapter | Cloudflare / Edge Adapter | Self-Hosted / Local Wire Adapter |
| :--- | :--- | :--- | :--- | :--- |
| **`DocumentAndTtlKvStorePort`** | DynamoDB Single-Table + `LeadingKeys` ABAC + native TTL | **Firestore** (Native/Datastore TTL policies + IAM / Security Rules) or Memorystore | Durable Objects / D1 / KV with TTL | PostgreSQL (RLS + TTL job) / Redis / In-Memory Map |
| **`CryptographicKmsPort` (`AsymmetricSigner`)** | AWS KMS `ECC_NIST_P256` (`kms:Sign` only) | **GCP Cloud KMS** Asymmetric Sign (`EC_SIGN_P256_SHA256`) | WebCrypto HSM / External KMS RPC | HashiCorp Vault Transit / `node:crypto` P-256 double |
| **`CryptographicKmsPort` (`EnvelopeCipher`)** | Separate rotated AWS KMS Symmetric Key | Separate rotated **GCP Cloud KMS** Symmetric Key | Vault Transit / KMS-backed envelope key | Vault Transit / `node:crypto` AES-256-GCM double |
| **`SecretAndConfigVaultPort`** | AWS Secrets Manager / SSM Parameter Store (`SecureString`) | **GCP Secret Manager** (versioned IAM-scoped access) | Cloudflare Workers Secrets | HashiCorp Vault / `.env` (local dev only, gitignored) |
| **Async Events + DLQ (`EventPublisher`)** | DynamoDB Stream → SNS → SQS DLQ | Eventarc → **Cloud Pub/Sub** + Dead-Letter Topic | Cloudflare Queues + DLQ | Redis Streams / RabbitMQ + DLQ |
| **Compute & API Edge** | API Gateway HTTP API v2 + ARM64 Node.js 24 Lambda | **Cloud Run** (scale-to-zero) / Cloud Functions + API Gateway | Cloudflare Workers | Node.js HTTP server / Container |
| **CI Identity (`RFC-002 §2.5`)** | GitHub OIDC + IAM Permission Boundary | **GCP Workload Identity Federation (WIF)** | Cloudflare OIDC / scoped token | Short-lived OIDC / local CLI |

---

## 3. Why Thin Native IaC Adapters Beat Leaky Multi-Cloud Wrappers (`SHOULD`)

- **Domain Code = 100% Portable (`MUST`):** Handlers, controllers, OAuth 2.1 replay detectors, concurrency lease evaluators, and partner vault refreshers import **only** the portable TypeScript ports above—zero `@aws-sdk/*` or `@google-cloud/*` imports outside `adapters/`.
- **Infrastructure Code = Thin Native Provider Modules (`SHOULD`):** Write least-privilege IAM, KMS key policies, and OIDC trust boundaries in each cloud's native IaC (`AWS CDK`, `Terraform/Pulumi GCP module`, or `wrangler.toml`) rather than a generic cross-cloud IAM wrapper that inevitably degrades into `Resource: "*"` wildcards.
- **Zero Idle Billing Floor (`SHOULD`):** Every provider adapter targets scale-to-zero compute (Lambda / Cloud Run / Workers) and pay-per-request TTL storage (`0` idle NAT Gateways or always-on auth VMs).

---

## Where to Go Next

- **Back to RFC-003 Core:** [**← RFC-003: Zero-Trust Auth & Least-Privilege Serverless IAM**](./README.md)
- **Companion Delivery Capabilities (Capabilities 1–5):** [**🚀 RFC-002 Chapter 02 — Provider-Agnostic Delivery & CI Ports →**](../rfc-002/02-cloud-capability-contracts.md)
- **All Engineering RFCs:** [**🏠 Engineering RFC Hub →**](../../README.md)
