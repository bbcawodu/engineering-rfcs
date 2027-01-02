# RFC-001 Examples & Counter-Examples: Readability, Layout & Delivery Gates

## RFC-001-BACKWARDS-COMPAT-ADDITIVE

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-must--should)

**Counter-Example (Bad):**
```ts
// Zombie deprecation: missing replacement, missing sunset bound, and still imported internally
/** @deprecated */
export const LEGACY_ROUTES = ['/home'] as const;

// Breaking v1 signature instead of additive optional parameter
export function formatPrice(cents: number, currency: string): string { return `${currency}${cents}`; }
```

**Example (Good):**
```ts
// 1. Additive-in-place: optional parameter avoids deprecation altogether
export function formatPrice(cents: number, opts: { currency?: string } = {}): string {
  return `${opts.currency ?? 'USD'}${cents}`;
}

// 2. External shim with replacement + finite sunset bound (zero in-repo non-test callers)
/** @deprecated Use CANONICAL_ROUTES instead. sunset: v2.0.0 */
export const LEGACY_ROUTES = ['/home'] as const;
```

## RFC-001-SEMANTIC-READABILITY

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md)

**Counter-Example (Bad):**
```ts
export function run(x: number) { const a = x * 2; const b = a + 1; return b; }
```

**Example (Good):**
```ts
/** Computes doubled offset value for schedule ticks. */
export const computeTickOffset = (ticks: number): number => {
  const scaled = ticks * 2;
  return scaled + 1;
};
```

## RFC-001-NO-COVERAGE-AUTOUPDATE

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```json
{ "coverage": { "thresholds": { "autoUpdate": true, "lines": 80 } } }
```

**Example (Good):**
```json
{ "coverage": { "thresholds": { "autoUpdate": false, "lines": 85 } } }
```

