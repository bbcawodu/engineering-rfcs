<div align="center">

# Engineering RFCs

**Personal, org-agnostic, problem-first architectural standards authored by Bradley Awodu — governing coding style, build-once multi-surface delivery, and zero-trust serverless IAM across any organization or repository.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#active-rfc-index)
[![Active RFCs: 5](https://img.shields.io/badge/Active%20RFCs-5-22c55e.svg)](#active-rfc-index)
[![Manifest: v2.16 (41 Rules)](https://img.shields.io/badge/Manifest-v2.16%20(41%20Rules)-0ea5e9.svg)](./rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📐 RFC-001: Style & Testing →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002: Build-Once SPA →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003: Zero-Trust IAM & APIs →**](./rfcs/rfc-003/README.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🎯 RFC-005: Product Spec →**](./rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](./CONTRIBUTING.md)

</div>

> [!TIP]
> Every RFC follows a **hub-and-spoke, problem-first** structure: concrete operational failures and costs first, mapped 1-to-1 to **normative (`RFC 2119`)** invariants *(formal: binding specification requirement levels; plain language: `MUST` = non-negotiable rule enforced by CI, `SHOULD` = strong default you can override with justification)*, automated CI/AST gates, and binary checklists. Each RFC pairs formal engineering terms with plain-language definitions on first occurrence.

<details>
<summary><b>Table of Contents</b></summary>

- [Active RFC Index](#active-rfc-index)
- [Governance Architecture](#governance-architecture)
- [RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync](#rfc-lifecycle-design-shift-ratchet--granular-repo-sync)

</details>

---

## Active RFC Index

| RFC | Title | Status | Enforcement Mechanism |
| :-: | :--- | :---: | :--- |
| **[RFC-001](./rfcs/rfc-001/README.md)** | Full-Stack Engineering Coding Style, Abstraction Boundaries, Semantic Readability, Invariant Governance & Executable Merge-Gate Testing *(Hub + 5 Chapters)* | `Active (v2.12)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`v2.16`, `41` rules) synced by `@build-once-spa/deploy-cli` (`rfc-score` pinned to tag + `lint`), language-agnostic strongly-typed-first code, scripts & automation ([Section 7.7](./rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)), post-merge & post-deploy live-origin regression gates ([Section 10.12](./rfcs/rfc-001/04-testing-and-merge-gates.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) + **Deterministic 5-State Ticket Delivery Lifecycle FSM** giving engineers, product designers & QA one trustworthy `delivery:live-verified` badge ([Section 10.12.5](./rfcs/rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)), `audit_rfc.py`, `audit_doc_hero.py`, `check-coverage-gate.ts`, `.github/rulesets/main-branch-protection.json` |
| **[RFC-002](./rfcs/rfc-002/README.md)** | Cloud-Agnostic Build-Once Runtime Base-Path, Subpath Edge Routing, Preview SEO Isolation, Toolchain Pinning, Inspectable npm Packages & Smart TV Delivery | `Active (v1.5)` | `@build-once-spa/{runtime-base-path,vite,cdk-spa-preview,deploy-cli,npm-publisher}` + `.nvmrc` pinning + portable `SpaHostingSpec` + `.d.ts.map`/`src/` tarball inspectability + RTL/viewport-clamped overlays + `X-Robots-Tag` + local edge simulator |
| **[RFC-003](./rfcs/rfc-003/README.md)** | Cloud-Agnostic Zero-Trust Auth, Client API Consumption Standards, Least-Privilege IAM, Partner Fan-Out, Denial-of-Wallet & Device-Lab Hardening Boundaries | `Active (v1.7)` | Vendor-neutral `CloudSecurityPlaneSpec` ports + AWS CDK IAM/DLQ assertions (`0` wildcard `*`, `dynamodb:LeadingKeys`, split KMS keys, `kid` JWKS rotation), ES2017-safe `HttpApiError.cause` + terminal-4xx session isolation + OpenAPI 3.1 parity, OIDC Permission Boundary, and 16 Smart TV / WebView device-lab hardening invariants including FairPlay cert TTL, NTP clock-skew detection, `TextTrack` cue cleanup, bounded QoE ring buffers, MSE low-memory recovery & Screen Wake Lock ([Section 2.8 — Device-Lab Hardening](./rfcs/rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should)) |
| **[RFC-004](./rfcs/rfc-004/README.md)** | AI Usage, Agentic Governance, Closed-Loop Supervision, Contribution Guidelines & Verification Invariants | `Active (v1.1)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`RFC-004-NO-PLACEHOLDER-STUBS`, privacy/no-fabrication, accountability/anti-slop) + **Closed-Loop AI Agent Supervision** eliminating *"Hallucinated Done"* via the 5-state Delivery FSM ([Section 3.7](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)) + `@build-once-spa/governance` (`lint`, `check-pr`) + repo `AGENTS.md` + `CONTRIBUTING.md` AI policy |
| **[RFC-005](./rfcs/rfc-005/README.md)** | Opt-In Executable Product & Experience Specification Contract, Deterministic Display Matrix & Box-Containment Floor *(Hub + 3 Chapters)* | `Active (v1.1)` | **Tier 1 (`MUST`) for user-facing frontends:** [Section 2.4 — Deterministic Container-Aware Display Matrix & Element-Level Box-Containment Floor](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends) (`RFC-005-DISPLAY-MATRIX` with toggleable `strictBinding` feature flag + continuous `0 → 1` scale & `RFC-005-BOX-CONTAINMENT`) + opt-in repo-local `spec/product-spec.json` (`5–15` behavioral `SPEC-VIS`/`INT`/`BIZ`/`PERF` invariants bound to headless E2E tests — `N/A` for non-UI libraries/CLIs/IaC, zero pixel-diff lock-in) |

---

## Governance Architecture

```mermaid
flowchart TD
    RFC1["RFC-001: Coding Style, Readability & Executable Gates (v2.12)"] --> GATE["Automated CI, rfc-score Sync & Main Rulesets"]
    RFC2["RFC-002: Cloud-Agnostic Build-Once SPA & Inspectable Packages (v1.5)"] --> GATE
    RFC3["RFC-003: Zero-Trust Auth, APIs, IAM & Device-Lab Hardening (v1.7)"] --> GATE
    RFC4["RFC-004: AI Usage, Closed-Loop Supervision & Governance (v1.1)"] --> GATE
    RFC5["RFC-005: Thin Product Contract, Display Matrix & Box Containment (v1.1)"] --> GATE
    GATE --> R1["Delivery Platform & Tooling"]
    GATE --> R2["Modular Client Components"]
    GATE --> R3["Multi-Target Media Composer"]
    GATE --> R4["Zero-Trust Security Control Plane"]
```

---

## RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync

1. **Draft:** Problem statement, baseline costs, explicit invariants, and rejected alternatives reviewed before implementation.
2. **Active:** Backed by automated AST, CDK, coverage, hero-tab, link, or wire-protocol assertions so invariants cannot silently regress.
3. **Amended (Design-Shift Trigger):** Versioned (`v2.0` → `v2.1` → `v2.2` → `v2.3` → `v2.4` → `v2.5` → `v2.6` → `v2.7` → `v2.8` → `v2.9` → `v2.10` → `v2.11` → `v2.12` → `v2.13` → `v2.14` → `v2.15` → `v2.16`) whenever a **significant shift in design thinking** is detected—such as reframing procedural rules into mechanical invariants, tightening boundary contracts, or weakening overly rigid `MUST` rules into `SHOULD` heuristics. Every amendment ships with:
   - The **Problem & Shift Delta** (what changed and why),
   - **Hard Invariants (`MUST`) vs. Soft Heuristics (`SHOULD`)** (preventing Goodhart's Law / proxy gaming),
   - **4-Pillar Invariant Synchronization (IaC + RFC + Repo Changes + AI Tooling):** Synchronize CDK/CI workflows, normative RFC clauses, granular repo changes, and local/portable AI tooling + mechanical auditors so invariants never strand in chat or docs alone, and
   - **Explicit Supersession / Sunset Criteria** (how obsolete invariants are retired without ossifying the architecture).
4. **Granular, Controllable Repo Sync:** Dependent repositories adopt RFC version deltas in **small, opt-in, per-invariant slices** (one repo and one invariant family at a time, gated by targeted automated tests) rather than unreviewable big-bang sweeps across every codebase simultaneously.
5. **High-Leverage Human Judgment & Validation Gates (`SHOULD`):** Reserve explicit human review and live validation for irreversible or architecture-shaping boundaries (public Git pushes, remote npm publishes, live AWS deploys, RFC predicate-tier changes, IAM/security contracts, and visual/UX sign-off), while delegating repetitive mechanical checks to AST, CDK, coverage, and CI automation.

---

## Where to Go Next

- **Status:** You are at the **Engineering RFC Hub** (starting point for all 5 active specifications).
- **Recommended Reading Order:**
  1. [**Start with RFC-001: Style, Architecture & Testing (Hub + 5 Chapters) →**](./rfcs/rfc-001/README.md)
  2. [**Then RFC-002: Build-Once Multi-Surface SPA Delivery →**](./rfcs/rfc-002/README.md)
  3. [**Then RFC-003: Zero-Trust Auth, Client APIs & Serverless IAM →**](./rfcs/rfc-003/README.md)
  4. [**Then RFC-004: AI Usage, Agentic Governance & Verification Invariants →**](./rfcs/rfc-004/README.md)
  5. [**Then RFC-005: Opt-In Executable Product & Experience Specification Contract (Hub + 3 Chapters) →**](./rfcs/rfc-005/README.md)
- **Need to enforce these in CI right away?** Inspect the machine-readable [**Executable Rule Manifest (`rules/rfc-manifest.json`) →**](./rules/rfc-manifest.json) or read [**CONTRIBUTING.md →**](./CONTRIBUTING.md).
