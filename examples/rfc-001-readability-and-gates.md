# RFC-001 Examples & Counter-Examples: Readability, Layout & Delivery Gates

## RFC-001-BACKWARDS-COMPAT-ADDITIVE

**Counter-Example (Bad):**
```ts
// Breaking v1 signature without deprecation window
export function formatPrice(cents: number, currency: string): string { return `${currency}${cents}`; }
```

**Example (Good):**
```ts
/** @deprecated Use options object; positional currency removed in v2. */
export function formatPrice(cents: number, opts: { currency?: string } = {}): string { return `${opts.currency ?? 'USD'}${cents}`; }
```

## RFC-001-SEMANTIC-READABILITY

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

**Counter-Example (Bad):**
```json
{ "coverage": { "thresholds": { "autoUpdate": true, "lines": 80 } } }
```

**Example (Good):**
```json
{ "coverage": { "thresholds": { "autoUpdate": false, "lines": 85 } } }
```

## RFC-001-PROBLEM-FIRST-DOCS

**Counter-Example (Bad):**
```md
We built a DAG-driven FSM reconciler using idempotent CAS mutations.
```

**Example (Good):**
```md
**Problem:** Stale status labels drift from closed issues. **Solution:** A state machine (FSM: finite state machine) syncs labels on each event.
```

## RFC-001-PEDAGOGICAL-BOUNDARY-PROOF

**Counter-Example (Bad):**
```md
Start the app, click Save, and everything works end-to-end.
```

**Example (Good):**
```md
1. Overview: `save()` -> `StoragePort`. 2. Boundary Proof: `StoragePort` unit test passes in isolation with an in-memory adapter.
```

## RFC-001-COLD-START-UX

**Counter-Example (Bad):**
```md
Configure 14 env vars in `.env.local` before running `npm start`.
```

**Example (Good):**
```md
Run `npm install && npm test` (zero secrets required); see Advanced Config for optional cloud flags.
```

## RFC-001-QUANTITATIVE-ADOPTION-CASE

**Counter-Example (Bad):**
```md
This refactor makes builds much faster and cleaner.
```

**Example (Good):**
```md
Incremental builds drop from 42s to 9s (-78%), saving ~3.5 engineer-hours/week across 12 PRs.
```

## RFC-001-UI-CRAFT-POLISH

**Counter-Example (Bad):**
```css
.nav { display: flex; } /* Fixed 3-column grid overflows 320px viewports */
```

**Example (Good):**
```css
.nav { display: flex; flex-wrap: wrap; gap: var(--space-2); min-height: 44px; }
```

## RFC-001-TICKET-FIRST-MANDATORY

**Counter-Example (Bad):**
```text
PR title: "misc cleanup" (no linked issue)
```

**Example (Good):**
```text
PR body: "Closes #142 — enforce bounded diff check in CI"
```

## RFC-001-ONBOARDING-STACK-FRESHNESS

**Counter-Example (Bad):**
```md
Requires Node 16 and manual `cp .env.example .env` (stale since 2023).
```

**Example (Good):**
```md
Requires Node >=22.18 (`.nvmrc`); verified on clean clone `2026-12-01` with `npm ci && npm test`.
```

## RFC-001-EXPLICIT-DATA-CONTRACTS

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

**Counter-Example (Bad):**
```md
Updated `@org/core` schema; downstream consumers will catch up later.
```

**Example (Good):**
```md
Propagation Matrix: (1) Schema: updated (2) SDK: bumped (3) CLI: synced (4) Docs: updated (5) Tests: green (6) Release: queued.
```

## RFC-001-POST-DEPLOY-REGRESSION

**Counter-Example (Bad):**
```text
Merged to main; skipped live-origin smoke check after deploy.
```

**Example (Good):**
```text
Main CI green -> deployed to staging -> live-origin `/health` & smoke suite passed (200 OK).
```

## RFC-001-DELIVERY-LIFECYCLE-FSM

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

**Counter-Example (Bad):**
```text
docs/architecture.md: 4,200 words (exceeds 3,500 hard cap)
```

**Example (Good):**
```text
docs/architecture.md: 1,450 words; deep-dive split into docs/storage-engine.md (1,100 words).
```

## RFC-001-PR-DIFF-BUDGET

