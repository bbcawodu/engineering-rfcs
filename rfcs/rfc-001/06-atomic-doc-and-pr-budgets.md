<div align="center">

# RFC-001 Chapter 06 — Atomic Markdown File & Pull Request Size Budgets

**Section 15 (v2.21) — Cognitive-load ceilings for single Markdown documentation files (`<= 1,750` words soft / `<= 3,500` words hard), atomic GitHub Pull Requests (`warn 300` / `max 750` changed lines; `spa-app` preset warn `560`) and atomic tasks (`<= 3` effort points / `<= 1` engineering-day soft cap via the Composite Blast-Radius Ladder & PR-Budget Calibration), plus curated landing READMEs and living package-doc sync.**

[![RFC-001 v2.20](https://img.shields.io/badge/RFC--001-v2.20%20Section%2015-0ea5e9.svg)](./README.md)
[![Tier: SHOULD](https://img.shields.io/badge/Tier-SHOULD-6366f1.svg)](#151-atomic-markdown-file-word-budget-should)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001 Spine →**](./README.md) &nbsp;·&nbsp; [**📄 Doc Word Budget →**](#151-atomic-markdown-file-word-budget-should) &nbsp;·&nbsp; [**🔀 PR Diff Budget →**](#152-atomic-pull-request-diff-budget-should) &nbsp;·&nbsp; [**🧩 Lossless Splits →**](#153-lossless-modular-decomposition-over-semantic-truncation-should) &nbsp;·&nbsp; [**💰 ROI & Trade-Offs →**](#154-quantitative-before-vs-after--where-not-to-adopt)

</div>

---

## Everyday Intuition & Measured Problem Statement

**Everyday Analogy (Read Before the Thresholds):** Source code already has an atomic modularity ceiling (`<= 150` LOC soft / `<= 250` LOC hard in [Chapter 01 — Architecture & Layer Isolation](./01-architecture-and-isolation.md)) because a 1,500-line function overwhelms working memory. Documentation and pull requests obey the exact same human cognitive limit—reading a `6,700`-word monolith or reviewing a `+5,000`-line PR is like trying to proofread an entire book chapter in a single breath: reviewers glaze over, rubber-stamp subtle bugs, and stop forming accurate mental models.

**Measured Ecosystem Baseline (`2026-12-21`):**
- **Documentation bloat:** Across the 5 core repositories, **`16` Markdown files exceeded `2,500` words** and **`4` exceeded `5,000` words** (peaking at `6,712` words in `rfc-001/04`, `5,790` words in `rfc-005/02`, `5,662` words in `packages/governance/README.md`, and `5,238` words in `rfc-003/README.md`). Line-count checks missed this entirely because single Markdown lines held 150+ words.
- **Oversized PRs:** In the last `15` merged platform PRs, **`7` exceeded `1,000` added lines** (peaking at `+5,086`, `+3,385`, `+2,851`, and `+1,859` lines), because `diffSizeBudget` previously configured only a non-blocking `warnLines: 600` with no hard ceiling.

### Key Terms (Formal & Plain-Language Guide)

| Term | Formal Definition | Plain-Language Meaning |
| :--- | :--- | :--- |
| **Atomic Unit Budget** | Upper bound on a single self-contained reviewable artifact (one Markdown chapter or one GitHub PR). | Keep every doc file and every PR small enough to hold in your head in one sitting. |
| **Word-Count Metric (`max-words`)** | Prose-length ceiling measured in whitespace-delimited words rather than newline count (`max-loc`). | Stops long unwrapped paragraphs from sneaking past a 400-line limit. |
| **Hub-and-Spoke Chapter Split** | Decomposing a growing Markdown spec into a short index `README.md` linked to focused numbered sub-chapters. | Replace one 6,000-word wall of text with four 1,500-word chapters connected by "Where to Go Next" links. |
| **Generated / Lockfile Exemption** | Exclusion list removing non-authored machine diffs (`package-lock.json`, `dist/`, `__baselines__/`) from PR diff budgets. | Only count lines humans actually have to read and review. |

---

## 15.1 Atomic Markdown File Word Budget (`SHOULD` — `RFC-001-DOC-WORD-BUDGET`)

> **Examples & Counter-Examples:** [`RFC-001-DOC-WORD-BUDGET`](../../examples/rfc-001-readability-and-gates.md#rfc-001-doc-word-budget)

- Individual authored Markdown files (`README.md`, `DEMO.md`, `CONTRIBUTING.md`, `docs/**/*.md`, `rfcs/**/*.md`) **SHOULD** stay at or below **`1,750` words** (soft target, ~30% tighter than `2,500`) and **SHOULD NOT** exceed **`3,500` words** (hard ceiling, down from `5,000`; enforced via `RFC-001-DOC-WORD-BUDGET` and `@build-once-spa/governance` `max-words` engine; CLI default cutover tracked separately so existing docs split cleanly without surprise CI breakage).
- When a file approaches `1,750` words, split it into a concise hub `README.md` plus focused sub-chapters linked via clickable `Section N — Topic` anchors and **"Where to Go Next"** footers—preserving existing inbound anchors where backwards compatibility applies ([Chapter 03 — Section 7.4](./03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-should)).
- **Explicit Exemptions:** Append-only release histories (`CHANGELOG.md`), machine-generated API reference dumps (`dist-docs/`, `portable-knowledge.md`), archived snapshots (`archive/**`), and test fixtures.

---

## 15.2 Atomic Pull Request Diff Budget (`SHOULD` — `RFC-001-PR-DIFF-BUDGET`)

> **Examples & Counter-Examples:** [`RFC-001-PR-DIFF-BUDGET`](../../examples/rfc-001-readability-and-gates.md#rfc-001-pr-diff-budget)

- Authored Pull Requests **SHOULD** target **`<= 300` changed lines** (`warnLines: 300`, down from `400`) and **SHOULD NOT** exceed **`750` changed lines** (`maxLines: 750`, down from `1,000`; enforced via `RFC-001-PR-DIFF-BUDGET` and `@build-once-spa/governance check-pr`). The `spa-app` preset soft warning is **`warnLines: 560`** (rounded from `562.5`, down from `750`) and inherits the **`750`** hard ceiling. Count only authored human-reviewed diff lines and preserve existing exclusions.
- **Automatic Exclusions:** Lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `Cargo.lock`), generated build artifacts (`dist/`, `dist-lib/`, `dist-packages/`), and `__baselines__/**`.
- **Auditable Escape Hatch:** When an atomic mechanical migration or vendored schema import cannot be cleanly sliced below `750` lines, apply the human-only `chore:large-diff-approved` label with a 1-line justification in the PR `## Description` (agents never self-apply it; reviewed during the next `RFC-004 Section 4.5` Goodhart audit).

### 15.2.1 Human Readability Priority in Changesets (`SHOULD` — `RFC-001-CHANGESET-HUMAN-READABILITY`)

> **Examples & Counter-Examples:** [`RFC-001-CHANGESET-HUMAN-READABILITY`](../../examples/rfc-001-readability-and-gates.md#rfc-001-changeset-human-readability)

- **Problem:** A small diff line count alone does not guarantee reviewability. Hand-minified single-line CSS/HTML/JSON strings inside `.ts` files, formatting churn mixed into behavioral logic, and jargon-first PR or `.changeset/*.md` headers force reviewers to decode noise instead of verifying intent—even when the PR stays under `300` lines.
- **Normative Standard (`RFC-001-CHANGESET-HUMAN-READABILITY`):** Every changeset artifact (authored source diffs, Pull/Merge Request descriptions, and `.changeset/*.md` release notes) **SHOULD** prioritize human comprehension first:
  1. **Multi-Line Readable Source Over Hand-Minification:** Never hand-minify CSS, HTML, or JSON into single-line walls inside `.ts` source files to save bundle bytes or line counts; rely on build-time compiler/bundler stripping (`removeComments`, minifiers) so humans read clean, multi-line diffs.
  2. **Plain-English Narrative Lead:** Lead every PR description and `.changeset/*.md` entry with a concise *"What Changed & Why It Matters"* explanation before internal ticket or rule IDs.
  3. **Isolate Formatting Churn:** Keep pure whitespace, rename, or lint-reformat passes separate from behavioral changes whenever practical so line-by-line diffs highlight actual logic deltas.
  4. **Cohesive Concern Slicing:** Organize each changeset around one coherent mental model and split multi-concern work cleanly ([Section 15.3 — Lossless Modular Decomposition](#153-lossless-modular-decomposition-over-semantic-truncation-should)) rather than compressing code.

---

## 15.3 Lossless Modular Decomposition Over Semantic Truncation (`SHOULD` — `RFC-001-LOSSLESS-MODULAR-DECOMPOSITION`)

> **Examples & Counter-Examples:** [`RFC-001-LOSSLESS-MODULAR-DECOMPOSITION`](../../examples/rfc-001-readability-and-gates.md#rfc-001-lossless-modular-decomposition)

- **Anti-Goodhart Clause on All Size Budgets (`RFC-001-LOSSLESS-MODULAR-DECOMPOSITION`):** When modifying code, documentation, or pull requests to comply with atomic size limits (`<= 150` / `<= 250` LOC for source files, `<= 1,750` / `<= 3,500` words for Markdown docs, or `<= 300` / `<= 750` changed lines for PRs), authors and AI agents **MUST NOT** truncate, delete nuance/examples/stated baselines, compress explanations into cryptic shorthand, or strip JSDoc/type clarity solely to satisfy a numeric threshold.
- **Required Remedy — Break Out Into Linked Files:** Whenever legitimate domain substance outgrows a single file or changeset budget, preserve **100% of semantic meaning** by decomposing into cohesive, cross-linked files:
  - **Documentation:** Keep a scannable hub `README.md` with executive framing and extract deep reference contracts, walkthroughs, or annexes into dedicated spoke docs (`docs/<topic>.md`, `CONTRIBUTING.md`, numbered RFC sub-chapters) connected by clickable relative links and `Where to Go Next` footers.
  - **Source Code:** Extract cohesive single-responsibility sub-modules re-exported cleanly through a barrel `index.ts` so callers experience zero breaking changes while every module remains readable and self-documenting.
  - **Pull Requests:** Slice multi-concern work into dependency-ordered atomic PRs rather than dropping tests, docs, or edge-case handling to fit under `750` lines.
- Only prune genuine duplication or empty filler—never domain substance.

---

## 15.4 Quantitative Before vs. After & Where Not to Adopt

*Baseline assumptions: solo Principal or `8–12` engineer team @ `$135/hr`, `~30` PRs/month; defect-escape and review-time deltas marked conservative / `Est. Pending Benchmark`.*

| Metric | Before (Unbounded Docs & PRs) | After (`Section 15` Atomic Budgets) | Conservative Delta |
| :--- | :--- | :--- | :--- |
| **Single Markdown File Ceiling** | Up to `6,712` words (`16` files `> 2,500w`) | `<= 1,750w` soft / `<= 3,500w` hard | Faster cold-reader comprehension & lower AI token load (`Est. Pending Benchmark`) |
| **Authored PR Diff Size** | `7/15` PRs `> 1,000` added lines (up to `+5,086`) | `<= 300` warn / `<= 750` hard (excl. lockfiles; `spa-app` warn `560`) | Shorter review latency & smaller rollback blast radius (`~40–90 eng-hrs/yr`, *Est. Pending Benchmark*) |

> [!NOTE]
> **Where *Not* to Adopt:** Do not artificially fragment a cohesive tutorial mid-example solely to chase a number, and never split a single breaking API rename across two unbuildable PRs—use `chore:large-diff-approved` when atomicity requires it.

---

## 15.5 Atomic Task Engineering-Day Soft Cap (`SHOULD` — `RFC-001-ATOMIC-TASK-EFFORT-CAP`)

> **Examples & Counter-Examples:** [`RFC-001-ATOMIC-TASK-EFFORT-CAP`](../../examples/rfc-001-readability-and-gates.md#rfc-001-atomic-task-effort-cap)

- **Composite Blast-Radius Ladder (`SHOULD`, Configurable Defaults):** Size work items before creating or accepting them using three measurable axes—effort points (`<= 3` pts `S`/`M` ≈ `<= 1` engineering day / `~8` focused hours), affected repository count, and acceptance criteria (ACs) or rollout phases—evaluated mechanically by `@build-once-spa/governance` (`ticket-create-validate` / `reusable-ticket-sync.yml`, `engine: "hybrid"`):
  - **Task / Bug (`type:task` / `type:bug`):** `<= 3` effort points (`S` / `M`), `1–2` repos, `<= 8` ACs.
  - **Story Promotion Trigger (`type:story`):** `effortPoints > 3` (`L` / `5 pts`) **OR** `repos >= 3` **OR** `acceptanceCriteria >= 9` → emit **`TASK_EXCEEDS_SOFT_CAP`** advisory recommending decomposition into `<= 3 pt` atomic tasks.
  - **Epic Promotion Trigger (`type:epic`):** `effortPoints > 5` (`XL` / `8+ pts`) **OR** `repos >= 5` **OR** `phases >= 2` → emit **`TASK_SHOULD_BE_EPIC`** advisory recommending Story/sub-issue decomposition.
- **PR-Budget Calibration Loop (`SHOULD`):** Calibrate issue sizing against downstream PR diff size ([Section 15.2](#152-atomic-pull-request-diff-budget-should)): flag **`TASK_SIZING_CALIBRATION_DRIFT`** when rolling `30`-day `type:task` merged PRs exceeding `750` LOC or requiring `chore:large-diff-approved` exceed **`20%`** (configurable thresholds).
- **Goodhart & Anti-Ceremony Guardrails (`MUST` / `SHOULD`):**
  - **Warn-First Advisory:** Keep ladder and calibration checks **warn-first** by default (`SHOULD` planning triggers, never a hard merge-blocking CI gate or mandatory estimate on unstarted backlog ideas).
  - **`## Indivisible Rationale` Exemption:** Genuinely indivisible work (single breaking schema/contract migration, atomic cross-repo contract landing) may exceed the cap when documented under `## Indivisible Rationale` recording `reason`, `owner`, and `review/expiry`; never fragment work into unbuildable or semantically incoherent PRs.
  - **Human Ownership Boundary:** Agents may propose Story/sub-issue breakdowns but **MUST NOT** auto-split, close, or retitle existing tickets without explicit human approval; keep project-board effort fields aligned with `Section 10.13` (`#154`).

---

## 15.6 Curated Directory Landing READMEs (`SHOULD` — `RFC-001-DIRECTORY-LANDING-README`)

> **Examples & Counter-Examples:** [`RFC-001-DIRECTORY-LANDING-README`](../../examples/rfc-001-readability-and-gates.md#rfc-001-directory-landing-readme)

- **Applicability Rule (`SHOULD`):** User-browsable documentation collections and hubs **SHOULD** ship a concise landing `README.md`: `docs/` quadrants (`docs/explanation/`, `docs/how-to/`, `docs/reference/`, `docs/tutorials/`), `docs/post-mortems/`, RFC/ADR indexes (`rfcs/`, `adr/`), curated top-level package/module collections (`packages/*/`), and complex source-domain directories (`src/<domain>/README.md`) where a parent hub does not already cover navigation. Each landing page states the directory's purpose, an index of contents with relative links, brief how-to-use/contribute guidance, and a `Where to Go Next` footer where appropriate—without duplicating child prose. Exemplar: [`docs/post-mortems/README.md`](../../docs/post-mortems/README.md) indexes the template and recorded post-mortems instead of restating them.
- **Explicit Exemptions (Anti-Boilerplate Boundary):** Do **NOT** require landing READMEs in leaf asset/static folders, generated outputs (`dist/`, `dist-docs/`, `dist-packages/`, `node_modules/`), archives, test/fixture folders (`__tests__/`, `__fixtures__/`), source helper subfolders (`utils/`, `hooks/`), empty directories, or trivial one-file folders already linked from a parent hub README. Mechanical `directory-landing-readme` checks flag only applicable documentation/hub directories and support narrow reason-bearing exemptions; roll out warn-first and start with one exemplar before fanning out.

## 15.7 Living Package & Site Docs Sync (`SHOULD` — `RFC-001-LIVING-PACKAGE-DOCS-SYNC`)

> **Examples & Counter-Examples:** [`RFC-001-LIVING-PACKAGE-DOCS-SYNC`](../../examples/rfc-001-readability-and-gates.md#rfc-001-living-package-docs-sync)

- **Surface & Link Freshness (`SHOULD`):** Package and site `README.md` / `DEMO.md` files **SHOULD** stay synchronized with current exported public APIs, subpaths, and CLI commands, and remove or update dangling symbol/file references whenever public contracts change (mechanically enforced via `RFC-001-LIVING-PACKAGE-DOCS-SYNC`).

---

## Where to Go Next

- **Status:** You have completed **RFC-001 Chapter 06 (Section 15)**.
- **Previous Chapter:** [**Chapter 05 — Anti-Patterns & Binary Checklist →**](./05-checklist-and-anti-patterns.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-001 Spine →**](./README.md) &nbsp;·&nbsp; [**🎯 RFC-005 Chapter 04 →**](../rfc-005/04-interactive-state-glossary-and-propagation.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
