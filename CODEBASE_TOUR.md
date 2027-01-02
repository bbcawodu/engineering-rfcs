<div align="center">

# Engineering RFCs — Deep Codebase Tour

**A 15-minute guided map of all 7 active RFC suites, the 113-rule executable manifest (`45` static mechanical, `24` hybrid, `44` semantic), post-mortem ratchets, and automated CI gates.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Manifest: v2.91 (113 Rules)](https://img.shields.io/badge/Manifest-v2.91%20(113%20Rules)-0ea5e9.svg)](./rules/rfc-manifest.json)
[![Active RFCs: 7](https://img.shields.io/badge/Active%20RFCs-7-22c55e.svg)](./README.md)

**Jump to:** &nbsp; [**📖 README →**](./README.md) &nbsp;·&nbsp; [**📚 Docs Hub →**](./docs/README.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./docs/how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](./docs/reference/rfc-manifest-and-engine-contract.md)

</div>

---

## 1. Repository Map at a Glance

Why start here? New contributors and AI tools waste hours guessing where binding rules end and examples begin. Think of this map as a **building directory**: prose specifications explain *why* a rule exists, the executable manifest *(machine-readable JSON catalog of enforceable checks)* turns rules into CI gates, and post-mortem ratchets *(permanent automated checks added after real incidents)* stop past failures from returning.

| Directory / File | Role | Start Here |
| :--- | :--- | :--- |
| `rfcs/rfc-001/` .. `rfcs/rfc-007/` | Normative *(binding `MUST`/`SHOULD`)* problem-first specifications across coding, delivery, security, AI, UX, context, and control planes | [RFC-001 Hub](./rfcs/rfc-001/README.md) · [RFC-007 Hub](./rfcs/rfc-007/README.md) |
| `rules/rfc-manifest.json` | Machine-readable registry of `113` executable rules (`45` static mechanical, `24` hybrid, `44` semantic + `57` aliases; `38` invariant, `53` org-recommended, `22` personal-preference) pinned at `v2.91` | [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) |
| `scripts/verify-manifest-parity.ts` | Zero-dependency TypeScript script enforcing schema validity and `FM-5` RFC-to-manifest parity | [`verify-manifest-parity.ts`](./scripts/verify-manifest-parity.ts) |
| `docs/post-mortems/` | Real operational failure analyses (`PM-001`+) and reusable template | [Post-Mortems Hub](./docs/post-mortems/README.md) |
| `examples/` | Out-of-line Rule Examples & Counter-Examples catalog (`examplesRef`) | [Examples Index](./examples/README.md) |
| `docs/TECH_STACK_ONBOARDING.md` | Cross-stack onboarding reference for new engineers | [Tech Stack Onboarding](./docs/TECH_STACK_ONBOARDING.md) |
| `docs/{tutorials,how-to,reference,explanation}/` | Diataxis guides, AI operator playbook, and manifest contract | [Docs Hub](./docs/README.md) |
| `.github/workflows/` | Automated parity gate and monthly Goodhart invariant audit | [`rfc-manifest-parity.yml`](./.github/workflows/rfc-manifest-parity.yml) |

---

## 2. The Seven Active RFC Suites

| RFC | Domain | Core Invariants |
| :--- | :--- | :--- |
| **[RFC-001](./rfcs/rfc-001/README.md)** | Coding Style, Testing & Delivery | Modularity ceilings, semantic readability, behavioral testing, atomic doc/PR budgets, 5-state Delivery FSM |
| **[RFC-002](./rfcs/rfc-002/README.md)** | Build-Once Multi-Surface SPA | Runtime base-path resolution, subpath edge routing, preview SEO isolation, cloud-agnostic `SpaHostingSpec` |
| **[RFC-003](./rfcs/rfc-003/README.md)** | Zero-Trust IAM, APIs & Device Lab | Least-privilege IAM, `HttpApiError` client standards, single-flight 401 refresh, 16 Smart TV hardening invariants |
| **[RFC-004](./rfcs/rfc-004/README.md)** | AI Governance & Supervision | Privacy egress boundaries, closed-loop Delivery FSM supervision, adaptive Goodhart post-mortem audits |
| **[RFC-005](./rfcs/rfc-005/README.md)** | Product & Experience Contract | Container display matrix, box containment & Zero-FOUC, anti-jitter glossary tooltips, `2xN` UI PR visual evidence |
| **[RFC-006](./rfcs/rfc-006/README.md)** | Portable Agentic Context | `<= 16 KiB` L0 core budget, generated vendor adapters, 7-section handoff ledger, 11-dimension AI cost model |
| **[RFC-007](./rfcs/rfc-007/README.md)** | Agentic Control Plane | 6-domain parity matrix, focused context profiles, least-privilege tool floor, JSONL telemetry, automated rollback |

---

## 3. How to Navigate Like a Maintainer

1. **Debugging a failing CI rule?** Search its rule ID in [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) and follow `docUrl` directly to the normative clause.
2. **Proposing a standard change?** Follow [Tutorial 01](./docs/tutorials/01-author-and-verify-an-executable-rfc-rule.md) and run `node scripts/verify-manifest-parity.ts --base origin/main`.
3. **Investigating why a rule exists?** Check the [Post-Mortems Hub](./docs/post-mortems/README.md) for the concrete failure that birthed it.

---

## Where to Go Next

- **Complete — you now have the full structural map of `engineering-rfcs`.**
- **Hands-On Tutorial →** [01 — Author & Verify an Executable RFC Rule](./docs/tutorials/01-author-and-verify-an-executable-rfc-rule.md)
- **AI Workflow →** [AI-Assisted Development Playbook](./docs/how-to/ai-assisted-development.md)
- **Hub →** [Documentation Hub](./docs/README.md)