## RFC-001-PROBLEM-FIRST-DOCS

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-HIGH-SIGNAL-DOCS`](#rfc-001-high-signal-docs)

**Counter-Example (Bad):**
```md
We built a DAG-driven FSM reconciler using idempotent CAS mutations.
```

**Example (Good):**
```md
**Problem:** Stale status labels drift from closed issues. **Solution:** A state machine (FSM: finite state machine) syncs labels on each event.
```

## RFC-001-PEDAGOGICAL-BOUNDARY-PROOF

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-HIGH-SIGNAL-DOCS`](#rfc-001-high-signal-docs)

**Counter-Example (Bad):**
```md
Start the app, click Save, and everything works end-to-end.
```

**Example (Good):**
```md
1. Overview: `save()` -> `StoragePort`. 2. Boundary Proof: `StoragePort` unit test passes in isolation with an in-memory adapter.
```

## RFC-001-COLD-START-UX

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-HIGH-SIGNAL-DOCS`](#rfc-001-high-signal-docs)

**Counter-Example (Bad):**
```md
Configure 14 env vars in `.env.local` before running `npm start`.
```

**Example (Good):**
```md
Run `npm install && npm test` (zero secrets required); see Advanced Config for optional cloud flags.
```

## RFC-001-QUANTITATIVE-ADOPTION-CASE

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-HIGH-SIGNAL-DOCS`](#rfc-001-high-signal-docs)

**Counter-Example (Bad):**
```md
This refactor makes builds much faster and cleaner.
```

**Example (Good):**
```md
Incremental builds drop from 42s to 9s (-78%), saving ~3.5 engineer-hours/week across 12 PRs.
```

## RFC-001-UI-CRAFT-POLISH

> **Rule:** [RFC-001 (04b-ci-pipelines-and-scorecard.md)](../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#108-cinema-grade-ui-craft-adaptive-navigation--visual-polish-should--tier-2-soft-heuristic)

**Counter-Example (Bad):**
```css
.nav { display: flex; } /* Fixed 3-column grid overflows 320px viewports */
```

**Example (Good):**
```css
.nav { display: flex; flex-wrap: wrap; gap: var(--space-2); min-height: 44px; }
```

## RFC-001-TICKET-FIRST-MANDATORY

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-TICKET-AND-BOARD-HYGIENE`](#rfc-001-ticket-and-board-hygiene)

**Counter-Example (Bad):**
```text
PR title: "misc cleanup" (no linked issue), or `gh pr create --body "## Linked Issue\nCloses #142\n## Overview\n..."` with warn-only `check-pr`
```

**Example (Good):**
```text
Write `/tmp/pr-142.md` with `Closes #142` + required sections, run `gh pr create --body-file /tmp/pr-142.md`, and enforce `check-pr` with `mode: 'error'` (fail-closed).
```

## RFC-001-ONBOARDING-STACK-FRESHNESS

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-HIGH-SIGNAL-DOCS`](#rfc-001-high-signal-docs)

**Counter-Example (Bad):**
```md
Requires Node 16 and manual `cp .env.example .env` (stale since 2023).
```

**Example (Good):**
```md
Requires Node >=22.18 (`.nvmrc`); verified on clean clone `2026-12-01` with `npm ci && npm test`.
```

## RFC-001-EXPLICIT-DATA-CONTRACTS

> **Rule:** [RFC-001 (04b-ci-pipelines-and-scorecard.md)](../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1010-explicit-data-contracts-for-configurable-abstractions-should--tier-2-soft-heuristic-must-for-published-clis--configs)

**Counter-Example (Bad):**
```ts
export function init(opts: Record<string, unknown>) { /* undocumented keys */ }
```

**Example (Good):**
```ts
export interface InitOptions { readonly timeoutMs: number; readonly retries: number; }
export const init = (opts: InitOptions): void => { /* ... */ };
```

## RFC-001-ECOSYSTEM-PROPAGATION-MATRIX

> **Rule:** [RFC-001 (04b-ci-pipelines-and-scorecard.md)](../rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1011-six-class-ecosystem-propagation-matrix-should--tier-2-soft-heuristic)

**Counter-Example (Bad):**
```md
Updated `@org/core` schema; downstream consumers will catch up later.
```

**Example (Good):**
```md
Propagation Matrix: (1) Schema: updated (2) SDK: bumped (3) CLI: synced (4) Docs: updated (5) Tests: green (6) Release: queued.
```

## RFC-001-POST-DEPLOY-REGRESSION

> **Rule:** [RFC-001 (04c-post-deploy-and-delivery-fsm.md)](../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)

**Counter-Example (Bad):**
```text
Merged to main; skipped live-origin smoke check after deploy.
```

**Example (Good):**
```text
Main CI green -> deployed to staging -> live-origin `/health` & smoke suite passed (200 OK).
```

## RFC-001-DELIVERY-LIFECYCLE-FSM

> **Rule:** [RFC-001 (04c-post-deploy-and-delivery-fsm.md)](../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)

**Counter-Example (Bad):**
```yaml
- name: Report Ready for Review immediately after local tests while remote CI is still running
  run: echo "PR status Ready for Review (delivery:ready-for-review)"
- name: PR ticket-delivery (blocks code PRs on transient tracker API outages)
  run: build-once-gov ticket-delivery --event pr
- name: Scheduled drift-audit (hides broken credentials in self-healing backstop)
  continue-on-error: true
  run: build-once-gov drift-audit
```

**Example (Good):**
```yaml
- name: Notify PR Opened · Local Verified · Remote CI Running (delivery:pr-checks-running)
  run: build-once-gov ticket-delivery --state delivery:pr-checks-running
- name: Notify Ready for Review · Remote CI Green & Mergeable only when all checks pass & CLEAN
  if: needs.ci.result == 'success' && github.event.pull_request.mergeable_state == 'clean'
  run: build-once-gov ticket-delivery --state delivery:ready-for-review
- name: Layer 1 - PR policy validation (fail-closed, re-runs on pull_request edited)
  run: build-once-gov check-changeset
- name: Layer 2 - PR ticket-delivery & parent-rollup (fail-open + ::warning:: + $GITHUB_STEP_SUMMARY)
  continue-on-error: true
  run: build-once-gov ticket-delivery --warn-on-error && build-once-gov parent-rollup --warn-on-error
- name: Layer 3 - Scheduled reconciliation backstop (fail-closed: drift-audit, delivery-status-sync, priority-score-sync, board-upsert)
  run: build-once-gov drift-audit && build-once-gov delivery-status-sync
```

## RFC-001-DOC-WORD-BUDGET

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#151-atomic-markdown-file-word-budget-should)

**Counter-Example (Bad):**
```text
docs/architecture.md: 4,200 words (exceeds 3,500 hard cap)
```

**Example (Good):**
```text
docs/architecture.md: 1,450 words; deep-dive split into docs/storage-engine.md (1,100 words).
```

## RFC-001-PR-DIFF-BUDGET

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#152-atomic-pull-request-diff-budget-should)

**Counter-Example (Bad):**
```text
PR #88: +1,120 / -340 lines across 24 unrelated files
```

**Example (Good):**
```text
PR #88: +240 / -65 lines (305 total <= 400 soft budget) scoped to one atomic ticket.
```

## RFC-001-CHANGESET-HUMAN-READABILITY

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#1521-human-readability-priority-in-changesets-should)

**Counter-Example (Bad):**
```md
fixed stuff and updated files
```

**Example (Good):**
```md
Fix: reject expired tokens in `verifySession()` before cache lookup; adds regression test.
```

## RFC-001-LOSSLESS-MODULAR-DECOMPOSITION

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#153-lossless-modular-decomposition-over-semantic-truncation-should)

**Counter-Example (Bad):**
```md
Deleted the failure-modes table to fit under 1,750 words.
```

**Example (Good):**
```md
Moved failure modes to `02-failure-modes.md` and linked it from `01-overview.md` with zero lost invariants.
```

## RFC-001-DELIVERY-BOARD-STATUS-PARITY

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-TICKET-AND-BOARD-HYGIENE`](#rfc-001-ticket-and-board-hygiene)

**Counter-Example (Bad):**
```text
Issue #55 closed, but ProjectV2 Status column still says "In Progress".
```

**Example (Good):**
```text
Reconciler syncs Issue #55 `closed` + `delivery:done` -> ProjectV2 Status = "Done".
```

## RFC-001-PRIORITY-SCORE-DEFAULT-ORDER

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-TICKET-AND-BOARD-HYGIENE`](#rfc-001-ticket-and-board-hygiene)

**Counter-Example (Bad):**
```text
Backlog sorted alphabetically by title; effort and ROI omitted.
```

**Example (Good):**
```text
Backlog sorted by `Priority Score = ROI / effort_days` (e.g., `8 / 1.5 = 5.33`), with context-fit note if overridden.
```

## RFC-001-ATOMIC-TASK-EFFORT-CAP

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#155-atomic-task-engineering-day-soft-cap-should--rfc-001-atomic-task-effort-cap)

**Counter-Example (Bad):**
```text
Ticket #90: 8 story points, 5 repos, 14 acceptance criteria.
```

**Example (Good):**
```text
Ticket #90a: 2 story points, 1 repo, 4 acceptance criteria (<= 3 pts, <= 2 repos, <= 8 ACs).
```

## RFC-001-WORKFLOW-STAGE-DAG

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#1041-dependency-ordered-fail-closed-workflow-stage-dags-must--rfc-001-workflow-stage-dag)

**Counter-Example (Bad):**
```yaml
jobs:
  deploy: { runs-on: ubuntu-latest } # missing `needs: [test, lint]`
```

**Example (Good):**
```yaml
jobs:
  deploy: { needs: [lint, test], if: success() }
```

## RFC-001-NO-SIBLING-REPO-PATHS

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#78-no-hardcoded-sibling-repository-paths--package-resolved-clis-must)

**Counter-Example (Bad):**
```ts
import { helper } from '../../../other-repo/src/helper.ts';
```

**Example (Good):**
```ts
import { helper } from '@org/shared-core/helper';
```

## RFC-001-DIRECTORY-LANDING-README

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#156-curated-directory-landing-readmes-should--rfc-001-directory-landing-readme)

**Counter-Example (Bad):**
```text
docs/guides/ (10 markdown files, no README.md index)
```

**Example (Good):**
```text
docs/guides/README.md (concise 15-line table of contents linking each guide)
```

## RFC-001-LIVING-PACKAGE-DOCS-SYNC

> **Rule:** [RFC-001 (06-atomic-doc-and-pr-budgets.md)](../rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#157-living-package--site-docs-sync-should--rfc-001-living-package-docs-sync)

**Counter-Example (Bad):**
```md
README documents `createClient()` which was renamed to `openClient()` in v2.
```

**Example (Good):**
```md
README examples match `package.json` `exports` (`openClient()`) and pass doc-link check.
```

## RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-RUNTIME-ENGINE-HYGIENE`](#rfc-001-runtime-engine-hygiene)

**Counter-Example (Bad):**
```json
{ "engines": { "node": ">=14" } }
```

**Example (Good):**
```json
{ "engines": { "node": ">=22.18.0" }, "devEngines": { "runtime": { "name": "node", "version": ">=22.18.0" } } }
```

## RFC-001-COLOCATED-UNIT-TESTS

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-GRANULAR-COLOCATED-UNIT-TESTS`](#rfc-001-granular-colocated-unit-tests)

**Counter-Example (Bad):**
```text
tests/unit/parser.test.ts (unit test separated from src/parser.ts)
```

**Example (Good):**
```text
src/__tests__/parser.test.ts (unit) and tests/e2e/checkout.spec.ts (E2E)
```

## RFC-001-DOMAIN-TYPE-MODULES

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#feature--domain-level-type-modules-typests--types-should-leaf-purity--mutual-exclusion-must--rfc-001-domain-type-modules)

**Counter-Example (Bad):**
```ts
// types.ts imports runtime service creating a cycle
import { BillingService } from './billingService.ts';
```

**Example (Good):**
```ts
// types.ts is leaf-only (zero runtime imports)
export interface Invoice { readonly id: string; readonly totalCents: number; }
```

## RFC-001-GRANULAR-COLOCATED-UNIT-TESTS

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#101-co-located-unit-tests-sut-convention--expressive-behavioral-grammar-must--should)

**Counter-Example (Bad):**
```text
src/a.ts, src/b.ts -> src/__tests__/all.test.ts (monolithic test file)
```

**Example (Good):**
```text
src/a.ts -> src/__tests__/a.test.ts; src/b.ts -> src/__tests__/b.test.ts
```

## RFC-001-COVERAGE-SCOPE-COMPLETENESS

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```json
{ "coverage": { "include": ["src/core/**"] } }
```

**Example (Good):**
```json
{ "coverage": { "include": ["src/core/**", "src/adapters/**"] } }
```

## RFC-001-SUBPATH-ABSOLUTE-IMPORTS

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-GRANULAR-SUBPATH-IMPORTS`](#rfc-001-granular-subpath-imports)

**Counter-Example (Bad):**
```ts
import { hash } from '../../../shared/crypto.ts';
```

**Example (Good):**
```ts
import { hash } from '#shared/crypto';
```

## RFC-001-ASSIGN-AT-WORK-START

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```text
Backlog issue #101 created pre-assigned to @dev before sprint triage.
```

**Example (Good):**
```text
Issue #101 created unassigned; assigned to @dev when implementation branch starts.
```

## RFC-001-SPA-SRC-TOPOLOGY

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#711-browser-spa-application-src-topology)

**Counter-Example (Bad):**
```text
src/components/UserProfilePageAndApiAndStore.ts
```

**Example (Good):**
```text
src/features/profile/ (index.ts, model.ts, ui.ts) + src/app/ + src/routes/ + src/shared/
```

## RFC-001-SPA-LAYER-BOUNDARIES

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#711-browser-spa-application-src-topology)

**Counter-Example (Bad):**
```ts
// src/shared/format.ts imports from src/features/cart/
import { cartState } from '../../features/cart/index.ts';
```

**Example (Good):**
```ts
// One-way: app -> routes -> features -> components -> shared
import { formatCents } from '#shared/format';
```

## RFC-001-GRANULAR-SUBPATH-IMPORTS

> **Rule:** [RFC-001 (03-readability-and-conventions.md)](../rfcs/rfc-001/03-readability-and-conventions.md#76-module-import-specifier-policy-must--should)

**Counter-Example (Bad):**
```ts
import * as utils from '@org/kit';
```

**Example (Good):**
```ts
import type { UserId } from '@org/kit/types';
import { parseId } from '@org/kit/ids';
```

## RFC-001-CLEAN-NPM-TARBALL

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#45-explicit-package-boundaries-barrel-elimination--clean-tarball-hygiene-must)

**Counter-Example (Bad):**
```json
{ "name": "@org/pkg" }
```

**Example (Good):**
```json
{ "name": "@org/pkg", "files": ["dist/**"], "publishConfig": { "exports": { ".": "./dist/index.js" } } }
```

## RFC-001-PREFER-ARROW-FUNCTIONS

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#54-arrow-first-functions-explicit-structural-exceptions--continuous-filter-domain-should--rfc-001-prefer-arrow-functions)

**Counter-Example (Bad):**
```ts
export function double(n: number): number { return n * 2; }
```

**Example (Good):**
```ts
export const double = (n: number): number => n * 2;
```

## RFC-001-DETERMINISTIC-MODULE-PLACEMENT

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#46-deterministic-module--package-placement-protocol-must--should)

**Counter-Example (Bad):**
```text
src/utils/misc.ts (mixes Node fs CLI helpers with browser DOM formatters)
```

**Example (Good):**
```text
src/cli/readConfig.ts (Node) and src/browser/formatLabel.ts (Browser)
```

## RFC-001-PLACEMENT-COHESION

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-DETERMINISTIC-MODULE-PLACEMENT`](#rfc-001-deterministic-module-placement)

**Counter-Example (Bad):**
```ts
// src/prod/entry.ts imports dev-only fixture generator
import { seedFixtures } from '../dev/fixtures.ts';
```

**Example (Good):**
```ts
// Dev fixtures stay in dev/test roots; prod entry has zero dev-module edges
export const bootApp = (): void => { /* prod-only */ };
```

## RFC-001-RUNTIME-ENGINE-HYGIENE

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#49-build--runtime-engine-selection-guide--3-class-policy-must--should)

**Counter-Example (Bad):**
```text
.nvmrc says 20, package.json says >=18, CI tests only Node 22.
```

**Example (Good):**
```text
.nvmrc = 22.18.0, package.json engines.node = >=22.18.0, CI matrix tests floor (22.18.0) + latest.
```

## RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND

> **Retired Alias (v2.75):** Consolidated into [`RFC-001-RUNTIME-ENGINE-HYGIENE`](#rfc-001-runtime-engine-hygiene)

**Counter-Example (Bad):**
```json
{ "engines": { "node": ">=20 <23" } }
```

**Example (Good):**
```json
{ "engines": { "node": ">=22.18.0" } }
```

## RFC-001-BUG-REGRESSION-TEST

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```text
Bug #77 fixed in code; no test added that fails without the patch.
```

**Example (Good):**
```text
Bug #77 AC: regression test `handles empty array` fails on base commit and passes after fix.
```

## RFC-001-SHARED-CORE-HARNESS-FIRST

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#410-shared-core--isolated-harness-first---consumer-fan-out-should--rfc-001-shared-core-harness-first)

**Counter-Example (Bad):**
```text
Copy-pasted retry logic directly into 3 consumer apps.
```

**Example (Good):**
```text
Authored `retryWithBackoff` in `@org/core`, verified in isolated harness, then consumed by all 3 apps.
```

## RFC-001-REAL-API-TEST-FIDELITY

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#103b-real-api--webidl-test-fidelity-must--rfc-001-real-api-test-fidelity)

**Counter-Example (Bad):**
```ts
// Unit test mocks window.ResizeObserver with a stub; no browser smoke test exists.
```

**Example (Good):**
```ts
// Unit test uses stub + Playwright smoke test verifies real browser ResizeObserver behavior.
```

## RFC-001-WORKSPACE-DEP-AND-DIR-HYGIENE

> **Rule:** [RFC-001 (01-architecture-and-isolation.md)](../rfcs/rfc-001/01-architecture-and-isolation.md#413-workspace-dependency--directory-hygiene-must--rfc-001-workspace-dep-and-dir-hygiene)

**Counter-Example (Bad):**
```text
packages/ghost-lib/src/index.ts (no package.json; imported via relative path)
```

**Example (Good):**
```text
packages/core/package.json declared in workspace and listed in consumer `dependencies`.
```

## RFC-001-HIGH-SIGNAL-DOCS

> **Rule:** [RFC-001 (README.md)](../rfcs/rfc-001/README.md)

**Counter-Example (Bad):**
```text
Start README with raw class internals, omit Before/After $/hr comparisons, and leave old Node 18 instructions after bumping to Node 22.
```

**Example (Good):**
```text
Lead with the concrete failure mode, include populated 30s cold-start defaults, Before-vs-After $/eng-hr table, boundary probes, and synced OIDC/App onboarding docs.
```

## RFC-001-TICKET-AND-BOARD-HYGIENE

> **Rule:** [RFC-001 (04-testing-and-merge-gates.md)](../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)

**Counter-Example (Bad):**
```text
Open a feature PR with `chore:no-ticket`, drag the Kanban column manually to Done, and invent a Priority Score without ROI/effort inputs.
```

**Example (Good):**
```text
Claim #192 -> open PR with `Closes #192` -> run `reconcile-ticket-status` and `reconcile-priority-score` (ROI / effort-days) from canonical `delivery:*` labels.
```

## RFC-001-NAMING-GRAMMAR

> **Rule:** [RFC-001 (§7.2)](../rfcs/rfc-001/03-readability-and-conventions.md#72-naming-grammar-must-for-boundaries-should-for-internal-helpers)

**Counter-Example (Bad):**
```ts
// Ambiguous boundary names that hide return type and role
export const checkTizen = () => Boolean(window.tizen);
export const deviceData = (s: RootState) => s.device.context;
```

**Example (Good):**
```ts
// Canonical verb prefixes: getIs* / is* predicates, select* selectors, create* factories
export const getIsTizen = (): boolean => Boolean(window.tizen);
export const selectDeviceContext = (s: RootState): DeviceContext => s.device.context;
```

## RFC-001-TRI-STATE-ASYNC

> **Rule:** [RFC-001 (§8.1)](../rfcs/rfc-001/03-readability-and-conventions.md#81-tri-state-async-modeling-must)

**Counter-Example (Bad):**
```ts
// Collapses loading/unknown (`undefined`) into `false`, flashing wrong paywall state
const withAds = Boolean(!account?.isPremium);
```

**Example (Good):**
```ts
// Distinguishes `undefined` (loading), `null` (failed), and concrete boolean/array
const withAds: boolean | undefined = account ? !account.isPremium : undefined;
```

## RFC-001-SELF-HEALING-BOUNDARIES

> **Rule:** [RFC-001 (§8.4)](../rfcs/rfc-001/03-readability-and-conventions.md#84-self-healing-boundaries-corruption-quarantine--partial-failure-fan-out-must)

**Counter-Example (Bad):**
```ts
// First malformed item crashes the entire catalog rail
return payload.items.map((item) => item.stream.url.trim());
```

**Example (Good):**
```ts
// Quarantine malformed items, log structured diagnostic, and guard iterables
const items = Array.isArray(payload.items) ? payload.items : [];
return items.filter((item) => Boolean(item?.stream?.url));
```

## RFC-001-FIXTURE-FACTORIES

> **Rule:** [RFC-001 (§10.2)](../rfcs/rfc-001/04-testing-and-merge-gates.md#102-composable-fixture-factory-contract-must)

**Counter-Example (Bad):**
```ts
// Raw 30-field object literal duplicated in every test file
const ctx = { id: '1', isTTSEnabled: false, manufacturer: 'Test', /* ...27 more fields */ };
```

**Example (Good):**
```ts
// Composable mockFactory<T> builder: override only the 1–2 fields under test
const ctx = mockDeviceContext({ isTTSEnabled: true });
```

## RFC-001-FIVE-TIER-ERROR-TAXONOMY

> **Rule:** [RFC-001 (§8.3)](../rfcs/rfc-001/03-readability-and-conventions.md#83-five-tier-structured-client-error-taxonomy-must)

**Counter-Example (Bad):**
```ts
// Untyped error hides business restriction inside technical crash telemetry
throw new Error('Subscription required to play stream');
```

**Example (Good):**
```ts
// Five-tier classification separates BEX-* business rules from technical crashes
errorManager.report({
  category: ErrorCategories.VIDEO_PLAYER,
  serviceCode: ErrorCodesService.PS,
  appCode: AppErrorCodes.PLAY_STREAM_ERROR,
  businessCode: BusinessRestrictionErrorCodes.BEX_PREMIUM_REQUIRED,
  routePrefix: ErrorPrefixes.PL,
});
```

## RFC-001-FOUR-QUADRANT-TEST-MATRIX

> **Rule:** [RFC-001 (§10.3)](../rfcs/rfc-001/04-testing-and-merge-gates.md#103-four-quadrant-behavioral-matrix--three-tier-test-pyramid-must)

**Counter-Example (Bad):**
```ts
// Only tests happy path; ignores boundary permutations, retries, and isolation
it('loads profile', async () => { expect(await loadProfile('u1')).toBeDefined(); });
```

**Example (Good):**
```ts
it('handles nominal, invalid config, 429 no-retry, and token-reuse isolation', async () => {
  expect(() => createProfileClient({} as never)).toThrow(TypeError);
  await expect(loadProfile('u1')).resolves.toMatchObject({ id: 'u1' });
  await expect(loadProfile('rate-limited')).rejects.toMatchObject({ status: 429, retried: false });
  await expect(loadProfile('revoked-family')).rejects.toMatchObject({ code: 'TOKEN_REUSE_REVOKED' });
});
```

## RFC-001-REGEX-CONSTANTS-AND-STATELESS-FLAGS

> **Rule:** [RFC-001 (§7.12)](../rfcs/rfc-001/03-readability-and-conventions.md#712-regex-constants--stateless-flags-should--must--rfc-001-regex-constants-and-stateless-flags)

**Counter-Example (Bad):**
```ts
// Module-level /g regex mutates lastIndex across .test() calls (alternating true/false bug),
// and repeated domain regexes are re-allocated inside hot loops.
const BEARER_TOKEN_RE = /^Bearer\s+([A-Za-z0-9._-]+)$/g;

export const hasBearer = (header: string): boolean => BEARER_TOKEN_RE.test(header);
export const parseCodec = (mime: string): boolean => /codecs="([^"]+)"/.test(mime) && /codecs="([^"]+)"/.exec(mime) !== null;
```

**Example (Good):**
```ts
// Stateless module-level constants for repeated/non-trivial domain regexes;
// use matchAll() or local RegExp when global iteration is needed; keep trivial splits inline.
const BEARER_TOKEN_RE = /^Bearer\s+([A-Za-z0-9._-]+)$/;
const CODEC_PARAM_RE = /codecs="([^"]+)"/;
const TAG_GLOBAL_RE = /#[a-z0-9_-]+/gi;

export const hasBearer = (header: string): boolean => BEARER_TOKEN_RE.test(header);
export const extractCodec = (mime: string): string | undefined => CODEC_PARAM_RE.exec(mime)?.[1];
export const extractTags = (text: string): string[] => Array.from(text.matchAll(TAG_GLOBAL_RE), (m) => m[0]);
export const splitWords = (raw: string): string[] => raw.trim().split(/\s+/);
```
