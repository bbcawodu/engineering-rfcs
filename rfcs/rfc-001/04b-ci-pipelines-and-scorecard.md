<div align="center">

# RFC-001 / 04b: UI Craft, Onboarding, Data Contracts & Ecosystem Propagation

**Sections 10.8–10.11 — Cinema-grade UI craft, living tech stack onboarding, explicit data contracts, and the 6-class ecosystem propagation matrix; Section 10.13 — Computed ROI/Effort Priority Score & Context-Aware Default Prioritization. Sections 10.12–10.12.7 (Post-Deploy Gates, 5-State Delivery FSM, Tiered Verification & Board Parity) moved losslessly to [Chapter 04c](./04c-post-deploy-and-delivery-fsm.md).**

![RFC-001 v2.19](https://img.shields.io/badge/RFC--001-v2.19%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04b%20UI%20%26%20Contracts-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**04b UI & Contracts →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**04c Post-Deploy & FSM →**](./04c-post-deploy-and-delivery-fsm.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**06 Budgets →**](./06-atomic-doc-and-pr-budgets.md)

</div>

---

## 10 (Continued). UI Craft, Onboarding, Data Contracts, Post-Deploy Gates & Delivery FSM

### 10.8 Cinema-Grade UI Craft, Adaptive Navigation & Visual Polish (`SHOULD` — Tier 2 Soft Heuristic)

**Rule Examples:** [`RFC-001-UI-CRAFT-POLISH`](../../examples/rfc-001-readability-and-gates.md#rfc-001-ui-craft-polish)

#### Problem Statement
Mechanically passing apps (`0` console errors, `0` asset 404s, high unit-test coverage) still read like "developer prototypes" when desktop web views keep permanent sidebars expanded, wrap heroes inside bordered gradient cards, expose dev/build telemetry on the consumer home screen, use emojis instead of crisp vector icons, or rely on flat neon CSS gradients instead of real imagery.

#### Concrete Visual Craft Standards (Applicable to Client Apps, Portfolios & Interactive Demos)
1. **Device-Adaptive Navigation Chrome:** Use a translucent floating **Top Bar** on Desktop Web (`backdrop-filter: blur(16px)` turning solid on scroll) so content spans 100% width; use a slim **`64px` collapsed icon rail** expanding smoothly on D-pad left focus on Smart TV (10-foot); use a clean bottom tab bar + slide-out drawer on Mobile.
2. **Full-Bleed Cinematic Heroes & Optional Video Previews:** Start hero surfaces edge-to-edge behind the top bar with smooth multi-stop vignette scrims melting into the first content row; support optional muted autoplay or intent-delayed (`~400ms`) hover `<video>` previews with a corner Mute/Unmute toggle—automatically gated off under `prefers-reduced-motion` and constrained Smart TV capability profiles.
3. **Neutral Canvas, Single Accent & Hairline Rim Discipline:** Ground media and technical UIs on calm neutral near-black (`#0b0c10` / `#141414`) or crisp light editorial surfaces using **one** restrained brand accent for primary CTAs and progress bars, hairline `rgba(255,255,255,0.08)` inner card rims, and **zero** thick glowing borders on resting cards.
4. **Real Imagery & Zero-Emoji Product Chrome:** Prefer crisp real raster artwork/screenshots (`16:9` landscape & `2:3` poster discipline with bottom legibility scrims) over flat neon CSS placeholder boxes, and use uniform `1.75px`-stroke monochrome SVGs across all navigation and media controls (zero raw emojis in primary chrome).
5. **Progressive Disclosure & Hardware-Accelerated `0.00 CLS` Motion:** Hide developer telemetry (`sha-*`, bandwidth/device debug pills, DevTools toggles) behind `Shift+D` or a Profile/Settings menu; hide rail chevrons and card quick-actions until hover/focus; animate exclusively via GPU-composited `transform`/`opacity` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`) with `:focus-visible`-only focus rings and real multi-viewport Chromium visual verification (`1440×900`, `1280×720`, `390×844`).
6. **Cross-Portfolio Demo & Showcase Polish Parity (`SHOULD`):** Never upgrade only one flagship app while leaving sibling demos, sandboxes, or portfolio-featured sites stuck in an earlier visual generation. Whenever a visual-craft or navigation-chrome upgrade lands, propagate the matching neutral surface discipline, monochrome SVG chrome, typography hierarchy, and progressive disclosure across every featured demo/site and refresh portfolio preview cards in the same rollout wave.

### 10.9 Full Tech Stack Onboarding, Scalable Identity Defaults & Living Setup Freshness (`SHOULD` — Tier 2 Soft Heuristic)

**Rule Examples:** [`RFC-001-ONBOARDING-STACK-FRESHNESS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-onboarding-stack-freshness)

#### Problem Statement
Even well-tested multi-repository ecosystems stall new contributors and create recurring operational outages when setup steps drift behind real infrastructure—such as documenting legacy personal access tokens (`PAT`s) after moving to a multi-org GitHub App, omitting `.nvmrc` / headless Chromium / AWS CDK bootstrap prerequisites, or leaving onboarding prose scattered across unrelated READMEs.

#### Normative Onboarding & Identity Standards
1. **Single Canonical Full-Stack Onboarding Spine (`SHOULD`):** Maintain one authoritative, problem-first onboarding guide ([`docs/TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md)) covering every stack layer—local runtime (`.nvmrc`, `gh`, Chromium), multi-repo workspace & registry topology (Verdaccio + `npmjs.org`), cross-org CI governance auth, cloud-agnostic IaC / AWS CDK + OIDC bootstrap, Smart TV / target device packaging, and AI context files (`AGENTS.md`)—with downstream repo `README.md` / `CONTRIBUTING.md` files linking back rather than duplicating drifting copies.
2. **Scalable Identity & Secret Architecture Default (`SHOULD`):** Default to short-lived federated or app-scoped identities—**GitHub Actions OIDC** for AWS/npm and a **single least-privilege multi-org GitHub App** stored in Organization Actions Secrets (`GOV_APP_ID` + `GOV_APP_PRIVATE_KEY`) minting 1-hour per-owner installation tokens—rather than `O(N)` per-repo personal access tokens (`PAT`s) or static IAM user keys. Never instruct contributors to juggle one-time secrets through clipboard-overwriting copy-paste loops.
3. **Living Setup Freshness Trigger (`SHOULD`):** Whenever a PR changes toolchain minimums (`.nvmrc`), registry publishing, cross-org CI auth/secrets, cloud bootstrap/IAM boundaries, or device packaging commands, update the canonical onboarding guide, affected repo `CONTRIBUTING.md`/`README.md`, and AI operating contracts (`AGENTS.md`) in the same rollout so onboarding stays accurate continuously.

### 10.10 Explicit Data Contracts for Configurable Abstractions (`SHOULD` — Tier 2 Soft Heuristic; `MUST` for Published CLIs & Configs)

**Rule Examples:** [`RFC-001-EXPLICIT-DATA-CONTRACTS`](../../examples/rfc-001-readability-and-gates.md#rfc-001-explicit-data-contracts)

#### Problem Statement
Configurable packages, CLIs, presets, runtime payloads, and Infrastructure-as-Code (IaC) constructs frequently ship with only a single happy-path usage snippet in their `README.md`. Without an explicit **Configuration & Data Contract** *(plain language: the complete reference of every knob, default value, override rule, and error code)*, downstream engineers and AI agents cannot discover supported fields, merge behavior, or failure modes without reading internal `src/` files—causing silent misconfiguration, broken upgrades, and stalled adoption.

#### Required 5-Part Configuration & Data Contract Standard
Whenever authoring or updating any configurable package, CLI, plugin, runtime configuration payload, or IaC construct (`MUST` for published CLIs and config-driven packages; `SHOULD` for internal libraries), document the complete, source-verified **Configuration & Data Contract** directly in the package's `README.md` (or a hero-linked contract reference):

1. **Complete Option & Schema Table:** Enumerate every field or option with its exact name, TypeScript type, default value, valid enum/range or constraints, and explicit **merge behavior** *(whether a child override **replaces** the parent value or performs a **deduplicated union**)*—never hide optional fields behind `...`.
2. **Deterministic Resolution Precedence Order:** Declare the exact override hierarchy from highest to lowest priority (for example: `CLI flags > environment variables > .ts / .mjs / .json config file > package.json key > extends > presets > built-in defaults`).
3. **Explicit Preset Expansion Matrix (Zero Black-Box Presets):** For every named preset (e.g., `strict`, `oss`, `tv-legacy`), publish a table showing the exact resolved values it expands into so consumers never have to guess what a preset enables or overrides.
4. **CLI Flags, Environment Variables & Failure/Exit Codes:** Document every subcommand's flags, defaults, required arguments, supported environment variables, and deterministic exit or failure codes.
5. **Exported Adapter & Programmatic API Contracts:** List every exported TypeScript interface, adapter port (e.g., `IssueTrackerAdapter`, `MediaBackendContract`, `OpenClientRuntimeConfig`), and error semantics so IDE autocomplete and documentation stay in lockstep.

| Dimension | Status Quo (Single Usage Snippet) | With Section 10.10 Data Contract |
| :--- | :--- | :--- |
| **Option Discovery** | Consumers grep `src/` to find undocumented fields and defaults (`15–45 min/integration`) | Source-verified schema table answers field, type, default, and merge rules in `< 2 min` |
| **Preset & Override Safety** | Black-box presets and ambiguous merge semantics cause silent config overwrites | Explicit precedence order + preset expansion table eliminate guesswork |
| **AI & Human Parity** | Agents hallucinate nonexistent flags or wrong env var names | Machine-readable contract in `README.md` keeps human & AI usage aligned with `src/` |

### 10.11 Six-Class Ecosystem Propagation Matrix (`SHOULD` — Tier 2 Soft Heuristic)

**Rule Examples:** [`RFC-001-ECOSYSTEM-PROPAGATION-MATRIX`](../../examples/rfc-001-readability-and-gates.md#rfc-001-ecosystem-propagation-matrix)

#### Problem Statement
Teams commonly trigger cross-repo follow-ups *only* for breaking API changes. As a result, non-breaking but high-impact shifts—such as visual craft upgrades, newly shipped configurable capabilities, runtime/packaging boundary updates, governance rule additions, and recurring error-class fixes—silently rot across docs, interactive demos, portfolio showcases, RFCs, AI operating rules, and downstream consumers.

#### The 6 Propagating Changeset Classes
Evaluate every non-trivial change against the six classes below and propagate updates across all affected surfaces in the same rollout wave (or tracked atomic sub-issues):

| # | Propagating Changeset Class | Examples | Required Downstream Surfaces |
| :-: | :--- | :--- | :--- |
| **1** | **Breaking Contracts / Schemas** | API endpoints, TypeScript types, CLI flags, env vars, IaC outputs | Downstream consumers, OpenAPI & Section 10.10 data-contract docs, wire/contract tests |
| **2** | **New Configurable Abstractions / Capabilities** | New packages, CLIs, presets, deploy modes, runtime config options | Full `README.md` Data Contract tables ([Section 10.10](#1010-explicit-data-contracts-for-configurable-abstractions-should--tier-2-soft-heuristic-must-for-published-clis--configs)), live demos/portfolio, onboarding docs |
| **3** | **UX / Visual Craft / Accessibility Shifts** | Design tokens, nav chrome, tactile polish, TV/mobile layout invariants | Shared UI kit, **all** portfolio-featured apps & demos ([Section 10.8](#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic)), refreshed preview screenshots |
| **4** | **Architecture / Governance / Security Invariants** | RFC clauses, IAM/auth policies, CI merge gates, AI governance rules | `engineering-rfcs` + `rules/rfc-manifest.json`, `@build-once-spa/governance`, repo CI workflows, `AGENTS.md` / portable AI context |
| **5** | **Distribution / Packaging / Runtime Boundaries** | `.nvmrc`, Smart TV `.wgt`/`.ipk`, drop-in `.zip`, Docker, npm exports, canonical URLs | Release workflows, [`TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md) ([Section 10.9](#109-full-tech-stack-onboarding-scalable-identity-defaults--living-setup-freshness-should--tier-2-soft-heuristic)), live `version.json` SHA checks |
| **6** | **Recurring Error Classes (3-Strike Escalation)** | `>= 2–3` occurrences of the same defect class across modules or repos | Automated regression/CI/AST gate + RFC/manifest/AI invariant ([Section 14.1 C](./README.md#c-design-shift-detection--automatic-amendment-triggers)) |

#### Explicit Anti-Ceremony Exemption (`SHOULD`)
To prevent process overhead and ceremony creep, **explicitly skip cross-surface propagation** for isolated leaf refactors, internal variable renames, comment clarifications, or single-file typos that do not alter external contracts, capabilities, UX, governance, packaging, or recurring defect classes.

### 10.13 Computed ROI/Effort Priority Score & Context-Aware Default Prioritization (`MUST` / `SHOULD`)

#### Problem Statement
Backlog order drifted between informal ROI judgments, effort estimates, and ad-hoc board numbers: one board held a hand-maintained `Score` field, sibling boards had no computed score at all, and no rule stated whether effort-adjusted ROI was the default priority order or how other context should override it. Without a single computed definition, agents and humans cannot explain why a ticket ranks where it does, and stale or fabricated scores silently distort planning.

#### Normative Prioritization Contract
- **Computed Priority Score (`MUST`):** Configured project boards **MUST** expose a governance-maintained `Priority Score` NUMBER field computed as `round(ROI / effort-days, 2)` from the canonical `ROI` and `Effort Points` (effort-days) fields. Because GitHub Projects v2 has no native formula field type, `reconcile-priority-score` (configured by `ticketSync.priorityScore`: `mode`, `fieldName`, `roiFieldName`, `effortFieldName`, `legacyFieldNames`, `decimals`, `reportRankAdvisory`) **MUST** ensure the field (renaming a legacy `Score` field or creating a missing NUMBER field), backfill values idempotently across configured boards, and reconcile drift in `enforce` mode.
- **Default Ordering with Encouraged Context Overrides (`MUST` default / `SHOULD` alternative):** Default ordering for unblocked, unstarted backlog work **MUST** be descending Priority Score (higher score = higher priority; lower `Rank` = higher priority), with deterministic tie-breakers (`Priority Score` desc, `ROI` desc, effort-days asc, repo, issue number). Other metrics—risk/security, urgency/customer impact, dependencies/blockers, strategic/roadmap value, learning/leverage, deadlines/capacity—**MAY and are encouraged to** determine order instead whenever they are a better fit for the current situation, provided the rationale is recorded on the ticket/board; rank drift vs score is advisory rather than a hard failure.
- **Goodhart & Anti-Ceremony Guardrails (`MUST`):** Never fabricate missing or invalid `ROI`/`Effort Points` to populate a score; report missing metadata instead. Treat the score as a planning aid and default heuristic, never a performance metric or veto over justified context-aware judgment. Do not add new boards, labels, delivery states, or build/CI merge gates for prioritization; write only the score field/values and preserve historical closed-item scores when source effort is unavailable.

---

### 10.12 Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`MUST`)

*Moved losslessly to [**Chapter 04c — Section 10.12**](./04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must) under RFC-001 §15.3 word-budget decomposition (preserving this heading anchor for pinned external links).*

#### 10.12.5 Deterministic 5-State Ticket Delivery Lifecycle FSM (`MUST`)

*Moved losslessly to [**Chapter 04c — Sections 10.12.5 & 10.12.6**](./04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) (including the tiered verification trust hierarchy `QA > dev > agentic`, configurable floor, and SHA-bound Verification Ledger).*

---

## Where to Go Next

- **Progress:** **Chapter 4b complete** (Sections 10.8–10.11: UI Craft, Full-Stack Onboarding, Explicit Data Contracts, 6-Class Ecosystem Propagation Matrix; Section 10.13: Priority Score & Context-Aware Prioritization).
- **Navigation:** [**← Previous: Chapter 04 — Testing & Merge Gates**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**Next: Chapter 04c — Post-Deploy Gates, 5-State FSM & Tiered Verification →**](./04c-post-deploy-and-delivery-fsm.md) &nbsp;·&nbsp; [**🧰 Full Tech Stack Onboarding →**](../../docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
