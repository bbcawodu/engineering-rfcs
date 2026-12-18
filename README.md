<div align="center">

# Engineering RFCs

**Personal, org-agnostic, problem-first architectural standards authored by Bradley Awodu — governing coding style, build-once multi-surface delivery, and zero-trust serverless IAM across any organization or repository.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#active-rfc-index)
[![Active RFCs: 5](https://img.shields.io/badge/Active%20RFCs-5-22c55e.svg)](#active-rfc-index)
[![Manifest: v2.17 (42 Rules)](https://img.shields.io/badge/Manifest-v2.17%20(42%20Rules)-0ea5e9.svg)](./rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📐 RFC-001: Style & Testing →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002: Build-Once SPA →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003: Zero-Trust IAM & APIs →**](./rfcs/rfc-003/README.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🎯 RFC-005: Product Spec →**](./rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](./CONTRIBUTING.md)

</div>

> [!TIP]
> Every RFC follows a **hub-and-spoke, problem-first** structure: concrete operational failures and costs first, mapped 1-to-1 to **normative (`RFC 2119`)** invariants *(formal: binding specification requirement levels; plain language: `MUST` = non-negotiable rule enforced by CI, `SHOULD` = strong default you can override with justification)*, automated CI/AST gates, and binary checklists. Each RFC pairs formal engineering terms with plain-language definitions on first occurrence.

<details>
<summary><b>Table of Contents</b></summary>

- [Active RFC Index](#active-rfc-index)
- [Multi-Perspective Value Breakdown (Who Benefits & How)](#multi-perspective-value-breakdown-who-benefits--how)
- [Hard Quantitative & Qualitative Cost-Benefit Summary](#hard-quantitative--qualitative-cost-benefit-summary)
- [Governance Architecture](#governance-architecture)
- [RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync](#rfc-lifecycle-design-shift-ratchet--granular-repo-sync)

</details>

---

## Active RFC Index

| RFC | Title | Status | Enforcement Mechanism |
| :-: | :--- | :---: | :--- |
| **[RFC-001](./rfcs/rfc-001/README.md)** | Full-Stack Engineering Coding Style, Abstraction Boundaries, Semantic Readability, Invariant Governance & Executable Merge-Gate Testing *(Hub + 5 Chapters)* | `Active (v2.12)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`v2.17`, `42` rules) synced by `@build-once-spa/deploy-cli` (`rfc-score` pinned to tag + `lint`), language-agnostic strongly-typed-first code, scripts & automation ([Section 7.7](./rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)), post-merge & post-deploy live-origin regression gates ([Section 10.12](./rfcs/rfc-001/04-testing-and-merge-gates.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) + **Deterministic 5-State Ticket Delivery Lifecycle FSM** giving engineers, product designers & QA one trustworthy `delivery:live-verified` badge ([Section 10.12.5](./rfcs/rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)), `audit_rfc.py`, `audit_doc_hero.py`, `check-coverage-gate.ts`, `.github/rulesets/main-branch-protection.json` |
| **[RFC-002](./rfcs/rfc-002/README.md)** | Cloud-Agnostic Build-Once Runtime Base-Path, Subpath Edge Routing, Preview SEO Isolation, Toolchain Pinning, Inspectable npm Packages & Smart TV Delivery | `Active (v1.5)` | `@build-once-spa/{runtime-base-path,vite,cdk-spa-preview,deploy-cli,npm-publisher}` + `.nvmrc` pinning + portable `SpaHostingSpec` + `.d.ts.map`/`src/` tarball inspectability + RTL/viewport-clamped overlays + `X-Robots-Tag` + local edge simulator |
| **[RFC-003](./rfcs/rfc-003/README.md)** | Cloud-Agnostic Zero-Trust Auth, Client API Consumption Standards, Least-Privilege IAM, Partner Fan-Out, Denial-of-Wallet & Device-Lab Hardening Boundaries | `Active (v1.7)` | Vendor-neutral `CloudSecurityPlaneSpec` ports + AWS CDK IAM/DLQ assertions (`0` wildcard `*`, `dynamodb:LeadingKeys`, split KMS keys, `kid` JWKS rotation), ES2017-safe `HttpApiError.cause` + terminal-4xx session isolation + OpenAPI 3.1 parity, OIDC Permission Boundary, and 16 Smart TV / WebView device-lab hardening invariants including FairPlay cert TTL, NTP clock-skew detection, `TextTrack` cue cleanup, bounded QoE ring buffers, MSE low-memory recovery & Screen Wake Lock ([Section 2.8 — Device-Lab Hardening](./rfcs/rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should)) |
| **[RFC-004](./rfcs/rfc-004/README.md)** | AI Usage, Agentic Governance, Closed-Loop Supervision, Contribution Guidelines & Verification Invariants | `Active (v1.1)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`RFC-004-NO-PLACEHOLDER-STUBS`, privacy/no-fabrication, accountability/anti-slop) + **Closed-Loop AI Agent Supervision** eliminating *"Hallucinated Done"* via the 5-state Delivery FSM ([Section 3.7](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)) + `@build-once-spa/governance` (`lint`, `check-pr`) + repo `AGENTS.md` + `CONTRIBUTING.md` AI policy |
| **[RFC-005](./rfcs/rfc-005/README.md)** | Opt-In Executable Product & Experience Specification Contract, Deterministic Display Matrix, Box-Containment & Cognitive Accessibility *(Hub + 3 Chapters)* | `Active (v1.2)` | **Tier 1 (`MUST`) for user-facing frontends:** [Section 2.4 — Deterministic Container-Aware Display Matrix & Element-Level Box-Containment Floor](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends) (`RFC-005-DISPLAY-MATRIX` with toggleable `strictBinding` feature flag + continuous `0 → 1` scale & `RFC-005-BOX-CONTAINMENT`); **Tier 2 (`SHOULD`):** [Section 2.5 — Universal Cognitive Accessibility & Interactive Guided-Discovery Standard](./rfcs/rfc-005/02-media-and-surface-contracts.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic) (`RFC-005-GUIDED-ACCESSIBILITY`: Grade 6–8 UI Intuitiveness Floor + 3–5 step dismissible Quest Bar + Grade 9–12 Pedagogical Docs Floor) + opt-in repo-local `spec/product-spec.json` (`5–15` behavioral `SPEC-VIS`/`INT`/`BIZ`/`PERF` invariants bound to headless E2E tests — `N/A` for non-UI libraries/CLIs/IaC, zero pixel-diff lock-in) |

---

## Multi-Perspective Value Breakdown (Who Benefits & How)

Standards fail when they serve only one audience. Across `RFC-001` through `RFC-005`, every invariant maps directly to concrete day-to-day leverage across the full **6-role spectrum** (`Product Designer → Staff/Principal Engineer → EM/PM → VP/CTO → Founder/CEO → Academic / CS Researcher`):

| Stakeholder Role | Status-Quo Friction | Governing RFC Mechanism | Day-to-Day Qualitative & Operational Win |
| :--- | :--- | :--- | :--- |
| **Product Designer** | *"Is ticket `#N` actually live in prod?"*, brittle golden-screenshot noise blocking visual polish, clipped pills/SVG labels on mid-size screens, acronym-heavy UIs confusing cold users, and no way to scrub layouts between breakpoints | [**RFC-001 Section 10.12.5**](./rfcs/rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) (`delivery:live-verified` badge) + [**RFC-005 Section 2.4**](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends) (Display Matrix, `strictBinding: false` + `?layoutScale=<0..1>` scrubber, Box-Containment Floor) + [**RFC-005 Section 2.5**](./rfcs/rfc-005/02-media-and-surface-contracts.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic) (Grade 6–8 UI Intuitiveness Floor + Quest Bar) | One unambiguous **`delivery:live-verified`** badge + clickable live URL before visual QA; continuous `0 → 1` width dogfooding (`320px → 1920px`) in real time; `0` clipped badges or invisible filtered cards; `< 30s` cold-user guided discovery with `100%` creative freedom on colors, typography & motion |
| **Staff / Principal Engineer** | Shelfware docs drifting from code, `4×` per-environment rebuilds, silent Smart TV/DRM certification rejections, circular package imports, and unreviewed AI placeholder stubs | [**RFC-001**](./rfcs/rfc-001/README.md) (`rules/rfc-manifest.json` pinned tags, AST/DAG checks, strongly-typed-first) + [**RFC-002**](./rfcs/rfc-002/README.md) (Build-Once runtime base-path) + [**RFC-003 Section 2.8**](./rfcs/rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should) (Zero-Trust IAM + 16 hardware invariants) + [**RFC-004**](./rfcs/rfc-004/README.md) (Deterministic-only CI + Zero-Stub) | Write once, promote one immutable SHA across every edge/TV target; enforce architecture mechanically via `42` rules; catch FairPlay TTL, EME teardown, `TextTrack` leaks, and wildcard IAM locally before review; 1-click dismissible quest bars keep expert workflows fast |
| **Engineering Manager / PM** | `8–15%` false-*"Done"* tickets closed by `Closes #N` despite broken prod/publish runs, `1.5–3 day` new-hire setup friction, manual Kanban dragging, and AI agents claiming *"Done"* prematurely | [**RFC-001 Sections 10.9 & 10.12.5**](./rfcs/rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) (Living Onboarding + 5-State CI Delivery FSM) + [**RFC-004 Section 3.7**](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must) (Closed-Loop AI Supervision) + [**Tech Stack Onboarding**](./docs/TECH_STACK_ONBOARDING.md) | Zero manual board dragging; broken post-merge/publish/live checks auto-reopen `#N` with exact failing run URL; `< 30 min` fresh-machine onboarding via `.nvmrc` + GitHub App org secrets; zero AI *"Hallucinated Done"* surprises |
| **VP of Engineering / CTO** | Vendor lock-in to costly Enterprise PaaS seats, Denial-of-Wallet / wildcard IAM blast radius, recurring OEM store rejection delays (`1–2 wks`), and unquantified governance overhead | [**RFC-002**](./rfcs/rfc-002/README.md) (Cloud-Agnostic `SpaHostingSpec`) + [**RFC-003**](./rfcs/rfc-003/README.md) (`CloudSecurityPlaneSpec`, `0` wildcard `*`, `dynamodb:LeadingKeys`, OIDC) + [**RFC-001 Section 10.7**](./rfcs/rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic) (Deep Structural Metrics) | Portable cloud-agnostic architecture (`$0` PaaS seat tax & `$0` visual-diff SaaS fees); least-privilege tenant isolation enforced at IAM/KMS layer; auditable engineering leverage grounded in structural outcomes rather than commit/LOC vanity metrics |
| **Founder / CEO** | Shrinking startup runway eaten by PaaS/QA SaaS fees and avoidable rework, `3–6 month` regulated enterprise security reviews stalling ARR, and opaque technical demos failing to close non-technical buyers | [**RFC-001 Section 10.7**](./rfcs/rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic) (Capital-Efficient ROI Rollup) + [**RFC-002 & RFC-003**](./rfcs/rfc-003/README.md) (Cloud Portability + Auditable Zero-Trust Tenant Isolation) + [**RFC-005 Section 2.5**](./rfcs/rfc-005/02-media-and-surface-contracts.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic) (`< 30s` Self-Serve Guided Demos) | Direct **capital efficiency & runway extension** (`~$41K–$93K/yr` reclaimed labor + `~$15K–$45K/yr` PaaS/rebuild avoidance at `$0` SaaS lock-in); faster **regulated enterprise deal velocity** via machine-verified IAM/ABAC proofs and self-serve `< 30s` buyer-proof demos; zero vendor lock-in preserving M&A/exit optionality |
| **Academic / CS Researcher** | Non-reproducible floating `main` benchmarks, missing synthetic fixtures, cloud-egress IRB/HIPAA compliance blockers when testing with real data, and hand-wavy claims without explicit Threats to Validity | [**RFC-001 Section 10.5 (`FM-1`)**](./rfcs/rfc-001/04-testing-and-merge-gates.md#105-executable-rfc-compliance--sync-governance-must--should) (Immutable Pinned Replication Tags `--ref v2.17`) + [**RFC-001 Section 10.7**](./rfcs/rfc-001/04-testing-and-merge-gates.md#107-quantitative-cost-engineering-time--comparative-adoption-analysis-should--tier-2-soft-heuristic) (Controlled Ablations & Explicit Trade-Offs) + [**RFC-004 Section 3.2**](./rfcs/rfc-004/README.md#32-data-privacy-secret--ip-isolation-boundary-must) (Zero-Egress Synthetic Fixtures) + [**RFC-005 Section 2.5**](./rfcs/rfc-005/02-media-and-surface-contracts.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic) (Pedagogical Clarity) | Bit-reproducible replication via pinned manifest tags (`v2.17`); deterministic `__fixtures__/` synthetic datasets & `$0` local-wire servers guaranteeing **zero-egress IRB/HIPAA safety**; controlled Before-vs-After ablations with stated assumptions and explicit *Where Not to Adopt* (**Threats to Validity**) sections |

---

## Hard Quantitative & Qualitative Cost-Benefit Summary

*Baseline assumptions: **`10–12` engineer** multi-surface organization at a **`$125/hr`** conservative blended engineering rate, **`4–6` repositories** (`3–5` deployed SPAs/demos/Smart TV targets + published npm packages), **`~160` PRs/month**, grounded in real observed baselines (`60%` pre-FSM live-mirror/post-merge drift rate across `5` active repos; `4× → 1×` build-once promotion; `0` wildcard IAM policies) and standard GitHub Actions + bundled headless Chromium (`$0` commercial visual-diff/BDD SaaS fees).*

| Capability Pillar | Status-Quo Baseline | Enforced RFC Standard | Conservative Annual Delta (Dollars & Eng-Hours) | Key Qualitative Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Executable RFCs, Pinned Manifest & Living Onboarding** ([`RFC-001`](./rfcs/rfc-001/README.md)) | Tribal style debates, `1.5–3 day` workstation setup, `O(N)` 90-day PAT rotations, untyped script rot | `42` manifest rules (`rfc-score` pinned tags), `.nvmrc` + single GitHub App/OIDC, strongly-typed-first ([Section 7.7](./rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic), [Section 10.9](./rfcs/rfc-001/04-testing-and-merge-gates.md#109-full-tech-stack-onboarding-scalable-identity-defaults--living-setup-freshness-should--tier-2-soft-heuristic)) | **`~55–105 eng-hrs/yr`** (`$6.9K–$13.1K/yr`) reclaimed + **`0`** expired-PAT CI outages | Fresh machine to first green PR in `< 30 min`; zero shelfware specs |
| **Cloud-Agnostic Build-Once Delivery** ([`RFC-002`](./rfcs/rfc-002/README.md)) | `4×` per-env rebuilds (`dev`/`qa`/`stage`/`prod`), PaaS seat markups, subpath asset `404`s | Single immutable SHA stamped at runtime + portable `SpaHostingSpec` + inspectable npm tarballs | **`4× → 1×`** build minutes; **`~$15K–$45K/yr`** PaaS/CI rebuild avoidance *(org scale dependent)* | Identical artifact tested in preview and promoted to prod & Smart TVs |
| **Zero-Trust IAM & Smart TV Device-Lab Hardening** ([`RFC-003`](./rfcs/rfc-003/README.md)) | Wildcard IAM `*`, cross-tenant app-layer filter risk, `1–2 wk` Tizen/webOS certification rejections | `0` wildcard `*`, `dynamodb:LeadingKeys` ABAC, split KMS, + `16` hardware/DRM/memory invariants ([Section 2.8](./rfcs/rfc-003/README.md#28-device-lab--hardware-certification-hardening-invariants-must--should)) | **`~60–140 eng-hrs/yr`** (`$7.5K–$17.5K/yr`) avoided cert/outage rework + **`0%`** cross-tenant blast radius | Eliminates OOM/CDM lockouts & OEM store rejection loops |
| **Closed-Loop AI Supervision & 5-State Delivery FSM** ([`RFC-004`](./rfcs/rfc-004/README.md) + [RFC-001 Section 10.12.5](./rfcs/rfc-001/04-testing-and-merge-gates.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)) | **`60%`** observed mirror/post-merge drift; `8–15%` false-*"Done"* tickets; `2–48 hr` detection latency; AI *"Hallucinated Done"* | Post-merge `main` CI + `version.json` SHA poll + live Chromium smoke + strictly `1` CI-driven `delivery:*` label | **`~85–210 eng-hrs/yr`** (`$10.6K–$26.3K/yr`) reclaimed; **`> 95%`** faster regression detection (`60–180s`) | **`0%`** false-*"Done"* tickets across Design, PM, Eng & AI orchestrators |
| **Container-Aware Display Matrix, `0 → 1` Dogfooding & Box-Containment** ([RFC-005 Section 2.4](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends)) | One-shot `innerWidth`, `15–30%` responsive PRs leaking clipped pills/SVG labels/`opacity: 0` cards past `scrollWidth` | Pure `(DeviceContext, ContainerDimensions)` matrix, toggleable `strictBinding` + `0 → 1` scale, element-level sweep (`390/768/1280/1440px`) | **`~105–230 eng-hrs/yr`** (`$13.1K–$28.8K/yr`) reclaimed *(combined thin contract + containment QA)* · **`$0`** visual-diff SaaS | Category-peer layout precision & real-time `0 → 1` dogfooding without brittle pixel-diff lock-in |
| **Universal Cognitive Accessibility & Interactive Guided Discovery** ([RFC-005 Section 2.5](./rfcs/rfc-005/02-media-and-surface-contracts.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)) | Acronym-only controls & notation-first docs (`5–15 min` abandoned cold visits; repeat walkthrough support calls) | Grade 6–8 UI Intuitiveness Floor + 1-click dismissible `3–5` step Quest Bar (auto-`[✓]`) + Grade 9–12 Pedagogical Docs Floor | **`~25–60 eng-hrs/yr`** (`$3.1K–$7.5K/yr`) reduced walkthrough/onboarding support · **`< 30s`** time-to-first-aha | `10×–30×` faster cold-user comprehension across all 6 roles with zero dumbing-down |
| **Deduplicated Portfolio Net Impact *(Conservative Rollup)*** | Fragmented manual QA, drift & vendor lock-in | Granular, opt-in slice adoption across `RFC-001`..`RFC-005` | **`~330–745 eng-hrs/yr`** (**`~$41.2K–$93.1K/yr`**) labor reclaimed + **`~$15K–$45K/yr`** infra/PaaS avoidance vs. **`~$1.5K–$4K/yr`** CI/maintenance overhead | **Payback `< 1 month`** with zero recurring third-party SaaS lock-in |

> **Explicit Trade-Offs & Where *Not* to Adopt (Intellectual Honesty Guardrails):**
> - **Exempt Scope (`N/A`):** Throwaway `< 2 week` hackathon prototypes, private single-developer scratch repos with zero external users, and non-UI repositories (pure utility libraries, CLIs, IaC-only stacks, backend-only microservices are **explicitly exempt** from `RFC-005` `spec/product-spec.json`, Display Matrix, Box-Containment, and `RFC-001 Section 10.12` Stages 2–4 live browser gates).
> - **Upfront & Runtime Trade-Offs:** Initial adoption costs `~2–4 eng-hrs` per flagship repository to wire thin reusable workflows and `spec/product-spec.json` bindings; post-deploy live-origin regression adds `~60–180s` after merge before an issue transitions from `delivery:merged-pending-prod` to `delivery:live-verified`; Display Matrix dogfooding requires wrapping containers with `ResizeObserver` / CSS `@container` hooks.
> - **Granular Adoption Rule:** Adopt **one invariant family and one repository at a time** (never big-bang rewrites), pinning hard-fail CI gates strictly to immutable release tags (`--ref v2.17`).

---

## Governance Architecture

```mermaid
flowchart TD
    RFC1["RFC-001: Coding Style, Readability & Executable Gates (v2.12)"] --> GATE["Automated CI, rfc-score Sync & Main Rulesets"]
    RFC2["RFC-002: Cloud-Agnostic Build-Once SPA & Inspectable Packages (v1.5)"] --> GATE
    RFC3["RFC-003: Zero-Trust Auth, APIs, IAM & Device-Lab Hardening (v1.7)"] --> GATE
    RFC4["RFC-004: AI Usage, Closed-Loop Supervision & Governance (v1.1)"] --> GATE
    RFC5["RFC-005: Thin Product Contract, Display Matrix & Cognitive Accessibility (v1.2)"] --> GATE
    GATE --> R1["Delivery Platform & Tooling"]
    GATE --> R2["Modular Client Components"]
    GATE --> R3["Multi-Target Media Composer"]
    GATE --> R4["Zero-Trust Security Control Plane"]
```

---

## RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync

1. **Draft:** Problem statement, baseline costs, explicit invariants, and rejected alternatives reviewed before implementation.
2. **Active:** Backed by automated AST, CDK, coverage, hero-tab, link, or wire-protocol assertions so invariants cannot silently regress.
3. **Amended (Design-Shift Trigger):** Versioned (`v2.0` → `v2.1` → `v2.2` → `v2.3` → `v2.4` → `v2.5` → `v2.6` → `v2.7` → `v2.8` → `v2.9` → `v2.10` → `v2.11` → `v2.12` → `v2.13` → `v2.14` → `v2.15` → `v2.16` → `v2.17`) whenever a **significant shift in design thinking** is detected—such as reframing procedural rules into mechanical invariants, tightening boundary contracts, or weakening overly rigid `MUST` rules into `SHOULD` heuristics. Every amendment ships with:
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
