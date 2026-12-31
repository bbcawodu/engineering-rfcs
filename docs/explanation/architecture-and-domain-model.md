<div align="center">

# Explanation — Executable RFC Architecture & Domain Model

**Why prose wikis rot, how executable manifests close the enforcement gap, and how incident post-mortems ratchet standards without bloat.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: Explanation](https://img.shields.io/badge/Diataxis-Explanation-f59e0b.svg)](../README.md)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](../reference/rfc-manifest-and-engine-contract.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](../how-to/ai-assisted-development.md)

</div>

---

## 1. The Core Problem: Wiki Drift vs. Executable Specs

Traditional engineering guidelines fail in predictable ways: prose lives in wikis disconnected from CI, developers and AI tools copy outdated patterns, and teams accumulate rules without retiring obsolete ones.

This repository treats specifications as **versioned, testable artifacts**. Every **normative** *(binding `MUST`/`SHOULD`)* RFC (`RFC-001` through `RFC-007`) pairs human-readable rationale with machine-checked entries in the **executable manifest** ([`rules/rfc-manifest.json`](../../rules/rfc-manifest.json), `v2.75`: `116` rules — `51` static mechanical, `13` hybrid, and `52` semantic) pinned by immutable Git tags (`v2.75`).

---

## 2. End-to-End Governance Loop

```mermaid
flowchart LR
  INC["Incident or Drift (PM-001..010)"] --> RFC["Normative RFC Clause (rfcs/rfc-001..007)"]
  RFC --> MAN["Executable Manifest (rules/rfc-manifest.json)"]
  MAN --> PAR["Parity CI Gate (verify-manifest-parity.ts)"]
  PAR --> TAG["Immutable Tag Release (v2.75)"]
  TAG --> CON["Consumer Repo Gates (lint + rfc-score)"]
  CON --> AUD["Goodhart Audit (goodhart-invariant-audit.yml)"]
  AUD --> RFC
```

---

## 3. Hub-and-Spoke Multi-File Structure

Large specifications exceed both human attention and AI context budgets. Splitting `RFC-001`, `RFC-005`, `RFC-006`, and `RFC-007` into a thin hub `README.md` plus focused chapters keeps every document within atomic word budgets (`<= 1,750` words soft / `<= 3,500` words hard) while preserving 100% lossless depth.

---

## 4. Bidirectional Ratchet (Adding vs. Pruning Rules)

Every post-mortem under [`docs/post-mortems/`](../post-mortems/POST_MORTEM_TEMPLATE.md) asks two symmetric questions:

1. **Ratchet Up:** Which missing machine check allowed this incident to escape?
2. **Prune Down (Goodhart Audit):** *(checking whether metrics still measure real outcomes instead of busywork)* Which existing rule created busywork without preventing failures and should be merged or retired?

That bidirectional loop prevents governance from becoming bureaucratic drag.

---

## Where to Go Next

- **Tour every directory →** [Codebase Tour](../../CODEBASE_TOUR.md)
- **Contract details →** [RFC Manifest & Engine Contract](../reference/rfc-manifest-and-engine-contract.md)
- **Hub →** [Documentation Hub](../README.md)