**Counter-Example (Bad):**
```text
PR #88: +1,120 / -340 lines across 24 unrelated files
```

**Example (Good):**
```text
PR #88: +240 / -65 lines (305 total <= 400 soft budget) scoped to one atomic ticket.
```

## RFC-001-CHANGESET-HUMAN-READABILITY

**Counter-Example (Bad):**
```md
fixed stuff and updated files
```

**Example (Good):**
```md
Fix: reject expired tokens in `verifySession()` before cache lookup; adds regression test.
```

## RFC-001-LOSSLESS-MODULAR-DECOMPOSITION

**Counter-Example (Bad):**
```md
Deleted the failure-modes table to fit under 1,750 words.
```

**Example (Good):**
```md
Moved failure modes to `02-failure-modes.md` and linked it from `01-overview.md` with zero lost invariants.
```

## RFC-001-DELIVERY-BOARD-STATUS-PARITY

**Counter-Example (Bad):**
```text
Issue #55 closed, but ProjectV2 Status column still says "In Progress".
```

**Example (Good):**
```text
Reconciler syncs Issue #55 `closed` + `delivery:done` -> ProjectV2 Status = "Done".
```

## RFC-001-PRIORITY-SCORE-DEFAULT-ORDER

**Counter-Example (Bad):**
```text
Backlog sorted alphabetically by title; effort and ROI omitted.
```

**Example (Good):**
```text
Backlog sorted by `Priority Score = ROI / effort_days` (e.g., `8 / 1.5 = 5.33`), with context-fit note if overridden.
```

## RFC-001-ATOMIC-TASK-EFFORT-CAP

**Counter-Example (Bad):**
```text
Ticket #90: 8 story points, 5 repos, 14 acceptance criteria.
```

**Example (Good):**
```text
Ticket #90a: 2 story points, 1 repo, 4 acceptance criteria (<= 3 pts, <= 2 repos, <= 8 ACs).
```

## RFC-001-WORKFLOW-STAGE-DAG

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

**Counter-Example (Bad):**
```ts
import { helper } from '../../../other-repo/src/helper.ts';
```

**Example (Good):**
```ts
import { helper } from '@org/shared-core/helper';
```

## RFC-001-DIRECTORY-LANDING-README

**Counter-Example (Bad):**
```text
docs/guides/ (10 markdown files, no README.md index)
```

**Example (Good):**
```text
docs/guides/README.md (concise 15-line table of contents linking each guide)
```

## RFC-001-LIVING-PACKAGE-DOCS-SYNC

**Counter-Example (Bad):**
```md
README documents `createClient()` which was renamed to `openClient()` in v2.
```

**Example (Good):**
```md
README examples match `package.json` `exports` (`openClient()`) and pass doc-link check.
```

## RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST

**Counter-Example (Bad):**
```json
{ "engines": { "node": ">=14" } }
```

**Example (Good):**
```json
{ "engines": { "node": ">=22.18.0" }, "devEngines": { "runtime": { "name": "node", "version": ">=22.18.0" } } }
```

## RFC-001-COLOCATED-UNIT-TESTS

**Counter-Example (Bad):**
```text
tests/unit/parser.test.ts (unit test separated from src/parser.ts)
```

**Example (Good):**
```text
src/__tests__/parser.test.ts (unit) and tests/e2e/checkout.spec.ts (E2E)
```

## RFC-001-DOMAIN-TYPE-MODULES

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

**Counter-Example (Bad):**
```text
src/a.ts, src/b.ts -> src/__tests__/all.test.ts (monolithic test file)
```

**Example (Good):**
```text
src/a.ts -> src/__tests__/a.test.ts; src/b.ts -> src/__tests__/b.test.ts
```

## RFC-001-COVERAGE-SCOPE-COMPLETENESS

**Counter-Example (Bad):**
```json
{ "coverage": { "include": ["src/core/**"] } }
```

**Example (Good):**
```json
{ "coverage": { "include": ["src/core/**", "src/adapters/**"] } }
```

## RFC-001-SUBPATH-ABSOLUTE-IMPORTS

**Counter-Example (Bad):**
```ts
import { hash } from '../../../shared/crypto.ts';
```

