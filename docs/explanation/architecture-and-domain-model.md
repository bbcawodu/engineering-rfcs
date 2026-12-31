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

This repository treats specifications as **versioned, testable artifacts**. Every **normative** *(binding `MUST`/`SHOULD`)* RFC (`RFC-001` through `RFC-007`) pairs human-readable rationale with machine-checked entries in the **executable manifest** ([`rules/rfc-manifest.json`](../../rules/rfc-manifest.json), `v2.81`: `122` rules — `51` static mechanical, `17` hybrid, and `54` semantic) pinned by immutable Git tags (`v2.81`).

---

## 2. End-to-End Governance Loop

```mermaid
flowchart LR
  INC["Incident or Drift (PM-001..010)"] --> RFC["Normative RFC Clause (rfcs/rfc-001..007)"]
  RFC --> MAN["Executable Manifest (rules/rfc-manifest.json)"]
  MAN --> PAR["Parity CI Gate (verify-manifest-parity.ts)"]
  PAR --> TAG["Immutable Tag Release (v2.81)"]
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

## 5. Acyclic Stratification (`L0`/`L1`/`L2`), Stage-2 Self-Hosting & Generator Fixed Points

When a governance system checks and generates its own codebase, circular dependencies or unchecked generators can silently break bootstrap determinism. [`RFC-004 §4.17`](../../rfcs/rfc-004/04d-pre-push-parity-gate.md#417-acyclic-stratification-stage-2-self-hosting--generator-fixed-point-gate-must--rfc-004-stage2-self-hosting-fixed-point) (`RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT`) enforces three plain-language safeguards:

1. **One-Way Layer Cake (`L0 -> L1 -> L2`):** `L0` holds pure primitives, contracts, and enums (importing only standard library). `L1` holds domain engines and generators (importing `L0` only). `L2` holds CLI entrypoints and adapters (importing `L0` and `L1`). Lower layers never import upper layers, preventing circular boot failures.
2. **Stage-2 Dogfooding (`Check_new(Source_new) = PASS`):** Just as a Stage-2 compiler compiles its own new source code, any modified linter or validator must run against its own source and pass with `0` violations—never exempting itself from its own rules.
3. **Generator Round-Trip Fixed Point (`Validate(Generate(x)) = PASS`):** Whenever a tool generates code, manifests, or `AGENTS.md` adapters, the generated output must immediately pass the repository's own validator (`Validate(Generate(x)) = PASS`) and stay idempotent on re-runs.

---

## Where to Go Next

- **Tour every directory →** [Codebase Tour](../../CODEBASE_TOUR.md)
- **Contract details →** [RFC Manifest & Engine Contract](../reference/rfc-manifest-and-engine-contract.md)
- **Hub →** [Documentation Hub](../README.md)
