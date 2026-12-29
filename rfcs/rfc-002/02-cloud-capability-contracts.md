<div align="center">

# RFC-002 / 02: Provider-Agnostic Delivery & Infrastructure Capability Contracts

**Section 2.5 — Vendor-neutral capability ports for Static Hosting + CDN, Ephemeral Preview Channels, Private Object Storage, DNS/TLS, and Federated CI Identity, with first-class AWS, GCP (Firebase Hosting Spark `$0` baseline), Microsoft Azure, Cloudflare, and GitHub Pages adapters.**

![RFC-002 v1.7](https://img.shields.io/badge/RFC--002-v1.7%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Multi-Cloud](https://img.shields.io/badge/Adapters-AWS%20%7C%20GCP%20%7C%20Azure%20%7C%20Cloudflare-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**← RFC-002 Core**](./README.md) &nbsp;·&nbsp; [**Capability Contracts →**](#1-five-delivery--ci-capability-contracts-must--should) &nbsp;·&nbsp; [**Provider Adapter Matrix →**](#2-multi-cloud-delivery-adapter-matrix-aws--gcp--azure--cloudflare--github-pages) &nbsp;·&nbsp; [**Cost & Free-Tier Baseline →**](#3-cost--free-tier-comparison-including-firebase-hosting-spark-0-baseline) &nbsp;·&nbsp; [**🛡️ RFC-003 Cloud Security Ports →**](../rfc-003/03-provider-agnostic-security-capabilities.md)

</div>

---

## Problem Statement

Naming a single cloud vendor's services (`S3`, `CloudFront`, `ACM`, `CodeArtifact`) directly inside normative delivery contracts turns operational vendor restrictions—such as AWS CloudFront account gating, regional quota denials, or enterprise cloud mandates—into **hard project blockers**, while coupling CLIs, smoke tests, and documentation to one provider's APIs.

This chapter establishes **five provider-agnostic delivery and CI infrastructure capability contracts** (complemented by four stateful, cryptographic, and real-time security contracts in [RFC-003 Chapter 03](../rfc-003/03-provider-agnostic-security-capabilities.md), totaling **9 canonical cloud capabilities**). Application code, build pipelines, and `@build-once-spa/deploy-cli` **MUST** target these capability contracts, while AWS, GCP (Firebase Hosting Spark / Cloud CDN), Microsoft Azure (Static Web Apps / Storage `$web` + Front Door), Cloudflare, and GitHub Pages plug in as **interchangeable thin adapters**.

---

## 1. Five Delivery & CI Capability Contracts (`MUST` / `SHOULD`)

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

## Where to Go Next

- **See Also (Non-Normative):** [**🧭 Unit of Abstraction & Boundary of Control (L1–L5) →**](../../docs/explanation/unit-of-abstraction-and-boundary-of-control.md)
- **Back to RFC-002 Core:** [**← RFC-002: Build-Once Runtime Base-Path & Edge Routing**](./README.md)
- **Companion Security Capabilities (Capabilities 6–8):** [**🛡️ RFC-003 Chapter 03 — Provider-Agnostic Security & Persistence Ports →**](../rfc-003/03-provider-agnostic-security-capabilities.md)
- **All Engineering RFCs:** [**🏠 Engineering RFC Hub →**](../../README.md)
