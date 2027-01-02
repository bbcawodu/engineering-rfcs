<div align="center">

# Engineering RFCs — Documentation Hub

**Diataxis *(4-quadrant documentation system separating learning tutorials, task how-tos, schema references, and architectural explanations)* navigation hub for problem-first engineering standards, `113` executable manifest rules (`45` static mechanical, `24` hybrid, `44` semantic), post-mortem ratchets, and AI operator workflows.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../LICENSE)
[![Manifest: v2.91 (113 Rules)](https://img.shields.io/badge/Manifest-v2.91%20(113%20Rules)-0ea5e9.svg)](../rules/rfc-manifest.json)
[![Active RFCs: 7](https://img.shields.io/badge/Active%20RFCs-7-22c55e.svg)](../README.md)

**Jump to:** &nbsp; [**📖 Repo README →**](../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**🧪 Tutorial →**](./tutorials/01-author-and-verify-an-executable-rfc-rule.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](./reference/rfc-manifest-and-engine-contract.md) &nbsp;·&nbsp; [**🧠 Architecture →**](./explanation/architecture-and-domain-model.md)

</div>

> [!TIP]
> New to this hub? Follow the **45-Minute Specification Track** below to understand how prose RFCs compile into machine-checked CI gates across repositories via the **executable manifest** *(machine-readable JSON catalog of enforceable rules)*.

---

## Documentation Map (Diataxis)

| Quadrant | Purpose | Primary Guides |
| :--- | :--- | :--- |
| **Tutorials** *(Learning-oriented)* | Guided hands-on walkthroughs for first-time RFC authors | [01 — Author & Verify an Executable RFC Rule](./tutorials/01-author-and-verify-an-executable-rfc-rule.md) |
| **How-To Guides** *(Task-oriented)* | Repeatable operational workflows for engineers and AI tools | [AI-Assisted Development & Single-Entrypoint Playbook](./how-to/ai-assisted-development.md) · [Tech Stack Onboarding](./TECH_STACK_ONBOARDING.md) · [Post-Mortem Template](./post-mortems/POST_MORTEM_TEMPLATE.md) |
| **Reference** *(Information-oriented)* | Schemas, manifest contracts, rules, and exit codes | [RFC Manifest & Engine Contract](./reference/rfc-manifest-and-engine-contract.md) · [What Can vs. Cannot Be Mechanically Checked](./reference/mechanical-vs-semantic-enforcement.md) · [Stakeholder Value & ROI](./reference/stakeholder-value-and-roi.md) · [`rules/rfc-manifest.json`](../rules/rfc-manifest.json) · [Agent Setup Contract](./agent-setup.md) |
| **Explanation** *(Understanding-oriented)* | Architectural rationale, failure modes, and post-mortems | [Architecture & Domain Model](./explanation/architecture-and-domain-model.md) · [Unit of Abstraction & Boundary of Control](./explanation/unit-of-abstraction-and-boundary-of-control.md) · [Codebase Tour](../CODEBASE_TOUR.md) · [Post-Mortems Hub](./post-mortems/README.md) |

---

## 45-Minute Specification Reading Track

1. **Minutes 0–10 — Orientation:** Read [Codebase Tour](../CODEBASE_TOUR.md) and [Architecture & Domain Model](./explanation/architecture-and-domain-model.md) to see how `rfcs/` and `rules/rfc-manifest.json` stay locked in parity.
2. **Minutes 10–25 — Executable Contract:** Read [RFC Manifest & Engine Contract](./reference/rfc-manifest-and-engine-contract.md) and inspect [`scripts/verify-manifest-parity.ts`](../scripts/verify-manifest-parity.ts).
3. **Minutes 25–35 — Real Incident Ratchets:** Skim [PM-003](./post-mortems/PM-003-multi-endpoint-pr-visual-evidence-escape.md) and [PM-005](./post-mortems/PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md) to see how live failures become rules.
4. **Minutes 35–45 — Hands-On Exercise:** Complete [Tutorial 01](./tutorials/01-author-and-verify-an-executable-rfc-rule.md) and review [AI-Assisted Development](./how-to/ai-assisted-development.md).

---

## Where to Go Next

- **Next →** [Codebase Tour](../CODEBASE_TOUR.md) — walk through all 7 active RFCs, the manifest, and CI parity scripts.
- **Operator workflow →** [AI-Assisted Development Playbook](./how-to/ai-assisted-development.md).
- **Home →** [Engineering RFCs README](../README.md).
