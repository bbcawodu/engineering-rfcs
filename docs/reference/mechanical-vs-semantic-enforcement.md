<div align="center">

# Reference — What Can vs. Cannot Be Mechanically Checked (and Why)

**Verification classification of all 122 active rules in [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json) (`v2.81`): 51 static `rfc-score` checks, 17 `hybrid` gates, and 54 `semantic` invariants (+ 39 backwards-compatible aliases).**

[![Manifest: v2.81](https://img.shields.io/badge/Manifest-v2.81%20(122%20Rules)-0ea5e9.svg)](../../rules/rfc-manifest.json)
[![Static Mechanical: 62](https://img.shields.io/badge/Static%20Mechanical-62-22c55e.svg)](#tier-1--static-mechanical-checks-rfc-score-56-rules)

**Jump to:** &nbsp; [**← Docs Hub**](../README.md) &nbsp;·&nbsp; [**Tier 1: Static (`56`) →**](#tier-1--static-mechanical-checks-rfc-score-56-rules) &nbsp;·&nbsp; [**Tier 2: Sibling CLI / Hybrid (`14`) →**](#tier-2--mechanically-enforced-by-sibling-clis--hybrid-gates-14-rules) &nbsp;·&nbsp; [**Tier 3: Runtime/Harness (`21`) →**](#tier-3--runtime-hardware--agent-harness-enforced-21-rules) &nbsp;·&nbsp; [**Tier 4: Semantic (`22`) →**](#tier-4--inherently-semantic--human-judgment-22-rules) &nbsp;·&nbsp; [**Where to Go Next →**](#where-to-go-next)

</div>

---

## Why Separate Mechanical vs. Semantic Enforcement?

Mechanical gates fail closed with deterministic exit codes only when the evidence is unambiguous in syntax, file layout, APIs, or live browsers. Forcing static regex or AST heuristics onto architectural tradeoffs, visual taste, or instructional clarity creates false positives and incentivizes Goodhart gaming ([`RFC-004 Section 4.5`](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-must--auto-triggered-combo-gate)). Every rule in `v2.75` sits in the strongest falsifiable tier that avoids noise:

| Enforcement Tier | Rule Count | Primary Verifier | Why This Tier Fits |
| :--- | :---: | :--- | :--- |
| **Tier 1: Static File / AST (`rfc-score`)** | **62** | `build-once-gov lint` & `rfc-score` (`ast`, `file-metric`, `pattern`, `graph`) | Observable directly from local TypeScript AST, JSON configs, YAML graphs, file counts, or word counts with near-zero false positives. |
| **Tier 2: Sibling CLI & Hybrid Gates** | **22** | `check-changeset`, `check-doc-budget`, `context check`, `ticket-delivery`, `ticket-create-validate`, `reconcile-*` | Requires PR metadata, issue tracker APIs, rendered `AGENTS.md` byte budgets, or `spec/product-spec.json` parity rather than single-file ASTs (`11` CLI + `11` `hybrid` combining deterministic triggers with semantic rationale review). |
| **Tier 3: Runtime / Hardware / Harness** | **21** | Headless Chromium E2E, CDK/wire tests, pre-tool harness hooks, clean-room evals | Requires executing real DOM layout math, Smart TV DRM/MSE state machines, HTTP ingress checks, or interactive agent turn boundaries. |
| **Tier 4: Semantic / Human Judgment** | **24** | Human review + non-blocking `--ai-advisory` (`FM-2`) | Evaluates domain boundaries, pedagogical prose quality, quantitative framing, and architectural ROI rather than syntax. |

---

## Tier 1 — Static Mechanical Checks (`rfc-score`, 56 Rules)

All `56` static rules run deterministically inside `build-once-gov rfc-score` across 4 static engines:

- **TypeScript AST & Boundary Isolation (`19` rules, `ast`):** `RFC-001-TS-NO-ANY`, `RFC-001-TS-NO-SUPPRESSION`, `RFC-001-NO-DOUBLE-CAST`, `RFC-001-ZERO-PLATFORM-LEAK`, `RFC-001-SELECTOR-ONLY-STATE`, `RFC-001-NO-EMPTY-CATCH`, `RFC-001-NO-CONTROLLER-ENV`, `RFC-001-SEMANTIC-READABILITY`, `RFC-001-STRONGLY-TYPED-FIRST`, `RFC-001-NO-NON-NULL`, `RFC-001-NO-SIBLING-REPO-PATHS`, `RFC-001-BARREL-EXPORTS`, `RFC-001-NO-SIBLING-SHIMS`, `RFC-001-ONE-CLASS-PER-FILE`, `RFC-001-COHESIVE-DIR-BOUNDARIES`, `RFC-001-STRICT-TSCONFIG`, `RFC-001-COLOCATED-UNIT-TESTS`, `RFC-005-NO-INLINE-STYLES`, `RFC-005-THEME-TOKENS`.
- **Static Repo Structure (`4` rules, `ast` — `v2.48`):** `RFC-001-DOMAIN-TYPE-MODULES` (`domain-type-modules`), `RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST` (`runtime-version-floor`), `RFC-001-WORKFLOW-STAGE-DAG` (`workflow-stage-dag`), `RFC-001-DIRECTORY-LANDING-README` (`directory-landing-readme`).
- **SPA Topology & Layer Boundaries (`2` rules, `ast` — `v2.50`):** `RFC-001-SPA-SRC-TOPOLOGY` (`spa-src-topology`, `MUST`), `RFC-001-SPA-LAYER-BOUNDARIES` (`spa-layer-boundaries`, `SHOULD`).
- **Mechanical Batch (`11` rules, `ast` — `v2.49` + `v2.52`):** `RFC-001-GRANULAR-COLOCATED-UNIT-TESTS`, `RFC-001-COVERAGE-SCOPE-COMPLETENESS`, `RFC-001-SUBPATH-ABSOLUTE-IMPORTS`, `RFC-001-ASSIGN-AT-WORK-START`, `RFC-004-COMPOSITION-ROOT-DEFAULTS`, `RFC-001-LIVING-PACKAGE-DOCS-SYNC`, `RFC-006-HANDOFF-LEDGER`, `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES`, `RFC-004-CLICKABLE-REFERENCE-HYGIENE`, `RFC-005-LIVING-VISUAL-DOCS`, `RFC-001-GRANULAR-SUBPATH-IMPORTS`.
- **Package Boundary & Barrel Hygiene (`4` rules, `ast` — `v2.53`):** `RFC-001-NO-INTERNAL-BARRELS` (`no-undeclared-barrel-file`), `RFC-001-EXPLICIT-PACKAGE-BOUNDARIES` (`explicit-package-boundaries`), `RFC-001-CLEAN-NPM-TARBALL` (`clean-npm-tarball`), `RFC-001-NO-UNNECESSARY-JS-FILES` (`no-unnecessary-js-files`).
- **Arrow-First Lexical Functions (`1` rule, `ast` — `v2.54`):** `RFC-001-PREFER-ARROW-FUNCTIONS` (`prefer-arrow-functions`, continuous `0.0 -> 1.0` strictness domain + `allowedCases` exceptions).
- **Deterministic Module Placement (`1` rule, `ast` — `v2.55`):** `RFC-001-DETERMINISTIC-MODULE-PLACEMENT` (`deterministic-module-placement`, 5-axis lifecycle partition + runtime contract placement).
- **Anti-Generic-Bucket Boundary (`1` rule, `ast` — `v2.56`):** `RFC-001-NO-GENERIC-BUCKETS` (`no-generic-buckets`, catch-all package/top-level dir boundary with rationale allowlist or thin polymorphic registry predicate).
- **Pure-JS Engine Upper-Bound Ban (`1` rule, `ast` — `v2.57`):** `RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND` (`no-pure-js-engine-upper-bound`, forbids hard upper `engines.node` bounds on pure-JS/TS packages unless wrapping native C++/ABI `gypfile` addons).
- **Lifecycle Ownership & Paired Global Listeners (`2` rules, `ast` — `v2.64`):** `RFC-001-SINGLE-LIFECYCLE-OWNER` (`single-lifecycle-owner`, bans self-referential initializer TDZ closures and inverted boot-pipeline teardown / duplicate `pagehide -> dispose()` inside `createSpaBootPipeline`), `RFC-001-PAIRED-GLOBAL-LISTENERS` (`paired-global-listeners`, requires non-test `window`/`document` `addEventListener` cleanup while preserving `RFC-003` leaf-service suspend/beacon disposers).
- **Line, Word, Pattern & Dependency-Graph Checks (`12` rules):**
  - `file-metric` (`3`): `RFC-001-MODULARITY-CEILING` (`max-loc`), `RFC-001-MODULARITY-TARGET` (`max-loc`), `RFC-001-DOC-WORD-BUDGET` (`max-words`, `3,500`, promoted in `v2.48`).
  - `pattern` (`6`): `RFC-001-NO-COVERAGE-AUTOUPDATE`, `RFC-002-NO-FILE-LINK-DEPS`, `RFC-003-NO-WILDCARD-IAM`, `RFC-003-NO-RAW-FETCH-UI`, `RFC-003-ES2017-ERROR-CAUSE`, `RFC-004-NO-PLACEHOLDER-STUBS`.
  - `graph` (`3`): `RFC-001-NO-CYCLES` (cross-module import cycle DAG detection), `RFC-001-PLACEMENT-COHESION` (`placement-cohesion`, `0`-edge disconnected islands & prod bundle ceiling protection — `v2.55`), `RFC-001-DOMAIN-OWNED-CO-LOCATION` (`domain-owned-co-location`, domain-owned asset co-location, dependency-inverted polymorphic composition, out-of-graph reference detection & bucket sprawl bounds — `v2.56`).

---

## Tier 2 — Mechanically Enforced by Sibling CLIs & Hybrid Gates (`14` Rules)

These sit in sibling CLIs (`engine: "semantic"` or `"hybrid"` in `rfc-manifest.json`) because single-file AST scans lack PR/tracker/compiled context — dedicated CLI subcommands and reusable workflows evaluate deterministic rules (with `hybrid` pairing mechanical triggers with human/semantic rationale review):

- **PR Changeset & Ticket Gates (`check-changeset`, `ticket-create-validate`, `verify`):** `RFC-001-TICKET-FIRST-MANDATORY`, `RFC-001-PR-DIFF-BUDGET`, `RFC-001-ATOMIC-TASK-EFFORT-CAP` (`hybrid`, `ticket-create-validate` / `reusable-ticket-sync.yml` + `## Indivisible Rationale`), `RFC-001-RUNTIME-ENGINE-HYGIENE` (`hybrid`, 3-Class Build & Runtime Engine Selection Policy across `engines`/`devEngines`/`.nvmrc`, CI floor tests, even-LTS alignment, native API bump justification & Class A `node:*` ban — `v2.57`), `RFC-004-PRIVACY-AND-NO-FABRICATION`, `RFC-004-PRE-PUSH-PARITY-GATE` (`build-once-gov verify` tree-digest `.build-once/verified-tree.json` stamp, offline lockfile parity, `ChangeSubmissionPort` pre-submit PR/MR policy, no `--no-verify` — `v2.65`), `RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT` (`hybrid`, acyclic `L0`/`L1`/`L2` import DAG, Stage-2 self-hosting `Check_new(Source_new) = PASS`, and generator fixed point `Validate(Generate(x)) = PASS` — `v2.81`), `RFC-005-PR-VISUAL-EVIDENCE`, `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`.
- **Context Pack Gates (`build-once-agentic context`):** `RFC-006-CONTEXT-BUDGET` (`<= 16,384` B L0), `RFC-006-SINGLE-SOURCE-ADAPTERS` (`context check`).
- **Delivery FSM & Project Board Parity (`ticket-delivery`, `reconcile-*`):** `RFC-001-DELIVERY-LIFECYCLE-FSM`, `RFC-001-DELIVERY-BOARD-STATUS-PARITY`, `RFC-001-PRIORITY-SCORE-DEFAULT-ORDER`.
- **Live & Product Spec Contracts:** `RFC-001-POST-DEPLOY-REGRESSION` (paired with live-origin verifier scripts), `RFC-005-PRODUCT-SPEC-CONTRACT` (evaluated deterministically inside `evaluateProductSpecFindings` whenever `spec/product-spec.json` exists), `RFC-005-PROD-LAUNCH-UX-FLOOR` (`hybrid`, static CSS/DOM lint + Automated Launch-Readiness Quality Floor E2E Gate), `RFC-006-HANDOFF-LEDGER` (`hybrid`, event-driven checkpoint triggers, `Updated: <ISO-8601>`, `git worktree list` parity, `HANDOFF.pdf` freshness), and `RFC-005-BOUNDED-LIVE-STREAM-UI` (`hybrid`, `<= 120` DOM ring buffer, `rAF` coalescing, bounded LRU emote cache, queued `AD_BREAK -> Offline | Raid` handoff).

---

## Tier 3 — Runtime, Hardware & Agent-Harness Enforced (`21` Rules)

Static parsing cannot prove browser rendering geometry, Smart TV hardware CDMs, or interactive human-agent turn discipline:

- **Rendered Layout, UI Telemetry & Smart TV (`9` rules):** `RFC-005-DISPLAY-MATRIX`, `RFC-005-BOX-CONTAINMENT`, `RFC-005-PLAYER-CONTROLS-INTEGRATED`, `RFC-005-SUBTITLE-DIAGNOSTICS`, `RFC-003-DEVICE-LAB-STORAGE-AND-LIFECYCLE`, `RFC-003-DEVICE-LAB-MEMORY-AND-DRM`, `RFC-003-DEVICE-LAB-MEDIA-AND-INPUT` (verified by headless Chromium `test:e2e`, `coverage-gate`, and device-lab integration suites), plus `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES` and `RFC-004-EXTERNAL-CLAIM-VALIDATION`.
- **Agent Turn & Control-Plane Behavior (`12` rules):** `RFC-004-PLAN-TICKET-GATE`, `RFC-004-EXPLICIT-ZONE1-CONSENT`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, `RFC-004-CLEAN-ROOM-INVARIANT-VERIFICATION`, `RFC-004-WORKSTATION-TEARDOWN-HYGIENE`, `RFC-006-COLLAB-CLAIMS`, `RFC-006-MULTI-TOOL-HANDOFF-ECHO`, `RFC-007-FOCUSED-CONTEXT-PROFILES`, `RFC-007-LEAST-PRIVILEGE-TOOL-FLOOR`, `RFC-007-SESSION-OBSERVABILITY-LEDGER`, `RFC-007-AUTOMATED-ROLLBACK-AND-REVERT`, `RFC-007-COMPACT-MCP-TOOL-FLOOR` (enforced via harness pre-tool consent hooks, `AGENTIC_KILL_SWITCH`, clean-room temp-dir transfer tests, and MCP schema token budgets).

---

## Tier 4 — Inherently Semantic / Human Judgment (`22` Rules)

Turning architecture tradeoffs, explanatory clarity, or visual polish into brittle static heuristics creates false-positive noise and Goodhart compliance theater. These stay `engine: "semantic"` for human review plus non-blocking `--ai-advisory`:

- **Architecture, Portability & Evolution (`7` rules):** `RFC-001-BACKWARDS-COMPAT-ADDITIVE`, `RFC-001-EXPLICIT-DATA-CONTRACTS`, `RFC-001-ECOSYSTEM-PROPAGATION-MATRIX`, `RFC-002-CLOUD-AGNOSTIC-BOUNDARY`, `RFC-003-PROVIDER-AGNOSTIC-SECURITY-PORTS`, `RFC-004-SHARED-DEPENDENCY-FANOUT`, `RFC-004-CONSUMER-REFERENCE-HYGIENE`.
- **Documentation Craft, Pedagogy, Operations & Visual Excellence (`15` rules):** `RFC-001-PROBLEM-FIRST-DOCS`, `RFC-001-PEDAGOGICAL-BOUNDARY-PROOF`, `RFC-001-COLD-START-UX`, `RFC-001-QUANTITATIVE-ADOPTION-CASE`, `RFC-001-UI-CRAFT-POLISH`, `RFC-001-ONBOARDING-STACK-FRESHNESS`, `RFC-001-CHANGESET-HUMAN-READABILITY`, `RFC-001-LOSSLESS-MODULAR-DECOMPOSITION`, `RFC-004-AI-ACCOUNTABILITY-AND-VERIFICATION`, `RFC-004-GOODHART-INVARIANT-AUDIT`, `RFC-004-SKILLS-TOOLS-INVENTORY-AND-AUDIT`, `RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION`, `RFC-005-GUIDED-ACCESSIBILITY`, `RFC-006-COST-LEDGER`, `RFC-006-PARALLEL-INDEPENDENT-EXECUTION`.

---

## Why Stage-2 Self-Hosting & Stratification Matter (Plain-Language Note)

Governance tooling cannot rely on honor-system exceptions:

- **Acyclic `L0`/`L1`/`L2` Stratification:** Keeping `L0` (contracts/enums) dependency-free, `L1` (engines/generators) importing only `L0`, and `L2` (CLI/adapters) at the top guarantees the checker can always boot without circular imports.
- **Stage-2 Dogfooding (`Check_new(Source_new) = PASS`):** A newly updated governance tool must check its own source code and pass cleanly—catching self-referential regressions before downstream repos see them.
- **Generator Fixed Point (`Validate(Generate(x)) = PASS`):** Generated adapters, manifests, and docs must immediately pass the same validator that checks hand-written files.

---

## Where to Go Next

- **Executable schema:** [RFC Manifest & Engine Contract](./rfc-manifest-and-engine-contract.md) · [`rules/rfc-manifest.json`](../../rules/rfc-manifest.json)
- **Docs Hub:** [Engineering RFCs Documentation Hub →](../README.md)
