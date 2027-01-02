<div align="center">

# Engineering RFCs

**Personal, org-agnostic, problem-first architectural standards authored by Bradley Awodu — governing coding style, build-once multi-surface delivery, zero-trust serverless IAM, and portable agentic context across any organization or repository. The hub governs project development, personal development, and the agentic workflow.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#active-rfc-index)
[![Active RFCs: 7](https://img.shields.io/badge/Active%20RFCs-7-22c55e.svg)](#active-rfc-index)
[![Manifest: v2.91 (131 Rules)](https://img.shields.io/badge/Manifest-v2.91%20(131%20Rules)-0ea5e9.svg)](./rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📐 RFC-001: Style & Testing →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002: Build-Once SPA →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003: Zero-Trust IAM & APIs →**](./rfcs/rfc-003/README.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🎯 RFC-005: Product Spec →**](./rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**🧠 RFC-006: Agentic Context →**](./rfcs/rfc-006/README.md) &nbsp;·&nbsp; [**🎛️ RFC-007: Agentic Control Plane →**](./rfcs/rfc-007/README.md) &nbsp;·&nbsp; [**🔍 Mechanical vs. Semantic Matrix →**](./docs/reference/mechanical-vs-semantic-enforcement.md) &nbsp;·&nbsp; [**💰 Stakeholder Value & ROI →**](./docs/reference/stakeholder-value-and-roi.md) &nbsp;·&nbsp; [**🔎 Post-Mortems →**](./docs/post-mortems/README.md) &nbsp;·&nbsp; [**🧪 Rule Examples & Counter-Examples →**](./examples/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](./CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🤝 Contributing →**](./CONTRIBUTING.md)

</div>

> [!TIP]
> Every RFC follows a **hub-and-spoke, problem-first** structure: concrete operational failures and costs first, mapped 1-to-1 to **normative (`RFC 2119`)** invariants *(formal: binding specification requirement levels; plain language: `MUST` = non-negotiable rule enforced by CI, `SHOULD` = strong default you can override with justification)*, automated CI/AST gates, and binary checklists. Each RFC pairs formal engineering terms with plain-language definitions on first occurrence.

<details>
<summary><b>Table of Contents</b></summary>

- [Active RFC Index](#active-rfc-index)
- [Multi-Perspective Value & Cost-Benefit Summary](#multi-perspective-value--cost-benefit-summary)
- [Governance Architecture](#governance-architecture)
- [RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync](#rfc-lifecycle-design-shift-ratchet--granular-repo-sync)

</details>

---

## Active RFC Index

| RFC | Title | Status | Enforcement Mechanism |
| :-: | :--- | :---: | :--- |
| **[RFC-001](./rfcs/rfc-001/README.md)** | Full-Stack Engineering Coding Style, Abstraction Boundaries, Semantic Readability, Atomic Doc/PR Budgets & Executable Merge-Gate Testing *(Hub + 7 Chapters)* | `Active (v2.21)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`v2.65`, `126` rules; `61` static mechanical, `5` hybrid, `60` semantic + `16` aliases) synced by `@build-once-spa/governance` (`rfc-score` pinned to tag + `lint`), backwards compatibility & additive evolution ([Section 7.4](./rfcs/rfc-001/03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-should)), language-agnostic strongly-typed-first code, scripts & automation ([Section 7.7](./rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)), sibling-repository path hygiene ([Section 7.8](./rfcs/rfc-001/03-readability-and-conventions.md#78-no-hardcoded-sibling-repository-paths--package-resolved-clis-must)), atomic Markdown (`<= 1,750w` soft / `<= 3,500w` hard), PR (`300`/`750` lines; `spa-app` warn `560`), and atomic-task (`<= 1` engineering day) budgets ([Chapter 06](./rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md)), **Ticket-First + Assign-at-Start Atomic Issue Mandate** ([Section 10.4](./rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)), **Dependency-Ordered Fail-Closed Workflow Stage DAGs** ([Section 10.4.1](./rfcs/rfc-001/04-testing-and-merge-gates.md#1041-dependency-ordered-fail-closed-workflow-stage-dags-must--rfc-001-workflow-stage-dag)), **Post-Merge/Post-Deploy Live-Origin Regression + All-Run Audit + Repo Hygiene** ([Section 10.12](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) + **Deterministic 5-Phase (5-State) Ticket Delivery Lifecycle FSM + Orthogonal Tiered Verification** giving engineers, product designers & QA one trustworthy `delivery:live-verified` badge ([Section 10.12.5](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must), [Section 10.12.6](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10126-tiered-verification-trust-hierarchy-qa--dev--agentic--ledger-must--should)) + **Delivery Label ↔ Project Board Status Parity** ([Section 10.12.7](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10127-delivery-label--project-board-status-single-source-parity-must)) + **Computed Priority Score & Context-Aware Default Ordering** ([Section 10.13](./rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1013-computed-roieffort-priority-score--context-aware-default-prioritization-must--should)), `audit_rfc.py`, `audit_doc_hero.py`, `check-coverage-gate.ts`, `.github/rulesets/main-branch-protection.json` |
| **[RFC-002](./rfcs/rfc-002/README.md)** | Cloud-Agnostic Build-Once Runtime Base-Path, Subpath Edge Routing, Preview SEO Isolation, Toolchain Pinning, Inspectable npm Packages & Smart TV Delivery | `Active (v1.6)` | `@build-once-spa/{runtime-base-path,vite,cdk-spa-preview,deploy-cli,npm-publisher}` + `.nvmrc` pinning + portable `SpaHostingSpec` + `.d.ts.map`/`src/` tarball inspectability + RTL/viewport-clamped overlays + `X-Robots-Tag` + local edge simulator |
| **[RFC-003](./rfcs/rfc-003/README.md)** | Cloud-Agnostic Zero-Trust Auth, Client API Consumption Standards, Least-Privilege IAM, Partner Fan-Out, Denial-of-Wallet & Device-Lab Hardening Boundaries | `Active (v1.7)` | Vendor-neutral `CloudSecurityPlaneSpec` ports + AWS CDK IAM/DLQ assertions (`0` wildcard `*`, `dynamodb:LeadingKeys`, split KMS keys, `kid` JWKS rotation), ES2017-safe `HttpApiError.cause` + terminal-4xx session isolation + OpenAPI 3.1 parity, OIDC Permission Boundary, and 16 Smart TV / WebView device-lab hardening invariants including FairPlay cert TTL, NTP clock-skew detection, `TextTrack` cue cleanup, bounded QoE ring buffers, MSE low-memory recovery & Screen Wake Lock ([Section 2.8 — Device-Lab Hardening](./rfcs/rfc-003/02-constrained-device-and-api-hardening.md#28-device-lab--hardware-certification-hardening-invariants-must--should)) |
| **[RFC-004](./rfcs/rfc-004/README.md)** | AI Usage, Agentic Governance, Closed-Loop Supervision, Adaptive Goodhart Audits, Consumer, Clickable & Workstation Reference Hygiene, Plan/Ticket Gate, Contribution Guidelines & Verification Invariants | `Active (v1.13)` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`RFC-004-NO-PLACEHOLDER-STUBS`, `RFC-004-GOODHART-INVARIANT-AUDIT`, `RFC-004-EXPLICIT-ZONE1-CONSENT`, `RFC-004-CONSUMER-REFERENCE-HYGIENE`, `RFC-004-EXTERNAL-CLAIM-VALIDATION`, `RFC-004-COMPOSITION-ROOT-DEFAULTS`, `RFC-004-PLAN-TICKET-GATE`, `RFC-004-WORKSTATION-TEARDOWN-HYGIENE`, `RFC-004-CLICKABLE-REFERENCE-HYGIENE` (new-tab-first documentation links where supported), `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, `RFC-004-SKILLS-TOOLS-INVENTORY-AND-AUDIT`, `RFC-004-PRE-PUSH-PARITY-GATE`, `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`, privacy/no-fabrication, accountability/anti-slop) + **Explicit Per-Action Zone 1 Consent** stopping agents at the Zone 2 handoff boundary (`Sections 3.3 & 3.8`) + **Plan/Ticket-Creation Gate** (`Section 3.3`) ending new agent tasks at plan/ticket creation + **Workstation Teardown Hygiene** (`Section 4.8`) + **Clickable Reference Hygiene** (`Section 4.9`) + **Executable Instructions, Progress Observability, Agentic Automation Gating, Universal Tooling Inventory, Pre-Push Parity & Post-Wave Context Sync** (`Sections 4.10–4.14, 4.17`) + **Closed-Loop AI Agent Supervision** eliminating *"Hallucinated Done"* via the 5-phase (5-state) Delivery FSM + orthogonal tiered verification ([Section 3.7](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)) + **Adaptive Signal-Driven Post-Mortem & Goodhart's Law Invariant Audit** with bidirectional pruning ([Section 4.5](./rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence), [Template](./docs/post-mortems/POST_MORTEM_TEMPLATE.md), [PM-001](./docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md), [PM-015](./docs/post-mortems/PM-015-ouroboros-template-drift-and-stale-context-cascade.md), and signal-gated monthly safety-net workflow) + failure modes `FM-AI-7`..`FM-AI-9` (model-switch context loss, cost blowout, multi-agent collisions; [PM-002](./docs/post-mortems/PM-002-model-switch-context-loss.md)) + `@build-once-spa/governance` (`lint`, `check-pr`) + repo `AGENTS.md` + `CONTRIBUTING.md` AI policy |
| **[RFC-005](./rfcs/rfc-005/README.md)** | Opt-In Executable Product & Experience Specification Contract, Deterministic Display Matrix, Box-Containment & Zero-FOUC Floor, Cognitive Accessibility, Inert-Control UX, Anti-Jitter Glossary Tooltips, Top Expandable Persona Lens & Effectively-UI Visual Evidence & Living Visual Documentation *(Hub + 5 Chapters)* | `Active (v1.7)` | **Tier 1 (`MUST`) for user-facing frontends:** [Section 2.4 — Deterministic Container-Aware Display Matrix, Element-Level Box-Containment & Zero-FOUC First-Paint Floor](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends) (`RFC-005-DISPLAY-MATRIX` with toggleable `strictBinding` feature flag + continuous `0 → 1` scale & `RFC-005-BOX-CONTAINMENT` with JS-blocked Zero-FOUC verification); **Tier 2 (`SHOULD` — `MUST` when UI-scoped):** [Section 2.6 — Before & After Visual Evidence on UI Pull Requests](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped) (`RFC-005-PR-VISUAL-EVIDENCE`, `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS` for UI/player dependency bumps & shared-workflow surface changes) + [Section 2.7 — Living Visual Documentation & Screenshot Freshness](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#27-living-visual-documentation--screenshot-freshness-should--rfc-005-27) (`RFC-005-LIVING-VISUAL-DOCS`); **Tier 2 (`SHOULD`):** [Section 2.5 — Universal Cognitive Accessibility & Interactive Guided-Discovery Standard](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic) (`RFC-005-GUIDED-ACCESSIBILITY`), [Chapter 04 — Inert-Control State Binding, Anti-Jitter Glossary Tooltips, Dedicated-Slot Guided Tour, Top Expandable 6-Role Persona Lens & Shared-First Propagation](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md) (`RFC-005-GUIDED-ACCESSIBILITY` consolidating inert controls/glossary/tour/persona; `RFC-004-SHARED-DEPENDENCY-FANOUT` consolidating shared-first propagation), + opt-in repo-local `spec/product-spec.json` |
| **[RFC-006](./rfcs/rfc-006/README.md)** | Portable Agentic Context, Model-Switch Continuity, AI Cost Efficiency & Human-Agent Collaboration *(Hub + 4 Chapters)* — scope: project development, personal development, and the agentic workflow | `Active (v1.2)` | Six `SHOULD` rules in [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`RFC-006-CONTEXT-BUDGET`, `-SINGLE-SOURCE-ADAPTERS` incl. manifest-pinned RFC versions, `-HANDOFF-LEDGER`, `-MULTI-TOOL-HANDOFF-ECHO`, `-COST-LEDGER` incl. measured optimization scan, `-COLLAB-CLAIMS` incl. assign-at-start): `<= 16,384`-byte always-loaded core, generated vendor adapters with manifest-pinned RFC versions, 7-section handoff ledger, 11-dimension AI cost model, claims & handoff format ([Section 1](./rfcs/rfc-006/01-context-pack-schema.md), [Section 2](./rfcs/rfc-006/02-model-switch-protocol.md), [Section 3](./rfcs/rfc-006/03-cost-efficiency-model.md), [Section 4](./rfcs/rfc-006/04-collaboration-and-personal-development.md)) |
| **[RFC-007](./rfcs/rfc-007/README.md)** | Agentic Control Plane — 6-Domain Parity Matrix, Focused Context Profiles, Least-Privilege Tool Floor, Session Observability & Automated Rollback *(Hub + Chapter 02)* | `Active (v1.0)` | Four rules in [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`RFC-007-FOCUSED-CONTEXT-PROFILES`, `-LEAST-PRIVILEGE-TOOL-FLOOR`, `-SESSION-OBSERVABILITY-LEDGER`, `-AUTOMATED-ROLLBACK-AND-REVERT`): per-task context slices, floor-level tool access, secret-free JSONL telemetry, `<= 60s` origin rollback + unmerged auto-revert PR + `AGENTIC_KILL_SWITCH` |

---

## Multi-Perspective Value & Cost-Benefit Summary

Across `RFC-001` through `RFC-007`, every invariant maps to measurable operational leverage across all six stakeholder roles (`Product Designer -> Staff/Principal Engineer -> EM/PM -> VP/CTO -> Founder/CEO -> Academic / CS Researcher`), reclaiming an estimated **`~330–745 eng-hrs/yr`** (`~$41.2K–$93.1K/yr` at `$125/hr`) plus **`~$15K–$45K/yr`** in PaaS/CI rebuild avoidance at `$0` SaaS lock-in.

- **Full Role Matrix, Quantitative Pillars & *Where Not to Adopt* Guardrails →** [**Stakeholder Value & Cost-Benefit Reference**](./docs/reference/stakeholder-value-and-roi.md)
- **Rule Enforcement Classification (`115` Rules) →** [**Mechanical vs. Semantic Enforcement Matrix**](./docs/reference/mechanical-vs-semantic-enforcement.md)
- **Epistemic Rule Basis (`125` Rules: `47` `invariant` / `62` `org-recommended` / `16` `personal-preference`) →** [**RFC Manifest & Engine Contract**](./docs/reference/rfc-manifest-and-engine-contract.md#rule-basis--preset-mapping) (`brownfield` enforces `invariant`; `org-recommended` adds calibrated org defaults; `author-strict` adds `personal-preference`)

---

## Governance Architecture

```mermaid
flowchart TD
    RFC1["RFC-001: Coding Style, Additive Evolution & Executable Gates (v2.21)"] --> GATE["Automated CI, rfc-score Sync & Main Rulesets"]
    RFC2["RFC-002: Cloud-Agnostic Build-Once SPA & Inspectable Packages (v1.6)"] --> GATE
    RFC3["RFC-003: Zero-Trust Auth, APIs, IAM & Device-Lab Hardening (v1.7)"] --> GATE
    RFC4["RFC-004: AI Usage, Plan/Ticket Gate, Explicit Per-Action Consent, Provider Claims, Reference & Workstation Hygiene, Progress/Automation & Goodhart Audits (v1.13)"] --> GATE
    RFC5["RFC-005: Thin Product Contract, Display Matrix, Zero-FOUC, Visual Evidence & Living Visual Docs (v1.7)"] --> GATE
    RFC6["RFC-006: Portable Agentic Context, Handoff, Cost & Collaboration (v1.2)"] --> GATE
    RFC7["RFC-007: Agentic Control Plane, Profiles, Tool Floor & Rollback (v1.0)"] --> GATE
    GATE --> R1["Delivery Platform & Tooling"]
    GATE --> R2["Modular Client Components"]
    GATE --> R3["Multi-Target Media Composer"]
    GATE --> R4["Zero-Trust Security Control Plane"]
```

---

## RFC Lifecycle, Design-Shift Ratchet & Granular Repo Sync

1. **Draft:** Problem statement, baseline costs, explicit invariants, and rejected alternatives reviewed before implementation.
2. **Active:** Backed by automated AST, CDK, coverage, hero-tab, link, or wire-protocol assertions so invariants cannot silently regress.
3. **Amended (Design-Shift Trigger):** Versioned (`v2.0` → `v2.1` → `v2.2` → `v2.3` → `v2.4` → `v2.5` → `v2.6` → `v2.7` → `v2.8` → `v2.9` → `v2.10` → `v2.11` → `v2.12` → `v2.13` → `v2.14` → `v2.16` → `v2.16` → `v2.17` → `v2.18` → `v2.19` → `v2.20`) whenever a **significant shift in design thinking** is detected—such as reframing procedural rules into mechanical invariants, tightening boundary contracts, or weakening overly rigid `MUST` rules into `SHOULD` heuristics. Every amendment ships with:
   - The **Problem & Shift Delta** (what changed and why),
   - **Hard Invariants (`MUST`) vs. Soft Heuristics (`SHOULD`)** (preventing Goodhart's Law / proxy gaming),
   - **4-Pillar Invariant Synchronization (IaC + RFC + Repo Changes + AI Tooling):** Synchronize CDK/CI workflows, normative RFC clauses, granular repo changes, and local/portable AI tooling + mechanical auditors so invariants never strand in chat or docs alone, and
   - **Explicit Supersession / Sunset Criteria** (how obsolete invariants are retired without ossifying the architecture).
4. **Granular, Controllable Repo Sync:** Dependent repositories adopt RFC version deltas in **small, opt-in, per-invariant slices** (one repo and one invariant family at a time, gated by targeted automated tests) rather than unreviewable big-bang sweeps across every codebase simultaneously.
5. **High-Leverage Human Judgment & Validation Gates (`SHOULD`):** Reserve explicit human review and live validation for irreversible or architecture-shaping boundaries (public Git pushes, remote npm publishes, live AWS deploys, RFC predicate-tier changes, IAM/security contracts, and visual/UX sign-off), while delegating repetitive mechanical checks to AST, CDK, coverage, and CI automation.

---

## Where to Go Next

- **Status:** You are at the **Engineering RFC Hub** (starting point for all 7 active specifications).
- **Recommended Reading Order:**
  1. [**Start with RFC-001: Style, Architecture & Testing (Hub + 7 Chapters) →**](./rfcs/rfc-001/README.md)
  2. [**Then RFC-002: Build-Once Multi-Surface SPA Delivery →**](./rfcs/rfc-002/README.md)
  3. [**Then RFC-003: Zero-Trust Auth, Client APIs & Serverless IAM →**](./rfcs/rfc-003/README.md)
  4. [**Then RFC-004: AI Usage, Agentic Governance & Verification Invariants →**](./rfcs/rfc-004/README.md)
  5. [**Then RFC-005: Opt-In Executable Product & Experience Specification Contract (Hub + 5 Chapters) →**](./rfcs/rfc-005/README.md)
  6. [**Then RFC-006: Portable Agentic Context, Model-Switch Continuity, AI Cost & Collaboration (Hub + 4 Chapters) →**](./rfcs/rfc-006/README.md)
  7. [**Then RFC-007: Agentic Control Plane — Parity Matrix, Profiles & Automated Rollback →**](./rfcs/rfc-007/README.md)
- **Need to enforce these in CI right away?** Inspect the machine-readable [**Executable Rule Manifest (`rules/rfc-manifest.json`) →**](./rules/rfc-manifest.json), review our [**Goodhart Post-Mortem (`PM-001`) →**](./docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md) + [**1-Page Velocity Case Study (`CS-001`) →**](./docs/case-studies/CS-001-parallel-agentic-dag-velocity-quality-inflection.md) + [**Post-Mortem Template →**](./docs/post-mortems/POST_MORTEM_TEMPLATE.md), or read [**CONTRIBUTING.md →**](./CONTRIBUTING.md).
