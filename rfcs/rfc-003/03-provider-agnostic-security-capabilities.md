<div align="center">

# RFC-003 / 03: Provider-Agnostic Security & Persistence Capability Contracts

**Section 2.7 — Vendor-neutral backend capability ports for TTL Document/KV Persistence, Hardware-Backed Cryptographic KMS, Secret Management, Authenticated Realtime WSS Transport, and Stateful Resource Claims (`StatefulResourceClaimPort`), mapping AWS Serverless (Reference Adapter), GCP, Microsoft Azure, Cloudflare, and L4-over-L3 Kubernetes conformance adapters.**

![RFC-003 v1.9](https://img.shields.io/badge/RFC--003-v1.9%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Multi-Cloud](https://img.shields.io/badge/Adapters-AWS%20%7C%20GCP%20%7C%20Azure%20%7C%20Cloudflare-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**← RFC-003 Core**](./README.md) &nbsp;·&nbsp; [**Capability Contracts →**](#1-five-security-persistence-wss--stateful-claim-contracts-must--should) &nbsp;·&nbsp; [**Provider Adapter Matrix →**](#2-multi-cloud-security-plane-adapter-matrix) &nbsp;·&nbsp; [**Thin Native IaC & Design Decisions →**](#3-why-thin-native-iac-adapters-beat-leaky-multi-cloud-wrappers-should) &nbsp;·&nbsp; [**🚀 RFC-002 Delivery & K8s Matrix →**](../rfc-002/02-cloud-capability-contracts.md)

</div>

---

## Problem Statement

Hardcoding `aws-sdk` DynamoDB, AWS KMS, and AWS Secrets Manager calls inside domain security services (RFC 8628 device activation, OAuth 2.1 refresh-token family revocation, concurrency stream leases, and partner token vaults) prevents running the security plane on GCP, Cloudflare, or local deterministic wire servers—and forces costly rewrites when cloud economics or enterprise mandates shift.

This chapter defines the **5 stateful, cryptographic, real-time, and managed-claim backend capability contracts** alongside the 6 delivery/compute capabilities in [RFC-002 Chapter 02](../rfc-002/02-cloud-capability-contracts.md). Domain security services **MUST** consume these TypeScript ports via Dependency Injection (`RFC-001 §6`), while AWS Serverless remains the **Reference Production Adapter** alongside GCP, Microsoft Azure, Cloudflare, and L4-over-L3 Kubernetes conformance adapters.

---

## 1. Five Security, Persistence, WSS & Stateful Claim Contracts (`MUST` / `SHOULD` — `RFC-003-PROVIDER-AGNOSTIC-SECURITY-PORTS`)

> **Examples & Counter-Examples:** [`RFC-003-PROVIDER-AGNOSTIC-SECURITY-PORTS`](../../examples/rfc-003.md#rfc-003-provider-agnostic-security-ports)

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

### 1.4 `RealtimeWssPort` (`WSS`)
Every authenticated bidirectional WebSocket (`wss://`) transport adapter supporting session revocation, device activation pushes, or live playback sync **MUST** satisfy:
- **Fail-Closed Token/URL Negotiation (`MUST`):** Client `wss://` connection negotiation issues short-lived user/device-scoped signed credentials after authenticating via `AsymmetricSigner` or managed identity, rejecting invalid or expired tokens before upgrade/publish.
- **Bounded Lifecycle & Backpressure (`MUST`):** Enforces explicit `connect`, `disconnect`, `heartbeat`, and channel/group broadcast bounds (max frame bytes and per-connection queue caps) with automatic idle cleanup.
- **Local RFC-6455 Wire Determinism (`SHOULD`):** Provides a deterministic local Node.js RFC-6455 WSS wire server adapter alongside cloud adapters (such as Azure Web PubSub) so handshake, auth rejection, heartbeat, and broadcast tests run offline with zero cloud spend.

### 1.5 `StatefulResourceClaimPort` (`stateful claim` / `L4-over-L3` — `RFC-003-STATEFUL-RESOURCE-CLAIM-PORT`)

> **Examples & Counter-Examples:** [`RFC-003-STATEFUL-RESOURCE-CLAIM-PORT`](../../examples/rfc-003.md#rfc-003-stateful-resource-claim-port)
Every adapter provisioning managed stateful dependencies for an L4 workload **MUST** satisfy:
- **Canonical Resource Classes (`MUST`):** Supports requesting `database` (relational/NoSQL), `cache` (TTL/KV/Redis-compatible), `objectStore` (private bucket/blob), and `secretReference` (bound into `SecretAndConfigVaultPort`) without leaking cloud-vendor resource schemas or Kubernetes CRDs into application manifests.
- **Explicit Ownership & Lifecycle Policy (`MUST`):** Every claim declares an owning service/domain, environment tier, and explicit `deletionPolicy` (`Retain` **MUST** be enforced for production claims to prevent accidental data loss; `Delete` is permitted only for ephemeral preview/test claims).
- **Backup & Retention Contracts (`MUST`):** Production `database` and `objectStore` claims declare automated backup schedules, point-in-time recovery (PITR) windows, and snapshot retention durations.
- **Workload-Identity Binding (`MUST`):** Grants least-privilege access exclusively to the claiming workload's federated identity (`ServiceAccount` OIDC / IRSA / GCP WIF / Azure Managed Identity) with partition/prefix ABAC and zero static credentials or `Resource: "*"` wildcards.

> **L4-over-L3 Kubernetes Mapping:** On Kubernetes, `StatefulResourceClaimPort` compiles to Crossplane `Claim`s (`*.crossplane.io`), `ExternalSecret`s (`external-secrets.io/v1beta1`), workload `ServiceAccount`s with OIDC/IRSA bindings, and default-deny `NetworkPolicy` egress rules—see the normative [**L4-over-L3 Kubernetes Conformance Matrix**](../rfc-002/02-cloud-capability-contracts.md#4-l4-over-l3-kubernetes-conformance-matrix-must--should).

---

## 2. Multi-Cloud Security-Plane Adapter Matrix

AWS Serverless is the **Reference Production Adapter** (retained for `openclient-security-plane`), with first-class parity mappings for GCP, Microsoft Azure, Cloudflare, and Self-Hosted environments:

| Capability Port | AWS Adapter *(Reference Production)* | GCP Adapter | Microsoft Azure Adapter | Cloudflare / Edge Adapter | Self-Hosted / Local Wire Adapter |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`DocumentAndTtlKvStorePort`** | DynamoDB Single-Table + `LeadingKeys` ABAC + native TTL | **Firestore** (Native/Datastore TTL policies + IAM / Security Rules) or Memorystore | **Azure Cosmos DB NoSQL** (serverless partition keys + native TTL + ETag concurrency) | Durable Objects / D1 / KV with TTL | PostgreSQL (RLS + TTL job) / Redis / In-Memory Map |
| **`CryptographicKmsPort` (`AsymmetricSigner`)** | AWS KMS `ECC_NIST_P256` (`kms:Sign` only) | **GCP Cloud KMS** Asymmetric Sign (`EC_SIGN_P256_SHA256`) | **Azure Key Vault** Asymmetric `EC P-256` (`sign` RBAC via Managed Identity) | WebCrypto HSM / External KMS RPC | HashiCorp Vault Transit / `node:crypto` P-256 double |
| **`CryptographicKmsPort` (`EnvelopeCipher`)** | Separate rotated AWS KMS Symmetric Key | Separate rotated **GCP Cloud KMS** Symmetric Key | Separate rotated **Azure Key Vault** Key / Managed HSM envelope cipher | Vault Transit / KMS-backed envelope key | Vault Transit / `node:crypto` AES-256-GCM double |
| **`SecretAndConfigVaultPort`** | AWS Secrets Manager / SSM Parameter Store (`SecureString`) | **GCP Secret Manager** (versioned IAM-scoped access) | **Azure Key Vault Secrets** (`Key Vault Secrets User` RBAC + TTL cache) | Cloudflare Workers Secrets | HashiCorp Vault / `.env` (local dev only, gitignored) |
| **`RealtimeWssPort` (`wss://`)** | API Gateway WebSockets + Lambda authorizer | **Cloud Run** WebSockets / Pub/Sub gateway | **Azure Web PubSub** (or SignalR Serverless) WSS + Managed Identity | Cloudflare Durable Objects WebSockets | Node.js local **RFC-6455 WSS** wire server / Caddy TLS |
| **Async Events + DLQ (`EventPublisher`)** | DynamoDB Stream → SNS → SQS DLQ | Eventarc → **Cloud Pub/Sub** + Dead-Letter Topic | **Azure Event Grid / Service Bus** + Dead-Letter Queue | Cloudflare Queues + DLQ | Redis Streams / RabbitMQ + DLQ |
| **Compute & API Edge (`HTTPS`)** | API Gateway HTTP API v2 + ARM64 Node.js 24 Lambda | **Cloud Run** (scale-to-zero) / Cloud Functions + API Gateway | **Azure Functions v4 / Container Apps** (`TLS 1.3`, strict CORS & caps) | Cloudflare Workers | Node.js HTTP server / Container |
| **CI Identity (`RFC-002 §2.5`)** | GitHub OIDC + IAM Permission Boundary | **GCP Workload Identity Federation (WIF)** | **Microsoft Entra ID Workload Identity Federation** (`OAuth/OIDC`) | Cloudflare OIDC / scoped token | Short-lived OIDC / local CLI |
| **`StatefulResourceClaimPort`** | CDK / Crossplane `Claim` (RDS, DynamoDB, S3, Secrets Manager + IRSA) | Crossplane / Terraform (Cloud SQL, Firestore, GCS, Secret Manager + WIF) | Crossplane / Bicep (Azure PostgreSQL, Cosmos DB, Blob, Key Vault + Managed Identity) | Wrangler bindings (D1, R2, KV + Workers Secrets) | Kubernetes L3 Conformance Adapter (Crossplane `Claim` + `ExternalSecret` + `ServiceAccount` OIDC + `NetworkPolicy`) |

---

## 3. Why Thin Native IaC Adapters Beat Leaky Multi-Cloud Wrappers (`SHOULD`)

- **Domain Code = 100% Portable (`MUST`):** Handlers, controllers, OAuth 2.1 replay detectors, concurrency lease evaluators, and partner vault refreshers import **only** the portable TypeScript ports above—zero `@aws-sdk/*`, `@google-cloud/*`, or `@azure/*` imports outside `adapters/`.
- **Infrastructure Code = Thin Native Provider Modules (`SHOULD`):** Write least-privilege IAM, KMS key policies, and OIDC trust boundaries in each cloud's native IaC (`AWS CDK`, `Azure Bicep`, `Terraform/Pulumi GCP module`, or `wrangler.toml`) rather than a generic cross-cloud IAM wrapper that inevitably degrades into `Resource: "*"` wildcards.
- **Zero Idle Billing Floor (`SHOULD`):** Every provider adapter targets scale-to-zero compute (Lambda / Cloud Run / Azure Functions or Container Apps / Workers) and pay-per-request TTL storage (`0` idle NAT Gateways or always-on auth VMs).
- **Design Decisions & Trade-Offs (`MUST`):** Abstracting stateful claims behind `StatefulResourceClaimPort` prevents Crossplane XRDs, Terraform modules, or cloud-vendor SDKs from leaking into application manifests while catching missing ownership, backup/PITR, and workload-identity contracts at build/CI time rather than via runtime admission rejection. See the full [**Design Decisions & Trade-Offs**](../rfc-002/02-cloud-capability-contracts.md#5-design-decisions--trade-offs-must) and [**Unit of Abstraction & Boundary of Control (`engineering-rfcs#150`)**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md).

---

## Where to Go Next

- **See Also (Non-Normative):** [**🧭 Unit of Abstraction & Boundary of Control (L1–L5) →**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md)
- **Back to RFC-003 Core:** [**← RFC-003: Zero-Trust Auth & Least-Privilege Serverless IAM**](./README.md)
- **Companion Delivery Capabilities (Capabilities 1–5):** [**🚀 RFC-002 Chapter 02 — Provider-Agnostic Delivery & CI Ports →**](../rfc-002/02-cloud-capability-contracts.md)
- **All Engineering RFCs:** [**🏠 Engineering RFC Hub →**](../../README.md)