**Example (Good):**
```ts
import { hash } from '#shared/crypto';
```

## RFC-001-ASSIGN-AT-WORK-START

**Counter-Example (Bad):**
```text
Backlog issue #101 created pre-assigned to @dev before sprint triage.
```

**Example (Good):**
```text
Issue #101 created unassigned; assigned to @dev when implementation branch starts.
```

## RFC-001-SPA-SRC-TOPOLOGY

**Counter-Example (Bad):**
```text
src/components/UserProfilePageAndApiAndStore.ts
```

**Example (Good):**
```text
src/features/profile/ (index.ts, model.ts, ui.ts) + src/app/ + src/routes/ + src/shared/
```

## RFC-001-SPA-LAYER-BOUNDARIES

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

**Counter-Example (Bad):**
```json
{ "name": "@org/pkg" }
```

**Example (Good):**
```json
{ "name": "@org/pkg", "files": ["dist/**"], "publishConfig": { "exports": { ".": "./dist/index.js" } } }
```

## RFC-001-PREFER-ARROW-FUNCTIONS

**Counter-Example (Bad):**
```ts
export function double(n: number): number { return n * 2; }
```

**Example (Good):**
```ts
export const double = (n: number): number => n * 2;
```

## RFC-001-DETERMINISTIC-MODULE-PLACEMENT

**Counter-Example (Bad):**
```text
src/utils/misc.ts (mixes Node fs CLI helpers with browser DOM formatters)
```

**Example (Good):**
```text
src/cli/readConfig.ts (Node) and src/browser/formatLabel.ts (Browser)
```

## RFC-001-PLACEMENT-COHESION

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

**Counter-Example (Bad):**
```text
.nvmrc says 20, package.json says >=18, CI tests only Node 22.
```

**Example (Good):**
```text
.nvmrc = 22.18.0, package.json engines.node = >=22.18.0, CI matrix tests floor (22.18.0) + latest.
```

## RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND

**Counter-Example (Bad):**
```json
{ "engines": { "node": ">=20 <23" } }
```

**Example (Good):**
```json
{ "engines": { "node": ">=22.18.0" } }
```

## RFC-001-BUG-REGRESSION-TEST

**Counter-Example (Bad):**
```text
Bug #77 fixed in code; no test added that fails without the patch.
```

**Example (Good):**
```text
Bug #77 AC: regression test `handles empty array` fails on base commit and passes after fix.
```

## RFC-001-SHARED-CORE-HARNESS-FIRST

**Counter-Example (Bad):**
```text
Copy-pasted retry logic directly into 3 consumer apps.
```

**Example (Good):**
```text
Authored `retryWithBackoff` in `@org/core`, verified in isolated harness, then consumed by all 3 apps.
```

## RFC-001-REAL-API-TEST-FIDELITY

**Counter-Example (Bad):**
```ts
// Unit test mocks window.ResizeObserver with a stub; no browser smoke test exists.
```

**Example (Good):**
```ts
// Unit test uses stub + Playwright smoke test verifies real browser ResizeObserver behavior.
```

## RFC-001-WORKSPACE-DEP-AND-DIR-HYGIENE

**Counter-Example (Bad):**
```text
packages/ghost-lib/src/index.ts (no package.json; imported via relative path)
```

**Example (Good):**
```text
packages/core/package.json declared in workspace and listed in consumer `dependencies`.
```


## RFC-001-HIGH-SIGNAL-DOCS

**Counter-Example (Bad):**
```text
Start README with raw class internals, omit Before/After $/hr comparisons, and leave old Node 18 instructions after bumping to Node 22.
```

**Example (Good):**
```text
Lead with the concrete failure mode, include populated 30s cold-start defaults, Before-vs-After $/eng-hr table, boundary probes, and synced OIDC/App onboarding docs.
```

## RFC-001-TICKET-AND-BOARD-HYGIENE

**Counter-Example (Bad):**
```text
Open a feature PR with `chore:no-ticket`, drag the Kanban column manually to Done, and invent a Priority Score without ROI/effort inputs.
```

**Example (Good):**
```text
Claim #192 -> open PR with `Closes #192` -> run `reconcile-ticket-status` and `reconcile-priority-score` (ROI / effort-days) from canonical `delivery:*` labels.
```
