<div align="center">

# PM-014 — Intuition-to-Mechanical-Enforcement Loop & Wave 1 AST Ratchets

**Blameless milestone retrospective & Goodhart's Law audit (`RFC-004 §4.5`): documenting how architectural intuition is converted into formal vocabulary, executable invariants, mechanical AST guards, and deterministic LLM execution across Wave 1 (`openwebclient#384`/`#387`/`#391`, `Build-Once-SPA-Platform#664`, `engineering-rfcs#210`).**

[![Governing Spec: RFC-004 v1.4](https://img.shields.io/badge/RFC--004-v1.4%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Prior Inflection: PM-011](https://img.shields.io/badge/Prior%20Inflection-PM--011-22c55e.svg)](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**📊 Wave 1 Evidence →**](#1-verified-wave-1-telemetry--pr-evidence) &nbsp;·&nbsp; [**🔁 Enforcement Loop →**](#2-the-intuition-to-mechanical-enforcement-loop) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🧭 4-Pillar Ratchets →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-014` |
| **Date** | `2026-12-31` |
| **Trigger Type** | `Milestone / Signal-Gated Audit` (Wave 1 cross-repo architectural ratchet) |
| **Severity** | `P2` (positive methodology & mechanical-enforcement inflection) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient`, `Build-Once-SPA-Platform`, `engineering-rfcs` |
| **Detection Latency** | Pre-merge / compile-time AST & contract verification (`0` post-merge regressions) |
| **Status** | `Verified Closed` (tracked in [`bbcawodu/engineering-rfcs#212`](https://github.com/bbcawodu/engineering-rfcs/issues/212)) |

### Executive Summary (Plain English)

- **What changed in engineering methodology:** Wave 1 demonstrated a repeatable feedback loop that turns recurring design-review intuition ("do not scatter raw command strings or branch on provider IDs") into formal RFC vocabulary, executable manifest rules, AST lint guards, and deterministic agent execution.
- **What automated gates replaced:** Instead of relying on prose reminders in `AGENTS.md` or brittle per-file `tsconfig.json` `exclude` denylists, structural boundaries are now enforced at the AST and build-artifact layers (`Build-Once-SPA-Platform#664`, `RFC-001-LAZY-NON-ENTRY-ROUTES`).
- **Core structural lesson:** Prose guidelines decay under high-concurrency agentic execution; only mechanical AST gates, closed-world enum tables, and post-build origin assertions scale deterministically across repositories.

---

## 1. Verified Wave 1 Telemetry & PR Evidence

*All metrics below are measured directly from merged pull requests via `gh pr view`.*

| Repository & PR | Title | Delta (`+ / -` LOC, Files) | Merged (UTC) | Loop Stage Validated |
| :--- | :--- | :---: | :---: | :--- |
| `openwebclient/openwebclient#384` | `feat(backend-contract,jellyfin,ott,player): universal L0 playback track kernel & Jellyfin fixes (#382)` | `+1,302 / -360` (`45` files) | `2026-12-31T13:22:59Z` | **Formal Vocabulary + Kernel Contract:** Eliminated UI provider branching via opaque track IDs & execution-boundary descriptors |
| `openwebclient/openwebclient#387` | `refactor(data-types,app-kit,ui-player,workbench): replace raw player command strings with PLAYER_COMMAND (#386)` | `+173 / -97` (`34` files) | `2026-12-31T13:40:09Z` | **Closed-World Enum Migration:** Replaced raw string literals across `34` files with typed `PLAYER_COMMAND` registry |
| `build-once-spa/Build-Once-SPA-Platform#664` | `feat(governance): add closed-world enum AST lint guard (#663)` | `+983 / -28` (`20` files) | `2026-12-31T13:40:26Z` | **Mechanical AST Guard:** Automated detection of raw string-union/command-string drift at lint time |
| `bbcawodu/engineering-rfcs#210` | `docs(rfc-001): codify closed-world enum-object and dispatch invariant (#209)` | `+35 / -0` (`2` files) | `2026-12-31T15:06:26Z` | **Executable Invariant:** Codified closed-world enum-object & dispatch invariant in `RFC-001` |
| `openwebclient/openwebclient#391` | `feat(app-kit,workbench): extract Universal Track Coordinator (#388)` | `+540 / -143` (`10` files) | `2026-12-31T15:24:38Z` | **Deterministic Execution:** Extracted shared coordinator on top of the L0 kernel without adapter stubs |

---

## 2. The Intuition-to-Mechanical-Enforcement Loop

```mermaid
flowchart LR
    A["1. Architectural Intuition (Recurring review friction)"] --> B["2. Formal Vocabulary (RFC-001 / L0 Kernel types)"]
    B --> C["3. Executable Invariant (rfc-manifest.json rule)"]
    C --> D["4. Mechanical AST & Build Guard (governance lint / chunk gate)"]
    D --> E["5. Deterministic LLM Execution (Zero-drift agent output)"]
    E -.->|"Next friction class"| A
```

1. **Architectural Intuition:** Identify recurring review friction where contributors or agents re-invent local strings, vendor branches, or eager bundle imports.
2. **Formal Vocabulary:** Name the boundary precisely in `RFC-001` and Wave-0/L0 contracts (`PLAYER_COMMAND`, `switchMode`, `src/app/bootstrap/` vs. `src/app/deferred/`).
3. **Executable Invariant:** Codify the invariant in `rules/rfc-manifest.json` and `RFC-001` examples with explicit counter-examples.
4. **Mechanical AST & Build Guard:** Implement static AST checks (`no-static-deferred-import`, closed-world enum lint in `Build-Once-SPA-Platform#664`) and post-build artifact assertions so violations fail fast before review.
5. **Deterministic LLM Execution:** Agents consume the typed primitives and fail-closed lint gates directly, eliminating whole classes of review comments on subsequent waves.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action & Ticket |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Prose guidance in `AGENTS.md` ("use constants") | Agents still emitted raw command strings across `34` files before `#387` | `0` unguarded raw command literals enforced by AST lint | Closed-world enum AST guard (`Build-Once-SPA-Platform#664`, `engineering-rfcs#210`) |
| **2** | Per-file `tsconfig.json` `exclude` denylists | Brittle exclude lists drifted when new deferred routes were added | Structural `bootstrap/` vs. `deferred/` separation + `0` deferred markers in `dist-lib` | 3-Layer Boot-Tier Deferred-Module Boundary (`RFC-001-LAZY-NON-ENTRY-ROUTES`, `#212`) |
| **3** | Adapter unit tests passing with `NotImplemented` stubs | UI/controller callers hit runtime failures on unimplemented provider paths | Maximal L0 kernel fulfilled uniformly across all adapters (`#384`, `#391`) | `RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL` + `Universal Track Coordinator` |

### Linked Tracking Issues & Reference PRs

- `bbcawodu/engineering-rfcs#212` — PM-014 & Boot-Tier Deferred-Module Boundary: `https://github.com/bbcawodu/engineering-rfcs/issues/212`
- `openwebclient/openwebclient#384` — Universal L0 playback track kernel: `https://github.com/openwebclient/openwebclient/pull/384`
- `openwebclient/openwebclient#387` — `PLAYER_COMMAND` closed-world migration: `https://github.com/openwebclient/openwebclient/pull/387`
- `openwebclient/openwebclient#391` — Universal Track Coordinator extraction: `https://github.com/openwebclient/openwebclient/pull/391`
- `build-once-spa/Build-Once-SPA-Platform#664` — Closed-world enum AST lint guard: `https://github.com/build-once-spa/Build-Once-SPA-Platform/pull/664`
- `bbcawodu/engineering-rfcs#210` — Closed-world enum-object & dispatch invariant: `https://github.com/bbcawodu/engineering-rfcs/pull/210`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Amend `RFC-001-LAZY-NON-ENTRY-ROUTES` (`#212`) to codify the **3-Layer Boot-Tier Deferred-Module Boundary**: (1) filesystem separation (`src/app/bootstrap/` vs. `src/app/deferred/` or `*.lazy.ts`), (2) AST `no-static-deferred-import` gate (dynamic `await import(...)` only), and (3) post-build chunk-origin assertion verifying `0` deferred markers in `dist-lib`.
- **Pillar 2 — Shared Primitives (`@openwebclient/*`, `@build-once-spa/governance`):** Ship closed-world `PLAYER_COMMAND` registries (`#387`), Universal Track Coordinator (`#391`), and AST lint guards (`#664`) as first-class packages.
- **Pillar 3 — Automated Verification Gate (CI):** Replace manual code-review vigilance with fail-closed AST checks and post-build bundle-origin assertions.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `ai-context`):** Point agents at canonical primitives and mechanical gates rather than duplicating prose checklists.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Wave 1) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-001-LAZY-NON-ENTRY-ROUTES` (amended with 3-Layer Boundary) | `MUST` | Prevents boot-bundle bloat & `tsconfig` denylist drift | `Keep` | Structural `bootstrap/` vs. `deferred/` + AST + `dist-lib` gate eliminates manual tracking |
| `RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL` | `MUST` | Drove `#384` & `#391` cross-provider unification | `Keep` | Eliminated vendor branching and adapter stubs across `45` + `10` files |
| Ad-hoc per-file `tsconfig.json` `exclude` denylists | Legacy pattern | `0` structural guarantees; high drift | `Prune` | Replaced by filesystem separation + `no-static-deferred-import` + post-build origin gate |

---

## Where to Go Next

- **Status:** `Verified Closed` — tracked in [`bbcawodu/engineering-rfcs#212`](https://github.com/bbcawodu/engineering-rfcs/issues/212).
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🚀 PM-011 →**](./PM-011-parallel-agentic-dag-velocity-quality-inflection.md) &nbsp;·&nbsp; [**🛡️ PM-013 →**](./PM-013-incomplete-handoff-goodhart-and-pr-body-gate-escape.md)
