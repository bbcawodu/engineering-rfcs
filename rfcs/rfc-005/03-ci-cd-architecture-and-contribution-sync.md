<div align="center">

# RFC-005 / 03: CI/CD, Architecture & Contribution Sync

**Binding `spec/product-spec.json` to headless E2E merge gates, thin PR templates, `CONTRIBUTING.md`, and `RFC-004` + `AGENTS.md` AI guardrails — with zero overhead on non-UI repos.**

[![RFC-005 v1.3](https://img.shields.io/badge/RFC--005-v1.3%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](./README.md#4-normative-tier-summary-opt-in-posture)
[![Chapter](https://img.shields.io/badge/Chapter-03%20CI%20%26%20Sync-22c55e.svg)](#31-zero-drift-e2e-binding--opt-in-ci-gate)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surface Contracts →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**03 CI & Governance Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)

</div>

---

## 3.1 Zero-Drift E2E Binding & Opt-In CI Gate

Specifications fail when they disconnect from executable tests ("shelfware specs"). Conversely, CI fails developer velocity when it runs heavy browser checks on repositories that do not need them. `RFC-005` solves both via **auto-activating opt-in binding**:

1. **Zero-Cost Skip for Non-Opted-In Repos (`MUST`):** Governance tooling (`@build-once-spa/governance` or local repo scripts) checks whether `spec/product-spec.json` exists. If absent, the RFC-005 check exits cleanly in `< 5ms` with zero warnings on non-UI libraries, CLIs, and IaC repositories.
2. **Fast Static Contract-to-Test Binding Check (`MUST` *when `spec/product-spec.json` exists*):** Before running browser tests, a zero-dependency Node script (`< 50ms`) verifies:
   - `spec/product-spec.json` parses cleanly and conforms to [Chapter 01 Section 1.3 — Schema](./01-canonical-product-spec-schema.md#13-explicit-configuration--data-contract-specproduct-specjson).
   - All `id` values are unique and match their `category` prefix (`SPEC-VIS-*`, `SPEC-INT-*`, `SPEC-BIZ-*`, `SPEC-PERF-*`).
   - Every invariant with `blocking: true` declares an existing `verification.testFile` containing the expected `testTag` (defaulting to the invariant `id`, e.g., `[SPEC-VIS-001]`).
3. **Deterministic Headless E2E Execution (`MUST` *when opted in*):** The repository's existing headless Chromium E2E test suite executes the tagged specs against the built `dist/` bundle served behind its real subpath prefix:

```ts
describe('Cinema Video Player Product Contracts', () => {
  it('should keep primary controls overlaid inside the video viewport and fullscreen stage [SPEC-VIS-001]', async () => {
    // Assert HUD bounding box sits inside video bounding box and remains inside document.fullscreenElement
  });

  it('should classify subtitle source-unavailable separately from fetch, parse, and render errors [SPEC-BIZ-001]', async () => {
    // Exercise 4 deterministic wire fixtures and assert exact diagnostic codes
  });
});
```

4. **Zero-Friction Failure Output:** When a behavioral regression occurs, CI fails deterministically with the exact `SPEC-*` ID and failing assertion—never a flaky pixel-diff noise failure, and never an opaque AI review guess (honoring [RFC-004 Section 3.4 — Deterministic Hard-Fail CI Gates Only](../rfc-004/README.md#34-deterministic-hard-fail-ci-gates-only-must--fm-2)).
5. **Live-Origin Enforcement Bookend & Deterministic Ticket FSM (`MUST` — Aligned with [RFC-001 Section 10.12 — Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate](../rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must), [Section 10.12.5 — 5-Phase (5-State) Delivery Lifecycle FSM + Orthogonal Tiered Verification](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) & [RFC-004 Section 3.7 — Closed-Loop AI Agent Supervision](../rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)):** Pre-merge E2E proves the local `dist/` artifact, while `RFC-001 Section 10.12` closes the loop on production infrastructure after merge and deployment. Every opted-in deployed SPA, demo, or cross-repo mirror **MUST** execute the post-merge `main` merge-gate check, poll `<canonical-origin>/version.json` for source SHA parity, verify deep-link HTML fallback responses, and run live headless Chromium smoke/overflow/hydration + critical `[SPEC-*]` probes directly against the deployed public URL before stamping the linked issue `delivery:live-verified` (and automatically transitioning to `delivery:verification-failed` + re-opening `#N` if any live probe fails).

```mermaid
sequenceDiagram
    participant Dev as Author (Human / AI)
    participant Spec as spec/product-spec.json
    participant CI as Deterministic CI Gate
    participant E2E as Headless Browser E2E
    participant Origin as Canonical Live Origin

    Dev->>Spec: Edit code + E2E (or update SPEC-* in same PR)
    Dev->>CI: Open Pull Request
    CI->>Spec: Exists? (If no -> skip cleanly in <5ms)
    CI->>Spec: Validate JSON schema + blocking testFile/testTag bindings (<50ms)
    CI->>E2E: Run tagged [SPEC-*] behavioral assertions against built dist/
    alt All blocking SPEC-* pass
        E2E-->>CI: PR Green (Visual polish & redesigns stay unblocked)
        CI->>Origin: Post-merge main CI + deploy + version.json SHA poll (RFC-001 Section 10.12)
        CI->>Origin: Deep-link fallback + live Chromium smoke/overflow + [SPEC-*] probes
        Origin-->>CI: Verified Live
    else Any blocking SPEC-* regresses
        E2E-->>CI: Fail PR with exact SPEC-* ID & plain-language contract
    end
```

---

## 3.2 Thin PR Template & Contribution Guidelines Sync

To keep reviewer ergonomics light and non-bureaucratic:

### Lightweight PR Template Checkbox & Diff-Scoped Visual Evidence (`SHOULD`)
Repositories add **one single concise checkbox** to `.github/PULL_REQUEST_TEMPLATE.md`—never a multi-paragraph product questionnaire—plus an optional `## Before & After Visual Evidence` block used **only** on UI-touching PRs ([Chapter 02 Section 2.6](./02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)):

```markdown
- [ ] **Product Spec Contracts (`RFC-005`, if opted in):** Affected `SPEC-*` invariants in `spec/product-spec.json` were verified via E2E (or updated in the same PR); mark `N/A` for non-UI/library repos.
- [ ] **Before & After Visual Evidence (`RFC-005 Section 2.6`, UI-touching PRs only):** Attached inline Before & After screenshots via GitHub PR attachments / ephemeral Gist / preview URL (never committed raw PNGs into `main`), OR wrote `No visual change: <reason>` / labeled `chore:no-ui-visual-change`; exempt for backend/CLI/IaC/governance/test/docs PRs.
```

### Parameterized Governance & `CONTRIBUTING.md` (`SHOULD`)
- `@build-once-spa/governance` detects `spec/product-spec.json` automatically (or via optional `productSpec: { enabled: boolean; path?: string }` in `build-once-spa.config.ts`) so repositories never copy-paste inline YAML validation loops.
- Opted-in repositories add a 2-line pointer in `CONTRIBUTING.md` linking to their local `spec/product-spec.json` and the command to run bound E2E tests (`npm run test:e2e`).

---

## 3.3 Synchronizing with AI Agent Operating Rules (`RFC-004` + `AGENTS.md`)

A thin `spec/product-spec.json` provides disproportionate leverage for AI coding assistants (CLI agents, IDE copilots, automated refactoring tools):

1. **Read-Before-Edit Context (`SHOULD`):** When modifying a repository that contains `spec/product-spec.json`, AI agents read the file once (~40–80 lines) before editing UI, player, keyboard/LRUD, routing, or diagnostic code—immediately grounding their changes in the product's non-negotiable user invariants without scanning dozens of files.
2. **No Silent Contract Weakening (`MUST` — Aligned with `RFC-004 Section 3.3`):** An AI agent **MUST NOT** delete a `SPEC-*` invariant, downgrade `blocking: true` to `false`, or loosen a bound E2E assertion merely to turn a failing test green. Any weakening or removal of an existing `SPEC-*` invariant requires explicit human confirmation in the PR or review thread.
3. **Post-Edit E2E Proof (`MUST` — Aligned with `RFC-004 Section 3.1`):** Before claiming a UI/UX fix is complete in an opted-in repository, the author or AI agent **MUST** execute the bound `[SPEC-*]` E2E tests *after* the final edit and report the observed pass result.
4. **Thin `AGENTS.md` Reference (`SHOULD`):** Opted-in repositories include a single bullet in their root `AGENTS.md`: *"Read `spec/product-spec.json` before UI/player/input edits and run bound `[SPEC-*]` E2E tests after your final edit (`RFC-005`)."*

---

## 3.4 Binary Adoption & PR Verification Checklist (Opt-In Repos Only)

*Skip this checklist completely for non-UI libraries, CLIs, IaC-only stacks, and `< 2 week` prototypes.*

- [ ] **Thin Scope (`5–15` Invariants):** `spec/product-spec.json` covers only load-bearing user journeys—zero hex colors, font sizes, or brittle pixel-diff locks ([Chapter 01 Section 1.2](./01-canonical-product-spec-schema.md#12-the-four-behavioral-invariant-taxonomies-what-goes-in-vs-what-stays-out)).
- [ ] **Schema & Binding Integrity:** `spec/product-spec.json` validates against `schemaVersion: "1.0"` and every `blocking: true` invariant points to a real `testFile` containing its `testTag` ([Section 3.1](#31-zero-drift-e2e-binding--opt-in-ci-gate)).
- [ ] **Deterministic Display Matrix, Element-Level Box-Containment & Zero-FOUC Floor (`MUST` for User-Facing Frontends):** Layout resolves deterministically from `(DeviceContext, ContainerDimensions)` (`ResizeObserver` + `@container`) with bidirectional `< 640px` ↔ `>= 1024px` restore, `height < 520px` compact hero, and `tv-10ft`/`tv-compact` mapping; E2E asserts `0` SVG `<text>` overflows/`< 4px` margin kissing, `0` HTML box escapes, `0` cards stuck at `opacity: 0` across `390px`, `768px`, and `1280px`/`1440px`, plus **Zero-FOUC First Paint** (render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked; [Chapter 02 Section 2.4](./02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends)).
- [ ] **Universal Cognitive Accessibility & Guided Discovery (`SHOULD` — User-Facing UIs & Docs):** Single unmistakable above-the-fold primary CTA, everyday action verbs paired with optional technical subtitles, `< 150ms` visual feedback, 1-click dismissible `3–5` step Interactive Guided Walkthrough quest bar auto-checking `[✓]` on real interaction, plus analogy-first docs with acronym definitions, worked numeric examples, `Section N — Topic` links, and *Where to Go Next* footers (`N/A` for internal CLI plumbing & pure machine schemas; [Chapter 02 Section 2.5](./02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)).
- [ ] **Before & After Visual Evidence (`SHOULD` — `MUST` when UI-Scoped):** If the PR modifies user-facing visual files (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**`), includes inline `## Before & After Visual Evidence` (Desktop + Mobile when layout/chrome changes) via zero-bloat hosted links (never raw review PNGs committed to `main`), OR declares `No visual change: <1-line reason>` / `chore:no-ui-visual-change` (`N/A` for pure backend, CLI, IaC/CDK, governance/AST, test-only, and docs-only PRs; [Chapter 02 Section 2.6](./02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)).
- [ ] **Media Player Guardrails *(if repo ships a video player)*:** Integrated viewport HUD, fullscreen continuity, dual-mode Desktop keyboard + 10-foot LRUD parity, and 4-state structured subtitle diagnostics are covered ([Chapter 02 Section 2.1](./02-media-and-surface-contracts.md#21-cinema-video-player-reference-contract)).
- [ ] **Post-Edit E2E Proof:** Bound `[SPEC-*]` E2E tests executed and passed *after* the final edit against the built bundle ([RFC-004 Section 3.1](../rfc-004/README.md#31-evidence-first-verification-zero-unverified-claims-must)).
- [ ] **Post-Deploy Live-Origin Bookend & Delivery FSM *(for deployed SPAs & mirrors)*:** Post-merge `main` CI, `<origin>/version.json` SHA parity polling, deep-link HTML fallback, and live Chromium smoke/overflow + critical `[SPEC-*]` probes pass on the canonical public origin ([RFC-001 Section 10.12](../rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) and stamp the linked issue `delivery:live-verified` ([Section 10.12.5](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)).
- [ ] **Zero Silent Weakening:** No `SPEC-*` invariant was deleted or downgraded from `blocking: true` without explicit human sign-off ([Section 3.3](#33-synchronizing-with-ai-agent-operating-rules-rfc-004--agentsmd)).
- [ ] **Transitive Surface Impact, Mapped Regressions & Local Parity (`MUST` — `RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF`):** Computed reverse workspace dependency-graph impact from changed packages/modules to all affected UI/runtime surfaces, executed every mapped regression suite before push/merge, attached hosted `https://` Before & After visual evidence for each impacted surface (no unverified text-only `"No visual change"` on direct surface rendering diffs without `0.00%` pixel-diff proof or explicit human exemption label), and verified local `check-changeset` parity across staged and unstaged working-tree diffs ([Section 3.5](#35-transitive-surface-impact-propagation-mapped-regression-execution--surface-matched-visual-proof-must--rfc-005-transitive-surface-impact-and-visual-proof)).
- [ ] **Single-PR Cleanliness:** Any intentional product contract delta is updated cleanly in the same PR alongside code and tests ([Chapter 01 Section 1.4](./01-canonical-product-spec-schema.md#14-frictionless-single-pr-spec-first-workflow)).

---

## 3.5 Transitive Surface Impact Propagation, Mapped Regression Execution & Surface-Matched Visual Proof (`MUST` — `RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF`)

**Rule Examples:** [`RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF`](../../examples/rfc-005.md#rfc-005-transitive-surface-impact-and-visual-proof)

Shared UI, player, and media packages frequently alter downstream surfaces without touching app-local route files directly (`PM-017`). To close both the transitive-surface blindspot and pre-commit-vs-CI drift:

1. **Reverse Workspace Dependency-Graph Propagation (`MUST`):** When a PR modifies shared packages or modules, governance and build tooling **MUST** traverse the workspace dependency graph in reverse to enumerate every transitively impacted UI and runtime surface (for example, `packages/media-core` or `packages/ui-player` propagating to player, workbench, and app composer surfaces).
2. **Mapped Regression Execution (`MUST`):** Every regression and E2E suite registered for each transitively impacted surface **MUST** execute and pass before push or merge—passing only unit tests inside the edited leaf package is insufficient.
3. **Surface-Matched Hosted Visual Evidence (`MUST`):** Every transitively impacted surface **MUST** have hosted `https://` Before & After visual evidence in `## Before & After Visual Evidence`. Unverified text-only `"No visual change"` claims on direct surface rendering diffs are **MUST NOT** allowed without `0.00%` pixel-diff proof or an explicit human-applied exemption label (`chore:no-ui-visual-change`).
4. **Local Working-Tree `check-changeset` Parity (`MUST`):** Local pre-commit `check-changeset` execution **MUST** inspect staged and unstaged working-tree diffs in addition to committed branch diffs so local verification matches hosted CI `1:1`.

---

## Where to Go Next

- **Status:** You have completed **Chapter 03 of 03** — you now have the full **RFC-005 (v1.3)** Opt-In Thin Product Contract, Display Matrix, Box-Containment & Zero-FOUC Floor, Cognitive Accessibility & UI PR Visual Evidence specification.
- **Previous:** [**← Chapter 02 — Reference Media & Surface Contracts**](./02-media-and-surface-contracts.md)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 RFC-005 Overview →**](./README.md) &nbsp;·&nbsp; [**🤖 RFC-004: AI Governance →**](../rfc-004/README.md) &nbsp;·&nbsp; [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](../../CONTRIBUTING.md)
