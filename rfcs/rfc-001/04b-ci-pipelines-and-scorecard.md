<div align="center">

# RFC-001 / 04b: UI Craft, Onboarding, Data Contracts, Post-Deploy Regression & 5-State Delivery FSM

**Sections 10.8–10.12.5 — Cinema-grade UI craft, living tech stack onboarding, explicit data contracts, 6-class ecosystem propagation, mandatory post-merge/post-deploy live-origin regression gates, and the deterministic 5-state ticket delivery lifecycle FSM.**

![RFC-001 v2.14](https://img.shields.io/badge/RFC--001-v2.14%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04b%20CI%20%26%20Delivery-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**04b CI & Post-Deploy →**](./04b-ci-pipelines-and-scorecard.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**06 Budgets →**](./06-atomic-doc-and-pr-budgets.md)

</div>

---

## 10 (Continued). UI Craft, Onboarding, Data Contracts, Post-Deploy Gates & Delivery FSM

### 10.8 Cinema-Grade UI Craft, Adaptive Navigation & Visual Polish (`SHOULD` — Tier 2 Soft Heuristic)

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

#### Problem Statement
Even well-tested multi-repository ecosystems stall new contributors and create recurring operational outages when setup steps drift behind real infrastructure—such as documenting legacy personal access tokens (`PAT`s) after moving to a multi-org GitHub App, omitting `.nvmrc` / headless Chromium / AWS CDK bootstrap prerequisites, or leaving onboarding prose scattered across unrelated READMEs.

#### Normative Onboarding & Identity Standards
1. **Single Canonical Full-Stack Onboarding Spine (`SHOULD`):** Maintain one authoritative, problem-first onboarding guide ([`docs/TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md)) covering every stack layer—local runtime (`.nvmrc`, `gh`, Chromium), multi-repo workspace & registry topology (Verdaccio + `npmjs.org`), cross-org CI governance auth, cloud-agnostic IaC / AWS CDK + OIDC bootstrap, Smart TV / target device packaging, and AI context files (`AGENTS.md`)—with downstream repo `README.md` / `CONTRIBUTING.md` files linking back rather than duplicating drifting copies.
2. **Scalable Identity & Secret Architecture Default (`SHOULD`):** Default to short-lived federated or app-scoped identities—**GitHub Actions OIDC** for AWS/npm and a **single least-privilege multi-org GitHub App** stored in Organization Actions Secrets (`GOV_APP_ID` + `GOV_APP_PRIVATE_KEY`) minting 1-hour per-owner installation tokens—rather than `O(N)` per-repo personal access tokens (`PAT`s) or static IAM user keys. Never instruct contributors to juggle one-time secrets through clipboard-overwriting copy-paste loops.
3. **Living Setup Freshness Trigger (`SHOULD`):** Whenever a PR changes toolchain minimums (`.nvmrc`), registry publishing, cross-org CI auth/secrets, cloud bootstrap/IAM boundaries, or device packaging commands, update the canonical onboarding guide, affected repo `CONTRIBUTING.md`/`README.md`, and AI operating contracts (`AGENTS.md`) in the same rollout so onboarding stays accurate continuously.

### 10.10 Explicit Data Contracts for Configurable Abstractions (`SHOULD` — Tier 2 Soft Heuristic; `MUST` for Published CLIs & Configs)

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

### 10.12 Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`MUST`)

#### Problem Statement
Pre-merge Pull Request checks validate an isolated feature branch against a mocked or localhost build artifact—they **cannot** prove that the merged `main` commit actually landed cleanly on production infrastructure. Treating *"PR merged"* as *"verified live"* produces four recurring production failures:
1. **Concurrent-PR `main` Drift:** Two PRs that each passed independently against an older `main` base can silently combine to break branch-coverage floors, TypeScript contracts, or bundle-size budgets once merged together.
2. **Stale Wrapper, Mirror & CDN Propagation Drift:** Cross-repo mirrors, wrapper pages, or aggressive CDN caches silently keep serving an older build SHA even though the source repository's `main` branch merged cleanly.
3. **Broken Deep-Link HTML Fallbacks:** Missing edge rewrites, `404.html` stamping regressions, or misconfigured subpath prefixes cause hard reloads on nested routes (e.g., `/<app>/watch/<id>`) to return raw CDN `404` pages.
4. **Live-Origin Runtime & Layout Regressions:** Production-only CSP headers, CORS restrictions, missing runtime env/config stamps, asset `404`s, blank hydration shells, or horizontal viewport overflow slip past localhost checks and degrade real users silently.

#### Plain-Language Key Terms
* **Canonical Public Origin:** The authoritative public HTTPS URL where end users actually load the deployed application (including any custom domain, subpath mirror, or CDN distribution—never just a staging preview or `localhost`).
* **CDN Propagation Polling:** Repeatedly checking the live origin with bounded backoff (`60–180s`) after a deploy finishes so edge caches have time to invalidate before declaring a SHA mismatch.
* **Deep-Link HTML Fallback:** The edge/CDN rewrite rule that serves the SPA's stamped `index.html` shell when a user navigates directly to or hard-reloads a nested application route.

#### Normative Four-Stage Post-Merge & Post-Deploy Contract (`MUST`)
Merging a Pull Request **MUST NOT** be treated as *"verified live."* Every deployable SPA, interactive demo, or cross-repo mirror **MUST** execute an automated post-merge and post-deploy regression gate covering all four stages below:

1. **Post-Merge `main` Merge-Gate Execution (`MUST`):** Every push/merge to `main` **MUST** re-run the full deterministic CI merge gate (strict typecheck, lint, unit/wire/CDK suites, coverage safety floors, and bundle-size budgets) on the exact resulting `main` commit so concurrent-PR drift or budget creep is caught immediately.
2. **Push-Driven Cross-Repo Mirror Dispatch & All-Canonical-Origin `<origin>/version.json` SHA Parity (`MUST`, `PM-004`):** Whenever a source repository deploys through a secondary mirror or root-domain repository (e.g. `owner/portfolio` → `owner/owner.github.io`), relying solely on throttled `schedule: cron` polling is **PROHIBITED** as the primary sync path (`cron` is permitted only as a backup safety-net). The source `main` deploy workflow **MUST** push-dispatch (`repository_dispatch` via short-lived GitHub App token) the downstream mirror immediately after source validation, and an automated post-deploy job **MUST** poll `<canonical-origin>/version.json` across **every** public canonical origin (both subpath and root mirror where both exist) with concurrency-tolerant retry/backoff (e.g., `>= 240s` / `48 × 5s` to absorb queued `concurrency` deploys and CDN propagation) asserting that the reported source commit SHA matches the merged source repository `main` SHA (`0` stale wrapper or mirror drift).
3. **Deep-Link HTML Fallback Verification (`MUST`):** The post-deploy workflow **MUST** fetch at least one representative non-root deep-link URL on the canonical public origin and assert a valid HTML SPA shell response (`Content-Type: text/html`, stamped `<meta name="app-base-path">` / root mount container present, and zero raw host `404` error pages).
4. **Live Headless Chromium Smoke & Regression Against the Deployed Public URL (`MUST`):** Once SHA parity passes, CI **MUST** execute an automated headless Chromium smoke and regression suite directly against the canonical public origin asserting:
   * **`0` browser `console.error` messages** and **`0` uncaught `pageerror` exceptions**,
   * **`0` HTTP `>= 400` asset or critical API failures** (broken JS chunks, CSS, icons, or config payloads),
   * **Populated, non-empty DOM hydration** (real application content mounted—never stuck on a blank viewport or static boot spinner),
   * **`0px` horizontal overflow** (`document.documentElement.scrollWidth <= window.innerWidth`) **paired with the Element-Level Box-Containment Floor** ([RFC-005 Section 2.4](../rfc-005/02-media-and-surface-contracts.md#24-deterministic-container-aware-display-matrix--element-level-box-containment-floor-must-for-user-facing-frontends): `0` SVG `<text>` box overflows/`< 4px` margin kissing, `0` HTML control/card/pill parent-box escapes or non-scrollable overflows, and `0` cards stuck at `opacity: 0`) across Mobile (`390px`), Tablet (`768px`), and Desktop (`1280px`/`1440px`) viewports, and
   * **Critical interactive & API smoke probes** (verifying at least one core user route transition, reload, or opted-in [`RFC-005`](../rfc-005/03-ci-cd-architecture-and-contribution-sync.md#31-zero-drift-e2e-binding--opt-in-ci-gate) `[SPEC-*]` live-origin check) proving end-to-end production health.

```mermaid
flowchart LR
    PR["PR Checks Green\n(Local dist/ E2E)"] --> MERGE["Merge to main"]
    MERGE --> MAINCI["1. Post-Merge main CI\n(Typecheck + Coverage + Budgets)"]
    MAINCI --> DEPLOY["Deploy / Mirror Sync\nto Canonical Origin"]
    DEPLOY --> SHA["2. Poll origin/version.json\n(Retry until Source SHA Matches)"]
    SHA --> DEEP["3. Deep-Link HTML Fallback\n(Nested Route -> Stamped Shell)"]
    DEEP --> CHROME["4. Live Chromium Regression\n(0 Errors/404s, Hydrated DOM,\n0px Overflow, Interactive Probes)"]
    CHROME --> LIVE["Verified Live"]
```

#### 10.12.5 Deterministic 5-State Ticket Delivery Lifecycle FSM (`MUST`)

##### Plain-Language Problem (For Both Engineers & Product Designers)
Native `Closes #N` closes an issue the instant a Pull Request merges to `main`. In real multi-repo teams, that creates a credibility gap for **product designers, PMs, QA, and autonomous AI agents**: a ticket flips to *"Closed / Done"* even while post-merge `main` CI is red, an npm package publish failed, a CDN wrapper mirror is still serving yesterday's build, or the live production URL has a layout/console regression. Meanwhile, asking humans to manually drag Kanban cards across *"Merged"*, *"QA"*, and *"Live"* columns drifts within days.

The **Deterministic 5-State Ticket Delivery Lifecycle FSM** *(plain language: an automated 5-step status badge updated strictly by CI—never manual dragging)* guarantees that any engineer, product designer, or AI orchestrator can glance at a single issue badge and know with **100% certainty** whether a change is still in flight, merged-but-not-yet-live, broken post-merge, actively being fixed, or truly **verified live in production**.

##### The Five Mutually Exclusive `delivery:*` States (`MUST`)
Every tracked issue **MUST** carry **strictly one** active `delivery:*` label at any moment:

| # | State Label | Plain-Language Meaning (Product & Engineering) | Automated Trigger & Issue/Timeline Action |
| :-: | :--- | :--- | :--- |
| **1** | **`delivery:in-progress`** | *"Work is actively under review in an open PR."* | Initial feature PR opened linking `#N`. Atomically strip any prior `delivery:*` label and apply `delivery:in-progress`. |
| **2** | **`delivery:merged-pending-prod`** | *"Code merged to `main`, NOT yet proven live in prod."* | PR merged to `main`; awaiting post-merge `main` CI, package publish / static deploy, and live-origin regression. Atomically swap label to `delivery:merged-pending-prod`. |
| **3** | **`delivery:verification-failed`** | *"Merged code broke post-merge, publish, or live prod—auto-reopened for action."* | Deterministically entered whenever **any** post-merge gate fails (`main` merge gate, npm publish, `<origin>/version.json` SHA mismatch, deep-link fallback failure, live headless-browser regression, or scheduled/canary live regression). **Automatically re-opens `#N`** (if GitHub auto-closed it on `Closes #N`) and posts the exact failing workflow run URL + failure class. |
| **4** | **`delivery:remediating`** | *"A fix PR is actively open to resolve the post-merge failure."* | Automatically entered when a fix PR is opened referencing a `delivery:verification-failed` issue. Merging the fix PR transitions the issue back to `delivery:merged-pending-prod`. |
| **5** | **`delivery:live-verified`** | *"Verified live in production with clickable proof—safe for design/QA sign-off."* | Terminal **Live-in-Prod** state, stamped **only** when the repository's terminal gate passes:<br>• **Deployable SPAs / Mirrors:** `post-deploy-regression` passes against the canonical live URL (`version.json` SHA match + deep-link fallback + `0` console/page/404 errors + `0px` overflow + critical probes).<br>• **Publishable Packages / CLIs:** `publish-packages` succeeds on the target npm registry.<br>• **Pure Docs / RFCs / Non-Deployed Repos:** `main` merge gate passes (prevents deadlocks).<br>Auto-closes `#N` (if reopened during remediation) and records the verified live URL or package version + source commit SHA on the issue timeline. |

```mermaid
stateDiagram-v2
    state "delivery:in-progress" as InProgress
    state "delivery:merged-pending-prod" as MergedPendingProd
    state "delivery:verification-failed" as VerificationFailed
    state "delivery:remediating" as Remediating
    state "delivery:live-verified" as LiveVerified

    [*] --> InProgress: PR opened linking issue
    InProgress --> MergedPendingProd: PR merged to main
    MergedPendingProd --> LiveVerified: Terminal gate passed
    MergedPendingProd --> VerificationFailed: Post-merge or live gate failed - auto-reopen
    VerificationFailed --> Remediating: Fix PR opened referencing issue
    Remediating --> MergedPendingProd: Fix PR merged to main
    LiveVerified --> VerificationFailed: Scheduled canary live regression - auto-reopen
    LiveVerified --> [*]
```

##### Four Structural Determinism Invariants (`MUST`)
1. **Single-State Mutual Exclusion (`MUST`):** Strictly `1` active `delivery:*` label per issue at any time—every transition atomically strips all other `delivery:*` labels so conflicting states (`delivery:merged-pending-prod` + `delivery:live-verified`) are structurally impossible.
2. **Zero Manual Dragging (`MUST`):** All state transitions are 100% CI event-driven (GitHub Actions + `@build-once-spa/governance`)—never manually edited on Kanban boards.
3. **Auto-Reopen on Post-Merge Failure (`MUST`):** Entering `delivery:verification-failed` **MUST** automatically re-open `#N` if `Closes #N` auto-closed it on merge, eliminating silently broken *"Closed"* tickets.
4. **Immutable Timeline Audit Trail (`MUST`):** Every failure and terminal transition **MUST** append verifiable evidence to the issue timeline (exact failing run URL + failure class on `delivery:verification-failed`; verified canonical live URL or published npm package version + source commit SHA on `delivery:live-verified`).

*See also [`RFC-004 Section 3.7 — Closed-Loop AI Agent Supervision`](../rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must) for how this FSM eliminates the **"Hallucinated Done"** failure mode in autonomous AI coding agents.*

#### Quantitative & Qualitative Before-vs-After Impact Analysis (Engineering & Product Design)
*Baseline assumptions: real observed **60% post-merge/mirror drift rate across 5 active ecosystem repositories** prior to rollout; conservative **10-engineer org** shipping **160 PRs/month** (`$125/hr` blended rate) across `3–5` deployed SPAs/mirrors + published npm packages, using standard GitHub Actions + bundled headless Chromium (`$0` third-party SaaS licensing).*

| Dimension (Engineering & Product Clarity) | Status Quo (PR-Green-Only + `Closes #N` + Manual Board Check) | With Sections 10.12 & 10.12.5 (Live Regression + 5-State Delivery FSM) | Conservative Annual / Operational Delta |
| :--- | :--- | :--- | :--- |
| **Observed Post-Merge / Live-Origin Drift Rate** | **60% observed drift** across 5 active repos (stale wrapper SHAs, unverified live mirrors, silent post-merge drift) | **0% silent drift** — every deploy polls `version.json` SHA + live Chromium regression before `delivery:live-verified` | **Eliminates silent release drift** |
| **False-"Done" Tickets (Closed Despite Broken Prod/Publish)** | **`8–15%`** of merged tickets closed by `Closes #N` before live/publish verification succeeds | **`0%`** — `delivery:verification-failed` auto-reopens `#N` with exact failing run URL + failure class | **100% trustworthy ticket state** |
| **Live Regression Detection Latency** | **`2–48 hours`** (caught by designers, QA, or end users after deploy) | **`60–180 seconds`** automated post-deploy & canary alert | **> 95% faster** incident detection |
| **Engineering Triage, Re-Sync & Status-Check Toil** | `85–210 eng-hrs/yr` lost to stale-mirror debugging, concurrent-PR `main` drift, and *"is this live?"* Slack/board checks | Automated CI state machine + single-source live URL/SHA timeline proof | **`85–210 eng-hrs/yr` (`$10,600–$26,250/yr`) reclaimed** |
| **Product Designer & QA Experience (Qualitative)** | Designers check stale previews, file duplicate bugs against unpropagated CDNs, and ping engineers to ask *"is #N actually live?"* | Designers look for one crisp **`delivery:live-verified`** badge + clickable live URL/SHA link before visual sign-off | **Zero status ambiguity across Product, Design & Eng** |
| **AI Coding Agent Reliability (Qualitative)** | Agents see *"PR merged / issue closed"* and hallucinate completion even when live deploy or publish failed | Closed-loop FSM blocks *"Done"* claims until `delivery:live-verified` and auto-reopens `#N` for remediation | **Eliminates AI "Hallucinated Done" escapes** |
| **Incremental CI Compute & Maintenance Cost** | `$0` baseline | `~1–2 min/deploy` headless smoke + label sync (`$0–$15/mo` Actions runner minutes) | **`~$0–$180/yr`** compute · Payback **< 1 week** |

> **Explicit Trade-Offs & Where *Not* to Adopt:**
> - **Exempt Scope:** Disposable `< 2 week` hackathon prototypes, private single-developer scratch repos with zero external users/stakeholders, or air-gapped repos without CI runners should **not** wire full post-deploy browser jobs or label FSMs.
> - **Non-Deployed Libraries / CLIs / Docs:** Pure utility libraries, CLI packages, IaC-only stacks, and spec-only Markdown repos are **exempt from Stages 2–4** (no hosted web origin) and use their native terminal FSM gate (`publish-packages` for npm packages/CLIs; `main` merge gate for pure docs/RFCs) so tickets never deadlock.
> - **Trade-Off:** Adds `~60–180s` of post-deploy verification latency before a ticket transitions from `delivery:merged-pending-prod` to `delivery:live-verified`, plus one thin reusable workflow caller per repository.

---

---

## Where to Go Next

- **Progress:** **Chapter 4b complete** (Sections 10.8–10.12.5: UI Craft, Full-Stack Onboarding, Explicit Data Contracts, 6-Class Ecosystem Propagation Matrix, Mandatory Post-Merge / Post-Deploy Live Origin Regression Gates & Deterministic 5-State Ticket Delivery Lifecycle FSM).
- **Navigation:** [**← Previous: Chapter 04 — Testing & Merge Gates**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**Next: Chapter 05 — Anti-Patterns & Binary PR Checklist →**](./05-checklist-and-anti-patterns.md) &nbsp;·&nbsp; [**🧰 Full Tech Stack Onboarding →**](../../docs/TECH_STACK_ONBOARDING.md) &nbsp;·&nbsp; [**🏠 RFC-001 Overview →**](./README.md)
