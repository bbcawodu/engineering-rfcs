<div align="center">

# RFC-002 / 02: Provider-Agnostic Delivery & Infrastructure Capability Contracts

**Section 2.5 — Vendor-neutral capability ports for Static Hosting + CDN, Ephemeral Preview Channels, Private Object Storage, DNS/TLS, Federated CI Identity, and Container Workloads (`ContainerWorkloadPort`), with first-class AWS, GCP (Firebase Hosting Spark `$0` baseline / Cloud Run), Microsoft Azure, Cloudflare, GitHub Pages, and L4-over-L3 Kubernetes conformance adapters.**

![RFC-002 v1.7](https://img.shields.io/badge/RFC--002-v1.7%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Multi-Cloud](https://img.shields.io/badge/Adapters-AWS%20%7C%20GCP%20%7C%20Azure%20%7C%20Cloudflare-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**← RFC-002 Core**](./README.md) &nbsp;·&nbsp; [**Capability Contracts →**](#1-six-delivery-ci--container-workload-capability-contracts-must--should) &nbsp;·&nbsp; [**Provider Adapter Matrix →**](#2-multi-cloud-delivery-adapter-matrix-aws--gcp--azure--cloudflare--github-pages) &nbsp;·&nbsp; [**Cost & Free-Tier Baseline →**](#3-cost--free-tier-comparison-including-firebase-hosting-spark-0-baseline) &nbsp;·&nbsp; [**L4-over-L3 K8s Matrix →**](#4-l4-over-l3-kubernetes-conformance-matrix-must--should) &nbsp;·&nbsp; [**Design Decisions →**](#5-design-decisions--trade-offs-must) &nbsp;·&nbsp; [**🛡️ RFC-003 Cloud Security Ports →**](../rfc-003/03-provider-agnostic-security-capabilities.md)

</div>

---

## Problem Statement

Naming a single cloud vendor's services (`S3`, `CloudFront`, `ACM`, `CodeArtifact`) directly inside normative delivery contracts turns operational vendor restrictions—such as AWS CloudFront account gating, regional quota denials, or enterprise cloud mandates—into **hard project blockers**, while coupling CLIs, smoke tests, and documentation to one provider's APIs.

This chapter establishes **six provider-agnostic delivery, CI, and container workload capability contracts** (complemented by five stateful, cryptographic, and real-time security contracts in [RFC-003 Chapter 03](../rfc-003/03-provider-agnostic-security-capabilities.md)). Application code, build pipelines, and `@build-once-spa/deploy-cli` **MUST** target these capability contracts, while AWS, GCP (Firebase Hosting Spark / Cloud CDN / Cloud Run), Microsoft Azure (Static Web Apps / Storage `$web` + Front Door / Container Apps), Cloudflare, GitHub Pages, and Kubernetes L3 conformance adapters plug in as **interchangeable thin adapters**.

---

## 1. Six Delivery, CI & Container Workload Capability Contracts (`MUST` / `SHOULD` — `RFC-002-CLOUD-AGNOSTIC-BOUNDARY`)

> **Examples & Counter-Examples:** [`RFC-002-CLOUD-AGNOSTIC-BOUNDARY`](../../examples/rfc-002.md#rfc-002-cloud-agnostic-boundary)

### 1.1 `StaticHostingAndCdnPort` (`hosting+CDN`)
Every static SPA hosting adapter **MUST** satisfy the following portable contract:
- **`deployRelease(spec)`:** Uploads one immutable build artifact (`dist/` stamped with `version.json` and `app-base-path`) without rebuilding per environment.
- **Split-Cache Enforcement (`MUST`):** Hashed static assets (`/assets/*`) receive `Cache-Control: public, max-age=31536000, immutable`; HTML entrypoints and `version.json` receive short revalidated caching (`max-age=300` or `no-store` for gated previews).
- **Deep-Link Fallback Without Asset Masking (`MUST`):** Extensionless SPA routes rewrite to the mount's `index.html`; missing files with static extensions (`.js`, `.css`, `.png`, `.json`, `.wasm`) **MUST** return `404` and never rewrite to `index.html`.
- **Atomic Release Rollback (`SHOULD`):** Exposes `rollbackToRelease(targetReleaseId | commitSha)` so failed post-deploy checks (`delivery:verification-failed`) can revert production to the last `delivery:live-verified` release cleanly.

### 1.2 `EphemeralPreviewChannelPort` (`previews`)
Every PR preview adapter **MUST** satisfy:
- **Isolated Per-PR Channel/Subpath:** Publishes each PR to an isolated preview origin or subpath (`/previews/pr-<n>/` or Firebase Preview Channel `pr-<n>`) using the exact same build-once artifact.
- **SEO Isolation (`MUST`):** Emits `X-Robots-Tag: noindex, nofollow` on every preview response so staging/PR builds are never indexed by search engines.
- **Bounded TTL & PR-Close Cleanup (`SHOULD`):** Enforces automated lifecycle expiration (`7–30` days) and explicit teardown on `pull_request: [closed]` so forgotten previews never accumulate unbounded spend.
- **Optional Access Gating:** Supports provider-native preview authentication (signed cookie, IAP, Cloudflare Access, or preview token) without leaking credentials into URLs.

### 1.3 `ObjectArtifactStoragePort` (`storage`)
- **Zero Public ACLs (`MUST`):** Artifact and release buckets enforce uniform private access (`BLOCK_ALL` / Uniform Bucket-Level Access / private R2 binding), serving end-user traffic strictly through the edge/CDN origin identity.
- **Lifecycle Retention (`SHOULD`):** Automated expiry rules prune ephemeral preview prefixes and stale release tarballs beyond the configured retention window.
- **Content-Addressed Integrity:** Every deployed prefix carries a `version.json` manifest binding `commitSha`, `releaseId`, and `builtAt`.

### 1.4 `DnsAndTlsCertificatePort` (`DNS/TLS`)
- **Custom Domain & Automated TLS (`MUST` for Production Origins):** Supports attaching apex and subdomain custom domains (e.g., `example.com`, `app.example.com`) with automated ACME / provider-managed TLS certificates, automatic renewal, HTTP-to-HTTPS `301`/`308` redirect, and `Strict-Transport-Security` (HSTS).
- **Portable DNS Records:** Documents required `A`/`AAAA`/`CNAME`/`TXT` verification records declaratively so DNS registrars remain decoupled from the hosting vendor.

### 1.5 `CiFederatedIdentityPort` (`CI identity`)
- **Keyless OIDC Federation (`MUST`):** CI/CD pipelines **MUST** authenticate to cloud providers and package registries via short-lived OIDC tokens (`id-token: write`) scoped to `repo:<org>/<repo>:ref:refs/heads/<branch>`—prohibiting long-lived static `AKIA*` keys, JSON service-account key files, or static personal tokens in CI secrets.
- **Least-Privilege Permission Boundaries (`MUST`):** Federated deploy roles are bounded to the exact hosting project/site/bucket or registry scope required by that pipeline.

### 1.6 `ContainerWorkloadPort` (`container workload` / `L4 PaaS` — `RFC-002-CONTAINER-WORKLOAD-PORT`)

> **Examples & Counter-Examples:** [`RFC-002-CONTAINER-WORKLOAD-PORT`](../../examples/rfc-002.md#rfc-002-container-workload-port)
Every L4 container runtime adapter **MUST** satisfy the following cloud-agnostic contract without leaking Kubernetes `PodSpec`, `Deployment`, or cloud-vendor-specific APIs (`ECS TaskDefinition`, `Cloud Run Service`, `AKS`) into application manifests:
- **Compute & Artifact Identity (`MUST`):** Declares bounded CPU/memory requests and hard limits, an immutable container image digest (`@sha256:...`), exposed container port(s), and non-secret configuration bindings (secrets flow strictly via `StatefulResourceClaimPort` / `SecretAndConfigVaultPort`).
- **Ingress & Routing (`MUST`):** Declares host and path-prefix HTTP(S) routing, automated TLS termination, split-cache / BFF headers, and explicit CORS bounds.
- **Autoscaling (`MUST`):** Declares bounded `minReplicas` and `maxReplicas` (supporting `minReplicas: 0` scale-to-zero where the target adapter supports it) plus CPU, memory, or request-concurrency scaling targets.
- **Health Probes (`MUST`):** Declares explicit `liveness`, `readiness`, and `startup` probes (`path`, `port`, `periodSeconds`, `timeoutSeconds`, `failureThreshold`) so zero-downtime rollouts never route traffic to unready instances.
- **Rollout Strategy & Rollback (`MUST` / `SHOULD`):** Enforces rolling update bounds (`maxSurge`, `maxUnavailable`), optional canary/blue-green traffic-split weights, and atomic `rollbackToRelease(targetReleaseId | commitSha)`.
- **Ephemeral Preview Lifecycle (`SHOULD`):** Publishes isolated per-PR container previews (`pr-<n>`) with `X-Robots-Tag: noindex, nofollow`, bounded TTL, and automated teardown on `pull_request: [closed]`.

---

## 2. Multi-Cloud Delivery Adapter Matrix (`AWS` | `GCP` | `Azure` | `Cloudflare` | `GitHub Pages`)

AWS is **one adapter** among equals—never a hardcoded architectural requirement:

| Capability Port | GCP Adapter *(Firebase Hosting Spark Default)* | AWS Adapter *(Reference CDK)* | Microsoft Azure Adapter | Cloudflare Adapter | GitHub Pages / Self-Hosted |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`StaticHostingAndCdnPort`** | **Firebase Hosting** (global Fastly/GCP CDN, atomic release history & 1-click rollback) or Cloud CDN + URL Map | S3 Private Bucket + CloudFront OAC + CloudFront JS 2.0 | **Azure Static Web Apps** or **Storage `$web` + Azure Front Door** (immutable `/releases/<sha>/` + SPA fallback) | Cloudflare Pages / Workers Sites | GitHub Pages (`404.html` + `.nojekyll`) / Nginx or Caddy |
| **`EphemeralPreviewChannelPort`** | **Firebase Hosting Preview Channels** (`firebase hosting:channel:deploy pr-<n> --expires 14d`, built-in auto-expiry & `noindex`) | CloudFront `/previews/pr-<n>/` + cookie gate + S3 lifecycle | **Static Web Apps PR Staging** or Front Door `/previews/pr-<n>/` + `X-Robots-Tag: noindex` + Blob lifecycle | Cloudflare Pages branch/PR preview deployments + Access | Subpath preview branch or PR artifact |
| **`ObjectArtifactStoragePort`** | Cloud Storage (Uniform Bucket-Level Access + lifecycle rules) / Firebase Hosting release store | S3 (`BLOCK_ALL` + lifecycle expiry) | **Azure Blob Storage** (private container + Front Door origin identity + lifecycle policy) | Cloudflare R2 (private binding + lifecycle) | GitHub Actions artifact store / S3-compatible MinIO |
| **`DnsAndTlsCertificatePort`** | Firebase Hosting managed custom domain + auto SSL / Cloud DNS | Route 53 + ACM (`us-east-1`) | **Azure DNS + Front Door / Static Web Apps Managed TLS** (HTTP->HTTPS + HSTS) | Cloudflare DNS + Universal SSL | Custom domain CNAME + Let's Encrypt |
| **`CiFederatedIdentityPort`** | **GCP Workload Identity Federation (WIF)** via `google-github-actions/auth` | AWS IAM OIDC Provider + Permission Boundary | **Microsoft Entra ID Workload Identity Federation** (`azure/login` OIDC, zero static secrets) | Cloudflare OIDC / scoped API token | GitHub Actions OIDC (`id-token: write`) |
| **Package Registry (`§2.4`)** | GCP Artifact Registry (npm) or `npmjs.org` OIDC | AWS CodeArtifact (`CodeArtifactRegistryConstruct`) or `npmjs.org` OIDC | **Azure Artifacts** (OIDC / scoped feed) or `npmjs.org` OIDC | `npmjs.org` OIDC Trusted Publishing | `npmjs.org` OIDC / Verdaccio (local) |
| **`ContainerWorkloadPort`** | **Cloud Run** / GKE Autopilot | **ECS Fargate** / App Runner / EKS | **Azure Container Apps** / AKS | Cloudflare Containers / Workers | Kubernetes L3 Conformance Adapter (`Deployment` + `HTTPRoute` + `HPA`) / Caddy |

---

## 3. Cost & Free-Tier Comparison (Including Firebase Hosting Spark `$0` Baseline)

*Baseline: 5 static SPA websites/portfolios with custom domains, HTTPS, preview channels, and `<= 50k` monthly visits.*

| Dimension | AWS S3 + CloudFront Adapter | GCP Firebase Hosting Spark (`$0` Free Baseline) | Microsoft Azure Static Web Apps (`$0` Free Plan) | Cloudflare Pages Free |
| :--- | :--- | :--- | :--- | :--- |
| **Account / Access Friction** | Subject to AWS CloudFront account verification / approval gates | Instant self-serve project creation; zero CloudFront gating | Self-serve Azure subscription + Entra ID OIDC setup | Instant self-serve |
| **Included Free Tier** | Free-tier caps + billing card required; `$0.05–$1.50/mo` typical static floor | **`$0/mo` Spark plan** (`10 GB` storage, `360 MB/day` transfer, free SSL, custom domains, built-in preview channels) | **`$0/mo` Free tier** (`100 GB`/mo bandwidth, `250 MB` app size, free SSL, custom domains, `3` PR staging environments) | Unlimited static requests (`500` builds/mo, free SSL) |
| **Native Rollback & Preview Expiry** | Custom CDK S3 prefix + lifecycle + CloudFront invalidation | Built-in `firebase hosting:rollback` and `--expires 14d` preview channels | Atomic environment swaps (`$web`/Front Door) & automatic PR-close staging cleanup | Built-in instant rollback + preview URLs |
| **When to Choose** | Enterprise AWS landing zones with existing CloudFront/CDK governance | Zero-cost `$0` multi-site static hosting with instant GCP WIF & rollback | Enterprise Microsoft / Entra ID ecosystems & integrated Azure API/WSS stacks | High-bandwidth static sites on Cloudflare DNS |

> **Thin Native Adapter Discipline (`SHOULD`):** Keep each provider's IaC/deploy adapter thin (`@build-once-spa/deploy-cli` hosting adapter interface) rather than building a leaky lowest-common-denominator abstraction that weakens provider-native IAM or cache controls.

---

## 4. L4-over-L3 Kubernetes Conformance Matrix (`MUST` / `SHOULD`)

When targeting an L3 Kubernetes cluster, platform adapters **MUST** compile L4 capability ports (`ContainerWorkloadPort` and [RFC-003 `StatefulResourceClaimPort`](../rfc-003/03-provider-agnostic-security-capabilities.md#15-statefulresourceclaimport-stateful-claim--l4-over-l3)) into the following normative L3 Kubernetes primitives:

| L4 Capability Port | L4 Concern | L3 Kubernetes Primitive | Conformance Tier | Normative Mapping Rules |
| :--- | :--- | :--- | :--- | :--- |
| **`ContainerWorkloadPort`** | Compute, probes, rollout bounds | `Deployment` (`apps/v1`) | **Required (`MUST`)** | Maps `@sha256` image digest, CPU/memory requests+limits, `livenessProbe`/`readinessProbe`/`startupProbe`, and `RollingUpdate` (`maxSurge`, `maxUnavailable`). |
| **`ContainerWorkloadPort`** | Internal service discovery | `Service` (`v1`, `ClusterIP`) | **Required (`MUST`)** | Exposes deterministic cluster-internal DNS and target port; `LoadBalancer` services are avoided in favor of Gateway API. |
| **`ContainerWorkloadPort`** | Ingress, path routing, TLS, canary weights | Gateway API `HTTPRoute` (`gateway.networking.k8s.io/v1`) | **Required (`MUST`)** | Binds host/path prefixes, TLS termination on `Gateway`, split-cache headers, and weighted `backendRefs` for canary/preview routing. |
| **`ContainerWorkloadPort`** | Bounded horizontal autoscaling | `HorizontalPodAutoscaler` (`autoscaling/v2`) | **Required (`MUST`)** | Enforces `minReplicas`..`maxReplicas` bounds on CPU/memory/RPS; `KEDA ScaledObject` is **Optional (`MAY`)** for scale-to-zero (`0..N`). |
| **`ContainerWorkloadPort`** | Voluntary disruption protection | `PodDisruptionBudget` (`policy/v1`) | **Required (`MUST`)** | Mandatory for production workloads with `minReplicas >= 2` (`minAvailable` or `maxUnavailable` > 0). |
| **`ContainerWorkloadPort` / `StatefulResourceClaimPort`** | Namespace & pod network isolation | `NetworkPolicy` (`networking.k8s.io/v1`) | **Required (`MUST`)** | Default-deny ingress/egress with explicit allow rules from `Gateway` ingress and to claimed stateful endpoints. |
| **`StatefulResourceClaimPort`** | Managed DB, cache, object store | Crossplane `Claim` (`*.crossplane.io` / XRD) | **Required (`MUST`)** | Provisions managed cloud/cluster data planes with explicit `deletionPolicy` (`Retain` in prod, `Delete` in previews) and backup/PITR specs. |
| **`StatefulResourceClaimPort` / `SecretAndConfigVaultPort`** | Secret references without Git plaintext | `ExternalSecret` (`external-secrets.io/v1beta1`) | **Required (`MUST`)** | Syncs short-lived references from provider secret vaults into workload-scoped `Secret` objects with TTL refresh. |
| **`StatefulResourceClaimPort` / `CiFederatedIdentityPort`** | Keyless workload identity binding | `ServiceAccount` (`v1`) + OIDC / IRSA / WIF | **Required (`MUST`)** | Binds least-privilege cloud IAM / ABAC roles to the pod identity; static cloud keys in `Secret`s are **forbidden (`MUST NOT`)**. |
| **`ContainerWorkloadPort`** | Progressive delivery / vertical sizing | `Argo Rollouts` / `VerticalPodAutoscaler` | **Optional (`SHOULD`/`MAY`)** | Additive L3 extensions when automated metric-gated canary analysis or VPA recommendations are required. |

---

## 5. Design Decisions & Trade-Offs (`MUST`)

- **Why Capability Ports Instead of Kubernetes CRDs or Vendor APIs (`MUST`):** Abstracting L4 workloads and stateful dependencies behind `ContainerWorkloadPort` and `StatefulResourceClaimPort` prevents Kubernetes `PodSpec`/`Deployment`/`HTTPRoute` schemas, Crossplane XRDs, or cloud-vendor APIs (`ECS`, `Cloud Run`, `AKS`) from leaking into application manifests. Teams can target managed L4 PaaS (`Cloud Run`, `Container Apps`) for fast iteration and switch to an L3 Kubernetes conformance adapter without rewriting application contracts.
- **Trade-Off 1 — Least-Common-Denominator Portability vs. Escape-Hatch Extensibility:** Capability ports intentionally model the portable L4 contract (`~90%` of application workloads). When a workload genuinely requires L3 cluster primitives (sidecar meshes, `DaemonSet`s, GPU scheduling, custom `NetworkPolicy` tuning), engineers drop one layer cleanly inside isolated `adapters/` or `infra/` modules rather than polluting L4 application schemas with vendor-specific escape hatches.
- **Trade-Off 2 — Compile-Time Port Conformance vs. Runtime Admission Rejection:** Validating compute bounds, health probes, rollout strategies, ownership `deletionPolicy`, and workload-identity bindings against TypeScript/JSON Schema port contracts during CI catches misconfigurations before `kubectl apply` or in-cluster admission webhooks (`OPA`/`Kyverno`) reject a deployment at runtime.
- **Trade-Off 3 — Thin Native Adapters vs. Leaky Multi-Cloud Wrappers:** Keeping Crossplane XRDs, AWS CDK constructs, and Azure Bicep modules inside thin provider adapters preserves provider-native least-privilege IAM and avoids generic wrappers that degrade into `Resource: "*"` wildcards.
- **Canonical Layering Anchor:** See [**Unit of Abstraction & Boundary of Control (`engineering-rfcs#150`)**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md) for the full L1–L5 Compute/Infra hierarchy governing when to stay at L4 versus dropping to L3.

---

## Where to Go Next

- **See Also (Non-Normative):** [**🧭 Unit of Abstraction & Boundary of Control (L1–L5) →**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md)
- **Back to RFC-002 Core:** [**← RFC-002: Build-Once Runtime Base-Path & Edge Routing**](./README.md)
- **Companion Security Capabilities (Capabilities 6–8):** [**🛡️ RFC-003 Chapter 03 — Provider-Agnostic Security & Persistence Ports →**](../rfc-003/03-provider-agnostic-security-capabilities.md)
- **All Engineering RFCs:** [**🏠 Engineering RFC Hub →**](../../README.md)
