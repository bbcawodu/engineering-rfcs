<div align="center">

# OpenClient Engineering RFCs

**Binding, problem-first architectural standards governing coding style, build-once multi-surface delivery, and zero-trust serverless IAM across the OpenClient ecosystem.**

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Active RFCs: 3](https://img.shields.io/badge/Active%20RFCs-3-22c55e.svg)

[RFC-001: Coding Style & Testing](./rfcs/rfc-001/README.md) · [RFC-002: Build-Once SPA & Smart TV Delivery](./rfcs/rfc-002/README.md) · [RFC-003: Zero-Trust Auth & Serverless IAM](./rfcs/rfc-003/README.md)

</div>

> [!TIP]
> Every RFC follows a **hub-and-spoke, problem-first** structure: concrete operational failures and costs first, mapped 1-to-1 to normative `RFC 2119` invariants, automated CI/AST gates, and binary checklists.

---

## Active RFC Index

| RFC | Title | Status | Enforcement Mechanism |
| :-: | :--- | :---: | :--- |
| **[RFC-001](./rfcs/rfc-001/README.md)** | Full-Stack Engineering Coding Style, Abstraction Boundaries, Semantic Readability & Merge-Gate Testing *(Hub + 5 Chapters)* | `Active (v2.2)` | `lint-rfc001.ts` AST linter, `audit_rfc.py`, `check-coverage-gate.ts`, `.github/rulesets/main-branch-protection.json` |
| **[RFC-002](./rfcs/rfc-002/README.md)** | Build-Once Runtime Base-Path, Subpath Edge Routing & Packaged Smart TV Delivery | `Active (v1.0)` | `@build-once-spa/{runtime-base-path,vite,cdk-spa-preview,deploy-cli,npm-publisher}` + CloudFront JS 2.0 + local edge simulator |
| **[RFC-003](./rfcs/rfc-003/README.md)** | Zero-Trust Client Auth, Least-Privilege Serverless IAM & Authoritative Media Leases | `Active (v1.0)` | AWS CDK IAM assertion tests (`0` wildcard `*` policies, `dynamodb:LeadingKeys`, split KMS keys, GitHub OIDC Permission Boundary) |

---

## Governance Architecture

```mermaid
flowchart TD
    RFC1["RFC-001: Coding Style, Readability & Testing (v2.2)"] --> GATE["Automated CI & GitHub Main Rulesets"]
    RFC2["RFC-002: Build-Once SPA & Smart TV Delivery"] --> GATE
    RFC3["RFC-003: Zero-Trust Auth & Serverless IAM"] --> GATE
    GATE --> R1["Delivery Platform & Tooling"]
    GATE --> R2["Modular Client Components"]
    GATE --> R3["Multi-Target Media Composer"]
    GATE --> R4["Zero-Trust Security Control Plane"]
```

---

## RFC Lifecycle

1. **Draft:** Problem statement, baseline costs, and rejected alternatives reviewed before implementation.
2. **Active:** Backed by automated AST, CDK, coverage, or wire-protocol assertions so invariants cannot silently regress.
3. **Amended:** Versioned (`v2.0` → `v2.1` → `v2.2`) with explicit delta entries and backward-compatible migration steps.
