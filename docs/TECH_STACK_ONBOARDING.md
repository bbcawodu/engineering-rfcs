<div align="center">

# Full Tech Stack Onboarding Guide

**Single-spine, problem-first setup reference for every layer of the ecosystem — local runtime, multi-repo npm workspaces, multi-org GitHub App governance, cloud-agnostic AWS CDK/Edge delivery, Smart TV OEM packaging, and AI context sync.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../LICENSE)
[![Node >= 22.18](https://img.shields.io/badge/Node-%3E%3D22.18-339933.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![RFC-001 §10.9](https://img.shields.io/badge/RFC--001-%C2%A710.9%20Living%20Onboarding-0ea5e9.svg)](../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#109-full-tech-stack-onboarding-scalable-identity-defaults--living-setup-freshness-should--tier-2-soft-heuristic)
[![Auth: OIDC + GitHub App](https://img.shields.io/badge/Auth-OIDC%20%2B%20GitHub%20App-10b981.svg)](#3-multi-org-github-governance--scalable-identity-zero-pat-sprawl)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../README.md) &nbsp;·&nbsp; [**🧰 Layer 0: Workstation →**](#1-layer-0--local-workstation--toolchain) &nbsp;·&nbsp; [**📦 Layer 1: Repos & npm →**](#2-layer-1--multi-repo-dag--npm-registry-workflow) &nbsp;·&nbsp; [**🔐 Layer 2: GitHub App CI →**](#3-multi-org-github-governance--scalable-identity-zero-pat-sprawl) &nbsp;·&nbsp; [**☁️ Layer 3: AWS & Edge →**](#4-layer-3--cloud-agnostic-edge--aws-cdk-serverless-stack) &nbsp;·&nbsp; [**📺 Layer 4: Smart TV & E2E →**](#5-layer-4--client-ui-smart-tv-oem-packaging--visual-e2e) &nbsp;·&nbsp; [**🔄 Living Freshness →**](#6-layer-5--ai-agent-context--living-freshness-protocol)

</div>

---

## Problem Statement & Quantitative Onboarding Delta

New contributors and returning engineers lose days when setup knowledge fragments across stale wiki pages, undocumented personal access tokens (`PAT`s), mismatched Node versions, and silent cross-repo publish order assumptions.

*Baseline assumptions: 8–12 engineer multi-repo org (`$125/hr` blended rate), 4–6 repositories across 2–3 GitHub orgs, 4 new engineers or laptop rebuilds/yr, and quarterly secret/toolchain changes.*

| Dimension | Status Quo (Tribal Setup + Per-Repo PATs) | Unified Stack Onboarding + GitHub App & OIDC | Conservative Annual Delta |
| :--- | :--- | :--- | :--- |
| **Fresh Machine to First Green PR** | `1.5–3 days` (`12–24 eng-hrs`) chasing Node versions, auth scopes, and publish order | `< 30 minutes` (`0.5 eng-hrs`) via pinned `.nvmrc` + canonical checklist | **`~45–90 eng-hrs/yr`** (`~$5.6K–$11.2K/yr`) reclaimed |
| **Cross-Org Token / Secret Rotation** | `O(N)` fine-grained PATs per owner rotated every 90 days across repos (`8–12 hrs/yr` + outage risk) | `1` least-privilege GitHub App + Org Actions Secrets + OIDC (`0` quarterly PAT rotations) | **`~10–16 eng-hrs/yr`** + **`0`** expired-PAT CI outages |
| **Stale Setup Doc Drift** | Onboarding docs silently rot after auth, CI, or runtime shifts | Living Freshness trigger (`RFC-001 Section 10.9`) updates docs in the same PR rollout | **Zero silent tribal setup drift** |

> **Where *Not* to Apply Full Multi-Org Setup:** If you are contributing a single local bugfix to one repository (e.g., a UI component PR in `openwebclient`), you only need **Layer 0** and **Layer 1 (local build/test)**—skip AWS CDK provisioning and GitHub App installation until you own releases or org infrastructure.

---

## Plain-Language Key Terms

- **OIDC Federation (OpenID Connect):** Short-lived cryptographic trust between GitHub Actions and AWS/npm so CI deploys and publishes without storing long-lived static passwords or IAM access keys.
- **GitHub App Installation Token:** A short-lived (`1-hour`), least-privilege token minted dynamically per GitHub organization/owner using an App's RSA private key—eliminating personal tokens tied to one employee's account.
- **Organization Actions Secrets:** Secrets configured once at the GitHub Organization level (`build-once-spa`, `openwebclient`) and automatically inherited by all current and future repositories in that org.
- **Topological Publish-Before-Consume:** Publishing lower-layer packages (`@build-once-spa/*`) first and verifying them in the registry before downstream layers (`@openwebclient/*`, consumer apps) consume them.
- **Canonical Live-Origin Freshness:** Confirming that `<public-url>/version.json` reports the merged source repository commit SHA rather than assuming *"PR merged == live on the public site."*

---

## Full-Stack Dependency & Trust Topology

```mermaid
flowchart TD
    RFC["bbcawodu/engineering-rfcs\nNormative Specs + rules/rfc-manifest.json"] --> L0["Layer 0: build-once-spa/Build-Once-SPA-Platform\n@build-once-spa/* (governance, vite, cdk, deploy-cli, npm-publisher)"]
    L0 --> L1["Layer 1: openwebclient/openwebclient\n@openwebclient/* + shared-browser-client-components"]
    L1 --> L2A["Layer 2: openwebclient/best-media-software-system-ever\nWeb, Mobile, Tizen .wgt, webOS .ipk Composer"]
    L0 --> L2B["Layer 2: openwebclient/openclient-security-plane\nAWS CDK Zero-Trust IAM, KMS, DynamoDB, Edge"]
    L0 --> L2C["Layer 2: bbcawodu/portfolio\nPersonal Portfolio + Canonical Mirror Sync"]
    GAPP["Single Multi-Org GitHub App\nRS256 JWT -> 1-hr Per-Owner Tokens"] -.-> L0
    GAPP -.-> L1
    GAPP -.-> L2A
    GAPP -.-> L2B
    GAPP -.-> L2C
```

---

## 1. Layer 0 — Local Workstation & Toolchain

Install these baseline tools once per developer workstation:

1. **Node.js `>= 22.18` (Pinned via `.nvmrc`):**
   - Required for native TypeScript type-stripping (`node scripts/<name>.ts`), built-in `node:test`, and V8 coverage gates with zero `ts-node` or `jest` overhead—follow **Language-Agnostic Strongly-Typed-First** defaults across all stacks (strict erasable `.ts` on Node `>= 22.18` reserving `.mjs`/`.cjs` for `bin/` shims or non-`.ts` configs, PEP 484/604 `mypy --strict`/`pyright` Python, and typed CLIs over `> 30`-line or JSON/API Bash scripts; [`RFC-001 Section 7.7`](../rfcs/rfc-001/03-readability-and-conventions.md#77-language-agnostic-strongly-typed-first-code-scripts--automation-should--tier-2-soft-heuristic)).
   - Verify:
```bash
nvm use || nvm install 22.18
node -v
```
2. **Git (Squash-and-Merge + Conventional Commits):**
   - Repositories default to **Squash and merge** with Conventional Commit titles (`feat(scope): ...`, `fix(scope): ...`, `docs(scope): ...`, `chore(scope): ...`).
3. **GitHub CLI (`gh`):**
   - Used for contributor PR workflows, native Sub-Issue creation, workflow verification, and org-secret management.
   - Authenticate once:
```bash
gh auth login
gh auth status
```
4. **Google Chrome or Chromium (Headless E2E & Visual Verification):**
   - Required for live subpath hydration E2E (`liveBrowserE2E.test.ts`), 3-viewport visual baselines (`1440×900`, `1280×720`, `390×844`), and Shadow-DOM WCAG checks.
5. **Optional Tools (Only When Needed):**
   - **AWS CLI v2 (`aws`) + AWS CDK (`npx aws-cdk`):** Required only for Layer 3 cloud deploys/diffs.
   - **Docker:** Required only for optional live Jellyfin wire-parity testing (`JELLYFIN_LIVE_URL`); default CI tests run `$0` against local in-process wire servers.
   - **Samsung Tizen Studio (`tizen`) / LG webOS CLI (`ares-*`):** Required only for packaging and sideloading physical Smart TV builds (Layer 4).

---

## 2. Layer 1 — Multi-Repo DAG & npm Registry Workflow

### Clone & Bootstrap Order
Clone repositories in topological order when working across layers:

- Spec Hub:
https://github.com/bbcawodu/engineering-rfcs
- Layer 0 Platform:
https://github.com/build-once-spa/Build-Once-SPA-Platform
- Layer 1 Shared Components:
https://github.com/openwebclient/openwebclient
- Layer 2 Media Composer:
https://github.com/openwebclient/best-media-software-system-ever
- Layer 2 Security Plane:
https://github.com/openwebclient/openclient-security-plane
- Portfolio:
https://github.com/bbcawodu/portfolio

Install dependencies cleanly in any repo with `npm ci` and verify with its standard check chain:

```bash
npm run typecheck && npm run lint && npm run quality:check && npm run test:coverage:gate && npm test
```

### Injectable npm Registry Architecture (Local Verdaccio vs. Public `npmjs.org`)
- **Local Inner Loop (`$0` Offline Tarball Fidelity):** Spin up Verdaccio from `Build-Once-SPA-Platform` (`npm run registry:local`) and pass `NPM_REGISTRY_URL=http://127.0.0.1:4873` to `@build-once-spa/npm-publisher` to test exact tarball/consumer installs without touching public npm.
- **Production Publishing (`npmjs.org`):** Merges to `main` in Layer 0 and Layer 1 trigger `publish-packages.yml`, which topologically publishes updated `@build-once-spa/*` and `@openwebclient/*` packages using an organization-level `NPM_TOKEN` (or npm OIDC Trusted Publishing where configured) with `"sideEffects": false`, `src/` + `.d.ts.map` Go-to-Definition inspectability, and idempotent version-skipping.
- **Rule:** Never commit `.npmrc` files containing literal tokens—always use `${ENV_VAR}` references.

---

## 3. Multi-Org GitHub Governance & Scalable Identity (Zero PAT Sprawl)

### Why a Single GitHub App Replaces Per-Repo PATs
GitHub fine-grained Personal Access Tokens are locked to **one Resource Owner**, forcing teams spanning multiple organizations (`bbcawodu`, `openwebclient`, `build-once-spa`) to create, copy, and rotate `O(N)` separate PATs every 90 days.

Instead, `@build-once-spa/governance` (`>= 0.1.1`) uses **one least-privilege GitHub App** installed across every organization and user account:
- Built-in `node:crypto` signs a short-lived RS256 App JWT (`<= 9 min`, zero external runtime deps).
- Before each API request, `createGitHubAppTokenProvider` resolves `GET /repos/{owner}/{repo}/installation` and mints a cached **1-hour installation access token** scoped strictly to that owner.
- Cross-org parent Epic rollups (e.g., `bbcawodu/portfolio#11` rolling up into `build-once-spa/Build-Once-SPA-Platform#1`) switch installation tokens seamlessly mid-flight.

### Verified GitHub App Registration & Org-Secret Setup
1. Open GitHub → Profile Avatar → **Settings** → left sidebar **Developer settings** → **GitHub Apps** → **New GitHub App**.
2. Configure minimal fields:
   - **GitHub App name:** Unique descriptive name (`<= 34` chars, e.g. `build-once-spa-governance-bot`).
   - **Homepage URL:** Repository URL ([build-once-spa/Build-Once-SPA-Platform](https://github.com/build-once-spa/Build-Once-SPA-Platform)).
   - **Webhook:** Uncheck **Active** (not needed—Actions triggers workflows directly).
   - **Repository permissions:** **Issues → Read and write** and **Pull requests → Read-only** (leave Contents/Actions/Admin set to **No access**).
   - **Where can this GitHub App be installed?:** Select **Any account** so the same App can be installed on your personal account AND all GitHub organizations (`build-once-spa`, `openwebclient`).
3. Click **Create GitHub App**, note the **App ID**, then scroll to **Private keys** → **Generate a private key** (downloads a `.pem` file directly to disk — zero clipboard risk).
4. Open the App's **Install App** tab and install it on every target account/org (`bbcawodu`, `build-once-spa`, `openwebclient`).
5. Upload `GOV_APP_ID` and `GOV_APP_PRIVATE_KEY` **once per Organization** (plus any personal user-account repos):

```bash
APP_ID="<YOUR_GITHUB_APP_ID>"
PEM_FILE="<PATH_TO_DOWNLOADED_PRIVATE_KEY.pem>"

for org in build-once-spa openwebclient; do
  printf '%s' "$APP_ID" | gh secret set GOV_APP_ID --org "$org" --visibility all
  gh secret set GOV_APP_PRIVATE_KEY --org "$org" --visibility all < "$PEM_FILE"
done

for repo in bbcawodu/portfolio bbcawodu/engineering-rfcs; do
  printf '%s' "$APP_ID" | gh secret set GOV_APP_ID --repo "$repo"
  gh secret set GOV_APP_PRIVATE_KEY --repo "$repo" < "$PEM_FILE"
done
```

### Standard Contributor PR & Ticket Sync Flow
1. Create or claim an atomic issue in the repository where the code lives **before** opening the PR (attached as a native Sub-Issue under any cross-repo Epic). Backlog creation/planning leaves issues unassigned unless the human explicitly asks; assign/claim at work start before branching/coding (`RFC-001 Section 10.4`).
2. Branch off `main` (`feat/...`, `fix/...`, `docs/...`), make changes, and run local verification + `npm run rfc:score`.
3. Open a PR using the 4-section template (Overview + Investigations/Rejected Approaches, Major & Minor Reviewers, Happy/Sad Testing Instructions, Operational Readiness Checklist) containing `Closes #<N>`. Agents **MUST NOT** self-apply `chore:no-ticket`/`hotfix` to routine work; those are narrow human-applied exemptions only (urgent production hotfix or infrastructure/multi-repo slice explicitly tracked via `Refs #<N>`).
4. Wait for all CI checks (`ci.yml`, `pr-gate.yml`, `rfc-score`) to turn green, then **Squash and merge**. CI automatically drives the **Deterministic 5-Phase (5-State) Ticket Delivery Lifecycle FSM + Orthogonal Tiered Verification** ([`RFC-001 Section 10.12.5`](../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) & [`RFC-004 Section 3.7`](../rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must)) with strictly `1` active mutually exclusive `delivery:*` label (`delivery:in-progress` → `delivery:merged-pending-prod` → `delivery:verification-failed` [auto-reopening `#N` + failing run URL if post-merge/publish/live checks fail] / `delivery:remediating` → `delivery:live-verified` once the terminal gate proves production/registry success)—giving engineers, product designers, and AI orchestrators zero-ambiguity live status while `ticket-sync.yml` rolls up progress to the parent Epic.

---

## 4. Layer 3 — Cloud-Agnostic Edge & AWS CDK Serverless Stack

### Cloud-Agnostic Portability Principle (`RFC-002` & `RFC-003`)
Core application code and domain specs depend only on vendor-neutral capability contracts (*Object Store*, *Edge CDN*, *TTL Key-Value Store*, *Managed HSM/KMS Signer*, *Lifecycle Expiry*). Static hosts (GitHub Pages, Cloudflare Pages, Netlify) delegate SPA stamping to `build-once-spa stamp-static --platform <id>`.

### AWS Identity & CDK Provisioning (Zero Static IAM Keys)
1. **Human Developer Auth (Profile/Session-Aware):** Discover the reader's actual profile/session first (`grep -E '^\[profile ' ~/.aws/config` or `aws configure list-profiles`), then authenticate via AWS IAM Identity Center (`aws sso login --profile <your-profile>`, never presenting a literal placeholder such as `org-sso` as a usable value)—never create long-lived IAM user `AWS_ACCESS_KEY_ID` keys for routine work (`RFC-004 §4.7`).
2. **CI/CD Auth (Provider-Validated Claims):** Use GitHub Actions OIDC (`aws-actions/configure-aws-credentials`) assuming a least-privilege deploy role constrained by an **IAM Permission Boundary** (`RFC-003`). Derive or validate the OIDC trust subject against GitHub's live `actions/oidc/customization/sub` metadata before wiring the role: repositories created after the July 15, 2026 rollout cutoff require immutable subjects (`repo:<owner>@<owner-id>/<repo>@<repo-id>:ref:refs/heads/<branch>`), so pass `${{ github.repository_owner_id }}` / `${{ github.repository_id }}` explicitly and keep repository-specific defaults only in a named composition-root defaults module with override seams (`RFC-004 §3.9` & `§4.7`, `PM-009`).
3. **One-Time Account Bootstrap & Verification:**
   - Ensure the AWS account has an active payment method and CloudFront distribution creation enabled (new accounts occasionally require AWS Support account verification before first CloudFront deployment).
   - Bootstrap CDK once per `(account, region)`:
```bash
npx aws-cdk bootstrap aws://<ACCOUNT_ID>/<REGION>
```
   - Verify zero wildcard `*` IAM policies and partition-scoped `dynamodb:LeadingKeys` locally at `$0` cost before any live deploy:
```bash
npm run test:cdk
```
4. **Mandatory Post-Merge CI, Post-Deploy Live Origin Regression Gate & 5-Phase (5-State) Delivery FSM + Orthogonal Tiered Verification ([`RFC-001 Section 10.12`](../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must) & [`Section 10.12.5`](../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)):** Never treat *"PR merged"* as *"verified live."* Every deployed SPA, interactive demo, or cross-repo mirror must execute all five automated stages after merge/deploy: (1) post-merge `main` CI merge-gate re-run (catching concurrent-PR coverage or bundle-budget drift), (2) `<canonical-origin>/version.json` source-SHA parity polling with CDN propagation backoff, (3) non-root deep-link HTML fallback verification, (4) live headless Chromium smoke/regression against the canonical public URL (`0` console/page errors, `0` HTTP `>= 400` assets, populated DOM hydration, `0px` desktop/mobile overflow, and critical interactive/API or opted-in `RFC-005` `[SPEC-*]` probes), and (5) complete every-workflow-run audit for the exact merged SHA triaging failures/unexpected skips—stamping linked issues `delivery:live-verified` only when the terminal gate and configured stage floor (orthogonal ledger state, never disjoint `delivery:*` labels) pass and auto-reopening with `delivery:verification-failed` on failure.

---

## 5. Layer 4 — Client UI, Smart TV OEM Packaging & Visual E2E

1. **Zero-Framework Web Components & TV Memory/Size Budgets:**
   - `openwebclient` enforces `bench:tv <= 175 KB` gzip (`fullLibrary`), ES2017 `./legacy` bundles, `file://` + `#/` fallback, `createViewportReclaimer` hysteresis eviction with D-pad focus pinning, and RTL-safe CSS logical properties.
   - Keep static demo seed fixtures under `__fixtures__/` so production bundles stay lean.
2. **Deterministic Display Matrix, Box-Containment & Zero-FOUC Floor (`RFC-005 Section 2.4`), Universal Cognitive Accessibility (`RFC-005 Section 2.5`), Before & After UI PR Visual Evidence (`RFC-005 Section 2.6`), Opt-In Thin Product Contracts & Cinema-Grade UI Craft (`RFC-001 Section 10.8`):**
   - Resolve frontend layouts deterministically from `(DeviceContext, ContainerDimensions)` via `ResizeObserver` + CSS `@container` (with toggleable `displayMatrix.strictBinding` feature flag defaulting to `true`, unlocking discrete `overrideMode` and continuous `0 → 1` `overrideScale` / `?layout` / `?layoutScale` dogfooding), and run headless Chromium E2E + Shadow-DOM WCAG + Element-Level Box-Containment & Zero-FOUC sweeps (`0` SVG `<text>` box overflows/`< 4px` margin kissing, `0` HTML box escapes, `0` cards stuck at `opacity: 0`, plus render-blocking inline critical theme CSS in `<head>` + head-mounted stylesheets verified with JS blocked) across Mobile (`390px`), Tablet (`768px`), Smart TV 10-foot (`1280×720`), and Desktop (`1280px`/`1440px`) viewports before merging UI changes ([`RFC-005 Section 2.4`](../rfcs/rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends)).
   - Pair full technical depth with the **Universal Cognitive Accessibility & Interactive Guided-Discovery Standard** ([`RFC-005 Section 2.5`](../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic)): Grade 6–8 UI Intuitiveness Floor (unmistakable primary starting CTA, everyday action verbs + optional technical subtitles, `< 150ms` visual cause-and-effect feedback, and a 1-click dismissible `3–5` step Quest Bar auto-checking `[✓]` on real interaction) plus Grade 9–12 Pedagogical Docs Floor (analogy before notation, plain-English acronym definitions, worked numbers, clickable `Section N — Topic` links, and *Where to Go Next* footers; exempt `N/A` for internal CLI plumbing and pure machine schemas).
   - Attach inline **Before & After Visual Evidence** (`## Before & After Visual Evidence`, Desktop + Mobile on layout/chrome changes) via GitHub PR attachments / ephemeral Gist / preview URLs (never committing raw review PNGs into `main`) on UI-touching PRs, or declare `No visual change: <1-line reason>` / `chore:no-ui-visual-change` (`N/A` for pure backend, CLI, IaC/CDK, governance/AST, test-only, and docs-only PRs; [`RFC-005 Section 2.6`](../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped)).
   - User-facing product/app repos (exempt for pure libraries, CLIs, and IaC repos) may opt into [**RFC-005 — Thin Product Contract**](../rfcs/rfc-005/README.md) via a lean `spec/product-spec.json` (`5–15` behavioral `SPEC-*` invariants for viewport HUD/fullscreen continuity, dual-mode keyboard/LRUD parity, and structured diagnostics bound directly to headless E2E tests—zero brittle pixel-diff lock-in).
3. **Living-Room Smart TV Packaging & Sideloading:**
   - **Samsung Tizen (`.wgt`):** Build the `dist-tizen` target, sign with a Tizen Studio distributor certificate (`tizen package -t wgt`), connect to the TV in Developer Mode (`sdb connect <TV_IP>`), and install via `tizen install`.
   - **LG webOS (`.ipk`):** Build the `dist-webos` target, package with `ares-package`, pair the Developer Mode app (`ares-setup-device`), and sideload with `ares-install`.
   - See `best-media-software-system-ever/docs/DEVICE_INSTALLATION.md` for full screen-by-screen TV sideloading steps.

---

## 6. Layer 5 — AI Agent Context & Living Freshness Protocol

### Layered AI Operating Contract (`RFC-004`)
- **Normative Specification ([`RFC-004`](../rfcs/rfc-004/README.md)):** Defines Tier 1 (`MUST`) evidence-first verification, secret/IP privacy boundaries, human accountability on irreversible boundaries, deterministic-only CI gates (`FM-2`), zero fabrication, zero production placeholder stubs, and **closed-loop AI agent supervision** (`Section 3.7` — binding completion to `delivery:live-verified` to eliminate *"Hallucinated Done"*), alongside Tier 2 (`SHOULD`) PR disclosure, single-source `AGENTS.md`, anti-slop diff budgets, and token efficiency.
- **Repository-Scoped (`AGENTS.md` + `rules/rfc-manifest.json` + optional `spec/product-spec.json`):** Travels with every Git checkout so any AI assistant (CLI, IDE, CI review bot) enforces the same engineering standards and opt-in product invariants automatically.
- **Cross-Surface Portable Profile:** Keep personal/portable AI assistant profiles secret-free and distilled (`<= 1 page`), referencing public standards without leaking local filesystem paths or private credentials.
- **Multi-Tool Parity & Alternative Harness Onboarding (`RFC-006 §2.4`, `RFC-007 §3.4`):** Generate tool-specific adapters from one `.ai/` source (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `.cursor/rules/core.mdc`, `.github/copilot-instructions.md`) so Antigravity, Claude Code, Codex CLI, Gemini CLI, Cursor, Copilot, Freebuff, OpenCode, and Aider/Ollama share identical `L0` invariants and `RFC-007 §2` focused context profiles (`6/6` under budget). Use `build-once-agentic route --compact` and `build-once-agentic handoff --to <tool>` to switch harnesses safely with privacy egress checks and Turn-1 `CONTEXT_ECHO` digests, expose lean (`<= 600`-token) governance tools via `build-once-gov mcp --task-class <cls>`, and link root `llms.txt` + `docs/agent-setup.md` for one-shot setup.

### Mandatory Living Freshness Update Triggers (`RFC-001 Section 10.9`)
Whenever a PR introduces a structural change to any of the following, **update this guide, the affected repo's `CONTRIBUTING.md`/`README.md`, and `AGENTS.md` in the same rollout**:
1. Node.js / `.nvmrc` minimum version or required local CLI/browser tooling.
2. Package registry topology, publishing workflow, or OIDC/token authentication model.
3. Cross-org CI governance authentication (e.g., PAT → GitHub App) or reusable workflow inputs/secrets.
4. Cloud bootstrap prerequisites, IAM Permission Boundaries, or CDK stack requirements.
5. Target device packaging (Tizen/webOS/mobile) or visual/E2E verification commands.

---

## Where to Go Next

- **Status:** You now have the complete **Full Tech Stack Onboarding** map across Layers 0–5.
- **Navigation:** [**🏠 Engineering RFC Hub →**](../README.md) &nbsp;·&nbsp; [**📐 RFC-001 Section 10.9 — Living Onboarding Invariant →**](../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#109-full-tech-stack-onboarding-scalable-identity-defaults--living-setup-freshness-should--tier-2-soft-heuristic) &nbsp;·&nbsp; [**🤝 Contributing to RFCs →**](../CONTRIBUTING.md)
