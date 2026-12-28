<div align="center">

# Tutorial 01 — Author & Verify an Executable RFC Rule

**Learn how to turn a recurring engineering failure into a problem-first RFC clause, map it into `rules/rfc-manifest.json`, and prove parity locally.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: Tutorial](https://img.shields.io/badge/Diataxis-Tutorial-22c55e.svg)](../README.md)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](../reference/rfc-manifest-and-engine-contract.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](../how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**🧠 Architecture →**](../explanation/architecture-and-domain-model.md)

</div>

---

## Prerequisites

- **Node.js `>= 22.18.0`** installed locally.
- Clean checkout of `engineering-rfcs` on a new feature branch (never edit `main` directly).

---

## Step 1 — Write the Failure Mode Before the Rule

Every normative clause in this repository begins with an observable failure mode and cost. Never invent an abstract preference without naming what broke in production or review.

1. Inspect an existing post-mortem such as [PM-003](../post-mortems/PM-003-multi-endpoint-pr-visual-evidence-escape.md) or [PM-005](../post-mortems/PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md).
2. State the failure mode, blast radius, and plain-language glossary definition of any new term before drafting the `MUST` or `SHOULD` requirement.

---

## Step 2 — Check Whether an Existing Rule Already Covers It

Before adding a new rule to [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json), search the `100` existing rule IDs (`45` static mechanical, `1` hybrid, `54` semantic in `v2.50`) to prevent **Goodhart's Law bloat** *(formal: metric gaming caused by redundant or proxy rules; plain language: adding extra checklists that slow teams down without preventing real bugs)*.

```bash
node -e 'const m=JSON.parse(require("fs").readFileSync("rules/rfc-manifest.json","utf8")); console.log(m.rules.map(r=>r.id).join("
"));'
```

---

## Step 3 — Draft the Normative Clause and Manifest Entry Together

When you add a `MUST` or `SHOULD` line inside `rfcs/rfc-00X/*.md`, add its paired entry in `rules/rfc-manifest.json` in the exact same commit.

```json
{
  "id": "RFC-004-EXAMPLE-RULE",
  "rfc": "RFC-004",
  "tier": "SHOULD",
  "engine": "semantic",
  "weight": 2,
  "why": "Concrete operational risk prevented by this rule.",
  "fixSuggestion": "Exact remediation step an engineer can apply in under 5 minutes.",
  "docUrl": "rfcs/rfc-004/README.md#example-section"
}
```

---

## Step 4 — Run the Parity Gate Locally

Execute [`scripts/verify-manifest-parity.ts`](../../scripts/verify-manifest-parity.ts) against `origin/main` to verify JSON schema validity, unique rule IDs, valid regex patterns, zero orphan RFC directories, and strict RFC-to-manifest parity:

```bash
node scripts/verify-manifest-parity.ts --base origin/main
```

Expected output:

```text
[PASS] RFC-to-Manifest Parity Gate passed (7 RFC directories mapped across 100 rules).
```

If you intentionally edited normative prose for typo/formatting fixes without adding a new rule, document `[manifest-exempt: editorial wording cleanup only]` in your PR description.

---

## Where to Go Next

- **Complete — you can now ship executable RFC changes safely.**
- **Deep Dive →** [RFC Manifest & Engine Contract](../reference/rfc-manifest-and-engine-contract.md)
- **AI Workflow →** [AI-Assisted Development Playbook](../how-to/ai-assisted-development.md)
- **Hub →** [Documentation Hub](../README.md)
