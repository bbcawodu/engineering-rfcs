<div align="center">

# Reference — What Can vs. Cannot Be Mechanically Checked (and Why)

**Complete verification classification of all 94 rules in [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`v2.48`): 33 static `rfc-score` checks, 13 sibling-CLI mechanical gates, 22 runtime/hardware/harness checks, and 26 semantic/human-judgment invariants.**

[![Manifest: v2.48](https://img.shields.io/badge/Manifest-v2.48%20(94%20Rules)-0ea5e9.svg)](../../rules/rfc-manifest.json)
[![Static Mechanical: 33](https://img.shields.io/badge/Static%20Mechanical-33-22c55e.svg)](#tier-1--static-mechanical-checks-rfc-score-33-rules)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**Tier 1: Static (`33`) →**](#tier-1--static-mechanical-checks-rfc-score-33-rules) &nbsp;·&nbsp; [**Tier 2: Sibling CLI (`13`) →**](#tier-2--mechanically-enforced-by-sibling-clis-13-rules) &nbsp;·&nbsp; [**Tier 3: Runtime/Harness (`22`) →**](#tier-3--runtime-hardware--agent-harness-enforced-22-rules) &nbsp;·&nbsp; [**Tier 4: Semantic (`26`) →**](#tier-4--inherently-semantic--human-judgment-26-rules) &nbsp;·&nbsp; [**Where to Go Next →**](#where-to-go-next)

</div>

---

## Why Separate Mechanical vs. Semantic Enforcement?

Mechanical gates fail closed with deterministic exit codes only when the evidence is unambiguous in syntax, file layout, APIs, or live browsers. Forcing static regex or AST heuristics onto architectural tradeoffs, visual taste, or instructional clarity creates false positives and incentivizes Goodhart gaming (`RFC-004 §4.5`). Every rule in `v2.48` sits in the strongest falsifiable tier that avoids noise:

| Enforcement Tier | Rule Count | Primary Verifier | Why This Tier Fits |
| :--- | :---: | :--- | :--- |
| **Tier 1: Static File / AST (`rfc-score`)** | **33** | `build-once-gov lint` & `rfc-score` (`ast`, `file-metric`, `pattern`, `graph`) | Observable directly from local TypeScript AST, JSON configs, YAML graphs, file counts, or word counts with near-zero false positives. |
| **Tier 2: Sibling CLI Gates** | **13** | `check-changeset`, `check-doc-budget`, `context check`, `ticket-delivery`, `reconcile-*` | Requires PR metadata, issue tracker APIs, rendered `AGENTS.md` byte budgets, or `spec/product-spec.json` parity rather than single-file ASTs. |
| **Tier 3: Runtime / Hardware / Harness** | **22** | Headless Chromium E2E, CDK/wire tests, pre-tool harness hooks, clean-room evals | Requires executing real DOM layout math, Smart TV DRM/MSE state machines, HTTP ingress checks, or interactive agent turn boundaries. |
| **Tier 4: Semantic / Human Judgment** | **26** | Human review + non-blocking `--ai-advisory` (`FM-2`) | Evaluates domain boundaries, pedagogical prose quality, quantitative framing, and architectural ROI rather than syntax. |

---

## Tier 1 — Static Mechanical Checks (`rfc-score`, 33 Rules)

All `33` static rules run deterministically inside `build-once-gov rfc-score` across 4 static engines:

- **TypeScript AST & Boundary Isolation (`19` rules, `ast`):** `RFC-001-TS-NO-ANY`, `RFC-001-TS-NO-SUPPRESSION`, `RFC-001-NO-DOUBLE-CAST`, `RFC-001-ZERO-PLATFORM-LEAK`, `RFC-001-SELECTOR-ONLY-STATE`, `RFC-001-NO-EMPTY-CATCH`, `RFC-001-NO-CONTROLLER-ENV`, `RFC-001-SEMANTIC-READABILITY`, `RFC-001-STRONGLY-TYPED-FIRST`, `RFC-001-NO-NON-NULL`, `RFC-001-NO-SIBLING-REPO-PATHS`, `RFC-001-BARREL-EXPORTS`, `RFC-001-NO-SIBLING-SHIMS`, `RFC-001-ONE-CLASS-PER-FILE`, `RFC-001-COHESIVE-DIR-BOUNDARIES`, `RFC-001-STRICT-TSCONFIG`, `RFC-001-COLOCATED-UNIT-TESTS`, `RFC-005-NO-INLINE-STYLES`, `RFC-005-THEME-TOKENS`.
- **Promoted Static Repo Structure (`4` rules, `ast` — new in `v2.48`):**
  - `RFC-001-DOMAIN-TYPE-MODULES` (`domain-type-modules`): leaf-only `types.ts`/`types/*.ts` purity (`MUST`), zero empty boilerplate type files, retiring `*Types.ts`, barrel re-exports.
  - `RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST` (`runtime-version-floor`): `.nvmrc` presence and major-version parity with `package.json#engines.node`.
  - `RFC-001-WORKFLOW-STAGE-DAG` (`workflow-stage-dag`): deploy/publish CI jobs must declare `needs:` on build/verify gates and fail closed.
  - `RFC-001-DIRECTORY-LANDING-README` (`directory-landing-readme`): curated `docs/` and workspace `packages/<pkg>/` roots require `README.md`; `__tests__/` must omit boilerplate READMEs.
- **Line, Word, Pattern & Dependency-Graph Checks (`10` rules):**
  - `file-metric` (`3`): `RFC-001-MODULARITY-CEILING` (`max-loc`), `RFC-001-MODULARITY-TARGET` (`max-loc`), `RFC-001-DOC-WORD-BUDGET` (`max-words`, `3,500`, promoted in `v2.48`).
  - `pattern` (`6`): `RFC-001-NO-COVERAGE-AUTOUPDATE`, `RFC-002-NO-FILE-LINK-DEPS`, `RFC-003-NO-WILDCARD-IAM`, `RFC-003-NO-RAW-FETCH-UI`, `RFC-003-ES2017-ERROR-CAUSE`, `RFC-004-NO-PLACEHOLDER-STUBS`.
  - `graph` (`1`): `RFC-001-NO-CYCLES` (cross-module import cycle DAG detection).

---

## Tier 2 — Mechanically Enforced by Sibling CLIs (`13` Rules)

These remain `engine: "semantic"` in `rfc-manifest.json` because single-file AST scans lack PR/tracker/compiled context — dedicated CLI subcommands enforce them with deterministic exit codes:

- **PR Changeset & Ticket Gates (`check-changeset`):** `RFC-001-TICKET-FIRST-MANDATORY`, `RFC-001-PR-DIFF-BUDGET`, `RFC-004-PRIVACY-AND-NO-FABRICATION`, `RFC-005-PR-VISUAL-EVIDENCE`, `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`.
- **Context Pack & Handoff Ledger Gates (`build-once-agentic context`):** `RFC-006-CONTEXT-BUDGET` (`<= 16,384` B L0), `RFC-006-SINGLE-SOURCE-ADAPTERS` (`context check`), `RFC-006-HANDOFF-LEDGER` (`handoff --check`).
- **Delivery FSM & Project Board Parity (`ticket-delivery`, `reconcile-*`):** `RFC-001-DELIVERY-LIFECYCLE-FSM`, `RFC-001-DELIVERY-BOARD-STATUS-PARITY`, `RFC-001-PRIORITY-SCORE-DEFAULT-ORDER`.
- **Live & Product Spec Contracts:** `RFC-001-POST-DEPLOY-REGRESSION` (paired with live-origin verifier scripts), `RFC-005-PRODUCT-SPEC-CONTRACT` (evaluated deterministically inside `evaluateProductSpecFindings` whenever `spec/product-spec.json` exists).

---

## Tier 3 — Runtime, Hardware & Agent-Harness Enforced (`22` Rules)

Static parsing cannot prove browser rendering geometry, Smart TV hardware CDMs, or interactive human-agent turn discipline:

- **Rendered Layout, UI Telemetry & Smart TV (`9` rules):** `RFC-005-DISPLAY-MATRIX`, `RFC-005-BOX-CONTAINMENT`, `RFC-005-PLAYER-CONTROLS-INTEGRATED`, `RFC-005-SUBTITLE-DIAGNOSTICS`, `RFC-003-DEVICE-LAB-STORAGE-AND-LIFECYCLE`, `RFC-003-DEVICE-LAB-MEMORY-AND-DRM`, `RFC-003-DEVICE-LAB-MEDIA-AND-INPUT` (verified by headless Chromium `test:e2e`, `coverage-gate`, and device-lab integration suites), plus `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES` and `RFC-004-EXTERNAL-CLAIM-VALIDATION`.
- **Agent Turn & Control-Plane Behavior (`13` rules):** `RFC-004-PLAN-TICKET-GATE`, `RFC-004-EXPLICIT-ZONE1-CONSENT`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES`, `RFC-004-CLEAN-ROOM-INVARIANT-VERIFICATION`, `RFC-004-WORKSTATION-TEARDOWN-HYGIENE`, `RFC-006-COLLAB-CLAIMS`, `RFC-006-MULTI-TOOL-HANDOFF-ECHO`, `RFC-007-FOCUSED-CONTEXT-PROFILES`, `RFC-007-LEAST-PRIVILEGE-TOOL-FLOOR`, `RFC-007-SESSION-OBSERVABILITY-LEDGER`, `RFC-007-AUTOMATED-ROLLBACK-AND-REVERT`, `RFC-007-COMPACT-MCP-TOOL-FLOOR` (enforced via harness pre-tool consent hooks, `AGENTIC_KILL_SWITCH`, clean-room temp-dir transfer tests, and MCP schema token budgets).

---

## Tier 4 — Inherently Semantic / Human Judgment (`26` Rules)

Turning architecture tradeoffs, explanatory clarity, or visual polish into brittle static heuristics creates false-positive noise and Goodhart compliance theater. These stay `engine: "semantic"` for human review plus non-blocking `--ai-advisory`:

- **Architecture, Portability & Evolution (`9` rules):** `RFC-001-BACKWARDS-COMPAT-ADDITIVE`, `RFC-001-EXPLICIT-DATA-CONTRACTS`, `RFC-001-ECOSYSTEM-PROPAGATION-MATRIX`, `RFC-001-ATOMIC-TASK-EFFORT-CAP`, `RFC-002-CLOUD-AGNOSTIC-BOUNDARY`, `RFC-003-PROVIDER-AGNOSTIC-SECURITY-PORTS`, `RFC-004-COMPOSITION-ROOT-DEFAULTS`, `RFC-004-SHARED-DEPENDENCY-FANOUT`, `RFC-004-CONSUMER-REFERENCE-HYGIENE`.
- **Documentation Craft, Pedagogy, Operations & Visual Excellence (`17` rules):** `RFC-001-PROBLEM-FIRST-DOCS`, `RFC-001-PEDAGOGICAL-BOUNDARY-PROOF`, `RFC-001-COLD-START-UX`, `RFC-001-QUANTITATIVE-ADOPTION-CASE`, `RFC-001-UI-CRAFT-POLISH`, `RFC-001-ONBOARDING-STACK-FRESHNESS`, `RFC-001-CHANGESET-HUMAN-READABILITY`, `RFC-001-LOSSLESS-MODULAR-DECOMPOSITION`, `RFC-001-LIVING-PACKAGE-DOCS-SYNC`, `RFC-004-AI-ACCOUNTABILITY-AND-VERIFICATION`, `RFC-004-GOODHART-INVARIANT-AUDIT`, `RFC-004-CLICKABLE-REFERENCE-HYGIENE`, `RFC-004-SKILLS-TOOLS-INVENTORY-AND-AUDIT`, `RFC-005-GUIDED-ACCESSIBILITY`, `RFC-005-LIVING-VISUAL-DOCS`, `RFC-006-COST-LEDGER`, `RFC-006-PARALLEL-INDEPENDENT-EXECUTION`.

---

## Where to Go Next

- **Executable schema:** [RFC Manifest & Engine Contract](./rfc-manifest-and-engine-contract.md) · [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json)
- **Docs Hub:** [Engineering RFCs Documentation Hub →](../README.md)
