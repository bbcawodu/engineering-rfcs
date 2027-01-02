<div align="center">

# Engineering RFCs — Release Changelog

**Versioned release history for pinned downstream CI manifest tags (`--ref v2.6` → `v2.7` → `v2.8` → `v2.9` → `v2.10` → `v2.11` → `v2.12` → `v2.13` → `v2.14` → `v2.15` → `v2.16` → `v2.17` → `v2.18` → `v2.19` → `v2.20` → `v2.21` → `v2.22` → `v2.23`).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Latest Manifest: v2.39](https://img.shields.io/badge/Manifest-v2.39%20(78%20Rules)-22c55e.svg)](#v239--persisted-merge-queuelocal-install-tail-gates--method-provenance-handoff-gates)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤖 RFC-004 →**](./rfcs/rfc-004/README.md) &nbsp;·&nbsp; [**🎯 RFC-005 →**](./rfcs/rfc-005/README.md) &nbsp;·&nbsp; [**🧰 Tech Stack Onboarding →**](./docs/TECH_STACK_ONBOARDING.md)

</div>

---

## `v2.91` — Goodhart Compression (`131 -> 113`), Basis Calibration, `§6.7.8`/`§6.10` Alignment & Coupled Error Registries (`#274`, `#276`, `#278`)

**Manifest:** `113` active rules (`38` `invariant` / `53` `org-recommended` / `22` `personal-preference`; `45` static mechanical / `24` hybrid / `44` semantic; `57` aliases; `lastAuditedVersion: v2.91`; schema `1.1`).

- **Goodhart Compression, Ratchet-Down & `basis` Calibration (`Closes #278`):** Executed `14` lossless rule consolidations (`131 -> 113` active rules, migrating all `18` folded rule IDs into `ruleAliases`: `39 -> 57` while preserving 100% of mechanical `astRule`/engine coverage), ratcheted `RFC-004-GOODHART-INVARIANT-AUDIT` `maxActiveRules` back down `135 -> 125` with `lastAuditedVersion: "v2.91"`, reconciled `RFC-001 §6.7.8` vs. `§6.10` (exempting standard DOM tags/events `'div'`, `'span'`, `'click'`, `'hidden'`, `'change'` and codifying the exact `LANGUAGE_PRIMITIVE` floor), and applied `30` epistemic `basis` reclassifications (`38` invariant / `53` org-recommended / `22` personal-preference; promoting `RFC-002-NO-FILE-LINK-DEPS` to `MUST`/`invariant`).

- **Added [`RFC-001-CLOSED-LITERAL-BOUNDARY` (`RFC-001 §6.10`, `MUST`, `hybrid`, `ast: audit-literals`)](./rfcs/rfc-001/02-backend-middleware-di.md#610-closed-world-literal--census-boundary-must--rfc-001-closed-literal-boundary):** Normatively specifies the 5 scattered runtime literal classes in precedence order (`PROTOCOL_TRANSPORT`, `UI_DOM_INTERACTION`, `UNTYPED_DISCRIMINANT_OR_KEY`, `MAGIC_NUMERIC_CONFIG`, `DIAGNOSTIC_LOG_MESSAGE`), 2 explicit closed-world boundary exemptions (`STRUCTURAL_OR_SSOT`, `LANGUAGE_PRIMITIVE`), and the `100.0%` zero-silent-drop AST literal accounting invariant ([`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-closed-literal-boundary), polyglot [`examples/*/rfc-001.md`](./examples/ts/rfc-001.md#rfc-001-closed-literal-boundary)).
- **Added [`RFC-001-COUPLED-ERROR-REGISTRIES` (`RFC-001 §6.9`, `MUST`, `hybrid`, `ast: coupled-error-registries`)](./rfcs/rfc-001/02-backend-middleware-di.md#69-coupled-domain-error-registries--derived-http-statuses-must--rfc-001-coupled-error-registries):** Requires domain `*ErrorCode*` frozen enum-objects to be coupled `1:1` to an exhaustive `Readonly<Record<ErrorCode, ErrorDescriptor>>` deriving `httpStatus` and `defaultMessage`, and forbids `DomainError` constructors/factories from accepting raw inline HTTP status codes at `throw` sites ([`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-coupled-error-registries), polyglot [`examples/*/rfc-001.md`](./examples/ts/rfc-001.md#rfc-001-coupled-error-registries)).
- **Strengthened [`RFC-001-TOTAL-COUPLED-REGISTRIES` (`RFC-001 §6.7`, `MUST`, `ast: total-coupled-registries`)](./rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries) & [`RFC-001 §7.10` (`RFC-001-EXHAUSTIVE-TYPED-REGISTRIES` alias)](./rfcs/rfc-001/03-readability-and-conventions.md#710-exhaustive-typed-registries-constant-maps--single-scheme-storage-keys-must--rfc-001-exhaustive-typed-registries):** Explicitly requires computed `[ENUM.KEY]` property keys in `Record<ClosedEnum, T>` lookup maps instead of bare string keys (`'force-update': ...`).

---

## `v2.90` — Regex Constants & Stateless Flags (`RFC-001 §7.12`) & Frozen `*_LABEL_KEY` Copy Catalogs (`RFC-005 §2b`) (`#272`)

**Manifest:** `129` active rules (`48` `invariant` / `65` `org-recommended` / `16` `personal-preference`; `53` static mechanical / `22` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-001-REGEX-CONSTANTS-AND-STATELESS-FLAGS` (`RFC-001 §7.12`, `MUST`, `hybrid`, `ast: no-stateful-global-regex`)](./rfcs/rfc-001/03-readability-and-conventions.md#712-regex-constants--stateless-flags-should--must--rfc-001-regex-constants-and-stateless-flags):** Recommends (`SHOULD`) hoisting repeated (`>= 2` call sites) or non-trivial domain regexes into named module-level constants (keeping trivial splits/trims inline), and bans (`MUST NOT`) module-level `/g` or `/y` regex constants in `.test()`/`.exec()` without an explicit `lastIndex = 0` reset or stateless `matchAll()` ([`examples/rfc-001-readability-and-gates.md`](./examples/rfc-001-readability-and-gates.md#rfc-001-regex-constants-and-stateless-flags), polyglot [`examples/*/rfc-001.md`](./examples/ts/rfc-001.md#rfc-001-regex-constants-and-stateless-flags)).
- **Strengthened [`RFC-005-TYPED-UI-COPY-CATALOGS` (`RFC-005 §2b`, `SHOULD`, `ast: no-inline-ui-copy`, `defaultMode: "warn"`)](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#29-typed-ui-copy-catalogs--tree-shakeable-i18n-keys-should--rfc-005-typed-ui-copy-catalogs):** Explicitly requires frozen `*_LABEL_KEY` enum objects (`/*#__PURE__*/ Object.freeze({ ... } as const)`) and computed `Readonly<Record<Key, string>>` catalog keys rather than bare `as const` string tuples ([`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-typed-ui-copy-catalogs)).

---

## `v2.88` — Canonical Config Defaults (`RFC-001 §6.7`) & Typed UI Copy Catalogs (`RFC-005 §2b`) (`#258`)

**Manifest:** `127` active rules (`47` `invariant` / `64` `org-recommended` / `16` `personal-preference`; `53` static mechanical / `21` hybrid / `53` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-001-CANONICAL-CONFIG-DEFAULTS` (`RFC-001 §6.7`, `SHOULD`, `ast: no-repeated-config-defaults`, `defaultMode: "warn"`)](./rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries):** Requires lifting domain/config default literals repeated across `>= 2` files into frozen `as const` canonical defaults objects, with an explicit anti-over-abstraction boundary excluding `-1, 0, 1, 2, 10, 100`, indices, bitmasks, and single-use local bounds ([`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-canonical-config-defaults)).
- **Added [`RFC-005-TYPED-UI-COPY-CATALOGS` (`RFC-005 §2b`, `SHOULD`, `ast: no-inline-ui-copy`, `defaultMode: "warn"`)](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#29-typed-ui-copy-catalogs--tree-shakeable-i18n-keys-should--rfc-005-typed-ui-copy-catalogs):** Organizes UI copy into per-domain `*_LABEL_KEY` frozen `as const` enum-objects, `Readonly<Record<Key, string>>` `DEFAULT_LABELS` catalogs, and `t?.(key) ?? DEFAULT_LABELS[key]` lookups, preserving per-domain tree-shaking for Smart TV bundles ([`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-typed-ui-copy-catalogs)).

---

## `v2.87` — L0 Literal/Object Lifting Criterion, Anti-Over-Abstraction Boundary & Bottom-Up AST Audit (`#242`)

**Manifest:** `125` active rules (`47` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `21` hybrid / `53` semantic; `39` aliases; schema `1.1`; active rule count unchanged).

- **Codified in [`RFC-001 §6.7`](./rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries), [`RFC-001 Checklist`](./rfcs/rfc-001/05-checklist-and-anti-patterns.md#client-architecture-plugins--isolation), [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #242`):**
  - **L0 Lifting Criterion (`>= 2` files / cross-boundary):** String discriminants repeated `>= 2` files or crossing module/network/DOM boundaries **MUST** lift into frozen `as const` L0 enum-objects paired with `createEnumGuard` / `createEnumParser`; duplicated `>= 2`-module config/dispatch objects or open `Record<string, ...>` maps **SHOULD** lift to closed-world `Record<ClosedEnum, ...>`.
  - **Anti-Over-Abstraction Boundary (`MUST NOT` lift):** Standard DOM/HTML/CSS tokens (`'div'`, `'click'`, `'hidden'`, `'change'`), one-off UI prose/labels, test-only mock strings, and pedagogical inline literals stay inline.
  - **Bottom-Up AST Audit:** Rank candidates via read-only TypeScript AST scan (`3,136` non-test `.ts`/`.tsx` files: `676` repeated discriminants, `1,449` open `Record<string, ...>`, `372` duplicated object signatures) and sweep bottom-up (`L0 contracts → L1 platform/shared → L2 apps`).

---

## `v2.89` — Map-Reduce Convergence & Uniform-Lens Verification (`#270`)

**Manifest:** `128` active rules (`47` `invariant` / `65` `org-recommended` / `16` `personal-preference`; `53` static mechanical / `21` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-006 §3.7` (`RFC-006-MAP-REDUCE-SWEEP-CONVERGENCE`, `MUST`, `semantic`)](./rfcs/rfc-006/03-cost-efficiency-model.md#37-map-reduce-convergence--uniform-lens-verification-must--rfc-006-map-reduce-sweep-convergence), [`examples/rfc-006.md`](./examples/rfc-006.md#rfc-006-map-reduce-sweep-convergence), polyglot [`examples/*/rfc-006.md`](./examples/ts/rfc-006.md#rfc-006-map-reduce-sweep-convergence), [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #270`):** Mandates that any parallelized/sharded migration (`Map_1..Map_k` over disjoint write sets) concludes with a whole-graph `Reduce` sweep across shard seams under an identical **Uniform-Lens Pin** (same pinned manifest, scanner/toolchain version, and `L0`/module context cohort across all shards) to eliminate `1+1` cross-shard seam duplicates, excluded pockets, and heterogeneous-lens drift.

---

## `v2.86` — Transitive Surface Impact Propagation, Mapped Regression Execution, Surface-Matched Visual Proof & `PM-017` (`#240`)

**Manifest:** `125` active rules (`47` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `21` hybrid / `53` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-005 §3.5` (`RFC-005-TRANSITIVE-SURFACE-IMPACT-AND-VISUAL-PROOF`, `MUST`, `hybrid`)](./rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md#35-transitive-surface-impact-propagation-mapped-regression-execution--surface-matched-visual-proof-must--rfc-005-transitive-surface-impact-and-visual-proof), [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-transitive-surface-impact-and-visual-proof), [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #240`):** Mandates reverse workspace dependency-graph propagation from changed packages/modules to all affected UI/runtime surfaces, execution of every regression suite registered for each transitively impacted surface before push/merge, hosted `https://` Before & After visual evidence covering each impacted surface (disallowing unverified text-only `"No visual change"` on direct surface rendering diffs without `0.00%` pixel-diff proof or explicit human exemption label), and local `check-changeset` parity across staged and unstaged working-tree diffs.
- **Authored [`PM-017`](./docs/post-mortems/PM-017-transitive-surface-impact-and-precommit-parity.md) (`#240`):** Documents `PR #447`'s local pre-commit `check-changeset` working-tree blindspot and transitive player-surface impact gap, and links it from [`docs/post-mortems/README.md`](./docs/post-mortems/README.md).

---

## `v2.85` — Additive-First Deprecation Contract, Zero Self-Consumption & `PM-016` (`#233`, `#234`)

**Manifest:** `124` active rules (`46` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `20` hybrid / `53` semantic; `39` aliases; schema `1.1`; active rule count unchanged).

- **Tightened [`RFC-001 §7.4` (`RFC-001-BACKWARDS-COMPAT-ADDITIVE`, `MUST`, `hybrid`)](./rfcs/rfc-001/03-readability-and-conventions.md#74-backwards-compatibility-additive-evolution--deprecation-discipline-must--should), [`examples/rfc-001-readability-and-gates.md`](./examples/rfc-001-readability-and-gates.md#rfc-001-backwards-compat-additive), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #233`):** Mandates additive-in-place evolution first, forbids in-repo non-test self-consumption of `@deprecated` exports (AST-enforced), and requires every external `@deprecated` shim to declare both a replacement (`Use <Replacement> instead`) and a finite sunset bound (`sunset: <semver|YYYY-MM-DD>` or `tracking: #<issue>`).
- **Authored [`PM-016`](./docs/post-mortems/PM-016-abstraction-tangling-and-zombie-deprecations.md) (`Closes #234`):** Documents five architectural failure modes surfaced in `openwebclient/packages/app-kit` — tested-but-unwired primitives, DOM phase bleed in `services()`, zombie `@deprecated` exports, hidden singleton double-wiring, and pre-`await` shell attribute mutations — and links it from [`docs/post-mortems/README.md`](./docs/post-mortems/README.md).

---

## `v2.84` — Reactive Closed-Loop Remote CI Settlement (`#235`)

**Manifest:** `124` active rules (`46` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `19` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-004 §4.12.1` (`RFC-004-REACTIVE-CI-SETTLEMENT`, `MUST`, `hybrid`)](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#4121-reactive-closed-loop-remote-ci-settlement-must--rfc-004-reactive-ci-settlement), [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-reactive-ci-settlement), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #235`):** Mandates attaching a reactive, zero-token closed-loop CI watcher (`build-once-gov watch-ci --fail-fast --repos ...`) after pushing a branch or opening/updating a PR to monitor exact-SHA required checks and `mergeable` state until settled, eliminating both dropped pending PRs and token-wasting static `sleep` polling.
- **Cross-Referenced Checklist & Doc Parity:** Added `RFC-004-REACTIVE-CI-SETTLEMENT` to [`rfcs/rfc-004/README.md`](./rfcs/rfc-004/README.md#6-binary-contributor--ai-agent-checklist) Section 6 Binary Checklist and synced manifest badges/counts to `v2.84` (`124` rules).

---

## `v2.83.1` — Option B Human Primary Checkout Read-Only Boundary (`#231`)

**Manifest:** `123` active rules (`45` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `18` hybrid / `54` semantic; `39` aliases; schema `1.1`; active rule count unchanged).

- **Folded into [`RFC-004 §4.8` (`RFC-004-WORKSTATION-TEARDOWN-HYGIENE`)](./rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene), [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-workstation-teardown-hygiene), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #231`):** Codifies **Option B (Human Primary Checkout Read-Only Boundary)** with zero new rule IDs: agents **MUST NOT** call `edit_file`, `write_file`, or mutating `git` subcommands (`checkout`, `switch`, `commit`, `reset`, `rebase`, `merge`, `clean`, `cherry-pick`, `stash`, `am`, `apply`, `rm`, `mv`, or non-`--ff-only` `pull`) inside primary human repository checkouts, and **MUST** execute all edits, builds, tests, installs, and commits inside a disjoint workspace root (`/tmp/agent-workspaces/<repo>/<slug>`, `/tmp/wt-*`, or harness-isolated `Workspace: "branch"`), while keeping read-only inspection (`status`/`diff`/`log`/`show`), `git fetch`, `git worktree`, `git pull --ff-only`, and explicit `npm install` allowed when requested.

---

## `v2.83` — Rule Basis Taxonomy (`invariant` | `org-recommended` | `personal-preference`) & Epistemic `evidenceRef` Gate (`#229`)

**Manifest:** `123` active rules (`45` `invariant` / `62` `org-recommended` / `16` `personal-preference`; `51` static mechanical / `18` hybrid / `54` semantic; `39` aliases; schema `1.1`; active rule count unchanged).

- **Closed-World `RULE_BASIS` Contract (`scripts/types.ts`, `scripts/manifestSchema.ts`, `scripts/index.ts`):** Added frozen `RULE_BASIS` enum-object (`INVARIANT: 'invariant'`, `ORG_RECOMMENDED: 'org-recommended'`, `PERSONAL_PREFERENCE: 'personal-preference'`), `RULE_BASES`, derived `RuleBasis` type, and `isRuleBasis` runtime guard. `validateManifestSchema` now requires valid `isRuleBasis(rule.basis)` on every active rule and non-empty `evidenceRef` on every `invariant` and `org-recommended` rule.
- **Full 123-Rule Classification & Documentation (`rules/rfc-manifest.json`, `README.md`, `docs/reference/rfc-manifest-and-engine-contract.md`):** Classified all `123` active rules with zero deletions/consolidations, attached concrete `PM-###` / spec / SLA `evidenceRef` citations to all `107` `invariant` + `org-recommended` rules, and documented the `brownfield` / `org-recommended` / `author-strict` preset mapping (`Closes #229`).

---

## `v2.82.1` — Capability-Projected Account Surface & Single-Action Stepped Modal Flow (`#227`)

**Manifest:** `123` active rules (`51` static mechanical / `18` hybrid / `54` semantic; `39` aliases; schema `1.1`; active rule count unchanged).

- **Folded into [`RFC-005 §2.5` (`RFC-005-GUIDED-ACCESSIBILITY`, `SHOULD`, `semantic`)](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#25-universal-cognitive-accessibility--interactive-guided-discovery-standard-should--tier-2-soft-heuristic), [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-guided-accessibility), and [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) (`Closes #227`):** Added **Capability-Projected Account Surface** (omitting multi-profile switchers for single-user sessions) and **Single-Action Stepped Modal Flow** (centered dismissible `aria-modal="true"`, strict forward gate blocking on step failure while preserving input, history-integrated Back `←` navigation, and behavioral E2E verification without pixel-diff lock-in).

---

## `v2.82` — Stage-2 Self-Hosting Fixed-Point, Acyclic Stratification & Generator Round-Trip Gate (`#218`)

**Manifest:** `123` active rules (`51` static mechanical / `18` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-004 §4.18` (`RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT`, `MUST`, `hybrid`)](./rfcs/rfc-004/04d-pre-push-parity-gate.md#418-acyclic-stratification-stage-2-self-hosting--generator-fixed-point-gate-must--rfc-004-stage2-self-hosting-fixed-point) & [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-stage2-self-hosting-fixed-point) (`Closes #218`):** Enforces acyclic `L0`/`L1`/`L2` stratification (`L0 -> stdlib`, `L1 -> L0`, `L2 -> L0/L1`), Stage-2 self-hosting dogfood verification (`Check_new(Source_new) = PASS`), and generator-validator round-trip fixed points (`Validate(Generate(x)) = PASS`).
- **Updated Polyglot Examples, Compiler Map & Plain-Language Docs:** Added `RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT` across [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json) and `examples/{ts,python,go,rust,java,lean}/rfc-004.md` (with Lean 4 modeling `Type 0 : Type 1` universe stratification + fixed-point proofs), plus plain-language explanations in [`docs/explanation/architecture-and-domain-model.md`](./docs/explanation/architecture-and-domain-model.md) and [`docs/reference/mechanical-vs-semantic-enforcement.md`](./docs/reference/mechanical-vs-semantic-enforcement.md).

---

## `v2.81` — Post-Wave Context & Governance Sync + PM-015 (`#220`)

**Manifest:** `122` active rules (`51` static mechanical / `17` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-004 §4.17` (`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`, `MUST`, `hybrid`)](./rfcs/rfc-004/04d-pre-push-parity-gate.md#417-post-wave-context-hub--governance-package-sync-must--rfc-004-post-wave-context-and-gov-sync) & [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-post-wave-context-and-gov-sync) (`Closes #220`):** Requires bumping the pinned RFC manifest and governance package in the context hub, re-running context sync + local install, and running `repo sync` immediately after a governance/RFC wave merges (and after Zone 1 package publish) so subsequent agents inherit new invariants on pass 1.
- **Authored [`PM-015`](./docs/post-mortems/PM-015-ouroboros-template-drift-and-stale-context-cascade.md):** Documents Ouroboros self-violation (`C_old` vs. Stage-2 `C_new`), generator-vs-validator contract drift (`PULL_REQUEST_TEMPLATE.md` vs. `operationalChecklistRules.ts`), and stale-context / stale-base cascades.
- **Updated Polyglot Examples & Compiler Map:** Added `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC` across [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json) and `examples/{ts,python,go,rust,java,lean}/rfc-004.md`.

---

## `v2.80` — Strict Closed-World State/Param Types & L0 Runtime Enum-Object Upsert (`#216`)

**Manifest:** `121` active rules (`51` static mechanical / `16` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-001 §4.21` (`RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES`, `MUST`, `hybrid`)](./rfcs/rfc-001/01-architecture-and-isolation.md#421-strict-closed-world-state--parameter-types-with-l0-runtime-enum-objects-must--rfc-001-strict-closed-param-and-state-types) & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-strict-closed-param-and-state-types) (`Closes #216`):** Forbids wide `string` on finite domain state/lifecycle fields and parameters (`status`, `state`, `phase`, `mode`, `playMethod`, `eventName`, `action`), forbids widened string unions (`'a' | 'b' | string`), forbids untyped `Record<string, unknown>` on exported domain parameters where concrete contracts exist, and codifies the **L0 Runtime Enum-Object & Guard Upsert Principle** requiring L0 contract packages to export tree-shakeable `/*#__PURE__*/ Object.freeze({...} as const)` enum-objects + `is<Domain>` runtime guards alongside union types.
- **Updated Polyglot Examples & Compiler Map:** Added `RFC-001-STRICT-CLOSED-PARAM-AND-STATE-TYPES` across [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json) and `examples/{ts,python,go,rust,java,lean}/rfc-001.md`.

---

## `v2.79` — Polyglot L0 Examples, Compiler Map, No-Orphan-Deferred-Module & Frequent Base Rebase (`#214`)

**Manifest:** `120` active rules (`51` static mechanical / `15` hybrid / `54` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-001 §4.20` (`RFC-001-NO-ORPHAN-DEFERRED-MODULE`, `MUST`, `hybrid`)](./rfcs/rfc-001/01-architecture-and-isolation.md#420-no-orphan-deferred-module-boundary-must--rfc-001-no-orphan-deferred-module) & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-no-orphan-deferred-module):** Requires boot-tier deferred modules (`#deferred/*`, `*.lazy.ts`) to have live production callers in `src/` and live in domain-owned modules rather than generic `src/app/deferred/` buckets.
- **Added [`RFC-004 §4.16` (`RFC-004-FREQUENT-BASE-REBASE`, `SHOULD`, `semantic`)](./rfcs/rfc-004/04d-pre-push-parity-gate.md#416-frequent-base-branch-rebase-invariant-should--rfc-004-frequent-base-rebase) & [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-frequent-base-rebase):** Codifies frequent rebasing onto `origin/main` to fail fast on conflicts and prevent stale superseded literals.
- **Added 100% Polyglot Examples & Compiler Map (`Closes #214`):** Added [`rules/polyglot-tool-map.json`](./rules/polyglot-tool-map.json) and `examples/{ts,python,go,rust,java,lean}/` covering all `120` active rules across TypeScript, Python, Go, Rust, Java, and Lean 4 with GitHub-native jump-bars and `<details><summary>` blocks.

---

## `v2.76` — Closed-World Action & Dispatch Registries (`#201`)

**Manifest:** `116` active rules (`51` static mechanical / `13` hybrid / `52` semantic; `39` aliases; schema `1.1`).

- **Extended [`RFC-001 §6.7` (`RFC-001-TOTAL-COUPLED-REGISTRIES`, `MUST`, `ast`)](./rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries) (`Closes #201`):** Explicitly requires closed-world action/event dispatch channels (`Record<TAction, Reducer>`, `STORE_ACTIONS` constants, EventBus/CustomEvent names) to export frozen canonical constants + exhaustive typed handler maps instead of loose `Record<string, Reducer>` + raw `'DOMAIN/ACTION'` string literals, backed by Counter-Example + Example pairs.

---

## `v2.75` — Goodhart's Law & Anti-Ceremony Lossless Refactor + Auto-Triggered Combo Audit Gate (`#192`)

**Manifest:** `116` active rules (`51` static mechanical / `13` hybrid / `52` semantic; `39` backwards-compatible aliases; `3,924` total rubric words, `0` rubrics `> 120` words; schema `1.1`; `lastAuditedVersion: v2.75`).

- **Upgraded [`RFC-004 §4.5` (`RFC-004-GOODHART-INVARIANT-AUDIT`, `MUST`, `hybrid`)](./rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-must--auto-triggered-combo-gate) (`Closes #192`):** Codified the Auto-Triggered Goodhart + Anti-Ceremony Combo Analysis & Human-Guarded Changeset Gate with multi-signal triggers (`maxActiveRules: 125`, `maxTotalRubricWords: 5500`, `maxSingleRubricWords: 120`, `maxManifestBytes: 160000`, `maxUpdatesSinceLastAudit: 5`, or overlapping/high-waiver clusters), formal rule lifecycle (`experimental -> active -> deprecated -> retired`), deterministic proposal + Draft PR strictly gated by Zone 1 human approval (never auto-merged), semantic checklist coverage, and single-source manifest stats.
- **Lossless Consolidations (`135 -> 116` active rules, `+23` `ruleAliases`):**
  - Aliased `RFC-001-COLOCATED-UNIT-TESTS` → `RFC-001-GRANULAR-COLOCATED-UNIT-TESTS`, `RFC-001-SUBPATH-ABSOLUTE-IMPORTS` → `RFC-001-GRANULAR-SUBPATH-IMPORTS`, `RFC-001-EXHAUSTIVE-TYPED-REGISTRIES` → `RFC-001-TOTAL-COUPLED-REGISTRIES`, and `RFC-001-MODULARITY-TARGET` → `RFC-001-MODULARITY-CEILING`.
  - Folded `RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST` + `RFC-001-NO-PURE-JS-ENGINE-UPPER-BOUND` → `RFC-001-RUNTIME-ENGINE-HYGIENE`; folded `RFC-001-PLACEMENT-COHESION` + `RFC-001-NO-GENERIC-BUCKETS` + `RFC-001-DOMAIN-OWNED-CO-LOCATION` + `RFC-001-COHESIVE-DIR-BOUNDARIES` → `RFC-001-DETERMINISTIC-MODULE-PLACEMENT`.
  - Fused doc/UX rules → `RFC-001-HIGH-SIGNAL-DOCS`; device-lab rules → `RFC-003-CONSTRAINED-DEVICE-RESILIENCE`; ticket/board/priority/plan gates → `RFC-001-TICKET-AND-BOARD-HYGIENE` + `RFC-004-PLAN-APPROVAL-GATE`.
  - Retired contradictory `RFC-004-VERBOSITY-HIGH-DEFAULT` into `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY` (`677w -> 58w`) and compressed all `18` rubrics `> 120` words (`6,882w -> 3,924w` total).

---

## `v2.78` — Time-Boxed Waiver, Exception Expiry & Dispute Governance (`#193`)

**Manifest:** `118` active rules (`51` static mechanical / `14` hybrid / `53` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-004 §4.15` (`RFC-004-WAIVER-AND-DISPUTE-GOVERNANCE`, `MUST`, `semantic`)](./rfcs/rfc-004/04e-waiver-and-dispute-governance.md#415-time-boxed-waiver-exception-expiry--dispute-governance-must--rfc-004-waiver-and-dispute-governance) & [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-waiver-and-dispute-governance) (`Closes #193`):** Codified `.build-once/waivers.json` (requiring `ruleId`, `scope`, `owner`, `reason`, `issueUrl`, `expiresAt <= 90d`, `approvedBy`), fail-closed CI enforcement when `now > expiresAt` or metadata is missing/malformed, and empirical signal-to-noise / false-positive dispute/appeal governance.

---

## `v2.77` — Maximal Universal L0 Port Kernels (`#203`)

**Manifest:** `117` active rules (`51` static mechanical / `14` hybrid / `52` semantic; `39` aliases; schema `1.1`).

- **Added [`RFC-001 §4.19` (`RFC-001-MAXIMAL-UNIVERSAL-PORT-KERNEL`, `MUST`, `hybrid`)](./rfcs/rfc-001/01-architecture-and-isolation.md#419-maximal-universal-l0-port-kernels-no-ui-provider-branching--no-adapter-stubs-must--rfc-001-maximal-universal-port-kernel) & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-maximal-universal-port-kernel) (`#203`):** Codified maximal vendor-neutral L0 port kernels using opaque IDs and explicit execution-boundary descriptors (`switchMode`), forbidding UI provider-identity branching, vendor wire leaks, and adapter `NotImplemented` stubs.

---

## `v2.74` — Separate Pre-Merge PR Delivery States (`#198`)

**Manifest:** `135` active rules (`62` static mechanical / `11` hybrid / `62` semantic, up from `62` / `10` / `63`; `16` aliases; schema `1.1`).

- **Amended & Upgraded [`RFC-001 §10.12.5` (`RFC-001-DELIVERY-LIFECYCLE-FSM`, `MUST`, `hybrid`)](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) & [`examples/rfc-001-readability-and-gates.md`](./examples/rfc-001-readability-and-gates.md#rfc-001-delivery-lifecycle-fsm) (`#198`):** Separated pre-merge PR delivery into `delivery:pr-checks-running` (passed local verification + pushed remotely + remote CI running) and `delivery:ready-for-review` (all required remote CI checks finished green and mergeability is `CLEAN`), mandated transition notifications (`PR Opened · Local Verified · Remote CI Running` → `Remote CI Failed` / `Ready for Review · Remote CI Green & Mergeable`), and upgraded `engine` from `semantic` to `hybrid` (referencing `@build-once-spa/governance` `ticket-delivery` + GitHub Actions workflow scaffolds).

---

## `v2.73` — Event-Driven Handoff Ledger Enforcement & Bounded Live-Stream UI (`#195`, `#196`)

**Manifest:** `135` active rules (`62` static mechanical / `10` hybrid / `63` semantic, up from `63` / `8` / `63`; `16` aliases; schema `1.1`).

- **Upgraded [`RFC-006 §2.1–§2.2` (`RFC-006-HANDOFF-LEDGER`, `MUST`, `hybrid`)](./rfcs/rfc-006/02-model-switch-protocol.md#22-handoff-ledger-seven-required-sections-must) & [`examples/rfc-006.md`](./examples/rfc-006.md#rfc-006-handoff-ledger) (`#195`):** Upgraded from `SHOULD`/`ast` to `MUST`/`hybrid` with event-driven checkpoint triggers (wave/subagent launch, PR opened/updated/merged, milestone/HARD STOP, `<= 15%` quota/compaction/session-end flush), explicit read-only Q&A non-trigger, `Updated: <ISO-8601>` header schema, live `git worktree list` parity, and fresh sibling `HANDOFF.pdf` (`pdf_mtime >= md_mtime`, `%PDF-` header).
- **Added [`RFC-005 §4.9` (`RFC-005-BOUNDED-LIVE-STREAM-UI`, `MUST`, `hybrid`)](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#49-bounded-live-stream-ui-coalesced-rendering--queued-handoff-must--rfc-005-bounded-live-stream-ui) & [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-bounded-live-stream-ui) (`#196`):** Codified the 4 bounded live-stream UI invariants: `<= 120` DOM nodes ring buffer, `rAF` coalescing, bounded LRU emote cache, and queued `AD_BREAK -> Offline | Raid` handoff.

---

## `v2.72` — Production Launch UI/UX Quality Floor & Instrument-First Release Qualification (`#190`, `#191`)

**Manifest:** `134` active rules (`63` static mechanical / `8` hybrid / `63` semantic, up from `63` / `7` / `62`; `16` aliases; schema `1.1`).

- **Added [`RFC-005 §4.8` (`RFC-005-PROD-LAUNCH-UX-FLOOR`, `MUST`, `hybrid`)](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#48-production-launch-uiux-quality-floor-matrix-must--rfc-005-prod-launch-ux-floor) & [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-prod-launch-ux-floor) (`#190`):** Codified the 4-dimension UI/UX Quality Floor Matrix (NN/g 10 Heuristics Usability, 5 UI States coverage, `<= 100ms` / `<= 1s` & `CLS <= 0.05` Responsiveness, and WCAG 2.2 Ergonomics `>= 24x24px` / `44px` mobile, `>= 16px` body text, `50–75ch` width) enforced via static lint + Automated Launch-Readiness Quality Floor E2E Gate.
- **Added [`RFC-004 §3.11` (`RFC-004-INSTRUMENT-FIRST-RELEASE-QUALIFICATION`, `MUST`, `semantic`)](./rfcs/rfc-004/README.md#311-instrument-first-release-qualification-must--rfc-004-instrument-first-release-qualification) & [`examples/rfc-004.md`](./examples/rfc-004.md#rfc-004-instrument-first-release-qualification) (`#191`):** Codified the 5-step Instrument-First Release Qualification sequence (`Instrument First -> Red T0 Baseline -> Remediate to Green T1 under Identical Probe -> Lock Permanent CI Ratchet -> Capture Final Metrics Post-Qualification`).

---

## `v2.71` — Total Coupled Registries & Production Bundle Purity (`#186`, `#187`, `#188`)

**Manifest:** `132` active rules (`63` static mechanical / `7` hybrid / `62` semantic, up from `62` / `6` / `62`; `16` aliases; schema `1.1`).

- **Added [`RFC-001 §6.7` (`RFC-001-TOTAL-COUPLED-REGISTRIES`, `MUST`, `ast`)](./rfcs/rfc-001/02-backend-middleware-di.md#67-total-coupled-registries--closed-world-domain-closure-must--rfc-001-total-coupled-registries), [`docs/explanation/unit-of-abstraction-and-boundary-of-control.md`](./docs/explanation/unit-of-abstraction-and-boundary-of-control.md#51-coupled-registries-span-vs-cospan--pullback--when-to-fuse-vs-split), & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-total-coupled-registries) (`#186`):** Codified the 3-tier closed-world coupled-registry hierarchy (Cohesive Fusion, Generic Type-Locked Span `<TKey extends string>`, and Fail-Fast Boot Totality with `UnknownRegistryKeyError` and zero silent fallback), plus plain-language Span vs. Cospan / Pullback and Fuse-vs-Split guidance.
- **Added [`RFC-001 §6.8` (`RFC-001-NO-TEST-OR-MOCK-IN-PROD-BUNDLE`, `MUST`, `hybrid`)](./rfcs/rfc-001/02-backend-middleware-di.md#68-production-bundle-purity-zero-test-or-mock-leakage-must--rfc-001-no-test-or-mock-in-prod-bundle) & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-no-test-or-mock-in-prod-bundle) (`#187`, `#188`):** Codified the 3 mechanical production-purity layers (AST import boundary with `allowMockImports` opt-in for demo/dev-sandbox apps, build `tsconfig*.json` test/story exclusions, and post-build `dist/` & bundle-manifest origin scanner) alongside the 4 real-world production-bundle leakage failure modes.

---

## `v2.70` — Zero-Flash Hydration Readiness & Atomic Route-Commit Contracts (`#184`)

**Manifest:** `130` active rules (`62` static mechanical / `6` hybrid / `62` semantic, up from `62` / `5` / `62`; `16` aliases; schema `1.1`).

- **Added [`RFC-005 §4.7` (`RFC-005-ATOMIC-HYDRATION-AND-ROUTE-COMMIT`, `MUST`, `hybrid`)](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md#47-zero-flash-hydration-readiness--atomic-route-commit-contracts-must--rfc-005-atomic-hydration-and-route-commit) & [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-atomic-hydration-and-route-commit) (`#184`):** Codified `HydrationReadinessGate` (`'unhydrated' | 'hydrating' | 'ready' | 'dismissed'`), `RouteTransitionPhase` atomic synchronous commit in `applyView()` after `await import(...)`, non-collapsing view-host geometry (`min-block-size >= 50dvh` or `flex: 1`) + `:not(:defined)` overlay guards, hover/focus intent prefetch (`SHOULD`), and headless `CLS <= 0.05` behavioral verification (`MUST`).

---

## `v2.69` — Subtitle Fallback/Burn-In Diagnostics & Fail-Open PR Tracker Boundary (`#179`, `#182`)

**Manifest:** `129` active rules (`62` static mechanical / `5` hybrid / `62` semantic; `16` aliases; schema `1.1`).

- **Amended [`RFC-005 §2.1` (`RFC-005-SUBTITLE-DIAGNOSTICS`, `SHOULD`)](./rfcs/rfc-005/02-media-and-surface-contracts.md#21-cinema-video-player-reference-contract) & [`examples/rfc-005.md`](./examples/rfc-005.md#rfc-005-subtitle-diagnostics) (`#179`):** Codified `SubtitleTrackDeliveryDescriptor` (`fallbackUrls`, `requiresServerBurnIn`, `codec`), `SubtitleDiagnosticState` (`ok | fallback-active | bitmap-burnin-required | extraction-failed`), `diffSubtitleTrackManifest` + bounded ordered sidecar fallback (`.vtt -> .ass/.srt`), and actionable player diagnostics (`retry` | `transcode-burn-in`).
- **Amended [`RFC-001 §10.12.5` (`RFC-001-DELIVERY-LIFECYCLE-FSM`, `MUST`)](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) & [`examples/rfc-001-readability-and-gates.md`](./examples/rfc-001-readability-and-gates.md#rfc-001-delivery-lifecycle-fsm) (`#182`):** Clarified the three-layer CI boundary: (a) deterministic PR policy validation stays fail-closed and re-runs on `edited`; (b) synchronous PR-time tracker mutations (`ticket-delivery`, `parent-rollup`) fail-open (`continue-on-error: true`) with surfaced `::warning::` + `$GITHUB_STEP_SUMMARY`; (c) scheduled reconciliation jobs (`drift-audit`, `delivery-status-sync`, `priority-score-sync`, `board-upsert`) stay fail-closed as the self-healing backstop.

---

## `v2.68` — Zero-Dependency Wave-0 Shared Data Contracts & Route Chunk Granularity Matrix (`#180`)

**Manifest:** `129` active rules (`62` static mechanical / `5` hybrid / `62` semantic, up from `61` / `5` / `62`; `16` aliases; schema `1.1`).

- **Added [`RFC-001 §4.18` (`RFC-001-ZERO-DEP-SHARED-CONTRACTS`, `MUST`, `ast`)](./rfcs/rfc-001/01-architecture-and-isolation.md#418-zero-dependency-wave-0-shared-data-contracts-must--rfc-001-zero-dep-shared-contracts):** Requires cross-boundary or multi-consumer (`>= 2`) shared contracts to live in Wave-0 packages with zero runtime dependencies, `"sideEffects": false`, strict `isomorphic-pure` TypeScript types/`as const` tables, explicit domain-scoped subpath `exports`, and Wave-1+ separation for parsers/codecs.
- **Enriched [`RFC-001 §4.17`](./rfcs/rfc-001/01-architecture-and-isolation.md#417-lazy-non-entry-route-code-splitting--barrel-coalescing-guard-must--rfc-001-lazy-non-entry-routes) & [`examples/rfc-001-arch-and-types.md`](./examples/rfc-001-arch-and-types.md#rfc-001-lazy-non-entry-routes):** Added the Route Chunk Granularity Trade-Off Matrix (cold-boot bundle vs. coalesced barrel vs. over-fine micro-splitting vs. domain-clustered sweet spot).

---

## `v2.67` — Lazy Non-Entry Route Code-Splitting & Barrel Coalescing Guard (`#176`)

**Manifest:** `128` active rules (`61` static mechanical / `5` hybrid / `62` semantic, up from `61` / `5` / `61`; `16` aliases; schema `1.1`).

- **Added [`RFC-001 §4.17` (`RFC-001-LAZY-NON-ENTRY-ROUTES`, `MUST`)](./rfcs/rfc-001/01-architecture-and-isolation.md#417-lazy-non-entry-route-code-splitting--barrel-coalescing-guard-must--rfc-001-lazy-non-entry-routes):** Requires SPAs with `>= 4` routes to statically import only designated `eagerEntryRoutes` (e.g. `['home']`) and load all non-entry routes via dynamic `import()`, and emits an advisory warning when `> 6` dynamic route loaders share one barrel file.

---

## `v2.66` — Sound Type Guards, Boundary Parsers & `*Port` DI Boundaries (`#170`)

**Manifest:** `127` active rules (`61` static mechanical / `5` hybrid / `61` semantic, up from `61` / `5` / `60`; `16` aliases; schema `1.1`).

- **Added [`RFC-001 §4.16` (`RFC-001-SOUND-TYPE-GUARDS`, `MUST`)](./rfcs/rfc-001/01-architecture-and-isolation.md#416-sound-type-guards--boundary-parsers-must--rfc-001-sound-type-guards):** Bans partial-field `value is T` predicates omitting required properties of `T`, `as*` domain coercion helpers, and `*Like` structural duck-type clones (exempting TypeScript stdlib `ArrayLike` only; reinforcing `RFC-001-NO-DUCK-TYPE-CLONES`), requiring `instanceof` narrowing, exhaustive discriminated-union tag guards, full-field `is*` predicates, `parse*` boundary parsers, `Pick<T, ...>`, or `*Port` DI interfaces.

---

## `v2.65` — Pre-Push Parity & Pre-Submit PR Policy Gate (`#168`)

**Manifest:** `126` active rules (`61` static mechanical / `5` hybrid / `60` semantic, up from `61` / `5` / `59`; `16` aliases; schema `1.1`).

- **Added [`RFC-004 §4.14` (`RFC-004-PRE-PUSH-PARITY-GATE`, `MUST`)](./rfcs/rfc-004/04d-pre-push-parity-gate.md#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate):** Requires a VCS-agnostic working-tree digest stamp (`.build-once/verified-tree.json`) from `build-once-gov verify` before remote push, offline lockfile parity on `package.json` edits, pre-submit PR/MR policy validation via `ChangeSubmissionPort`, and prohibits `--no-verify` hook bypasses.

---

## `v2.64` — Lifecycle Ownership & Paired Global Listener Invariants (`#162`)

**Manifest:** `125` active rules (`61` static mechanical / `5` hybrid / `59` semantic, up from `59` / `5` / `59`; `16` aliases; schema `1.1`).

- **Added [`RFC-001 §4.14` (`RFC-001-SINGLE-LIFECYCLE-OWNER`, `MUST`)](./rfcs/rfc-001/01-architecture-and-isolation.md#414-single-lifecycle-ownership--boot-pipeline-teardown-must--rfc-001-single-lifecycle-owner):** Bans self-referential initializer TDZ closures (`const x = fn({ ... x ... })`) and inverted parent boot-pipeline teardown or duplicate `pagehide` -> `dispose()` listeners inside `createSpaBootPipeline` phases (requiring `onDispose` registration).
- **Added [`RFC-001 §4.15` (`RFC-001-PAIRED-GLOBAL-LISTENERS`, `MUST`)](./rfcs/rfc-001/01-architecture-and-isolation.md#415-paired-global-listeners--disposer-cleanup-must--rfc-001-paired-global-listeners):** Requires every non-test `window`/`document` `addEventListener` to have a paired `removeEventListener`, `{ signal }`, or `{ once: true }` cleanup, while explicitly preserving `RFC-003` leaf-service suspend/beacon hooks that return a disposer calling `removeEventListener`.

---

## `v2.63` — Consolidation, `RFC-004 §4.8` Post-Merge Sync, Retire `RFC-001-BARREL-EXPORTS` & `PM-011` Ratchets (`#44`)

**Manifest:** `123` active rules (`59` static mechanical / `5` hybrid / `59` semantic, down from `60` / `5` / `59`; `16` aliases, up from `15`; schema `1.1`).

- **Extended [`RFC-004 §4.8` (`RFC-004-WORKSTATION-TEARDOWN-HYGIENE`)](./rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene):** Added *Post-Merge Working-Copy & Branch Hygiene (`SHOULD`)* covering `git fetch --prune`, `--ff-only` `main` fast-forward, switching clean `[gone]`/merged feature checkouts to `main`, and pruning `[gone]`/merged local branches—explicitly skipping (with structured reason) on dirty trees, active `rebase`/`merge`/`cherry-pick`/`revert`/`bisect`, detached `HEAD`, linked worktrees, or unmerged WIP.
- **Retired contradictory dead rule `RFC-001-BARREL-EXPORTS`:** Mapped `RFC-001-BARREL-EXPORTS` (`since: v2.6`, `retiredIn: v2.63`) via one-hop `ruleAliases` -> `RFC-001-NO-INTERNAL-BARRELS` (`MUST`) in [`rules/rfc-manifest.json`](./rules/rfc-manifest.json) and updated [`RFC-001 Chapter 03`](./rfcs/rfc-001/03-readability-and-conventions.md) and [`Chapter 05`](./rfcs/rfc-001/05-checklist-and-anti-patterns.md) prose to align with `RFC-001-NO-INTERNAL-BARRELS`.
- **Codified 4 `PM-011` operational lessons:** Added parallel worktree shared-barrel/spec isolation (`SHOULD`) and single-purpose elevated/unsandboxed command isolation (`SHOULD`) in [`RFC-004 §4.12`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#412-dependency-ordered-fail-closed-agentic-automation-must), plus workflow job-name vs. ruleset check-name parity (`SHOULD`) and clean-room `dist/`-less unit test parity (`SHOULD`) in [`RFC-001 §10.4.1`](./rfcs/rfc-001/04-testing-and-merge-gates.md#1041-dependency-ordered-fail-closed-workflow-stage-dags-must--rfc-001-workflow-stage-dag).
- **Closed Goodhart / Post-Mortem Invariant Audit (`#44`):** Recorded audit status (`PM-001`..`PM-010` codified, `PM-012` historical, `PM-011` promoted, dead `RFC-001-BARREL-EXPORTS` retired) in [`docs/post-mortems/README.md`](./docs/post-mortems/README.md).

---

## `v2.61` — Shared-Core + Isolated Harness First -> Consumer Fan-Out (`#140`)

**Manifest:** `115` active rules (`56` static mechanical / `2` hybrid / `57` semantic, up from `56` / `2` / `56`; `+1` new `semantic` rule; `15` aliases unchanged; schema `1.1`).

- **Added [`RFC-001 §4.10 — Shared-Core + Isolated Harness First -> Consumer Fan-Out` (`SHOULD`, `RFC-001-SHARED-CORE-HARNESS-FIRST`)](./rfcs/rfc-001/01-architecture-and-isolation.md#410-shared-core--isolated-harness-first---consumer-fan-out-should--rfc-001-shared-core-harness-first):** Codifies the three-layer progression (Shared Core -> Isolated Reference Harness -> Versioned Consumer Fan-Out), cross-domain mapping table (UI/component workbench, SDKs/conformance harness, Backend/APIs/emulators, Cloud/IaC/ephemeral sandboxes, CLIs/fixture repos), Rule-of-Two single-consumer carve-out, anti-harness-leakage guardrail, and exploration escape hatch.
- **Added cross-references:** Linked `RFC-001-SHARED-CORE-HARNESS-FIRST` from [`RFC-004 §3.8` (`RFC-004-SHARED-DEPENDENCY-FANOUT`)](./rfcs/rfc-004/README.md#38-planning-stage-shared-dependency-attribution--classified-consumer-fan-out-must) and [`RFC-005 §4`](./rfcs/rfc-005/README.md#4-normative-tier-summary-opt-in-posture) (UI/component-workbench specialization).

---

## `v2.50` — Feature-First Browser SPA `src/` Topology & Directory Landing README Policy (`#367`, `#159`)

**Manifest:** `100` active rules (`45` mechanical / `55` semantic, up from `43` / `55`; `+2` new `ast` rules; `15` aliases unchanged; schema `1.1`).

- **Added [`RFC-001 §7.1.1 — Browser SPA Application src/ Topology`](./rfcs/rfc-001/03-readability-and-conventions.md#711-browser-spa-application-src-topology):** Codifies the feature-first browser SPA source tree (`app/`, `routes/`, `features/`, `components/`, `shared/`, optional `assets/`, `__tests__/`, `__fixtures__/`, root `index.ts` + `main.ts`), layer responsibilities and placement decision tree, naming/import rules (one-way `app → routes → features → components → shared`, feature façades, route isolation, barrel/colocation rules), and the opt-in `lint.structure.spaSrcTopology` policy (`off` default → `audit` → `enforce`).
- **Added two mechanical `ast` rules:** `RFC-001-SPA-SRC-TOPOLOGY` (`MUST`, `astRule: spa-src-topology`, `§7.1`) for the closed top-level allowlist, entry files, and route/feature barrels; and `RFC-001-SPA-LAYER-BOUNDARIES` (`SHOULD`, `astRule: spa-layer-boundaries`, `§7.1`) for one-way layer imports, route isolation, feature façade imports, and shared-kernel purity.
- **Clarified directory landing README applicability (`#159`):** Amended [`RFC-001 §15.6`](./rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#156-curated-directory-landing-readmes-should--rfc-001-directory-landing-readme) to require concise landing READMEs for user-browsable documentation collections and hubs (`docs/` quadrants, `docs/post-mortems/`, RFC/ADR indexes, curated module/package collections) while explicitly exempting generated, leaf-asset, archive, test/fixture, helper, empty, and trivial one-file folders. [`docs/post-mortems/README.md`](./docs/post-mortems/README.md) serves as the exemplar landing index; refreshed the `RFC-001-DIRECTORY-LANDING-README` `why`/`fixSuggestion`.
- **Updated checklist, READMEs, enforcement matrix & pins:** Added SPA topology/layer-boundary and landing-README checklist items in [`RFC-001 Chapter 05`](./rfcs/rfc-001/05-checklist-and-anti-patterns.md), updated RFC-001 hub/README/reference/tutorial/tour docs and badges to `v2.50` (`100` rules: `45` mechanical / `55` semantic), extended manifest parity tests for the new rules, and refreshed the mechanical-vs-semantic enforcement matrix (`45` static / `12` sibling-CLI / `21` runtime / `22` semantic).

---

## `v2.49` — 9-Ticket Mechanical AST Batch (`43` Mechanical Rules; `#358`, `#359`, `#152`, `#150`, `#156`, `#179`, `#174`, `#173`, `#165`)

**Manifest:** `98` active rules (`43` mechanical / `55` semantic, up from `33` / `61`; `+4` new `ast` rules, `+6` promoted from `semantic` to `ast`; `15` aliases unchanged; schema `1.1`).

- **Added 4 static mechanical `ast` rules:**
  - `RFC-001-GRANULAR-COLOCATED-UNIT-TESTS` (`ast`: `granular-colocated-unit-tests`, `MUST`, `§10`) — 1:1 `<dir>/__tests__/<module>.test.ts` mirroring under `sourceRoots` with deterministic exemptions (`index.ts`, `types.ts`, `types/*.ts`, `*.d.ts`, `main.ts`, pure static `*Data.ts`/`*Styles.ts`, plus `allowedFiles`/`allowedDirs`).
  - `RFC-001-COVERAGE-SCOPE-COMPLETENESS` (`ast`: `coverage-scope-completeness`, `MUST`, `§10`) — `coverage.includes` must cover every active non-CLI source root under `sourceRoots` (omitted directories fail closed unless documented).
  - `RFC-001-SUBPATH-ABSOLUTE-IMPORTS` (`ast`: `subpath-absolute-imports`, `SHOULD`, `§7.1`) — allows `./` and single-level `../` (`maxRelativeDepth: 1`), flags `../../` or deeper parent traversals, standardizes cross-layer imports on Node `package.json` `"imports"` (`#<layer>/...`) & `@scope/pkg`, forbids compiler-only `tsconfig.json` `paths`/`baseUrl`, and documents `dist-legacy/` browser/npm compatibility guardrails ([`RFC-001 Chapter 03 §7.1 / §7.6`](./rfcs/rfc-001/03-readability-and-conventions.md#76-module-import-specifier-policy-must--should)).
  - `RFC-001-ASSIGN-AT-WORK-START` (`ast`: `assign-at-work-start`, `MUST`, `§10.4`) — tickets and issue templates default unassigned unless explicitly requested, assign/claim at implementation start, and never overwrite an existing assignee ([`RFC-001 §10.4`](./rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must), [`RFC-006 §4.1`](./rfcs/rfc-006/04-collaboration-and-personal-development.md#41-claims-should)).
- **Promoted 6 rules from `semantic` to static mechanical `ast` enforcement:**
  - `RFC-004-COMPOSITION-ROOT-DEFAULTS` (`composition-root-defaults`) — repo-wide env/config/repo-default boundary audit beyond `controllers/`.
  - `RFC-001-LIVING-PACKAGE-DOCS-SYNC` (`living-package-docs-sync`).
  - `RFC-006-HANDOFF-LEDGER` (`handoff-freshness`) — tightened [`RFC-006 §2.2`](./rfcs/rfc-006/02-model-switch-protocol.md#22-handoff-ledger-seven-required-sections-should) with material-change triggers and `24h`/`48h` maximum staleness bounds.
  - `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES` (`explicit-merge-queue`).
  - `RFC-004-CLICKABLE-REFERENCE-HYGIENE` (`clickable-reference-hygiene`).
  - `RFC-005-LIVING-VISUAL-DOCS` (`living-visual-docs`).
- **Updated enforcement boundary matrix:** Synced [`docs/reference/mechanical-vs-semantic-enforcement.md`](./docs/reference/mechanical-vs-semantic-enforcement.md) across `98` rules (`43` Static Mechanical, `12` Sibling-CLI, `21` Runtime/Harness, `22` Inherently Semantic).

---

## `v2.48` — Full Static Mechanical Ceiling (`33` Mechanical Rules + Verification Matrix, `#105`)

**Manifest:** `94` active rules (`33` mechanical / `61` semantic, up from `28` / `66`; `15` aliases unchanged; schema `1.1`).

- **Promoted 5 rules to static mechanical enforcement** paired with `@build-once-spa/governance@0.20.0`: `RFC-001-DOMAIN-TYPE-MODULES` (`ast`: `domain-type-modules`), `RFC-001-RUNTIME-VERSION-FLOOR-AND-LATEST` (`ast`: `runtime-version-floor`), `RFC-001-WORKFLOW-STAGE-DAG` (`ast`: `workflow-stage-dag`), `RFC-001-DIRECTORY-LANDING-README` (`ast`: `directory-landing-readme`), and `RFC-001-DOC-WORD-BUDGET` (`file-metric`: `max-words`, threshold `3500`).
- **Published the explicit enforcement boundary matrix:** Added [`docs/reference/mechanical-vs-semantic-enforcement.md`](./docs/reference/mechanical-vs-semantic-enforcement.md) enumerating all `94` rules across Static Mechanical (`33`), Sibling-CLI Mechanical (`13`), Runtime/Hardware/Harness (`22`), and Inherently Semantic/Human-Judgment (`26`) tiers and why.

---

## `v2.47` — Feature & Domain-Level Type Modules (`RFC-001 §7.1`, `#103`)

**Manifest:** `94` active rules (`28` mechanical / `66` semantic; `RFC-001-DOMAIN-TYPE-MODULES` added; `15` aliases unchanged; schema `1.1`).

- **Updated [`RFC-001 Chapter 03 §7.1`](./rfcs/rfc-001/03-readability-and-conventions.md#feature--domain-level-type-modules-typests--types-should-leaf-purity--mutual-exclusion-must--rfc-001-domain-type-modules):** Specified the conditional feature/layer type module ladder (`inline` -> `<folder>/types.ts` `<= 150 LOC` -> `<folder>/types/` `> 150 LOC`), barrel re-exports, `*Types.ts` retirement, mutual exclusion (`types.ts` vs `types/`), and leaf-only purity (`MUST` — zero runtime code/side effects).
- **Added manifest rule `RFC-001-DOMAIN-TYPE-MODULES`** (`tier: "SHOULD"`, `section: "§7.1"`).

---

## `v2.46` — Promote Mechanical AST & Structural Compliance Rules

**Manifest:** `93` active rules (`28` mechanical / `65` semantic, up from `17` / `84`; `RFC-001-NO-SIBLING-REPO-PATHS` & `RFC-001-STRONGLY-TYPED-FIRST` promoted from `semantic` to `ast`, plus `9` new mechanical `astRule` checks paired with `@build-once-spa/governance@0.18.0`; `15` aliases unchanged; schema `1.1`).

- **Promoted existing rules to mechanical `ast` enforcement:** `RFC-001-NO-SIBLING-REPO-PATHS` (`astRule: "sibling-paths"`) and `RFC-001-STRONGLY-TYPED-FIRST` (`astRule: "no-unsafe-cast"`).
- **Added 9 executable `astRule` checks:** `RFC-001-NO-NON-NULL` (`no-non-null`), `RFC-001-BARREL-EXPORTS` (`barrel-exports`), `RFC-001-NO-SIBLING-SHIMS` (`no-sibling-shims`), `RFC-001-ONE-CLASS-PER-FILE` (`one-class-per-file`), `RFC-001-COHESIVE-DIR-BOUNDARIES` (`cohesive-dir-boundaries`), `RFC-001-STRICT-TSCONFIG` (`strict-tsconfig`), `RFC-001-COLOCATED-UNIT-TESTS` (`colocated-unit-tests`), `RFC-005-NO-INLINE-STYLES` (`no-inline-styles`), and `RFC-005-THEME-TOKENS` (`theme-tokens`).

---

## `v2.45` — Parallel Independent Execution (`RFC-006 §3.6`), Azure & WSS Cloud Capabilities (`RFC-002/003`), & Wave 1 Workflows (`#99`, `#98`, `#95`)

**Manifest:** `84` active rules (`RFC-006-PARALLEL-INDEPENDENT-EXECUTION` added; `RFC-002-CLOUD-AGNOSTIC-BOUNDARY` & `RFC-003-PROVIDER-AGNOSTIC-SECURITY-PORTS` expanded for Microsoft Azure + `RealtimeWssPort`; `15` aliases unchanged; schema `1.1`).

- **Added [`RFC-006 Section 3.6`](./rfcs/rfc-006/03-cost-efficiency-model.md#36-parallel-execution-of-independent-tasks-should--rfc-006-parallel-independent-execution):** Codifies 3 concurrency layers (tool-call batching, concurrent local/CI verification checks, write-isolated & quota-positive subagent fan-out) alongside 5 explicit non-parallel safety exclusions (`#99`).
- **Expanded [`RFC-002 Chapter 02`](./rfcs/rfc-002/02-cloud-capability-contracts.md) & [`RFC-003 Chapter 03`](./rfcs/rfc-003/03-provider-agnostic-security-capabilities.md):** Added Microsoft Azure delivery adapters (Static Web Apps / Storage `$web` + Front Door + Entra ID OIDC), backend HTTPS/Cosmos DB/Key Vault adapters, and vendor-neutral `RealtimeWssPort` (`wss://` via Azure Web PubSub & local RFC-6455 wire test server) (`#98`).
- **Upgraded governance CI workflows (`#95`):** Upgraded `.github/workflows/pr-merge-gate.yml` to `@build-once-spa/governance@0.16.0`, added `.github/workflows/ticket-sync.yml` & `repoScaffolds`, and aligned `AGENTS.md`/`llms.txt` to `v2.45`.

---

## Unreleased — No Hardcoded Sibling-Repository Paths (`RFC-001 §7.8`, `#93`)

**Manifest:** `79` active rules (added `RFC-001-NO-SIBLING-REPO-PATHS`; `15` aliases unchanged; schema `1.1`). Release tag remains at `v2.42` until a human-approved release tag is cut.

- **Problem:** Authored scripts, configs, and CI workflows that reference sibling checkouts via `../<sibling>/...` or workstation-specific home paths pass locally by accident and fail on clean CI clones while bypassing published package binaries.
- **Amended [`RFC-001 Section 7.8`](./rfcs/rfc-001/03-readability-and-conventions.md#78-no-hardcoded-sibling-repository-paths--package-resolved-clis-must) and [`Chapter 05 Checklist`](./rfcs/rfc-001/05-checklist-and-anti-patterns.md#granularity-topology-naming--control-flow):** Added the `MUST` ban on hardcoded relative/workstation sibling-repository paths in favor of declared dependencies and package-resolved binaries (`npx @scope/cli`), paired with explicit `lint.siblingPaths.allowedFiles` exceptions for approved local scripts.

---

## `v2.42` — Pre-Execution Plan Step Summary

**Manifest:** `78` active rules (no new rule IDs; rubrics tightened for `RFC-004-PLAN-TICKET-GATE` and `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`; RFC-004 `v1.12 → v1.13`; `15` aliases unchanged; schema `1.1`).

- **Problem:** The plan/ticket gate required a concise plan + approval question, and the work-log baseline required checkpoint updates, but neither required a user-visible summary of every planned step before execution began. Agents could start tool calls after planning with only a high-level plan, leaving the human unable to see the full intended sequence before actions ran.
- **Amended [`RFC-004 Section 3.3`](./rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must) and [`Section 4.11`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#411-minimal-agent-progress-observability--pedagogical-narration-floor-should--rfc-004-progress-observability-and-pedagogy):** added the `MUST` **Pre-Execution Plan Step Summary**—once planning completes and before the first execution action, the user-visible gate response MUST include a concise, semi-detailed ordered bullet list of all planned steps (targets, prerequisites, verification/stop conditions, expected outputs); no tool call, branch, code edit, or mutation may occur before the summary is shown; if the plan materially changes, post an updated summary before the next action; trivial single-step reads are exempt and the summary stays proportional.
- **Manifest v2.42:** updated `RFC-004-PLAN-TICKET-GATE` and `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY` rubric/why/fixSuggestion and docUrls to `v2.42`; synced README/AGENTS/CONTRIBUTING/CODEBASE_TOUR/docs/llms/checklist/changelog references; 78 rules/15 aliases unchanged; no tag/pin fan-out without fresh approval.

---

## `v2.41` — Visible Work-Log Baseline Across Agentic Tools

**Manifest:** `78` active rules (no new rule IDs; rubric tightened for `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`; RFC-004 `v1.11 → v1.12`; `15` aliases unchanged; schema `1.1`).

- **Problem:** Progress/provenance rules required checkpoints and `Commands/Method`, but the exact output shape varied across tools: checkpoints did not consistently show the command(s) being run, why they were run, the result/evidence, and the next step, nor a completion end-state summary (changes, verification, remaining approvals/gaps).
- **Amended [`RFC-004 Section 4.11`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#411-minimal-agent-progress-observability--pedagogical-narration-floor-should--rfc-004-progress-observability-and-pedagogy):** added the `MUST` **Visible Work-Log Baseline** for multi-step work—at each meaningful checkpoint state checkpoint/phase, **Running** commands + **Why**, **Result/evidence**, **Next**; at completion provide end-state summary; concise, omit raw logs/secrets/hidden reasoning; exempt trivial single-step reads; added valid/invalid examples.
- **Script-link rule:** interpreter/script invocations require a clickable link to the executed script file plus a short summary of what it does (persisted scripts, not opaque heredocs). Checkpoints must be separated by a clear delimiter (e.g. horizontal rule `---`), and candidate PR links must be published immediately after creation before waiting on checks, with a detailed end-state report (PR links, changes, verification evidence/metrics, script links+summaries, merge queue/exemption, pending approvals/open tickets, unresolved gaps).
- **Checkpoint formatting:** `**Running:**`, `**Why:**`, `**Result/evidence:**`, and `**Next:**` are placed on separate lines with matching bold label formatting (Why on its own line, same font/label style as Running); completed checkpoints use a consistent `Checkpoint # - title` heading and are separated by a clear `---` delineator.
- **Package release/publish PR merge-queue rule:** when published packages change, merge queues must include the generated package release/publish PR (e.g. `chore(release): version packages` / `changeset-release/main`) as the publish approval gate with post-publish verification and fresh per-action approval—never omit package publish/release PRs from the merge plan.
- **Manifest v2.41:** updated `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY` and `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES` rubric/why/fixSuggestion and docUrls to `v2.41`; synced README/AGENTS/CONTRIBUTING/CODEBASE_TOUR/docs/llms/checklist/changelog references; 78 rules/15 aliases unchanged; no tag/pin fan-out without fresh approval.

---

## `v2.40` — Human-Visible Message Channel for Plans, Progress, Provenance & Approvals

**Manifest:** `78` active rules (no new rule IDs; rubrics tightened for `RFC-004-PLAN-TICKET-GATE` and `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`; RFC-004 `v1.10 → v1.11`; `15` aliases unchanged; schema `1.1`).

- **Problem:** RFC-004 §4.11 and §3.3 required progress updates, provenance, and a concise plan, but did not state that the assistant's user-visible message is the only channel the human is guaranteed to see. In harnesses where tool calls, command output, diffs, and file writes are invisible to the user, an agent could inspect/claim tickets, edit `HANDOFF.md`, run commands, and end on a tool call while the human saw neither the plan nor the evidence. The manifest rubric also conflicted with §3.3 on claim-before-plan timing.
- **Amended [`RFC-004 Section 4.11`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#411-minimal-agent-progress-observability--pedagogical-narration-floor-should--rfc-004-progress-observability-and-pedagogy):** Added the `MUST` **Human-Visible Channel Default** (assume tool calls/output/diffs/file writes are invisible unless the harness contract explicitly guarantees otherwise; plans, checkpoints, `Commands/Method`, verification results, blockers, and approval questions MUST appear in the user-visible response; file/tool-log-only compliance does not count; valid/invalid examples) and tightened Goodhart/progress wording so observable evidence cannot remain only in invisible logs.
- **Amended [`RFC-004 Section 3.3`](./rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must):** Clarified that the concise Plan/Ticket Gate plan and explicit approval question MUST be in the user-visible message; writing to `HANDOFF.md` or another file persists the plan but does not satisfy it. Reconciled sequence: plan (unassigned) → END TURN with user-visible approval question → after approval assign/claim → implement.
- **Amended [`RFC-004 Section 4.10`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#410-explicit-executable-instructions-ordered-handoffs--safe-merge-queues-should--rfc-004-explicit-instructions-and-merge-queues) (ticket #234):** Narrowed the merge-queue exemption (technical independence alone does not exempt multi-PR batches with overlapping files, shared cross-repo ticket closure, batched approvals, or post-merge tails; explicit `no ordered merge queue required — <rationale>` required), required persisting the queue/exemption and running `build-once-agentic context handoff --check <path> --require merge-queue` with the result surfaced in the user-visible ready report, and added the invalid 10-PR independent-wave example.
- **Manifest v2.40:** updated `RFC-004-PLAN-TICKET-GATE`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, and `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES` rubrics/why/fixSuggestion; RFC-004 `v1.10 → v1.11`; synced README/AGENTS/CONTRIBUTING/CODEBASE_TOUR/docs/llms/checklist references; 78 rules and 15 aliases unchanged; no tag/pin fan-out without fresh approval.

---

## `v2.39` — Persisted Merge-Queue/Local-Install Tail Gates & Method Provenance Handoff Gates

**Manifest:** `78` active rules (no new rule IDs; rubrics tightened for `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, and `RFC-006-SINGLE-SOURCE-ADAPTERS`; RFC-004 `v1.9 → v1.10`, RFC-006 `v1.1 → v1.2`; `15` aliases unchanged; schema `1.1`).

- **Problem:** The v2.38 pin fan-out reported multi-target PRs ready without persisting a dependency-ordered merge queue and omitted the approval-gated local install/installed-state verification tail step; derived ranking answers omitted progress checkpoints and observable method/command provenance—even with the rules loaded in context. No deterministic gate validated either artifact.
- **Amended [`RFC-004 Section 4.10`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#410-explicit-executable-instructions-ordered-handoffs--safe-merge-queues-should--rfc-004-explicit-instructions-and-merge-queues):** Added the queue-before-ready handoff gate (persist the ordered queue in the canonical handoff artifact before reporting multi-target fan-out ready; minimal pre-handoff checklist; valid/invalid examples; anti-ceremony exemptions) and the local-propagation tail gate (after pin/context fan-out merges and exact-SHA checks pass, run `install:local` when a workstation is in scope or report it pending approval, then verify installed copies match canonical output).
- **Amended [`RFC-004 Section 4.11`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md#411-minimal-agent-progress-observability--pedagogical-narration-floor-should--rfc-004-progress-observability-and-pedagogy):** Added the Method & Command Provenance clause for derived answers, rankings, audits, diagnostics, verification claims, and handoffs (`Commands/Method`, `Progress/Checkpoints`), with valid/invalid examples and preserved observable-only/no-hidden-reasoning/anti-ceremony guardrails.
- **Amended [`RFC-006 Section 1.3`](./rfcs/rfc-006/01-context-pack-schema.md#13-single-source-adapters--version-pins-should):** Defined the full `source → generated dist/* → installed workstation adapters/skills/hooks` chain and deterministic local installed-state verification (`npm run install:check`) that never fails remote CI without a workstation.
- **Governance tooling (platform):** One offline deterministic handoff artifact gate (`validateHandoffArtifacts` exported from governance; CLI surface `build-once-agentic context handoff --check <path> --require all|merge-queue|provenance` / `--template`) with semantic valid/invalid fixture tests; PR-body `Merge Queue` / `Commands/Method` / `Progress/Checkpoints` sections context-triggered via `changesetPolicy.conditionalPrBodySections`, rendered dynamically by `render-checklist`, and enforced by `check-changeset` only when changed files/labels match (no always-present PR-template fields); `ai-context` folds installed-state drift into `install.ts --check` (`npm run install:check`).
- **Personal context:** `ai-context` personal sources updated and generated `dist/*` regenerated; tag/pin fan-out remains fresh-approval-gated (`#142`). No tag/pin fan-out occurred with this manifest update.
- **Rollout companions:** [Platform#214](https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/214), [Platform#215](https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/215).

---

## `v2.38` — Invariant Wave, Rule Consolidation & New-Tab Documentation Links

**Manifest:** `78` active rules (`+5` new: `MUST` `RFC-001-WORKFLOW-STAGE-DAG`; `SHOULD` `RFC-001-ATOMIC-TASK-EFFORT-CAP`, `RFC-004-EXPLICIT-INSTRUCTIONS-AND-MERGE-QUEUES`, `RFC-004-PROGRESS-OBSERVABILITY-AND-PEDAGOGY`, `RFC-004-SKILLS-TOOLS-INVENTORY-AND-AUDIT`; `15` retired IDs mapped one-hop via `ruleAliases` with owner/reason metadata; schema `1.0 → 1.1`; RFC-001 `v2.19 → v2.20`, RFC-004 `v1.8 → v1.9`, RFC-006 `v1.0 → v1.1`; RFC-005 `v1.7` obligations preserved).

- **Problem:** Personal and org instructions lacked explicit executable merge/handoff ordering, live agent progress observability and first-use pedagogy, dependency-ordered fail-closed workflow DAGs across providers, universal skills/tools/tasks inventory and usage-audit loops, a `<= 1` engineering-day atomic-task soft cap, assign-only-at-start ticket ownership, orthogonal 5-phase FSM/tiered-verification terminology, and reduced PR diff budgets (`300/750`, `spa-app` warn `560`); the manifest also carried 15 overlapping semantic rules worth consolidating losslessly. Documentation links lacked a new-tab-first default where renderers support it.
- **Amended [`RFC-001 Section 10.4`](./rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must) & [`Section 10.4.1`](./rfcs/rfc-001/04-testing-and-merge-gates.md#1041-dependency-ordered-fail-closed-workflow-stage-dags-must--rfc-001-workflow-stage-dag):** Ticket creation/planning leaves backlog issues unassigned; work start assigns/claims the owner before code/branch/PR (other-assignee exception). Added provider-agnostic explicit stage DAGs with correctness-before-dependent-work, fail-closed semantics, no cross-workflow races, preserved parallel independent checks, scoped fast paths and human-approved exceptions.
- **Amended [`RFC-001 Section 15.2`](./rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#152-atomic-pull-request-diff-budget-should) & added [`Section 15.5`](./rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md#155-atomic-task-engineering-day-soft-cap-should--rfc-001-atomic-task-effort-cap):** PR budgets reduced to soft `<= 300` / hard `<= 750` changed lines (`spa-app` preset warn `560` inheriting `750`), preserving lockfile/generated exclusions, human-only escape hatch, and lossless splitting; atomic tasks carry a `<= 1` engineering-day soft cap with split-by-default and indivisible-work rationale.
- **Amended [`RFC-001 Sections 10.12.5–10.12.6`](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must) & [`RFC-004 Section 3.7`](./rfcs/rfc-004/README.md#37-closed-loop-ai-agent-supervision-eliminating-hallucinated-done-must):** Canonical model is 5 mutually exclusive lifecycle phases (5-phase/5-state) plus 3 orthogonal configurable verification tiers/floors stamped in the SHA-bound ledger; tiers never become disjoint `delivery:*` labels; `delivery:live-verified` means the configured stage floor (default `agentic`) passed at the verified SHA and the board `Verification` field is an advisory projection.
- **Added [`RFC-004 Sections 4.10–4.13`](./rfcs/rfc-004/04c-agent-instructions-observability-and-tooling.md):** Explicit executable instructions and ordered handoffs/merge queues with examples and plan-only consent note; minimal checkpoint progress observability with pedagogical first-use narration and no fabricated progress/hidden reasoning; agentic automation must follow dependency-ordered fail-closed stage DAGs; universal skills/tools/tasks inventory, harness portability, reuse-first promotion (`>= 2`), usage-audit and gap-closure loop, fail-closed validation, privacy/safety guardrails.
- **Amended [`RFC-004 Section 4.9`](./rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#49-clickable-reference-hygiene-must--rfc-004-clickable-reference-hygiene):** Documentation links default to opening in a new tab where the format/renderer supports it (e.g., `target="_blank" rel="noopener noreferrer"`), falling back to a new window, then graceful same-tab behavior with a copyable URL where neither is possible; same-page anchors/in-page navigation exempt and security/accessibility preserved.
- **Amended [`RFC-006 Section 4.1`](./rfcs/rfc-006/04-collaboration-and-personal-development.md#41-claims-should):** Claims align with assign-at-start semantics; `delivery:in-progress` plus assignee mark active ownership at work start, while backlog creation remains unassigned.
- **Lossless consolidation (`ruleAliases`, `schemaVersion: 1.1`):** 15 retired rule IDs (PR ticket sync, canonical public artifact gate, no-unapproved-default-push, shared-first propagation, post-merge all-runs audit, tiered verification ledger, RFC version pin, measured optimization scan, repo hygiene/mirror dispatch, error-class escalation, glossary tooltips, dedicated tour slot, expandable top persona lens, inert-control disabled, profile-aware operator docs) now resolve one-hop to 11 canonical active rules with all rubric/why/fix obligations aggregated at the strongest tier; historical tags/changelog/post-mortems/pins remain untouched (`build-once-gov rfc-rules validate` + `migration-map` compatible).
- **Personal context, rollout & pin posture:** `ai-context` sources updated and generated adapters/bundle regenerated; tag/pin fan-out stays with `#142` after a `@build-once-spa/governance` release carrying rule lifecycle/alias support (merged in platform `#210`); mechanism/rollout companions (`#154`, `#174`, `#176–177`, `#179`, `#181–182`, `#196–198`, `#200–201`) remain separate tickets.

---

## `v2.37` — Plan Gate, Workstation Hygiene, Clickable References & Living Visual Docs

**Manifest:** `88` rules (`+4`: `MUST` `RFC-004-PLAN-TICKET-GATE`, `SHOULD` `RFC-004-WORKSTATION-TEARDOWN-HYGIENE`, `MUST` `RFC-004-CLICKABLE-REFERENCE-HYGIENE`, `SHOULD` `RFC-005-LIVING-VISUAL-DOCS`; RFC-001 `v2.18 → v2.19`, RFC-004 `v1.7 → v1.8`, RFC-005 `v1.6 → v1.7`).

- **Problem:** Agents could move from ticket assignment straight into branching/coding/PRs within the same turn; workstation startup/teardown drifted with duplicate shell init, ad-hoc daemons, and ephemeral `/tmp` helpers; responses/handoffs had bare issue numbers and non-clickable URLs; and durable screenshots/diagrams had no ownership or freshness lifecycle.
- **Amended [`RFC-004 Section 3.3`](./rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must) & [`RFC-001 Section 10.4`](./rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must):** New-task Plan/Ticket-Creation Gate ends the turn at assign/claim → plan → END TURN; implementation waits for a fresh explicit user directive and is never inferred.
- **Added [`RFC-004 Section 4.8`](./rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene):** Workstation/dev-workflow startup/teardown hygiene—minimal single-source profiles, bounded intentional daemons, durable `status`/`teardown` contract outside `/tmp`, local advisory metrics, and Goodhart/environment guardrails.
- **Added [`RFC-004 Section 4.9`](./rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#49-clickable-reference-hygiene-must--rfc-004-clickable-reference-hygiene):** Clickable Reference Hygiene requires exact first-occurrence Markdown links for issues/PRs, files, RFC sections, commits, and URLs with fallback and copy-paste coexistence; rejects link-count quotas and heavy per-turn linters.
- **Added [`RFC-005 Section 2.7`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#27-living-visual-documentation--screenshot-freshness-should--rfc-005-27):** Living Visual Documentation & Screenshot Freshness defines applicability, owner/provenance, event-first refresh triggers, staleness handling, reproducible capture/accessibility, and anti-Goodhart guardrails (no screenshot quotas, blanket recapture, or pixel-diff locks).
- **Personal context & templates:** `ai-context` canonical sources (`core`, `communication-core`, `execution-efficiency`, `ui-and-device-craft`, `docs-and-ux-copy`, workspace rules, model-guide runbook, skills) updated and generated adapters synced; platform `context init` scaffold prompt reinforced with the plan gate and tests added.
- **Updated version/count docs:** manifest `v2.36 → v2.37` (`84 → 88` rules); RFC-001 `v2.19`, RFC-004 `v1.8`, RFC-005 `v1.7`; README, AGENTS, CODEBASE_TOUR, docs hub, manifest contract, tutorial, architecture model, RFC-005 references, and `llms.txt` synced.
- **Rollout companions (open):** `#165` visual-doc inventory/refresh, `#170` workstation audit/durable helper, `#173` clickable-link adapters/checks; pin fan-out via `#142` after tag.

---

## `v2.36` — Delivery Label ↔ Project Board Status Parity & Computed Priority Score Default Ordering

**Manifest:** `84` rules (`+2` `MUST` rules `RFC-001-DELIVERY-BOARD-STATUS-PARITY`, `RFC-001-PRIORITY-SCORE-DEFAULT-ORDER`; RFC-001 `v2.16 → v2.18`).

- **Problem:** Delivery labels, issue state, and ProjectV2 Status drifted in both directions (56 rows), and backlog ordering relied on manual priority buckets without a computed score; both governance surfaces needed single-source, executable invariants at personal (`ai-context`) and org (`engineering-rfcs`) levels.
- **Amended [`RFC-001 Section 10.12.7`](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10127-delivery-label--project-board-status-single-source-parity-must):** Makes the single active `delivery:*` label the source of truth and requires every linked ProjectV2 Status column to mirror it through configurable reconciliation.
- **Amended [`RFC-001 Section 10.13`](./rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md#1013-computed-roieffort-priority-score--context-aware-default-prioritization-must--should):** Makes computed `Priority Score = round(ROI / effort-days, 2)` the default backlog order while allowing context-fit alternative metrics with recorded rationale.
- **Governance tooling (platform repo):** `@build-once-spa/governance` adds `reconcile-ticket-status` and `reconcile-priority-score` reconciliation, board-sync policy mapping, Priority Score schema/value enforcement, and scheduled workflow enforcement; `ai-context` and downstream pins were fanned out to `v2.36`.
- **Updated version/count docs:** RFC-001 `v2.18`, manifest `v2.34 → v2.36` (`82 → 84` rules); README, AGENTS, manifest contract, codebase tour, tutorial, `llms.txt`, and RFC-005 manifest reference synced.

---

## `v2.35` — Delivery Label ↔ Project Board Status Parity

> **Release status:** never tagged; the parity rule shipped together with the Priority Score rule in [`v2.36`](#v236--delivery-label--project-board-status-parity--computed-priority-score-default-ordering).

**Manifest:** `83` rules (`+1` `MUST` rule `RFC-001-DELIVERY-BOARD-STATUS-PARITY`; RFC-001 `v2.16 → v2.17`).

- **Problem:** Across all three active boards (master personal + `build-once-spa` + `openwebclient`), 56 board-status rows drifted from their canonical `delivery:*` labels/states on 2026-12-25 (e.g., `delivery:live-verified` tickets shown as `In Progress`, closed verified tickets in `Backlog`, legacy closed tickets without delivery labels).
- **Amended [`RFC-001 Section 10.12.7`](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#10127-delivery-label--project-board-status-single-source-parity-must):** Makes the single active `delivery:*` label the sole source of truth, maps each state to its required ProjectV2 `Status` (`Backlog` for open unlabeled; closed legacy normalized to `delivery:live-verified`; non-terminal states stay open; `live-verified` closes), and requires configurable reconciliation (`ticketSync.projectBoard`: `projectIds`, `ownerLogins`, `statusMapping`, `backlogStatus`, `normalizeLegacyClosedIssues`, `enforceIssueState`, `parityMode`) after transitions and on schedule, with flags > env > config > defaults precedence and fail-safe handling of conflicting labels. Never fabricate `live-verified` to satisfy parity.
- **Governance tooling (platform repo):** `@build-once-spa/governance` adds `reconcile-ticket-status`, per-owner GitHub App token candidates for cross-owner boards, configurable board-sync policy/mapping, label/state/status parity reconciliation + drift failures, and reusable-ticket-sync `delivery-status-sync` mode; AI context rules updated at both personal and org levels.
- **Updated version/count docs:** RFC-001 `v2.17`, manifest `v2.34 → v2.35` (`82 → 83` rules); README, AGENTS, manifest contract, codebase tour, tutorial, `llms.txt`, and RFC-005 manifest reference synced.

---

## `v2.34` — Effectively-UI Visual Evidence for UI/Player Dependency Bumps

**Manifest:** `82` rules (`+1` `MUST` rule `RFC-005-EFFECTIVELY-UI-DEPENDENCY-BUMPS`; updated `RFC-005-PR-VISUAL-EVIDENCE`; RFC-005 `v1.5 → v1.6`).

- **Published [`PM-010`](./docs/post-mortems/PM-010-recurring-missing-visual-evidence-dependency-bumps.md):** Composer PR `#53` bumped `shared-browser-client-components ^0.1.20 → ^0.1.21` (`ui-player 0.1.14`, `media-core 0.1.9`, `media-shaka 0.1.11`) with green CI and no Before/After evidence because path-only `uiGlobs` ignored dependency-only manifests; the human reviewer caught it pre-merge (`>= 2` occurrence of this visual-evidence miss class with `PM-003`).
- **Amended [`RFC-005 Section 2.6`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped):** Trigger applies to **effectively UI-changing PRs**—UI source globs, UI/player/shared-component dependency/version bumps (`shared-browser-client-components`, `@openwebclient/*` UI/player/media), and shared-workflow surface changes. Keep `2×N` per-surface coverage; require Before/After hosted screenshots captured on preview/live origin, record Before/After package versions + commit SHAs for dependency bumps, re-verify live origin post-merge when preview-captured; restrict `No visual change:` / `chore:no-ui-visual-change` to verified pixel-neutral changes and keep non-UI dependency bumps exempt. Surface the step in local/L0 context with the unlisted-Gist PNG workflow (verify HTTP 200 `image/png`; never commit PNGs).
- **Governance tooling (platform repo):** `@build-once-spa/governance` `visualEvidenceCheck` extended additively to inspect dependency manifest/lockfile patches (`dependencyManifestGlobs`, `uiDependencyPatterns`, optional `uiWorkflowGlobs`) and flag UI dependency bumps without evidence while keeping non-UI dependency PRs ceremony-free.
- **Updated version/count docs:** RFC-005 `v1.6`, manifest `v2.33 → v2.34` (`81 → 82` rules); README, AGENTS, manifest contract, codebase tour, tutorial, `llms.txt`, and post-mortem index synced.

---

## `v2.33` — External Identity Claims, Composition-Root Defaults & All-Run Post-Merge Audit

**Manifest:** `81` rules (`+4`: `MUST` `RFC-004-EXTERNAL-CLAIM-VALIDATION`, `MUST` `RFC-004-COMPOSITION-ROOT-DEFAULTS`, `SHOULD` `RFC-004-OPERATOR-DOCS-PROFILE-AWARE`, `MUST` `RFC-001-POST-MERGE-ALL-RUNS-AUDIT`; RFC-001 `v2.15 → v2.16`, RFC-004 `v1.6 → v1.7`).

- **Published [`PM-009`](./docs/post-mortems/PM-009-external-identity-claims-composition-root-and-post-merge-audit.md):** Immutable GitHub OIDC subject claims rejected the legacy trust format assumed by `openclient-security-plane` deploys twice; the composition-root defaults move, profile-aware SSO docs, and incomplete post-merge run audits were captured with timeline, 5-Whys, Goodhart audit, and pruning review.
- **Amended [`RFC-004 Section 3.9`](./rfcs/rfc-004/README.md#39-external-identity--protocol-claim-validation-must) & [`Section 4.7`](./rfcs/rfc-004/README.md#47-composition-root-defaults--profile-aware-operator-docs-should--must-boundary):** Require external identity/protocol claims (`OIDC sub`/`aud`, cloud trust principals, registry metadata) to be derived from or validated against provider config/live metadata instead of assumed legacy formats; restrict repository-specific defaults to named constants in a dedicated composition-root defaults module with documented `-c`/env override seams (reusable stacks/libraries require injected identifiers); keep operator docs/commands profile/session-aware without presenting literal placeholders as usable values.
- **Amended [`RFC-001 Section 10.12`](./rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must) (Stage 5):** Inspect **every** workflow run for the exact merged SHA—including non-required deploy/preview/ticket-sync workflows—and triage failures before reporting post-merge completion.
- **Updated version/count docs:** RFC-001 `v2.16`, RFC-004 `v1.7`, manifest `v2.32 → v2.33` (`77 → 81` rules); README, AGENTS, manifest contract, codebase tour, onboarding, tutorial, `llms.txt`, and post-mortem index synced.

---

## `v2.32` — Consumer Reference Hygiene & Temporary-Wiring Exception

**Manifest:** `77` rules (`+1` `SHOULD` rule `RFC-004-CONSUMER-REFERENCE-HYGIENE`; RFC-004 `v1.5 → v1.6`).

- **Amended [`RFC-004 Section 4.6`](./rfcs/rfc-004/README.md#46-consumer-reference-hygiene--temporary-wiring-exception-should):** Prefer durable consumer coordinates (released semver, internal/private registry or pre-release tag, immutable git SHA/tag, or same-repo workspace path); avoid mutable feature-branch refs, placeholder pins, and merge-eligible temporary wiring. A high-bar `SHOULD` exception allows temporary wiring only for urgent/blocking atomic rollouts with an immutable SHA, explicit human acceptance in the PR description, expected durable coordinate, cleanup owner, and `<= 7 days`/next-release expiry; never force public publish solely for internal fan-out, and add no upfront mandatory CLI gates or parallel release processes.
- **Updated RFC-004 status/checklist, manifest metadata, and version/count docs:** RFC-004 `v1.5 → v1.6`, manifest `v2.31 → v2.32` (`76 → 77` rules).

---

## `v2.31` — Ticket-First Atomic Issues & Narrow Human-Applied Exemptions

**Manifest:** `76` rules (`+1` `MUST` rule `RFC-001-TICKET-FIRST-MANDATORY`; promoted `RFC-001-PR-TICKET-SYNC` from `SHOULD` to `MUST`).

- **Published [`PM-008`](./docs/post-mortems/PM-008-ticketless-pr-drift-and-blanket-exemption.md):** Audit found 14 merged PRs across 6 repositories in ~24h with 0 linked tickets—13 self-labeled `chore:no-ticket` and 1 merged through `engineering-rfcs` with no PR gate.
- **Amended [`RFC-001 Section 10.4`](./rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must):** Require creating/claiming an atomic issue in the repository where the code lives before opening a PR (`Closes #<N>`); restrict `chore:no-ticket`/`hotfix` to narrow human-applied exemptions; enforce `check-pr`/`check-changeset` on every managed repository including `engineering-rfcs`; and flag blanket exemptions in `audit-ticket-drift`.
- **Updated [`AGENTS.md`](./AGENTS.md), [`docs/TECH_STACK_ONBOARDING.md`](./docs/TECH_STACK_ONBOARDING.md), and RFC-001 docs (`v2.15`):** Ticket-first workflow and exemption ownership aligned.

---

## `v2.30` — Explicit Per-Action Zone 1 Consent & Mandatory Zone 2 Handoff Boundary

**Manifest:** `75` rules (`+1` `MUST` rule `RFC-004-EXPLICIT-ZONE1-CONSENT`; tightened `RFC-004-CANONICAL-PUBLIC-ARTIFACT-GATE`, `RFC-006-NO-UNAPPROVED-DEFAULT-PUSH`, and `RFC-004-SHARED-DEPENDENCY-FANOUT`).

- **Published [`PM-007`](./docs/post-mortems/PM-007-inferred-merge-consent-and-rollout-gate-bypass.md):** An agent fixed a reported bug, verified the preview, and merged `openwebclient/openwebclient#81` in one run without explicit human approval—treating the bug report, green CI, and rollout/fan-out rules as consent.
- **Amended [`RFC-004 Section 3.3`](./rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must) and [`Section 3.8`](./rfcs/rfc-004/README.md#38-planning-stage-shared-dependency-attribution--classified-consumer-fan-out-must):** Define explicit, single-use, target-specific Zone 1 consent in a fresh user message after the agent reports target + verification status; void approval after any new commit, target change, or turn end; forbid inferred consent from bug reports, *"finish"*, plan approval, green CI, or fan-out/rollout rules; prohibit `--auto`/`--admin`/`--no-verify` bypasses; and require agents to stop at the Zone 2 handoff boundary instead of merging in the same run.
- **Amended [`RFC-006 Section 4.3`](./rfcs/rfc-006/04-collaboration-and-personal-development.md#43-ai-pr-review-etiquette-onboarding--human-ownership-should):** Aligns the human-ownership contract and rule-mapping table with the new `RFC-004-EXPLICIT-ZONE1-CONSENT` invariant.

---

## `v2.29` — `PM-005` API-First Human Web Gates & Custom-Domain Browser Verification

**Manifest:** `71` rules (`+1` `MUST` rule `RFC-004-API-FIRST-AND-OUTCOME-ONLY-WEB-GATES`; synced manifest `"version"` through `v2.24`–`v2.28` releases including `PM-003`, `PM-004`, tiered verification `v2.26`, cloud-agnostic capability contracts `v2.27`, and `RFC-007` control-plane parity `v2.28`).

- **Published [`PM-005`](./docs/post-mortems/PM-005-authenticated-saas-console-ui-drift-and-cdn-negative-cache.md):** Analyzed 4 consecutive authenticated SaaS console UI walkthrough mismatches (GitHub, Firebase Console, Cloudflare Registrar & DNS editor) and a Fastly CDN compressed-header `404` negative-cache escape on `https://bradleyawodu.com/` after `curl /version.json` returned `200`.
- **Amended [`RFC-004 Section 3.5`](./rfcs/rfc-004/README.md#35-zero-fabrication-must):** Pruned brittle vendor-doc sidebar/field label prescriptions in favor of (1) API/CLI/declarative-import first (`gcloud`, `gh`, REST, RFC 1035 BIND), (2) account-agnostic deep links + target values/invariants/outcomes for human-only billing/signup/MFA gates, and (3) real headless-browser root `/` verification on custom domains.

---

## `v2.23` — Anti-Jitter Bottom Glossary, Top Expandable Persona Lens & Legacy `> 5,000w` Chapter Splits

**Manifest:** `58` rules (`+1` `SHOULD` rule `RFC-005-EXPANDABLE-TOP-PERSONA-LENS`; refined `RFC-005-GLOSSARY-TOOLTIPS`; `0` `MUST` added).

- **Amended [`RFC-005 Chapter 04`](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md) (`v1.5`):**
  - Refined **Section 4.2** to codify bottom-of-page collapsed-by-default `<details>` glossary disclosure, automatic prose term/alias annotation (`bindGlossaryTooltips` / `annotateGlossaryTermsInContent` with heading/code/interactive/nav/glossary exclusions), and anti-jitter hover-intent hysteresis (`>= 180ms` open / `>= 100ms` close, `pointer-events: none` unpinned, measured placement, `O(1)` idle listeners, zero `:hover` layout shift).
  - Added **Section 4.4** (`RFC-005-EXPANDABLE-TOP-PERSONA-LENS`) positioning the 6-Role Stakeholder Deep Dive at the top of showcase pages as a collapsed-by-default `<details>` disclosure (`~44–48px` summary bar showing active role + 1-line benefit headline); shifted Shared-First Propagation to Section 4.5.
- **Split 3 legacy `> 5,000`-word chapters** so 100% of `.md` files in `engineering-rfcs` stay `<= 5,000` words (`RFC-001 §15.1`):
  - `rfcs/rfc-001/04-testing-and-merge-gates.md` → `04-testing-and-merge-gates.md` + [`04b-ci-pipelines-and-scorecard.md`](./rfcs/rfc-001/04b-ci-pipelines-and-scorecard.md)
  - `rfcs/rfc-005/02-media-and-surface-contracts.md` → `02-media-and-surface-contracts.md` + [`02b-surface-craft-and-accessibility.md`](./rfcs/rfc-005/02b-surface-craft-and-accessibility.md)
  - `rfcs/rfc-003/README.md` → `README.md` + [`02-constrained-device-and-api-hardening.md`](./rfcs/rfc-003/02-constrained-device-and-api-hardening.md)

---

## `v2.22` — Atomic Doc/PR Budgets, Inert-Control UX, Glossary Tooltips & Shared-First Propagation

**Manifest:** `57` rules (`+6` `SHOULD` rules across `RFC-001 v2.14` and `RFC-005 v1.4`; `0` `MUST` added so downstream `rfc-score` stays green during Wave 2/3 rollout).

- **Added [`RFC-001 Chapter 06`](./rfcs/rfc-001/06-atomic-doc-and-pr-budgets.md) (`v2.14` Section 15):** `RFC-001-DOC-WORD-BUDGET` (`<= 2,500` words soft / `<= 5,000` hard per Markdown file; `CHANGELOG.md` and generated files exempt) and `RFC-001-PR-DIFF-BUDGET` (`warn 400` / `max 1,000` changed lines per PR, excluding lockfiles, generated artifacts, and baselines).
- **Added [`RFC-005 Chapter 04`](./rfcs/rfc-005/04-interactive-state-glossary-and-propagation.md) (`v1.4` Section 4):** `RFC-005-INERT-CONTROL-DISABLED` (controls suppressed by state render visibly disabled with `aria-disabled` + reason), `RFC-005-GLOSSARY-TOOLTIPS` (programmatic single-source glossary definition tooltips on hover/focus/tap), `RFC-005-DEDICATED-TOUR-SLOT` (non-occluding dedicated layout slot for Interactive Guided Walkthroughs), and `RFC-005-SHARED-FIRST-PROPAGATION` (shared package first, publish, then propagate).

---

## `v2.21` — RFC-006 Portable Agentic Context & RFC-004 v1.3

**Manifest:** `51` rules (`+6` `SHOULD`, all `RFC-006-*`; `0` `MUST` added). Problem: model switches truncated `38.7%` of a `37,488`-byte rules file, `4/5` downstream `AGENTS.md` pinned stale RFC versions, and session state lived only in chat ([PM-002](./docs/post-mortems/PM-002-model-switch-context-loss.md)).

- **Added [`RFC-006`](./rfcs/rfc-006/README.md) (`v1.0`)** — hub + 4 chapters; scope: project development, personal development, and the agentic workflow:
  - `RFC-006-CONTEXT-BUDGET`, `RFC-006-SINGLE-SOURCE-ADAPTERS`, `RFC-006-RFC-VERSION-PIN` (Section 1; promotion to `MUST` planned at `v2.22` after ecosystem adoption).
  - `RFC-006-HANDOFF-LEDGER` (Section 2), `RFC-006-COST-LEDGER` (Section 3, 11 cost dimensions), `RFC-006-COLLAB-CLAIMS` (Section 4).
- **Amended [`RFC-004`](./rfcs/rfc-004/README.md) (`v1.3`):** added `FM-AI-7` (model-switch context loss), `FM-AI-8` (cost blowout beyond tokens), `FM-AI-9` (multi-agent collisions); amended `FM-AI-5` and Section 4.2 (generated `AGENTS.md` with manifest-pinned versions); Section 4.4 reduced to a pointer to `RFC-006 Section 3`; added checklist items.
- **Added [`PM-002`](./docs/post-mortems/PM-002-model-switch-context-loss.md)** with the Goodhart table (rule-in-file vs rules-delivered, `AGENTS.md`-exists vs pins-current, summary-carried vs ledger).
- **Stacked on #32** (`v2.20`); rebase after #32 merges.

---

## `v2.20` — Spec Validator Drift Fix (`LAY`/`MED`) & Reasoned `rfc-allow` Suppression (`RFC-005` & `RFC-003` docs)

**Manifest:** `45` rules (unchanged); docs and validator-contract clarification only, driven by the v2.19 full-ecosystem audit.

- **`RFC-005` Chapter 01:** `SPEC-LAY-*` → `layout` and `SPEC-MED-*` → `media` are now first-class invariant families (they were already in use across repos, but the validator rejected them — a Goodhart-style proxy drift). `business-logic` is documented as a **deprecated alias** of `business`, accepted until `@build-once-spa/governance` `0.2.0`.
- **`RFC-003` Section 2.3:** documents `// rfc-allow <RULE-ID>: <non-empty reason>` — next line only, that rule only, empty reason never suppresses, reviewed in the RFC-004 Section 4.5 Goodhart audit. Replaces obfuscation-to-dodge-a-regex with an explicit, auditable exception.

---

## `v2.19` — Adaptive Post-Mortem & Goodhart's Law Invariant Audit (`PM-001`) & Additive Backwards Compatibility (`RFC-004` v1.2 & `RFC-001` v2.13)

**Manifest:** `45` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-004` (`v1.2`) `Section 4.5` — Post-Mortem & Goodhart's Law Invariant Audit (`SHOULD` — Adaptive Signal-Driven Cadence):**
  - Replaces noisy blind weekly cron audits with an **adaptive signal-driven cadence**: (1) immediate event triggers on CI-Blind Escapes, 3-strike recurring error classes, or P0/P1/`delivery:verification-failed` reopens; (2) throughput/milestone reviews every `~10–15` merged PRs or major release boundary; and (3) a signal-gated 1st-Monday monthly safety-net workflow (`.github/workflows/goodhart-invariant-audit.yml`) that opens an issue ONLY when real signal (`>= 1` escape/reopen/rule-addition OR `>= 10` merged PRs) occurred and exits `0` silently (`Quiet cycle — 0 audit theater`) when quiet.
  - Codifies the **Bidirectional Pruning Rule**: every Goodhart audit evaluates both *gamed proxies* (false negatives that missed real bugs) AND *ceremonial/dead-weight rules* (false positives with `0` real catches over `30+` days for downgrade or removal).
  - **Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-004-GOODHART-INVARIANT-AUDIT` (`tier: "SHOULD"`, `weight: 4`, `section: "§4.5"`).
- **Expanded `RFC-001` (`v2.13`) `Section 7.4` — Backwards Compatibility, Additive Evolution & Deprecation Discipline (`SHOULD`):**
  - Defaults changes across public APIs, npm exports, CLI flags, CSS custom properties (`var(--token, fallback)`), URL query parameters, config schemas, and wire contracts to additive backwards compatibility with `@deprecated` shims during migrations; when a breaking change is justified, requires explicit notice, migration path/shim where appropriate, and SemVer alignment (exempting private unexported helpers and `< 2 week` prototypes).
  - **Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-001-BACKWARDS-COMPAT-ADDITIVE` (`tier: "SHOULD"`, `weight: 4`, `section: "§7.4"`).
- **Published Reusable Template & Inaugural Post-Mortem:**
  - Added [`docs/post-mortems/POST_MORTEM_TEMPLATE.md`](./docs/post-mortems/POST_MORTEM_TEMPLATE.md) (Timeline/Detection Latency, 5-Whys, Goodhart's Law Audit Table, 4-Pillar Process Upgrades, and Bidirectional Rule Pruning).
  - Published [`docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md`](./docs/post-mortems/PM-001-ui-styling-and-slider-regression-wave.md) dissecting all 5 measured Goodhart traps from the UI/styling regression wave (`dispatchEvent` vs. real pointer drags, TV-locked `0→1` sweep, `68` `innerHTML` wipes & `162` hardcoded white-alpha literals behind a `100/100` RFC score, WebGL `fp16` `1/42000` underflow with `0` console errors, and isolated Tier-1 tests vs. Sculta-inspired 4-Tier Opaque-Box Matrix), linked to `openwebclient#45`–`#49` and `engineering-rfcs#29`.
- **Cross-Linked Governance Docs:** Updated `rfcs/rfc-001/README.md`, `rfcs/rfc-001/03-readability-and-conventions.md`, `rfcs/rfc-004/README.md`, `rfcs/rfc-005/README.md`, `README.md`, `AGENTS.md`, and `CONTRIBUTING.md` to `v2.19` (`45` rules).

---

## `v2.18` — Before & After Visual Evidence on UI PRs & Zero-FOUC First Paint (`RFC-005` v1.3)

**Manifest:** `43` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-005` (`v1.3`) `Section 2.6` — Before & After Visual Evidence on UI Pull Requests (`SHOULD` — `MUST` when UI-scoped):**
  - **Problem-First Framing:** Code diffs alone cannot prove CSS spacing, header clipping, Dark/Light contrast, or mobile overlap fixes—reviewers otherwise waste `10–25 min/PR` checking out branches locally or approve broken visuals blindly.
  - **Diff-Scoped Trigger ("When It Makes Sense"):** Applies **only** when a PR touches user-facing visual files (`*.css`, `index.html`, `*Styles.ts`, `*Render*.ts`, `src/views/**`, `src/components/**`, `packages/ui-*/**`, `workbench/**`, `examples/*/src/**`). Explicitly **exempts** pure backend, CLI, IaC/CDK, governance/AST, test-only, and docs-only PRs.
  - **Required Evidence & Escape Hatch:** UI-touching PRs include a `## Before & After Visual Evidence` section with inline **Before** (`main`/live) and **After** (branch) screenshots (Desktop + Mobile when layout/chrome changes), OR declare `No visual change: <1-line reason>` / apply `chore:no-ui-visual-change` for pure non-visual refactors inside UI files.
  - **Zero Git-History Bloat Invariant:** Screenshots **MUST** be attached via GitHub PR drag-and-drop attachments, ephemeral Gist/evidence URLs, or preview URLs—never commit raw review PNGs into `main` history.
  - **Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-005-PR-VISUAL-EVIDENCE` (`tier: "SHOULD"`, `weight: 5`, `section: "RFC-005 §2.6"`).
- **Tightened `RFC-005` `Section 2.4` with Zero-FOUC First Paint (`MUST` for User-Facing Frontends):**
  - Requires render-blocking inline critical theme CSS in `<head>` plus `<head>`-mounted stylesheets verified in headless E2E / post-deploy checks **with JavaScript blocked** so `0` white or default Times New Roman unstyled frames ever flash prior to hydration (updated `RFC-005-BOX-CONTAINMENT` rubric).
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-005/README.md`, `rfcs/rfc-005/01-canonical-product-spec-schema.md`, `rfcs/rfc-005/02-media-and-surface-contracts.md`, and `rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md` to `v2.18` (`43` rules).

---

## `v2.17` — Universal Cognitive Accessibility Standard & 6-Role Stakeholder Value Matrix (`RFC-005` v1.2)

**Manifest:** `42` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-005` (`v1.2`) `Section 2.5` — Universal Cognitive Accessibility & Interactive Guided-Discovery Standard (`SHOULD` — Tier 2 Soft Heuristic):**
  - Codifies layered cognitive scaffolding with **zero dumbing-down of technical rigor**, pairing two explicit floors:
    1. **Middle-Schooler UI/UX Intuitiveness Floor (Grade 6–8, Ages 11–14):** Unmistakable single primary starting action above the fold, everyday action verbs on interactive controls paired with optional technical subtitles (never opaque acronym-only buttons), immediate `< 150ms` visual cause-and-effect feedback (`PASS`/`BLOCKED` cues, live animations/charts), and a **1-click dismissible `3–5` step Interactive Guided Walkthrough Quest Bar** (modeled on the Lean *Set Theory Game* and *Tableau* guided tours) that explains *why* in one plain sentence, points to the exact control, and auto-checks off `[✓]` upon real interaction without slowing down experts.
    2. **High-Schooler Pedagogical Documentation Floor (Grade 9–12, Ages 14–18):** Everyday intuition/analogy *before* formal notation, formulas, or architecture diagrams; plain-English definition at first occurrence of every technical acronym (`ABAC`, `FSM`, `SARIF`, `LRUD`, `Brier Score`, `Columnar TypedArray`); concrete worked examples with tangible numbers; plain-English clickable `Section N — Topic` links (never bare `§`); and crisp *"Where to Go Next"* footers.
  - Includes a Before-vs-After Quantitative & Qualitative Impact Table (`< 30s` time-to-first-aha vs. `5–15 min` abandoned cold visits; `~25–60 eng-hrs/yr` reduced demo/onboarding walkthrough load) and explicit **`N/A` exemptions** for internal CLI plumbing, pure machine schemas, backend-only microservices, and `< 2 week` prototypes.
  - **Tier 2 (`SHOULD`) Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-005-GUIDED-ACCESSIBILITY` (`weight: 5`, `section: "RFC-005 §2.5"`).
- **Expanded Stakeholder Value Matrix to Full 6-Role Spectrum (`README.md` & `CONTRIBUTING.md`):**
  - Expanded from 4 roles to all **6 stakeholder perspectives**: `Product Designer`, `Staff / Principal Engineer`, `Engineering Manager / PM`, `VP of Engineering / CTO`, **`Founder / CEO`** (capital efficiency, runway extension, regulated enterprise deal velocity, zero vendor lock-in), and **`Academic / CS Researcher`** (pinned immutable replication tags `--ref v2.17`, deterministic synthetic `__fixtures__/` datasets, controlled Before-vs-After ablations, zero-egress IRB/HIPAA safety, and explicit *Where Not to Adopt* / Threats to Validity).
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-005/README.md`, `rfcs/rfc-005/01-canonical-product-spec-schema.md`, `rfcs/rfc-005/02-media-and-surface-contracts.md`, and `rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md` to `v2.17` (`42` rules).

---

## `v2.16` — Deterministic Container-Aware Display Matrix & Element-Level Box-Containment Floor (`RFC-005` v1.1)

**Manifest:** `41` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-005` (`v1.1`) `Section 2.4` — Deterministic Container-Aware Display Matrix & Element-Level Box-Containment Floor (`MUST` for User-Facing Frontends):**
  - Codifies pure dual-input layout resolution `(DeviceContext, ContainerDimensions, OverrideOptions?) -> ResolvedDisplayLayout` backed by `ResizeObserver` + CSS `@container` (replacing one-shot boot checks and raw `window.innerWidth` branching), bidirectional `< 640px` (`mobile-compact`) ↔ `>= 1024px`/`1440px` (`desktop-standard`/`desktop-wide`) restoration with zero reload/oscillation, `height < 520px` `heroDensity: 'compact'` clamping, and `tv`/`console`/`dpad` → `tv-10ft`/`tv-compact` (`collapsed-rail`, `>= 48px` hit targets).
  - Models the override escape hatch as a **toggleable feature flag** (`displayMatrix.strictBinding`, default `true`) unlocking both discrete `overrideMode` selection and a **continuous `0 → 1` dogfooding scale** (`overrideScale ∈ [0, 1]` mapping across `[320px, 1920px]` by default, plus `?layout=<mode>` / `?layoutScale=<0..1>` URL params and `?layout=auto` restore) with strict 3-tier precedence (`api > query > none`), observable `strictBinding`/`isOverridden`/`overrideSource` fields, and `data-layout-strict`/`data-layout-override` container attributes.
  - Codifies the **Element-Level Box-Containment Floor (Anti-Slop Gate)** across `390px`, `768px`, and `1280px`/`1440px` (plus continuous `0 → 1` E2E sweeps): `0` SVG `<text>` overflows or `< 4px` inner-margin kissing inside `<rect>`, `0` HTML controls/cards/pills/headers escaping parent bounds (`childRect.right > parentRect.right + 1`) or overflowing non-scrollable containers (`el.scrollWidth > el.clientWidth + 1`), and `0` visible content cards stuck at `opacity: 0` after route load, resize, or filter switching.
  - **Tier 1 (`MUST`) Rules Mapped in `rules/rfc-manifest.json`:** Added `RFC-005-DISPLAY-MATRIX` (`weight: 10`, `section: "RFC-005 §2.4"`) and `RFC-005-BOX-CONTAINMENT` (`weight: 10`, `section: "RFC-005 §2.4"`).
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-001/04-testing-and-merge-gates.md`, `rfcs/rfc-005/README.md`, `rfcs/rfc-005/01-canonical-product-spec-schema.md`, `rfcs/rfc-005/02-media-and-surface-contracts.md`, and `rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md` to `v2.16` (`41` rules).

---

## `v2.15` — Language-Agnostic Strongly-Typed-First Code, Scripts & Automation (`RFC-001` v2.12)

**Manifest:** `39` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-001` (`v2.12`) `Section 7.7` — Language-Agnostic Strongly-Typed-First Code, Scripts & Automation (`SHOULD`):**
  - Codifies defaulting to statically/strongly typed languages and strict-typed modes across all ecosystems wherever practical: strict erasable `.ts` on Node `>= 22.18` (limiting `.js`/`.mjs`/`.cjs` strictly to `bin/` shims or non-`.ts` third-party configs), full PEP 484/604 annotated Python (`from __future__ import annotations`, `dataclass`/`TypedDict`/`Protocol`, `mypy --strict`/`pyright`), and typed TypeScript/Python/Go/Rust CLIs over untyped Bash/zsh once logic exceeds `~30` lines or performs JSON parsing, branching, retries, or network API calls.
  - **Tier 2 (`SHOULD`) Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-001-STRONGLY-TYPED-FIRST` (`weight: 5`, `section: "§7.7"`).
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-001/README.md`, `rfcs/rfc-001/03-readability-and-conventions.md`, and `rfcs/rfc-001/05-checklist-and-anti-patterns.md` to `v2.15` (`39` rules).

---

## `v2.14` — Deterministic 5-State Ticket Delivery Lifecycle FSM & Closed-Loop AI Supervision (`RFC-001` v2.11 & `RFC-004` v1.1)

**Manifest:** `38` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-001` (`v2.11`) `Section 10.12.5` — Deterministic 5-State Ticket Delivery Lifecycle FSM (`MUST`):**
  - Codifies a strictly mutually exclusive, 100% CI event-driven 5-state delivery label machine (`delivery:in-progress` → `delivery:merged-pending-prod` → `delivery:verification-failed` [auto-reopening `#N` + failing run URL & failure class] / `delivery:remediating` → `delivery:live-verified` [terminal gate only, auto-closing if reopened + verified live URL or package version & commit SHA]) with a Mermaid `stateDiagram-v2` (including `LiveVerified → VerificationFailed` on scheduled/canary live regressions).
  - Enforces 4 structural determinism invariants: Single-State Mutual Exclusion, Zero Manual Dragging, Auto-Reopen on Post-Merge Failure, and Immutable Timeline Audit Trail, with repo-type terminal gates (`post-deploy-regression` for deployed SPAs/mirrors, `publish-packages` for npm packages/CLIs, `main` merge gate for pure docs/RFCs/non-deployed repos).
  - Adds a **Product-Designer-Friendly Plain-Language + Quantitative & Qualitative Before-vs-After Table** grounded in the observed `60%` drift rate across `5` active repos and conservative `10`-engineer / `160` PR/mo / `$125/hr` assumptions (`85–210 eng-hrs/yr` / `$10,600–$26,250/yr` reclaimed, `2–48 hours → 60–180 seconds` detection latency, `8–15% → 0%` false-*"Done"* tickets, plus explicit trade-offs and where not to adopt).
  - **Tier 1 (`MUST`) Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-001-DELIVERY-LIFECYCLE-FSM` (`weight: 10`).
- **Added `RFC-004` (`v1.1`) `Section 3.7` — Closed-Loop AI Agent Supervision: Eliminating *"Hallucinated Done"* (`MUST`):**
  - Closes the verification loop (`merge → verify → fail/reopen → remediate → live-verified`) so neither human engineers nor autonomous AI coding orchestrators can claim production completion until the terminal CI/live gate stamps `delivery:live-verified`.
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-001/README.md`, `rfcs/rfc-001/05-checklist-and-anti-patterns.md`, and `rfcs/rfc-005/03-ci-cd-architecture-and-contribution-sync.md` to `v2.14` (`38` rules).

---

## `v2.13` — Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`RFC-001` v2.10)

**Manifest:** `37` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-001` (`v2.10`) `Section 10.12` — Mandatory Post-Merge CI & Post-Deploy Live Origin Regression Gate (`MUST`):**
  - Codifies the org-wide invariant that merging a PR **MUST NOT** be treated as *"verified live,"* paired with a quantitative Before-vs-After impact table (`> 95%` faster deploy regression detection, `~25–65 eng-hrs/yr` reclaimed across stale-drift and concurrent-PR incidents) and explicit scope exemption for non-deployed libraries/CLIs/IaC (Stages 2–4 exempt; Stage 1 still applies).
  - Enforces a 4-stage post-merge & post-deploy pipeline for every deployable SPA, interactive demo, and cross-repo mirror: (1) post-merge `main` merge-gate re-execution catching concurrent-PR coverage/bundle-budget drift, (2) canonical `<origin>/version.json` source-SHA parity check with bounded CDN propagation retry polling, (3) non-root deep-link HTML fallback verification, and (4) live headless Chromium smoke & regression against the deployed public URL (`0` console errors, `0` uncaught `pageerror` exceptions, `0` HTTP `>= 400` asset failures, populated non-empty DOM hydration, `0px` horizontal overflow across desktop/mobile viewports, and critical interactive/API smoke probes).
  - **Tier 1 (`MUST`) Rule Mapped in `rules/rfc-manifest.json`:** Added `RFC-001-POST-DEPLOY-REGRESSION` (`weight: 15`).
- **Cross-Referenced in `RFC-005` Chapter 03 (`03-ci-cd-architecture-and-contribution-sync.md`):**
  - Connects `RFC-001 Section 10.12` as the mandatory live-origin enforcement bookend of the Thin Product Contract (`RFC-005`), closing the loop from pre-merge `dist/` `[SPEC-*]` E2E checks to live canonical public-origin verification.
- **Synchronized Ecosystem Governance Docs:** Updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `docs/TECH_STACK_ONBOARDING.md`, `rfcs/rfc-001/README.md`, and `rfcs/rfc-001/05-checklist-and-anti-patterns.md` to `v2.13` (`37` rules).

---

## `v2.12` — Opt-In Executable Product & Experience Specification Contract (`RFC-005` v1.0)

**Manifest:** `36` executable rules mapped across `5` active RFC specifications (`RFC-001`..`RFC-005`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-005` (`v1.0`) — Opt-In Executable Product & Experience Specification Contract *(Thin Product Contract — Hub + 3 Chapters)*:**
  - Introduces a lightweight, strictly opt-in `spec/product-spec.json` (`5–15` behavioral `SPEC-VIS`/`INT`/`BIZ`/`PERF` invariants bound directly to headless E2E test tags) for user-facing product/app repositories—explicitly exempt (`N/A`) for pure utility libraries, CLIs, IaC-only stacks, and `< 2 week` prototypes, with zero brittle pixel-diff or aesthetic lock-in.
  - **Chapter 01 (`01-canonical-product-spec-schema.md`):** Full Configuration & Data Contract for `spec/product-spec.json` (`schemaVersion: "1.0"`), In-Scope vs. Out-of-Scope behavioral matrix, optional `docs/PRODUCT_SPEC.md` prose view, and frictionless single-PR amendment workflow.
  - **Chapter 02 (`02-media-and-surface-contracts.md`):** Copy-ready reference contracts for Cinema Video Players (integrated viewport HUD `SPEC-VIS-001`, edge-to-edge fullscreen continuity `SPEC-VIS-002`, auto-hide + caption glide `SPEC-VIS-003`, dual-mode Desktop keyboard + 10-foot LRUD parity `SPEC-INT-001`, structured 4-state subtitle diagnostics `SPEC-BIZ-001`), Browse/Catalog/Reader/Auth/Paywall surfaces, and Portfolio Live Demo parity.
  - **Chapter 03 (`03-ci-cd-architecture-and-contribution-sync.md`):** Zero-cost skip for non-opted-in repos, `< 50ms` schema + test-tag binding validation, thin PR template checkbox, and `RFC-004` + `AGENTS.md` AI guardrails (read before edit, never silently weaken `SPEC-*` invariants).
  - **Tier 2 (`SHOULD`) Advisory Rules Mapped in `rules/rfc-manifest.json`:** `RFC-005-PRODUCT-SPEC-CONTRACT`, `RFC-005-PLAYER-CONTROLS-INTEGRATED`, and `RFC-005-SUBTITLE-DIAGNOSTICS`.

---

## `v2.11` — Elite Device-Lab DRM, Memory & Wake-Lock Hardening (`RFC-003 Section 2.8`)

**Manifest:** `33` executable rules mapped across `4` active RFC specifications (`RFC-001`..`RFC-004`), verified by `scripts/verify-manifest-parity.mjs`.

- **Expanded `RFC-003` (`v1.7`) `Section 2.8` — Device-Lab & Hardware Certification Hardening Invariants (Invariants 11–16):**
  - Codifies 6 additional clean-room streaming hardware invariants grounded strictly in public projects (`Shaka Player`, `hls.js`, `dash.js`, Apple WebKit FairPlay Streaming, Chromium 53–68 WebViews, W3C Screen Wake Lock).
  - **Tier 1 (`MUST`) — Added `RFC-003-DEVICE-LAB-MEMORY-AND-DRM` (`weight: 10`):** FairPlay application certificate `6h` bounded TTL with explicit invalidation and single `401`/`403`/`412` CKC auto-rotation retry (#11), HTML5 `TextTrack` disable + cue removal during `BaseElement.teardownMediaElements()` and player teardown (#13), and `createQoeBeaconTransport` `maxQueueSize` (`500`) ring-buffer cap with `droppedCount` accounting (#14).
  - **Tier 2 (`SHOULD`) — Expanded `RFC-003-DEVICE-LAB-MEDIA-AND-INPUT` (`weight: 4`):** Smart TV cold-boot HTTP `Date` clock-skew detection (`|server - local| > 60s` emitting `drm:clock-skew-detected`, #12), MSE/Shaka low-memory `safeSeekOffset`/`manifest.retryParameters` + `playback:quota-exceeded`/`playback:decode-error` recovery signals (#15), and W3C `navigator.wakeLock` / Tizen `webapis.appcommon.setScreenSaver` acquire, `visibilitychange` re-acquire, and pause/unmount release lifecycle (#16).

---

## `v2.10` — Device-Lab & Hardware Certification Hardening Invariants (`RFC-003 Section 2.8`)

**Manifest:** `32` executable rules mapped across `4` active RFC specifications (`RFC-001`..`RFC-004`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-003` (`v1.6`) `Section 2.8` — Device-Lab & Hardware Certification Hardening Invariants (`MUST` / `SHOULD`):**
  - Codifies 10 clean-room hardware-proven invariants grounded in public OEM store certification standards (Samsung Tizen Seller Office, LG webOS Seller Lounge), W3C EME/MSE/Page Visibility specifications, and Safari/iOS WebKit runtime constraints, paired with a Before-vs-After OEM certification rejection-risk analysis.
  - **Tier 1 (`MUST`) — Mapped as `RFC-003-DEVICE-LAB-STORAGE-AND-LIFECYCLE` (`weight: 10`):** Canary-guarded Web Storage boot fallback (`try/catch` + in-memory map), Tizen `registerKeyBatch` hardware playback key registration & IME/input-safe D-pad guards, focus-trapped root-Back Exit Confirmation modal contract, `visibilitychange`/`pagehide` decoder suspend/resume + telemetry beacon flush + focus restoration, `<= 1500ms` bounded `Promise.allSettled` EME/CDM teardown, and `INVALID_STATE`-isolated native `avplay` state-machine cleanup.
  - **Tier 2 (`SHOULD`) — Mapped as `RFC-003-DEVICE-LAB-MEDIA-AND-INPUT` (`weight: 4`):** Explicit `video.play()` `NotAllowedError` autoplay policy handling, per-window capped MSE gap-jump recovery + hardware-decoder stall watchdog, legacy-TV safe `scrollIntoView` (non-smooth on constrained TVs) + `recoverFocus()`, and one-shot per-session `MediaSegment` intro/outro auto-skip.

---

## `v2.9` — Explicit Data Contracts (`Section 10.10`) & 6-Class Ecosystem Propagation Matrix (`Section 10.11`)

**Manifest:** `30` executable rules mapped across `4` active RFC specifications (`RFC-001`..`RFC-004`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-001 Section 10.10` — Explicit Data Contracts for Configurable Abstractions (`SHOULD`; `MUST` for Published CLIs & Configs):**
  - Requires source-verified 5-part Configuration & Data Contracts in package `README.md` files (complete option/schema table with types, defaults, constraints & merge behavior; deterministic resolution precedence order; explicit preset expansion matrix; CLI flags, env vars & exit codes; exported adapter & programmatic interfaces).
  - Mapped `RFC-001-EXPLICIT-DATA-CONTRACTS` into `rules/rfc-manifest.json`.
- **Added `RFC-001 Section 10.11` — Six-Class Ecosystem Propagation Matrix (`SHOULD`):**
  - Expands cross-surface propagation beyond breaking API changes to all six propagating changeset classes (Breaking Contracts, New Configurable Capabilities, UX/Visual Shifts, Architecture/Governance/Security Invariants, Distribution/Packaging Boundaries, Recurring 3-Strike Error Classes) with an explicit anti-ceremony exemption for isolated leaf refactors and typos.
  - Mapped `RFC-001-ECOSYSTEM-PROPAGATION-MATRIX` into `rules/rfc-manifest.json`.

---

## `v2.8` — AI Governance (`RFC-004`), Living Onboarding, Polish Parity & 3-Strike Escalation

**Manifest:** `28` executable rules mapped across `4` active RFC specifications (`RFC-001`..`RFC-004`), verified by `scripts/verify-manifest-parity.mjs`.

- **Added `RFC-004` (v1.0) — AI Usage, Agentic Governance, Contribution Guidelines & Verification Invariants:**
  - Tier 1 (`MUST`) invariants for post-edit proof, data/secret/IP privacy boundary, human accountability on irreversible boundaries, deterministic-only CI merge gates (`FM-2`), zero fabrication, and zero production placeholder stubs (`RFC-004-NO-PLACEHOLDER-STUBS`).
  - Tier 2 (`SHOULD`) heuristics for lightweight PR AI disclosure checkboxes, single-source repo `AGENTS.md`, anti-slop diff budgets, and token/context efficiency.
- **Added `RFC-001 Section 10.9` — Full Tech Stack Onboarding, Scalable Identity Defaults & Living Setup Freshness:**
  - Canonical [`docs/TECH_STACK_ONBOARDING.md`](./docs/TECH_STACK_ONBOARDING.md) spanning Layers 0–5 (`.nvmrc`, `gh`, Verdaccio/`npmjs.org`, single multi-org GitHub App with Organization Actions Secrets, AWS OIDC/CDK, Smart TV OEM packaging, `AGENTS.md`).
  - Mapped `RFC-001-ONBOARDING-STACK-FRESHNESS` into `rules/rfc-manifest.json`.
- **Strengthened `RFC-001 Section 10.8` — Cinema-Grade UI Craft & Cross-Portfolio Demo Polish Parity:**
  - Adaptive navigation chrome, obsidian neutral surfaces with hairline rims, monochrome `1.75px`-stroke SVG chrome, progressive disclosure, and mandatory polish propagation across all portfolio-featured demos.
- **Added `RFC-001 Section 10.4` & `14.1 C` — 3-Strike Error-Class Escalation & Parameterized PR-to-Ticket Sync:**
  - Mapped `RFC-001-ERROR-CLASS-ESCALATION` and `RFC-001-PR-TICKET-SYNC` (`@build-once-spa/governance`).
- **Strengthened `RFC-001 Section 10.7` — Deep Structural & Systems-Impact Metrics Default:**
  - Replaced commit/LOC vanity metrics with six structural engineering signals alongside quantitative adoption & pedagogical ROI deltas.

---

## `v2.7` — DAG Cycle Detection, Cold-Start UX & Pedagogical Boundary Proof

- Added `RFC-001-NO-CYCLES` (`graph` engine) enforcing strictly acyclic package and module dependency graphs.
- Added `RFC-001 Section 10.6` (4-Level Cold-Start Walk-In UX) and `Section 10.3` Pedagogical Overview-to-Isolation Boundary Proof.

---

## `v2.6` — Executable RFC Sync (`FM-1`–`FM-5`), Semantic Readability & Zero-Trust Parity

- Initial pinned executable manifest (`rules/rfc-manifest.json`) enforcing strict TypeScript, zero `process.env.*` in controllers, zero empty `catch {}`, zero wildcard IAM, zero raw `fetch()` in UI views, and spec-to-manifest parity (`FM-5`).

---

## Where to Go Next

- **Navigation:** [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](./rules/rfc-manifest.json) &nbsp;·&nbsp; [**🤝 Contributing →**](./CONTRIBUTING.md)
