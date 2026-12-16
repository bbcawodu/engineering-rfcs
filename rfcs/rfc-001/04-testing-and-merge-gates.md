<div align="center">

# RFC-001 / 04: Semantic Testing, Fixtures & Hard PR/Main Merge-Gate Governance

**Section 10 — Expressive behavioral specs, 4-quadrant matrix, 3-tier pyramid, coverage safety floors, and GitHub rulesets.**

![RFC-001 v2.6](https://img.shields.io/badge/RFC--001-v2.6%20Active-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-04%20Testing%20%26%20Gates-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**04 Testing & Gates →**](./04-testing-and-merge-gates.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

## 10. Testing, Fixtures & Code Review Discipline

### 10.1 Co-Located Unit Tests, `sut` Convention & Expressive Behavioral Grammar (`MUST` / `SHOULD`)
* **Client slices:** Every exported behavioral unit or domain contract (T1–T4) **MUST** be covered by unit tests (co-located 1:1 file mirroring under `<module>/__tests__/<name>.test.*` **SHOULD** be used where cohesive; trivial barrels and static constants **MUST NOT** spawn vacuous test files). Top-level `tests/` is reserved for cross-package wire/contract integration, CDK/IAM assertion, and headless browser E2E suites.
* **Backend services:** Mirror `src/{controllers,services,utils}` 1:1 under `src/__tests__/unit/` alongside shared SDK mocks in `src/__mocks__/` (`aws-sdk`, `axios`).
* **Expressive Behavioral Spec Grammar (`MUST`):** Structure every test suite so its output reads like an executable domain specification:
  * Nest `describe('<ModuleOrService>')` → `describe('<methodOrWorkflow>')` → `it('should <observable outcome> when <precondition / boundary>')`.
  * Keep **one coherent behavioral scenario per `it()` block**—do not pack unrelated happy/sad assertions into a single opaque test.
  * Assert **observable contracts** (returned envelopes, state transitions, emitted events, exact error codes/messages, and absence of unintended side effects), never private implementation trivia.
* **Anti-Coverage-Theater & Anti-Snapshot-Bloat Rule (`MUST NOT` / `SHOULD`):** Never write vacuous tests solely to inflate line or branch percentages (e.g., asserting a stub returns what it was stubbed with, invoking a function without checking behavioral postconditions, or testing trivial pass-throughs while leaving real failure paths unverified). Prefer focused behavioral assertions and composable `mockFactory<T>` fixtures over large brittle DOM `.snap` files (`> 100` lines) that rubber-stamp regressions.
* **Canonical `sut` & Mock Reset Discipline (`SHOULD`):**
  * Name the instantiated unit under test `let sut;` in service/class test suites.
  * Encapsulate repetitive SDK stubbing into documented test helpers (e.g., `setDynamoReturn(fnName, val, rejectVal)` supporting both resolved and rejected promises).
  * Reset all mocks deterministically in `beforeEach` (`jest.clearAllMocks()` + per-method `mockReset()`).

### 10.2 Composable Fixture Factory Contract (`MUST`)
* Every domain contract (`ContextDevice`, `PlayerContent`, `AdsConfig`, `BackendItem`) **MUST** export a typed fixture builder in `__fixtures__/<domain>.fixtures.*` built on a shared `mockFactory<T>(defaults)(overrides)` helper:
  ```ts
  export const mockDeviceContext = (
    args: Partial<ContextDevice> = {},
  ): ContextDevice =>
    mockFactory<ContextDevice>({
      id: 'device-test-id',
      isTTSEnabled: false,
      videoCapabilityProfile: DEFAULT_VIDEO_CAPABILITY_PROFILE,
      exitAppCallback: vi.fn(),
      adsConfig: mockAdsConfig({ ...args.adsConfig }),
      ...args,
    })(args);
  ```
* Tests **MUST** pass only the 1–3 fields relevant to the assertion so schema evolutions update **one fixture factory** instead of breaking dozens of test files.

### 10.3 Four-Quadrant Behavioral Matrix & Three-Tier Test Pyramid (`MUST`)
Every production repository **MUST** implement all applicable tiers of the **Three-Tier Test Pyramid** rather than relying solely on isolated unit tests:
1. **Tier 1 — Granular Unit Tests (`__tests__/`):** Verify all four behavioral quadrants per unit:
   * **Nominal Happy Path:** Valid inputs produce expected domain output, state transitions, and emitted events.
   * **Validation & Boundary Sad Paths:** Factory config permutations (`test({}); test({ a }); test({ b });` throwing exact `TypeError`), missing mandatory fields (`400`), empty strings `''`, unknown IDs (`404`), and invalid tokens (`401`).
   * **Tri-State, Retries & Recovery:** `undefined` → resolved value, `undefined` → `null` error, disabled `false` → `[]`, corrupt upstream quarantine, `429` no-retry, and bounded retry exhaustion (`tryCount >= maxTrys` triggering remediation).
   * **Security & Isolation Invariants:** Replay/reuse revocation, `BEX-*` business-restriction separation, audit PII/secret redaction, and multi-device state isolation.
2. **Tier 2 — Router / Wire-Protocol / Contract Integration & IaC Assertions (`tests/`):**
   * Exercise the real `Router → Middleware DI → Controller → Service → Persistence` boundary or `Client ↔ Wire Server` HTTP/WebSocket protocol (dual-mode: `$0` local wire server in CI + optional `*_LIVE_URL` override for live staging/Docker).
   * Synthesize IaC stacks (AWS CDK) and assert security/IAM invariants programmatically (zero wildcard `*` actions/resources, partition-scoped `LeadingKeys`, OIDC Permission Boundaries).
3. **Tier 3 — Headless Browser & Multi-Viewport E2E Tests (`tests/*e2e*`):**
   * Verify real rendered DOM state, interactive user flows, `<title>` / canonical / OpenGraph metadata, Shadow-DOM WCAG accessibility (`0` errors), and subpath/edge rewrites across Desktop, Mobile, and 10-Foot TV viewports using semantic `data-test` / ARIA selectors.

### 10.4 Hard PR & `main` Merge-Gate Governance (`MUST`)
* **Automated Merge Rejection (`MUST`):** Public Pull Requests and merges to `main` **MUST** be blocked automatically by CI workflows and GitHub Repository Rulesets unless **every** gate passes:
  1. **Scoped Coverage Safety Floor & Anti-Auto-Drift (`MUST` Core / `SHOULD` Declarative Glue):** Core domain, runtime, and security modules **MUST** meet minimum coverage floors (**`lines >= 80%`, `branches >= 75%`, `functions >= 80%`**) enforced mechanically by CI (`test:coverage:gate`) as a regression safety net—**never** as a vanity metric divorced from §10.1 behavioral assertions. Coverage thresholds **MUST** remain explicit reviewable constants (`autoUpdate: true` auto-mutation is **PROHIBITED**). Thin CLI wrappers and declarative IaC/CDK stacks **SHOULD** prioritize structural CDK/IAM assertions over line-coverage percentages.
  2. **All Three Test Tiers Green (`MUST`):** Unit, Wire/Contract Integration + CDK/IAM Assertions, and Headless Browser E2E pass with `0` skipped failures.
  3. **Static, Spec & Post-Departure Guardrail Compliance (`MUST`):** Strict TypeScript (`0` errors, `0` escape hatches), RFC-001 v2.6 AST lint (`0` findings—including `0` empty `catch {}` blocks, `0` `process.env.*` reads in `controllers/`, and `0` platform leaks outside `platform/` so standards survive team transitions), PR Quality Contract (`check-quality`), doc hero/relative-link verification (`audit_doc_hero.py`), and secret/PII/path publish-safety scan (`0` hits).
  4. **Branch Protection Ruleset on `main` (`MUST`):** Require pull request before merging, require up-to-date branch status checks, require conversation resolution, and block force-pushes and branch deletion. Multi-engineer repositories **MUST** require independent Major + Minor reviewer approvals (dismissing stale approvals on new pushes); solo-maintained OSS repositories **SHOULD** enforce automated CI gates + PR review history without deadlocking the sole maintainer.
* **Deployed-Preview Sign-Off:**
  * Local unit tests are necessary but **NOT sufficient** for merge sign-off on client apps.
  * Changes affecting routing, assets, playback, auth, or platform behavior **MUST** be verified on a **live deployed preview URL** (or exact local edge-parity server mimicking subpath routing, preview gates, and deep-link rewrites) across both **Happy Paths** and **Sad Paths**.
* **Automated PR Quality Contract:**
  * **Overview & Description:** Explicitly document *investigations and rejected approaches*.
  * **Explicit Reviewer Roles:**
    * **Major Reviewer:** Domain owner verifying architecture plus live preview happy/sad paths.
    * **Minor Reviewer:** Verifies readability, RFC-001 spec compliance, and behavioral test quality.
  * **Testing Instructions:** Step-by-step Happy Path and Sad Path verification steps with the live preview URL.
  * **Operational Readiness Checklist:** Rollback trigger, monitoring/error codes, backward compatibility, and release notes/changeset.

### 10.5 Executable RFC Compliance & Sync Governance (`MUST` / `SHOULD`)

#### Plain-Language Key Terms
* **Executable RFC / Policy-as-Code:** Pairing human-readable RFC prose with a versioned machine-readable rule manifest (`rules/rfc-manifest.json`) so CI automatically scores pull requests against the specification without duplicating rules in every repository.
* **Changeset Scoping:** Evaluating only files added or modified in a pull request (`git diff --name-only <base>...HEAD`) so legacy untouched files do not drown out PR feedback.
* **Stochastic Variance:** Non-deterministic output swings from LLM reviewers (where the exact same PR diff can score `88/100` on one run and `79/100` on the next).
* **SARIF (Static Analysis Results Interchange Format):** Standard JSON report format rendered by GitHub as inline warning/error annotations directly on PR diff lines.

#### Enumerated Failure Modes & Gotchas (Problem-First)
Connecting downstream CI pipelines directly to a central RFC repository introduces four predictable failure modes if left unguarded:
1. **FM-1 — Floating Upstream Drift (Simultaneous Cross-Repo CI Outage):** Pointing hard-fail PR gates at a floating branch (`main`) causes a single new RFC rule commit to simultaneously fail unrelated open PRs across every downstream repository.
2. **FM-2 — Non-Deterministic LLM Merge Gates:** Allowing probabilistic LLM scores to hard-fail merges causes flaky CI rejections, hallucinated line numbers, and developer distrust/bypassing.
3. **FM-3 — Untouched-File Noise & Prompt/Token Bloat:** Running full-repo scans or dumping 40 KB of raw Markdown RFCs on every PR creates high noise, slow CI runs, and truncated semantic reviews.
4. **FM-4 — Hardcoded Spec Vendor Lock-In & Remote Fetch Outages:** Hardcoding one organization's RFC repository into shared CLI packages prevents reuse by other teams, while uncached remote fetches break local development when offline or rate-limited.
5. **FM-5 — Spec-to-Manifest Drift ("Shelfware RFCs"):** Authors add new RFC directories (`rfcs/rfc-004/`) or introduce new normative `MUST`/`SHOULD` clauses in Markdown without mapping them into `rules/rfc-manifest.json`, causing prose and automated enforcement to silently diverge.

#### Normative Executable-RFC Invariants
* **Pinned-Ref Hard-Fail Invariant (`MUST` — mitigates FM-1):** Hard-fail CI merge gates **MUST** pin an immutable RFC release tag or commit SHA (e.g., `--ref v2.6`). Evaluating a floating branch (`main` / `master`) **MUST** run in advisory `--warn-only` mode (unless explicitly overridden for temporary migration testing) so upstream edits never break unrelated PRs mid-flight.
* **Deterministic Gate Boundary (`MUST` — mitigates FM-2):** Every Tier 1 (`MUST`) hard-fail rule and numeric fail threshold (`--fail-under`) **MUST** be computed strictly by deterministic engines (TypeScript AST checks, declarative regex/pattern rules, file-metric ceilings, dependency-graph assertions). Optional LLM semantic rubric passes (`--ai-advisory`) **MUST** remain strictly advisory/non-blocking and fail-open on missing tokens or upstream API errors.
* **Changeset & Glob Scoping (`MUST` — mitigates FM-3):** PR compliance scoring **MUST** scope evaluation to files changed in the PR diff (`git diff --name-only <base>...HEAD`, with explicit `--all` opt-in for scheduled full-repo audits) and filter rules by each rule's `appliesTo` / `exclude` globs.
* **Injectable Spec Source & Offline Resilience (`MUST` / `SHOULD` — mitigates FM-4):** Compliance CLIs **MUST** accept an injectable RFC manifest source (`--rfc-source <path-or-url>` or `--rfc-repo <owner/repo> --ref <tag>`, with environment-variable overrides) rather than hardcoding a single organization, using a documented default only when omitted. Runners **SHOULD** fall back cleanly to a bundled manifest snapshot when offline (with `--strict-remote` available in CI) and emit actionable reports containing exact `file:line`, RFC section link, `why`, and copy-paste remediation suggestions in Markdown PR comment and SARIF formats.
* **Spec-to-Manifest Parity Gate (`MUST` / `SHOULD` — mitigates FM-5):** Every active `rfcs/rfc-NNN/` specification directory **MUST** map at least one executable rule (`ast`, `file-metric`, `pattern`, or advisory `semantic`) in `rules/rfc-manifest.json`. Pull requests adding new normative `MUST`/`SHOULD` clauses to `rfcs/**/*.md` without updating `rules/rfc-manifest.json` **SHOULD** be blocked by CI (`.github/workflows/rfc-manifest-parity.yml`) unless explicitly justified as prose-only clarification (`[manifest-exempt: <reason>]`).

---
