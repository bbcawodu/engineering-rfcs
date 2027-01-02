<div align="center">

# RFC-005 / 02b: Cognitive Accessibility, Guided Discovery & UI PR Visual Evidence

**Sections 2.5–2.7 — Universal Cognitive Accessibility Floors (Grade 6–8 UI & Grade 9–12 Docs), Interactive Guided Walkthroughs, Diff-Scoped Before & After Visual Evidence on UI Pull Requests, and Living Visual Documentation & Screenshot Freshness.**

[![RFC-005 v1.7](https://img.shields.io/badge/RFC--005-v1.7%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](./README.md#4-normative-tier-summary-opt-in-posture)
[![Chapter](https://img.shields.io/badge/Chapter-02b%20Accessibility%20%26%20Visuals-22c55e.svg)](#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**02 Surfaces →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**02b Accessibility & Visual PRs →**](./02b-surface-craft-and-accessibility.md) &nbsp;·&nbsp; [**03 CI Sync →**](./03-ci-cd-architecture-and-contribution-sync.md) &nbsp;·&nbsp; [**04 Interactive State →**](./04-interactive-state-glossary-and-propagation.md)

</div>

---

## 2.5 Universal Cognitive Accessibility & Interactive Guided-Discovery Standard (`SHOULD` — Tier 2 Soft Heuristic)

### Problem Statement

Technically rigorous architectures, security control planes, interactive demos, and engineering specifications routinely fail to transfer value to cold walk-in audiences—not because the underlying engineering is weak, but because author-centric presentation imposes avoidable cognitive friction:

1. **Paralyzing First Click ("Where Do I Even Start?"):** Interactive dashboards, demos, and workbenches drop cold visitors onto dense multi-panel screens packed with unranked controls and opaque acronym-only buttons (`RBAC/ABAC`, `KMS`, `SARIF`, `LRUD`, `MTLS`). Users bounce within `60–90 seconds` before triggering the system's core proof.
2. **Notation-Before-Intuition Documentation:** Technical docs and study guides open with formal mathematical notation, dense architecture diagrams, or undefined acronyms before building everyday mental models—forcing high-schoolers, designers, PMs, founders, and cross-domain engineers to abandon reading or ask `1:1` clarification questions.
3. **False Choice Between Accessibility and Rigor:** Teams often fear that plain-language scaffolding "dumbs down" a system for Principal engineers, CTOs, or academic researchers. In reality, **layered cognitive scaffolding preserves 100% of formal precision** while allowing novices to grasp the mechanism in `< 30 seconds` and allowing experts to dismiss guidance in one click.

### Plain-Language Key Terms

- **Cognitive Accessibility Floor:** The baseline level of everyday clarity and interactive guidance built into a product UI or technical document so a bright newcomer can experience real cause-and-effect understanding *without* removing formal specifications, math, or advanced controls for experts.
- **Interactive Guided Walkthrough (Quest Bar):** A compact, opt-in, 1-click dismissible `3–5` step checklist banner—modeled on the Lean *Set Theory Game* and *Tableau* guided tours—that explains *why* a step matters in one plain sentence, points to the exact interactive control, and automatically checks off `[✓]` when the user performs the real action.
- **Scaffolding Without Dumbing Down:** Pairing an everyday analogy and plain-English label *alongside* (never instead of) the formal engineering term, formula, or policy trace so every role from middle-schooler to Principal engineer reads the same single source of truth.

### Normative Dual-Floor Standard (`SHOULD` — `RFC-005-GUIDED-ACCESSIBILITY`)

**Rule Examples:** [`RFC-005-GUIDED-ACCESSIBILITY`](../../examples/rfc-005.md#rfc-005-guided-accessibility)

User-facing web/TV applications, interactive showcase demos, `DEMO.md` walkthroughs, adoption-facing `README.md` hubs, RFCs, and technical/CS study guides **SHOULD** meet two complementary cognitive accessibility floors while preserving full technical depth underneath:

#### A. Middle-Schooler UI/UX Intuitiveness Floor (Grade 6–8, Ages 11–14) — `SPEC-INT-GUIDE-001`

A curious 12-year-old opening the app or interactive demo cold **SHOULD** know where to click first and immediately see cause-and-effect without external instruction:

1. **Unmistakable Single Primary Starting Action Above the Fold:** Every initial screen **SHOULD** present one visually dominant starting action in the initial viewport so visitors never guess which tab, dropdown, or button begins the experience.
2. **Everyday Action Verbs Paired with Optional Technical Subtitles:** Primary interactive buttons and scenario triggers **SHOULD** lead with concrete everyday action verbs (e.g., *"Run Speed Race"*, *"Mutate 1 DNA Letter"*, *"Try Breaking Into Another Hospital"*, *"Simulate Network Outage"*) paired with an optional concise technical subtitle or tooltip (e.g., *"`TypedArray` vs. `Object[]` benchmark"* or *"Cross-tenant `dynamodb:LeadingKeys` ABAC probe"*) rather than opaque acronym-only labels.
3. **Immediate `< 150ms` Visual Cause-and-Effect Feedback:** Every user interaction **SHOULD** produce immediate, unmistakable visual feedback within `< 150ms`—such as crisp `PASS` / `BLOCKED` status cues, live animated state transitions, real-time charts, or highlighted policy evaluation traces—so users physically observe *what changed and why*.
4. **Dismissible Interactive Guided Walkthrough (`3–5` Step Quest Bar):** Complex apps, workbenches, and interactive demos **SHOULD** ship an opt-in, 1-click dismissible **Interactive Guided Walkthrough** modeled on the Lean *Set Theory Game* and *Tableau* guided tours:
   - Presents `3–5` short sequential micro-quests covering the core value loop.
   - Explains *why* each step matters in **one plain sentence** and names the exact control to try.
   - **Auto-checks off `[✓]`** automatically when the user performs the real underlying interaction (never fake "Next" slides that teach passive clicking).
   - Remains **1-click dismissible** (and reopenable via a subtle header/menu button) so returning engineers, designers, and CTOs are never blocked by modal tutorial walls.
5. **Capability-Projected Account Surface (`SPEC-ACCOUNT-CAP-001`):** Account avatar/triggers **SHOULD** project a capability-driven account menu/hub reflecting active session capabilities—omitting multi-profile switchers for single-user sessions and hiding unsupported actions instead of rendering dead controls.
6. **Single-Action Stepped Modal Flow (`SPEC-STEPPED-AUTH-001`):** Multi-step connection/auth flows **SHOULD** run inside a centered, dismissible modal (`aria-modal="true"` with Escape/close dismissal and focus restoration) that:
   - Advances strictly one validated action at a time (`Step 1 -> Step 2`), enforcing a **strict forward gate** that blocks progression on step failure while **preserving user input** and displaying inline recovery feedback;
   - Provides **history-integrated Back (`←`) navigation** (`history.pushState`/`popstate`) so Back returns to the prior step rather than exiting the app;
   - Ships **behavioral E2E verification** (zero pixel-diff lock-in) asserting `aria-modal="true"`, strict forward block + preserved input on failure, Back `←` step reversal, and capability-projected account menu omissions.

#### B. High-Schooler Pedagogical Documentation Floor (Grade 9–12, Ages 14–18) — `SPEC-DOC-CLARITY-001`

Technical specifications, architecture `README.md` files, onboarding guides, and CS study guides **SHOULD** make deep engineering concepts immediately graspable to a motivated high-school reader before escalating to formal rigor:

1. **Everyday Intuition / Analogy Before Formal Notation:** Lead every major section with a 1–3 sentence everyday intuition or real-world analogy *before* introducing formal mathematical notation, state machines, IAM policy JSON, or architecture diagrams.
2. **Plain-English Definition at First Occurrence of Every Acronym:** Pair every specialized technical or security acronym with a concise plain-English definition on first occurrence (or in a top Key Terms block)—for example: **`ABAC`** *(Attribute-Based Access Control: checking a user's tag/hospital ID against a record's tag before allowing access)*, **`FSM`** *(Finite State Machine: a strict checklist of allowed states and transitions)*, **`SARIF`** *(Static Analysis Results Interchange Format: a standard JSON file for code-scanner findings)*, **`LRUD`** *(Left/Right/Up/Down TV remote navigation)*, **`Brier Score`** *(a `0.0–1.0` calibration penalty measuring how accurate probability forecasts are; lower is better)*, and **`Columnar TypedArray`** *(storing each column of numbers side-by-side in raw binary memory for fast CPU loops)*.
3. **Concrete Worked Examples, Self-Explanatory Links & Zero Dead-End Footers:**
   - Ground claims in concrete worked examples with tangible numbers (`n = 100,000` rows, `14ms` vs. `180ms`, `$125/hr` blended rate) rather than abstract adjectives.
   - Replace bare opaque shorthand like `§4` or `§7.5` in prose with plain-English clickable **`Section N — Topic`** relative Markdown links (`./file.md#anchor`).
   - End every hub, chapter, and walkthrough with a crisp **"Where to Go Next"** footer so readers always have an explicit next step.
4. **1-Hop Jargon-to-Code Grounding (`SHOULD`):** On first use of formal logic, math, or proof terminology (`∀`/`∃`, `inductive`, `totality`, `Decidable`, `monotonic`, `invariant`, `well-founded`, `soundness/completeness`) in technical docs, RFCs, or study guides, pair a 1-hop plain-language meaning with a concrete code/system equivalent rather than chaining nested formal definitions.
5. **Opt-In Formal-Spec Companions (`SHOULD` — Anti-Ceremony Guardrail):** Executable formal-proof companions (e.g., Lean 4 / TLA+ models for critical FSMs or security invariants) serve as opt-in design-time oracles and **SHOULD NOT** become blocking CI gates for routine UI/product PRs unless explicitly required by a safety-critical tier.

```mermaid
flowchart LR
    COLD["Cold Walk-In Visitor\n(Student, Designer, PM,\nFounder, Engineer, Researcher)"] --> SPLIT{"Choose Depth\n(Zero Lock-In)"}
    SPLIT -->|"New to System"| UI["Middle-Schooler UI Floor\n1 Primary CTA + Action Verbs\n<150ms Visual Feedback\n3-5 Step Quest Bar (Auto-[✓])"]
    SPLIT -->|"Reading Docs / RFCs"| DOC["High-Schooler Docs Floor\nEveryday Analogy First\nAcronyms Defined at 1st Use\nWorked Numbers + Next Footer"]
    SPLIT -->|"Returning Expert / CTO"| EXP["1-Click Dismiss Quest Bar\nDirect Access to Formal Math,\nPolicy Traces & CLI Contracts"]
    UI --> AHA["< 30s Time-to-First-Aha\nReal Cause-and-Effect Proof"]
    DOC --> AHA
    EXP --> AHA
```

### Quantitative & Qualitative Before-vs-After Impact Analysis

*Baseline assumptions: `3–5` flagship interactive demos/apps and `5–8` public technical guides/RFC hubs reviewed by `~200–500` cold external visitors (hiring managers, enterprise buyers, contributors, students, researchers) plus `4–8` internal new hires/stakeholders per year; engineering support/explanation blended rate `$125/hr`.*

| Dimension | Status Quo (Acronym-Heavy UI + Notation-First Docs) | With Section 2.5 (Dual Cognitive Floor + Dismissible Quest Bar) | Conservative Operational / Annual Delta |
| :--- | :--- | :--- | :--- |
| **Time-to-First-Aha (Cold Walk-In)** | `5–15 min` hunting through tabs/docs; `60–80%` cold visitors abandon before triggering core proof | **`< 30 seconds`** from initial viewport to verified cause-and-effect feedback (`[✓]` Quest Step 1) | **`10×–30×` faster comprehension** |
| **Live Demo & Architecture Support Load** | `~35–80 eng-hrs/yr` (`$4.4K–$10.0K/yr`) spent in repeat walkthrough calls explaining *"where to click"* and *"what acronym X means"* | `~10–20 eng-hrs/yr` maintaining concise quest steps and Key Terms tables | **`~25–60 eng-hrs/yr` (`$3.1K–$7.5K/yr`) reclaimed** |
| **Cross-Role Comprehension Breadth (Qualitative)** | Accessible mainly to same-domain senior engineers; designers, founders, buyers, and students bounce | Accessible across all `6` stakeholder roles (from Grade 6–8 UI click-through to Principal/Academic formal proof) | **Zero dumbing-down; expert fast-path preserved via 1-click dismiss** |
| **Implementation & Maintenance Cost** | `$0` baseline | `~3–6 eng-hrs` once per flagship interactive app/demo (`~100–150 LOC` reusable quest-bar component) | **Payback `< 1–2 months` · `$0` third-party tour SaaS fees** |

> **Explicit Trade-Offs & Where *Not* to Adopt (`N/A` Exemptions):**
> - **Exempt Scope (`N/A`):** Internal CLI plumbing, low-level compiler/AST internals, pure machine-readable JSON/OpenAPI/Protobuf schemas, backend-only microservices with zero human UI, and `< 2 week` throwaway prototypes are **explicitly exempt** from interactive quest bars and Grade 6–8 UI verb rewrites (though public READMEs for libraries still benefit from plain-English Key Terms and worked examples).
> - **Anti-Patronizing Guardrail:** Never remove formal terminology, mathematical proofs, exact policy JSON, or keyboard shortcuts in the name of simplicity; always layer everyday verbs/analogies *beside* formal terms and keep guided quest bars 1-click dismissible.
> - **Zero Modal Blocking:** Never trap visitors in multi-step full-screen "Next → Next → Next" overlay carousels that dim the entire app and prevent direct interaction.

---

## 2.6 Before & After Visual Evidence on UI Pull Requests (`SHOULD` — `MUST` When UI-Scoped)

### Problem Statement

Text-based Git diffs (`+padding: 12px 16px;`, `-grid-template-columns: ...`) are structurally blind to how pixels actually compose in a real browser. Without side-by-side visual evidence attached to UI-modifying Pull Requests, four recurring review failures degrade both engineering velocity and product craft:

1. **Blind Approvals on Subtle Layout Bugs:** Reviewers cannot infer CSS spacing balance, header pill clipping, Dark/Light mode contrast regressions, z-index collisions, or mobile overlap fixes from raw CSS/HTML diffs—leading to rubber-stamped approvals that leak visual defects into `main`.
2. **High Reviewer Local-Checkout Tax:** Diligent reviewers waste `10–25 minutes` per UI PR stashing local work, checking out the branch, installing dependencies, booting dev servers, and resizing browser viewports manually just to verify a `15-line` styling fix.
3. **Blanket Ceremony Backlash (Inverse Failure Mode):** Requiring screenshots on backend APIs, CLI flags, IaC stacks, AST linters, or docs-only PRs creates pointless busywork and prompts teams to ignore the PR template altogether.
4. **Repository Bloat from Committed Review PNGs:** Committing raw one-off PR review screenshots directly into Git history permanently inflates clone sizes and pollutes `main` diffs.
5. **Dependency-Bump & Workflow Blind Spots:** A dependency-only bump (`package.json`/`package-lock.json`) of shared UI/player packages or a shared workflow change can alter the rendered loading overlay, scrubber, or navigation chrome with zero `src/**` diff—evading path-only `uiGlobs` triggers while also being easy for a new agent session to overlook unless the local context surfaces the evidence step at PR creation.

### Plain-Language Key Terms

- **Effectively-UI-Changing Trigger:** Activating the visual evidence requirement when a PR changes rendered user-facing surfaces—direct UI source files matching the globs below, **or** dependency/version/lockfile changes (e.g., `package.json`, `package-lock.json`, pnpm/yarn lockfiles) that bump UI/player/shared-component packages (`shared-browser-client-components`, `@openwebclient/*` UI/player/media packages), **or** shared workflow changes that alter rendered consumer surfaces—so pure backend/non-UI PRs incur zero extra steps.
- **Before & After Visual Evidence:** Inline side-by-side (or stacked) screenshots embedded directly in the PR description showing the rendered surface **Before** (from `main` or canonical live origin) and **After** (from the PR branch/preview or live origin after deploy), covering Desktop and Mobile viewports whenever layout, responsive breakpoints, or navigation chrome change.
- **Zero Git-History Bloat Invariant:** Hosting review screenshots outside the Git object database (GitHub PR drag-and-drop attachments, ephemeral Gist/evidence URLs, or preview deployment URLs) so `main` stays lean and fast to clone forever.

### Normative Standard (`SHOULD` — `MUST` When UI-Scoped · `RFC-005-PR-VISUAL-EVIDENCE` + `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`)

**Rule Examples:** [`RFC-005-PR-VISUAL-EVIDENCE`](../../examples/rfc-005.md#rfc-005-pr-visual-evidence) · [`RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`](../../examples/rfc-005.md#rfc-005-effectively-ui-dependency-bumps)

#### 1. Effectively-UI-Changing Trigger ("When It Makes Sense")
This invariant triggers when a Pull Request either (a) modifies one or more user-facing visual files matching:

- `*.css` (and `**/*.css`)
- `index.html` (and `**/index.html`)
- `*Styles.ts` (and `**/*Styles.ts`)
- `*Render*.ts` (and `**/*Render*.ts`)
- `src/views/**`
- `src/components/**`
- `packages/ui-*/**`
- `workbench/**`
- `examples/*/src/**`

**OR** (b) is **effectively UI-changing** despite no UI source diff:

- **UI/Player Dependency Bump (`RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`, `MUST` when effectively UI-scoped):** A dependency/version/lockfile change bumps UI/player/shared-component packages (`shared-browser-client-components`, `@openwebclient/*` UI/player/media packages such as `@openwebclient/all`, `@openwebclient/ui-*`, `@openwebclient/ui-player`, `@openwebclient/media-*`) whose rendered output can change consumer surfaces (e.g., loading/buffering overlay, DVR scrubber bounds, navigation chrome). Record the Before/After package versions and source commit SHAs in the PR description alongside the screenshots; do not assume "no source diff" means "no visual change."
- **Shared Workflow / Build Surface Change:** A PR changes a reusable workflow, template, or shared styling/build config that alters rendered consumer surfaces (not purely CI metadata); capture evidence for affected surfaces when rendered output changes.

**Explicit Exemptions (`N/A` — Zero Ceremony):** Pure backend services, CLI tools not rendering UI, IaC/AWS CDK stacks, governance/AST rules, test-only PRs, docs-only PRs, and dependency bumps of non-UI packages are **explicitly exempt** and **MUST NOT** be prompted or blocked for UI screenshots.

#### 2. Required Evidence, Pre-Merge vs. Live Capture & Narrow Escape Hatch (`MUST` when UI-scoped)
Every PR matching the effectively-UI-changing trigger **MUST** provide either:

- **Inline Before & After Screenshots:** A `## Before & After Visual Evidence` section in the PR description containing inline **Before** (from `main` or canonical live origin—for dependency bumps, the previous released version/SHA) and **After** (from the PR preview/branch—or live origin after deploy when preview cannot render the affected flow) screenshots—capturing **both Desktop and Mobile viewports** whenever layout, responsive breakpoints, or navigation chrome change, and covering **EVERY affected deployed endpoint, app, or showcase surface** when a single PR modifies multiple endpoints (never a single representative sample). For dependency-only bumps, include the Before/After package version chain and commit SHAs in the PR body/preview URL provenance and re-verify on the live origin post-merge when evidence was captured on a preview. **OR**
- **Narrow Explicit Non-Visual Escape Hatch:** For pure non-visual refactors inside UI files (e.g., TypeScript type tightening, dead-code deletion, telemetry plumbing, or comment/JSDoc cleanup with zero pixel change), state **`No visual change: <1-line reason>`** in the PR description **or** apply the **`chore:no-ui-visual-change`** label (human-applied). UI/player dependency bumps **MUST NOT** use the escape hatch unless the author explicitly verifies and records why the bump is pixel-neutral for every affected surface; when in doubt, attach Before/After captures.

**Context-Surfacing & Fail-Closed PR-Body Requirement (`MUST` / `SHOULD` — `PM-013`):** PRs opened or edited via CLI (`gh pr create` / `gh pr edit`) **MUST** pass `--body-file <path>` (zero inline `--body` strings containing literal `\n` escapes so `## Before & After Visual Evidence` parses cleanly), and centralized governance (`check-pr`) **MUST** enforce required UI visual evidence and PR body sections fail-closed (`mode: 'error'`, never warn-only). Local/L0 agent context and delegated briefs **SHOULD** surface this Before/After step prominently at PR creation/completion for every UI-affecting change—including dependency bumps—and name the unlisted-Gist/evidence workflow (upload PNGs via git push to an unlisted Gist, verify raw URLs return HTTP 200 `image/png`, never commit PNGs).

#### 3. Zero Git-History Bloat Invariant (`MUST`)
PR review screenshots **MUST** be attached via zero-bloat hosted links:
- GitHub PR drag-and-drop image attachments (`https://github.com/user-attachments/assets/...`),
- Ephemeral Gist / dedicated evidence-branch raw URLs, or
- Live preview deployment URLs paired with inline captures.

Authors **MUST NOT** commit raw review PNGs/JPEGs into `main` Git history (long-lived documentation assets in `DEMO.md` or portfolio preview cards remain explicitly separate and curated).

```mermaid
flowchart LR
    PR["Pull Request Opened"] --> SCOPE{"Effectively UI-changing?\nUI globs (*.css, index.html, *Styles.ts,\n*Render*.ts, src/views/**, src/components/**,\npackages/ui-*/**, workbench/**, examples/*/src/**)\nOR UI/player dependency bump in package.json/lockfile\nOR shared workflow altering rendered surface"}
    SCOPE -->|"No (Backend / CLI / IaC /\nGovernance / Tests / Docs / non-UI dep)"| EXEMPT["Exempt (N/A)\nZero Visual Evidence Ceremony"]
    SCOPE -->|"Yes (Effectively UI-Scoped PR)"| ESC{"Verified pixel-neutral\nrefactor/bump?"}
    ESC -->|"Yes"| HATCH["Escape Hatch\n'No visual change: (1-line reason)'\nor label chore:no-ui-visual-change"]
    ESC -->|"No (Visual / Layout Change)"| EVID["Add '## Before & After Visual Evidence'\nInline Before (main/live) + After (preview/branch)\nDesktop + Mobile if layout/chrome changed\nDependency bumps: record versions + SHAs"]
    EVID --> HOST["Zero Git-History Bloat Check\nGitHub PR Attachments / Unlisted Gist / Preview URL\n(NEVER commit raw review PNGs into main)"]
```

### Quantitative & Qualitative Before-vs-After Impact Analysis

*Baseline assumptions: `6–10` engineer frontend/full-stack team (`$125/hr` blended rate), `~30–40` UI-touching PRs/month across `2–4` web/TV repos, conservative ranges.*

| Dimension | Status Quo (Text-Only UI Diffs) | With Section 2.6 (Diff-Scoped Before & After Visual Evidence) | Conservative Annual / Operational Delta |
| :--- | :--- | :--- | :--- |
| **Reviewer Local Branch-Checkout Overhead** | `10–25 min` per UI PR pulling branches & resizing browsers (`~60–150 eng-hrs/yr`) | `< 2 min` visual inspection directly inside the GitHub PR thread (`~12–20 eng-hrs/yr`) | **`~45–130 eng-hrs/yr` (`$5.6K–$16.2K/yr`) reclaimed** |
| **Escaped CSS Contrast, Clipping & Mobile Overlap Bugs** | Subtle spacing, dark/light contrast, and mobile wrap regressions slip past text-only diffs | Caught immediately in PR review before merge via side-by-side Desktop + Mobile proof | **Eliminates avoidable post-merge CSS hotfix churn** |
| **Author Evidence Cost & Non-UI Friction** | `$0` baseline | `~1–2 min` per UI PR (auto-captured via headless E2E or quick screenshot drag-and-drop); **`0 min`** on non-UI PRs | **Payback immediate · `$0` SaaS fees · `0` bytes Git bloat** |

> **Explicit Trade-Offs & Where *Not* to Adopt (`N/A` Exemptions):**
> - **Strict Effective-UI Scoping:** Never apply this check to pure backend, CLI, IaC/CDK, governance/AST, test-only, docs-only, or non-UI dependency-bump PRs; however UI/player dependency bumps and shared-workflow changes that alter rendered consumer surfaces are **not exempt** (`PM-010`).
> - **Escape Hatch Integrity:** Honor `No visual change: <1-line reason>` / `chore:no-ui-visual-change` only for verified pixel-neutral refactors inside UI files (or a verified pixel-neutral bump with explicit reason) so engineers never waste time taking identical screenshots; never use it as a blanket shortcut for UI package version bumps.
> - **Not a Replacement for Automated E2E:** Visual PR evidence accelerates human design/code review; structural containment (`Section 2.4`) and behavioral `[SPEC-*]` contracts (`Chapter 01`) remain enforced deterministically by automated headless Chromium gates.

---

## 2.7 Living Visual Documentation & Screenshot Freshness (`SHOULD` — RFC-005 §2.7)

### Problem Statement

Durable visual representations of a shipped product—portfolio preview cards, README/DEMO screenshots, feature galleries, architecture/flow diagrams, and walkthrough images—silently age into shelfware while PR-time visual evidence (`Section 2.6`) only proves a point-in-time diff. Without an explicit definition, ownership, provenance, and refresh trigger, stale screenshots keep presenting an outdated product as the primary representation.

### Scope & Applicability

- **Applies (`SHOULD`):** Durable, user-facing, decision-relevant visual surfaces that represent current shipped state—landing/portfolio previews, README/DEMO screenshots, feature galleries, architecture/flow diagrams reflecting current routes/packages, and walkthrough images.
- **Explicitly Exempt (`N/A`):** Transient PR Before/After evidence (`Section 2.6`), historical archives/changelogs/incident captures, generated artifacts controlled by another source, and repos/surfaces where visuals are not appropriate (pure CLIs, backend-only services, machine schemas).

### Normative Standard (`RFC-005-LIVING-VISUAL-DOCS`)

**Rule Examples:** [`RFC-005-LIVING-VISUAL-DOCS`](../../examples/rfc-005.md#rfc-005-living-visual-docs)

- **Portfolio/Provenance Minimum (`SHOULD`, warn-first):** Each applicable visual surface records an owner, source route or capture command, viewport/device when relevant, and last-verified date/commit provenance—auto-derived from capture/deploy metadata where practical rather than a hand-maintained table. Missing metadata is a warning, never fabricated.
- **Event-First Lifecycle (`SHOULD`):** Refresh when the represented UI, route, design system, package version, or diagrammed architecture materially changes; scheduled review is only a low-noise backstop (for example flagship/landing visuals on a modest cadence—never blanket recapture of every image). Stale assets are marked stale, refreshed from the current live/preview source, or retired so a misleading asset never remains the primary representation.
- **Reproducible Capture & Accessibility (`SHOULD`):** Prefer reproducible captures or source-generated diagrams over manual one-offs; preserve alt text and captions; keep site-required local assets in optimized formats within size budgets, and use hosted/unlisted-Gist raw URLs for review evidence—never commit raw screenshot dumps or binary bloat.
- **Attestation & Goodhart Guardrails (`MUST`):** Measure accuracy/freshness of representation—never screenshot count, pixel churn, or percentage of freshly captured files. Do not add mandatory pixel-diff locks, image-count KPIs, always-on screenshot daemons, blanket recapture, or blocking CI on subjective image quality. Static AST checks (`living-visual-docs`) verify owner/source/provenance metadata and block raw binary screenshot dumps while keeping subjective quality non-blocking. Allow explicit `"verified current as of <date> / visually unchanged"` notes with reviewer/agent rationale; warn-first for metadata gaps; apply proportionally (exempt tiny internal images).
- **Propagation & Rollout:** Personal context lives in `ai-context` (`ui-and-device-craft`, `docs-and-ux-copy`, `oss-docs-and-demos`); repo-wide inventory, provenance rollout, and stale-screenshot refresh are tracked separately in platform rollout ticket `#165` and follow the `#142` pin workflow.

---

## 2.8 Constructable Stylesheets, `PatchableElement` & Token Schema Conformance (`MUST` — `RFC-005-CONSTRUCTABLE-STYLES-AND-PATCHABLE-ELEMENTS`)

**Rule Examples:** [`RFC-005-CONSTRUCTABLE-STYLES-AND-PATCHABLE-ELEMENTS`](../../examples/rfc-005.md#rfc-005-constructable-styles-and-patchable-elements)

* **Non-Destructive Updates (`MUST`):** Stateful Custom Elements implementing `attributeChangedCallback` or reactive `render()`/`update()` cycles **MUST** extend `PatchableElement` (`mountOnce` + `patchText`/`patchAttr`) rather than re-assigning `this.shadowRoot.innerHTML = ...` on updates, preserving focus, carets, and scroll positions.
* **Constructable Stylesheets (`MUST`):** Shared component styles **MUST** use cached constructable stylesheets (`adoptSharedStyles()` / `applyConstructableStyle()`) instead of per-instance `<style>` template interpolation.
* **Token Schema Conformance (`MUST`):** Every `var(--sbc-*)` custom property referenced in component CSS/TS **MUST** be declared in `SBC_TOKEN_SCHEMA`.
* **Exemptions:** Stateless one-shot leaf icons/badges rendering once in `connectedCallback` without reactive updates, and `<style data-sbc-sheet="true">` SSR/legacy fallbacks inside `ui-kit`/`ui-tokens`.

---

## 2.9 Typed UI Copy Catalogs & Tree-Shakeable i18n Keys (`SHOULD` — `RFC-005-TYPED-UI-COPY-CATALOGS`)

**Rule Examples:** [`RFC-005-TYPED-UI-COPY-CATALOGS`](../../examples/rfc-005.md#rfc-005-typed-ui-copy-catalogs)

* **Per-Domain Frozen Key Enum-Objects (`SHOULD`, `astRule: "no-inline-ui-copy"`, `defaultMode: "warn"`):** User-facing UI copy (button labels, empty/error states, aria labels, headings, status badges) **SHOULD NOT** be scattered as raw inline string literals inside components or represented as bare `as const` string tuples (`['a', 'b'] as const`); instead, each UI domain **SHOULD** declare a frozen `/*#__PURE__*/ Object.freeze({ ... } as const)` key enum-object (`*_LABEL_KEY`) with a derived union type (`type DomainLabelKey = (typeof DOMAIN_LABEL_KEY)[keyof typeof DOMAIN_LABEL_KEY]`).
* **Computed Total Default Catalog + Translator Fallback:** Pair every `*_LABEL_KEY` map with an exhaustive `Readonly<Record<DomainLabelKey, string>>` default catalog (`DEFAULT_LABELS`) keyed via computed properties (`[DOMAIN_LABEL_KEY.FOO]: '...'`) rather than `as const` string tuples, and resolve copy via optional translator lookup with deterministic fallback: `t?.(key) ?? DEFAULT_LABELS[key]`.
* **Smart TV Per-Domain Tree-Shaking Invariant (`MUST` preserve domain split):** Keep copy catalogs partitioned **per domain** (e.g., `playerLabels`, `authLabels`, `settingsLabels`)—never a single monolithic `ALL_APP_STRINGS` dictionary—so Smart TV and constrained-memory bundles (`Tizen`, `webOS`) tree-shake unused feature copy out of player/entrypoint chunks.

---

## Where to Go Next

- **Status:** You have completed **Chapter 02b** — Cognitive Accessibility, Guided Discovery, UI PR Visual Evidence & Living Visual Documentation (Sections 2.5–2.7).
- **Previous:** [**← Chapter 02 — Reference Media, Surface & Display Matrix Contracts**](./02-media-and-surface-contracts.md)
- **Next:** [**Chapter 03 — CI/CD, Architecture & Contribution Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)
- **Hub:** [**🏠 Engineering RFC Hub →**](../../README.md)
