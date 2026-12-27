<div align="center">

# Contributing to Engineering RFCs

**Problem-first RFC 2119 specification authoring, predicate-tier discipline, 4-pillar synchronization, and downstream npm/AWS rollout governance.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![RFC-001 v2.21](https://img.shields.io/badge/RFC--001-v2.21-0ea5e9.svg)](./rfcs/rfc-001/README.md)
[![RFC-002 v1.6](https://img.shields.io/badge/RFC--002-v1.6-6366f1.svg)](./rfcs/rfc-002/README.md)
[![RFC-003 v1.7](https://img.shields.io/badge/RFC--003-v1.7-10b981.svg)](./rfcs/rfc-003/README.md)
[![RFC-004 v1.13](https://img.shields.io/badge/RFC--004-v1.13%20AI%20Policy-f59e0b.svg)](./rfcs/rfc-004/README.md)
[![RFC-005 v1.7](https://img.shields.io/badge/RFC--005-v1.7%20Display%20Matrix%20%26%20Spec-22c55e.svg)](./rfcs/rfc-005/README.md)
[![Manifest: v2.50 (100 Rules)](https://img.shields.io/badge/Manifest-v2.50%20(100%20Rules)-0ea5e9.svg)](./rules/rfc-manifest.json)

**Jump to:** &nbsp; [**📖 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**🧱 RFC-001 →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**📦 RFC-002 →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🔐 RFC-003 →**](./rfcs/rfc-003/README.md) &nbsp;·&nbsp; [**🤖 RFC-004 →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🎯 RFC-005 →**](./rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🔒 Security Policy →**](./SECURITY.md)

</div>

---

## Key Terms (Formal & Plain Language)

- **RFC 2119 Predicate Tiers (`MUST` / `SHOULD` / `MAY`):** Normative requirement levels—**Tier 1 (`MUST`)** is mechanically enforced in CI/linters/IAM tests; **Tier 2 (`SHOULD`)** is a strong engineering default with documented escape paths; **Tier 3 (`MAY`)** is optional guidance.
- **4-Pillar Synchronization:** Aligning a true invariant shift across all four layers—**RFC Spec**, **AWS CDK IaC** *(Infrastructure as Code)* assertions, **Published npm Repositories**, and **Automated Lint/Audit Tooling** *(such as AST = Abstract Syntax Tree code-structure checks)*—rather than letting docs drift from code.
- **Granular RFC Sync:** Rolling out a new RFC rule to downstream repositories via small, opt-in, test-backed PRs rather than risky big-bang rewrites.
- **Filesystem-to-Package Bijection:** Mirroring published `@scope/*` npm packages 1:1 on disk under `packages/<pkg>/` so repository navigation directly matches published package boundaries.

---

## 1. Ecosystem Ownership & Downstream Repositories

This personal specification repository ([bbcawodu/engineering-rfcs](https://github.com/bbcawodu/engineering-rfcs)) is intentionally decoupled from any single GitHub organization so both engineering orgs share one canonical standard:

- **Layer 0 Platform (`@build-once-spa/*`):** [build-once-spa/Build-Once-SPA-Platform](https://github.com/build-once-spa/Build-Once-SPA-Platform)
- **Layer 1 Shared Components (`@openwebclient/*`):** [openwebclient/openwebclient](https://github.com/openwebclient/openwebclient)
- **Layer 2 Media Composer:** [openwebclient/best-media-software-system-ever](https://github.com/openwebclient/best-media-software-system-ever)
- **Layer 2 Security Plane (AWS Serverless IAM & OTT Edge):** [openwebclient/openclient-security-plane](https://github.com/openwebclient/openclient-security-plane)
- **Portfolio & Canonical Mirror:** [bbcawodu/portfolio](https://github.com/bbcawodu/portfolio)

For complete end-to-end setup across Node `>= 22.18` (`.nvmrc`), `gh` CLI, Verdaccio/`npmjs.org` publishing, **single multi-org GitHub App governance (`GOV_APP_ID` + `GOV_APP_PRIVATE_KEY` Organization Actions Secrets)**, AWS IAM Identity Center/OIDC + CDK, Smart TV OEM packaging, and Chromium E2E, start with the canonical [**Full Tech Stack Onboarding Guide →**](./docs/TECH_STACK_ONBOARDING.md). Keep it synchronized whenever stack prerequisites or auth mechanisms evolve (`RFC-001 Section 10.9`).

---

## 2. Specification Authoring Standards

1. **Problem-First Framing:** Always enumerate the concrete failure mode, security risk, or maintenance cost *before* proposing a rule or invariant.
2. **Explicit Predicate Classification:** Tag every new requirement as **Tier 1 (`MUST`)**, **Tier 2 (`SHOULD`)**, or **Tier 3 (`MAY`)**. Never elevate a subjective heuristic to Tier 1 without a deterministic mechanical check (AST rule, TypeScript compiler option, coverage floor, or CDK IAM assertion).
3. **Universal Cognitive Accessibility & Plain-Language Scaffolding ([`RFC-005 Section 2.5`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)):** Meet the **High-Schooler Pedagogical Documentation Floor (Grade 9–12)**—lead with everyday intuition/analogy *before* formal notation or diagrams, pair every specialized acronym (*`ABAC`*, *`FSM`*, *`SARIF`*, *`LRUD`*, *`Brier Score`*, *`Columnar TypedArray`*, *`Sigstore provenance`*) with a concise plain-language definition at first occurrence, use concrete worked examples and clickable `Section N — Topic` links (never bare `§`), and end every doc with a **"Where to Go Next"** footer.
4. **6-Role Stakeholder Value Alignment:** When authoring adoption-facing RFCs or hub updates, articulate concrete value across all **6 roles** (`Product Designer`, `Staff / Principal Engineer`, `Engineering Manager / PM`, `VP of Engineering / CTO`, `Founder / CEO`, and `Academic / CS Researcher`)—including capital efficiency / regulated deal velocity for founders and pinned reproducible replication tags (`--ref v2.20`), deterministic synthetic fixtures, zero-egress IRB/HIPAA safety, and explicit *Where Not to Adopt* (**Threats to Validity**) sections for researchers.
5. **Copy-Paste Friendly Formatting:** Never place URLs, CLI commands, token/secret names, or form field values inside Markdown tables; use clean bullet lists or fenced code blocks on their own lines.
6. **High-Contrast Hero Anchors:** Every multi-section hub or chapter must open with a centered `<div align="center">` hero containing Shields.io badges and bold clickable `**Jump to:**` anchors (`→` / `↗`), using relative sibling links (`./file.md`) for internal docs.

---

## 3. Propagating True Invariant Shifts (npm Publishing & AWS IaC)

Only trigger a full **4-Pillar Sync** when a real contract, IAM boundary, or package-hygiene invariant changes (skip ceremony for typos or clarifications):

1. **Land the RFC update** here in `bbcawodu/engineering-rfcs`, update [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`v2.50`: `100` executable rules — `45` static mechanical, `55` semantic + `15` aliases) with any new deterministic pattern/metric/AST rules or advisory rubrics, bump the document version header (for example, `v2.50`), and push an immutable Git tag (`git tag v2.50 && git push origin v2.50`).
   - **Pinning rule ([`RFC-001 Section 10.5`](./rfcs/rfc-001/04-testing-and-merge-gates.md#105-executable-rfc-compliance--sync-governance-must--should)):** Downstream hard-fail CI merge gates pin immutable tags (`--ref v2.50`) so upstream edits never break unrelated PRs mid-flight; floating `main` is strictly `--warn-only`.
2. **Enforce in Layer 0 (`build-once-spa/Build-Once-SPA-Platform`):** Add the AST check to `@build-once-spa/deploy-cli` or IAM assertion to `@build-once-spa/cdk-spa-preview`, bump package versions, and merge to `main` so `publish-packages.yml` publishes to `npmjs.org` automatically via Org `NPM_TOKEN`.
3. **Roll out to Layer 1 (`openwebclient/openwebclient`):** Adopt the updated `@build-once-spa/*` tooling, apply the refactor, bump `@openwebclient/*` + `shared-browser-client-components`, and merge to `main` for automated topological `npmjs.org` publishing.
4. **Roll out to Layer 2 (`best-media-software-system-ever`, `openclient-security-plane` & `bbcawodu/portfolio`):** Sync to the newly published `npmjs.org` versions, update AWS CDK stacks (`npx aws-cdk diff` + `npm run test:cdk`), verify zero-cost local + wire checks pass, and confirm the **Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate** ([`RFC-001 Section 10.12`](./rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)) passes on every deployed public origin and transitions linked issues to `delivery:live-verified` via the **Deterministic 5-State Delivery FSM** ([`Section 10.12.5`](./rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)).

---

## 4. Verification & Pull Request Checklist

Before opening a PR against `engineering-rfcs`, run the automated **Spec-to-Manifest Parity Gate** ([`RFC-001 Section 10.5 FM-5`](./rfcs/rfc-001/04-testing-and-merge-gates.md#105-executable-rfc-compliance--sync-governance-must--should)):

```bash
node scripts/verify-manifest-parity.ts
```

- **No Shelfware RFCs (`FM-5`):** Every active `rfcs/rfc-NNN/` directory **MUST** map at least one rule into [`rules/rfc-manifest.json`](./rules/rfc-manifest.json). PRs adding normative `MUST`/`SHOULD` prose without updating `rules/rfc-manifest.json` fail `.github/workflows/rfc-manifest-parity.yml` unless explicitly justified with `[manifest-exempt: <reason>]` in the PR description.
- **Rule Lifecycle & Compatible Migrations:** Never recycle a retired rule ID or rewrite historical tags/changelog/pinned links. Merge/rename/retire via additive `ruleAliases` (owner, reason, since/review-or-expiry) or `lifecycle: 'deprecated'` metadata, preserve the strongest tier, and verify with `build-once-gov rfc-rules validate` / `migration-map` ([contract](./docs/reference/rfc-manifest-and-engine-contract.md#rule-lifecycle--compatible-migration-contract)).
- **Strongly-Typed-First Code, Scripts & Automation (`SHOULD` — `RFC-001 Section 7.7`):** Default to strongly typed languages and strict modes across all ecosystems—strict erasable `.ts` on Node `>= 22.18` (limiting `.mjs`/`.cjs` to `bin/` shims or non-`.ts` third-party configs), PEP 484/604 strictly annotated Python (`mypy --strict`/`pyright`), and typed CLIs over untyped Bash/zsh once logic exceeds `~30` lines or parses JSON/APIs.
- Verify every relative link resolves cleanly in GitHub and VS Code Markdown Preview.
- Validate all Mermaid diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `classDiagram`) render with quoted special-character labels and zero HTML tags.
- Confirm zero secrets, private paths, or former-employer proprietary strings appear anywhere in the diff.
## 5. AI-Assisted Contributions (`RFC-004`)

AI coding assistants are welcome when governed by [**RFC-004 — AI Usage, Agentic Governance & Verification Invariants**](./rfcs/rfc-004/README.md):
- **Human Ownership (`MUST`):** You are responsible for reviewing every AI-generated line, running verification commands *after* your final edit, and ensuring zero fabricated URLs, benchmarks, or placeholder stubs (`TODO: implement`).
- **Privacy & IP Boundary (`MUST`):** Never paste secrets, `.env` files, PII, or proprietary former-employer code into prompts or commits.
- **Deterministic Merge Gates & Closed-Loop Supervision (`MUST`):** All blocking CI gates remain deterministic (`verify-manifest-parity.ts`, `lint`, `rfc-score`); any AI reviewer stays strictly advisory. Neither humans nor AI agents claim live completion until the CI-driven 5-state Delivery FSM stamps `delivery:live-verified` ([`RFC-004 Section 3.7`](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)).
- **Single-Source Agent Contract (`SHOULD`):** Follow the repository root [`AGENTS.md`](./AGENTS.md), create or claim the atomic issue before opening a PR, and keep diffs focused on one atomic issue without drive-by rewrites.

## 6. Opt-In Product & Experience Contracts (`RFC-005`)

User-facing product and application repositories may opt into [**RFC-005 — Opt-In Executable Product & Experience Specification Contract**](./rfcs/rfc-005/README.md) by adding a lean `spec/product-spec.json` (`5–15` behavioral `SPEC-VIS`/`INT`/`BIZ`/`PERF` invariants bound directly to headless E2E tests):
- **Strictly Opt-In (`N/A` for Non-UI Repos):** Pure utility libraries, CLIs, IaC stacks, and specification-only repos do **not** create `spec/product-spec.json`.
- **Behavioral, Never Pixel-Diff Lock-In:** Keep visual styling free to iterate; assert structural reachability, fullscreen continuity, dual-mode keyboard/LRUD parity, and structured diagnostics (`source-unavailable` vs. `fetch-error`/`parse-error`/`render-error`).
- **Deterministic Display Matrix, Element-Level Box-Containment & Zero-FOUC Floor (`MUST` for User-Facing Frontends — [`RFC-005 Section 2.4`](./rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends)):** Resolve layouts deterministically from `(DeviceContext, ContainerDimensions)` via `ResizeObserver` + `@container` with a toggleable `displayMatrix.strictBinding` feature flag (unlocking discrete `overrideMode` and continuous `0 → 1` `overrideScale` / `?layout` / `?layoutScale` dogfooding), and enforce `0` SVG `<text>` overflows/`< 4px` margin kissing, `0` HTML parent-box escapes, `0` cards stuck at `opacity: 0` across `390px`/`768px`/`1280px`/`1440px`, plus **Zero-FOUC First Paint** (render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked).
- **Universal Cognitive Accessibility & Guided Discovery (`SHOULD` — [`RFC-005 Section 2.5`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)):** Pair zero dumbing-down with the **Middle-Schooler UI Intuitiveness Floor** (unmistakable above-the-fold primary CTA, everyday action verbs + optional technical subtitles, `< 150ms` visual cause-and-effect cues, 1-click dismissible `3–5` step Interactive Guided Walkthrough quest bar auto-checking `[✓]` on real interaction) and the **High-Schooler Pedagogical Documentation Floor** (analogy before notation, plain-English acronym definitions at first use, worked numbers, clickable `Section N — Topic` links, and *Where to Go Next* footers; exempt `N/A` for internal CLI plumbing and pure machine schemas).
- **Before & After Visual Evidence on UI Pull Requests (`SHOULD` — `MUST` when UI-Scoped — [`RFC-005 Section 2.6`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)):** Triggered **only** when a PR touches user-facing visual files (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**`): attach inline `## Before & After Visual Evidence` screenshots (Desktop + Mobile when layout/chrome changes) via zero-bloat hosted links (GitHub PR drag-and-drop, ephemeral Gist/evidence URL, or preview URL—never committing raw review PNGs into `main`), or declare `No visual change: <1-line reason>` / `chore:no-ui-visual-change` for pure non-visual refactors inside UI files (**explicitly exempt** for pure backend, CLI, IaC/CDK, governance/AST, test-only, and docs-only PRs).
- **Single-PR Amendments:** Update `spec/product-spec.json`, code, and bound E2E tests together in one PR; never weaken or delete an invariant solely to bypass a failing test without explicit human review.

---

## Where to Go Next

- **Complete — you now have the authoring rules, 4-pillar rollout sequence, and pre-PR checklist for `engineering-rfcs`.**
- **Hands-On Tutorial →** [01 — Author & Verify an Executable RFC Rule](./docs/tutorials/01-author-and-verify-an-executable-rfc-rule.md)
- **Codebase Map →** [Codebase Tour](./CODEBASE_TOUR.md)
- **Docs Hub →** [Documentation Hub](./docs/README.md) · [**Engineering RFCs README →**](./README.md)
