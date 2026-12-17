<div align="center">

# Engineering RFCs — Release Changelog

**Versioned release history for pinned downstream CI manifest tags (`--ref v2.6` → `v2.7` → `v2.8`).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Latest Manifest: v2.8](https://img.shields.io/badge/Manifest-v2.8%20(28%20Rules)-22c55e.svg)](#v28--ai-governance-rfc-004-living-onboarding-polish-parity--3-strike-escalation)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤖 RFC-004 →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md)

</div>

---

## `v2.8` — AI Governance (`RFC-004`), Living Onboarding, Polish Parity & 3-Strike Escalation

**Manifest:** `28` executable rules mapped across `4` active RFC specifications (`RFC-001`..`RFC-004`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-004` (v1.0) — AI Usage, Agentic Governance, Contribution Guidelines & Verification Invariants:**
  - Tier 1 (`MUST`) invariants for post-edit proof, data/secret/IP privacy boundary, human accountability on irreversible boundaries, deterministic-only CI merge gates (`FM-2`), zero fabrication, and zero production placeholder stubs (`RFC-004-NO-PLACEHOLDER-STUBS`).
  - Tier 2 (`SHOULD`) heuristics for lightweight PR AI disclosure checkboxes, single-source repo `AGENTS.md`, anti-slop diff budgets, and token/context efficiency.
- **Added `RFC-001 Section 10.9` — Full Tech Stack Onboarding, Scalable Identity Defaults & Living Setup Freshness:**
  - Canonical [`docs/TECH_STACK_ONBOARDING.md`](./docs/TECH_STACK_ONBOARDING.md) spanning Layers 0–5 (`.nvmrc`, `gh`, Verdaccio/`npmjs.org`, single multi-org GitHub App with Organization Actions Secrets, AWS OIDC/CDK, Smart TV OEM packaging, `AGENTS.md`).
  - Mapped `RFC-001-ONBOARDING-STACK-FRESHNESS` into `rules/rfc-manifest.json`.
- **Strengthened `RFC-001 Section 10.8` — Cinema-Grade UI Craft & Cross-Portfolio Demo Polish Parity:**
  - Adaptive navigation chrome, obsidian neutral surfaces with hairline rims, monochrome `1.75px`-stroke SVG chrome, progressive disclosure, and mandatory polish propagation across all portfolio-featured demos.
- **Added `RFC-001 Section 10.4` & `14.1 C` — 3-Strike Error-Class Escalation & Parameterized PR-to-Ticket Sync:**
  - Mapped `RFC-001-ERROR-CLASS-ESCALATION` and `RFC-001-PR-TICKET-SYNC` (`@build-once-spa/governance`).
- **Strengthened `RFC-001 Section 10.7` — Deep Structural & Systems-Impact Metrics Default:**
  - Replaced commit/LOC vanity metrics with six structural engineering signals alongside quantitative adoption & pedagogical ROI deltas.

---

## `v2.7` — DAG Cycle Detection, Cold-Start UX & Pedagogical Boundary Proof

- Added `RFC-001-NO-CYCLES` (`graph` engine) enforcing strictly acyclic package and module dependency graphs.
- Added `RFC-001 Section 10.6` (4-Level Cold-Start Walk-In UX) and `Section 10.3` Pedagogical Overview-to-Isolation Boundary Proof.

---

## `v2.6` — Executable RFC Sync (`FM-1`–`FM-5`), Semantic Readability & Zero-Trust Parity

- Initial pinned executable manifest (`rules/rfc-manifest.json`) enforcing strict TypeScript, zero `process.env.*` in controllers, zero empty `catch {}`, zero wildcard IAM, zero raw `fetch()` in UI views, and spec-to-manifest parity (`FM-5`).

---

## Where to Go Next

- **Navigation:** [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](./CONTRIBUTING.md)
