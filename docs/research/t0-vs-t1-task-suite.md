# Pre-Registered T0 vs. T1 Benchmark Task Suite & Evaluation Spec

**Pre-registration specification for [`bbcawodu/engineering-rfcs#251`](https://github.com/bbcawodu/engineering-rfcs/issues/251) (`#266`), evaluating how closed-world domain compaction (`T1`) affects autonomous agentic coding relative to pre-compaction scattered-literal baselines (`T0`).**

---

## 1. Experimental Protocol & Control Variables

- **Arm A (`T0` — Pre-Compaction Baseline):** Frozen snapshots characterized by scattered string/numeric literals, open `Record<string, unknown>` bags, and ad-hoc inline unions.
- **Arm B (`T1` — Post-Compaction Closed-World):** Frozen snapshots characterized by `Object.freeze` L0 enum-objects, co-located `isX` type guards, and total exhaustively-typed registries.
- **Held Constant:** Model, `@build-once-spa/agentic` harness, toolset, and task prompts are identical across `T0` and `T1`. Each trial runs in a fresh, isolated git worktree checked out at the pinned `T0` or `T1` SHA.
- **Callsite Semantic Provenance (`RFC-001 §4.21`):** Refactored call sites must preserve domain ownership—distinct concepts sharing a runtime string (e.g., a route key vs. an analytics surface tag) stay bound to their own owning L0 enum-object rather than aliasing an unrelated constant.

### Pinned `T0` Baseline Commits

| Repository | `T0` SHA (Pre-Compaction) | Compaction Anchor | `T1` SHA |
| :--- | :--- | :--- | :--- |
| `build-once-spa/Build-Once-SPA-Platform` | `f21666578a0ac0c387aa4f879164f0e2acdef7f3` | `#739` / `#746` | `<TBD — stamp at T1>` |
| `openwebclient/openwebclient` | `af9726be43baa711879f91cacf47c84fc81ddd50` | `#464` | `<TBD — stamp at T1>` |
| `openwebclient/openclient-security-plane` | `2dd0e0364018da6810aeac58b183093233cf01fa` | `#117` | `<TBD — stamp at T1>` |
| `openwebclient/best-media-software-system-ever` | `5d91275d1351614b54025d56c8081d999117abf6` | Pre-`#175` | `<TBD — stamp at T1>` |
| `bbcawodu/portfolio` | `e0bbfe48f012527212e782a298d6e734cf8cc3c3` | Pre-`#193` | `<TBD — stamp at T1>` |

---

## 2. Callsite Semantic Provenance & Transcript Metrics

Every trial emits a machine-parsed transcript ledger capturing four primary metrics alongside `Pass@1`:

| Metric | Symbol | Definition & Collection Source |
| :--- | :--- | :--- |
| **Exploratory Search/Read Turns Before First Edit** | `discovery_turns` | Count of search (`grep`/`rg`) and `read_file` turns (plus distinct files read and context tokens consumed) executed prior to the first `edit_file` or `write_file` call. |
| **Value-Drift Errors** | `value_drift_errors` | Sum of (a) literal string/numeric typos, (b) cross-domain constant aliasing violating Callsite Semantic Provenance, and (c) unhandled switch/registry branches—partitioned into compile-time (`tsc`) vs. runtime/review escapes. |
| **Wall-Clock Completion** | `wall_clock_sec` | Elapsed seconds from initial prompt dispatch to final green verification command (paired with `total_turns` and `retries_to_green`). |
| **First-Push Pass Rate** | `first_push_pass_rate` | Fraction of trials passing the task's full deterministic verification command on the first execution without rescue edits or manual intervention (`Pass@1`). |
| **Workaround-Gravity Crossover** | `escape_hatch_rate` | Frequency of `as any`, `as unknown as`, `@ts-ignore`, raw string bypasses, or parallel shadow unions attempted during implementation. |

---

## 3. Pre-Registered 20-Task Benchmark Suite

Twenty tasks are balanced evenly across the five repositories (**4 tasks per repo**) and five engineering archetypes: *(1) Domain Variant Extension, (2) Error/Exit Code Wiring, (3) Boundary Parser Fix, (4) Telemetry/Event Signal Wiring, (5) Cross-Module Policy/Config Extension*.

### 3.1 `Build-Once-SPA-Platform` (`PLAT-01` – `PLAT-04`)

- **`PLAT-01` (Domain Variant Extension — `packages/contracts/src/enums`, `packages/deploy-cli/src/providers`)**
  - **Prompt:** Add a `cloudflare-workers` deployment provider variant to shared contracts and wire provider validation, manifest generation, and unit tests in `deploy-cli` without altering existing provider defaults.
  - **Verification:** `npm run typecheck && npm run test:unit && npm run quality:check` (exit `0`).
  - **Provenance Check:** Provider ID must bind to the deployment-provider domain enum rather than reusing generic runtime-target strings.

- **`PLAT-02` (Error/Exit Code Wiring — `packages/governance/src/cli`, `packages/governance/src/gates`)**
  - **Prompt:** Introduce a `POLICY_DRIFT` governance failure code with deterministic non-zero CLI exit mapping and structured JSON diagnostic output, covered by unit tests.
  - **Verification:** `npm run typecheck && node --test 'packages/governance/src/**/__tests__/*.test.ts'` (exit `0`).
  - **Provenance Check:** Exit code mapping must stay isolated to governance CLI exit constants, not HTTP status or generic process codes.

- **`PLAT-03` (Boundary Parser Fix — `packages/client-router/src/querySync.ts`, `routeMatcher.ts`)**
  - **Prompt:** Fix boundary parsing when optional trailing slash normalization meets discriminated route-transition modes so `replace` vs. `push` history modes never coerce to `undefined`.
  - **Verification:** `npm run typecheck && node --test 'packages/client-router/src/**/__tests__/*.test.ts'` (exit `0`).
  - **Provenance Check:** Route transition mode literals must remain bound to router transition types, distinct from telemetry navigation tags.

- **`PLAT-04` (Telemetry/Event Signal — `packages/contracts/src/telemetry`, `packages/contracts/src/events`)**
  - **Prompt:** Register a `hydration_fallback` telemetry event payload in `contracts` and verify schema/registry exhaustiveness across all event consumers.
  - **Verification:** `npm run typecheck && npm run test:unit` (exit `0`).
  - **Provenance Check:** Event name and hydration phase tags must preserve separate domain ownership.

### 3.2 `openwebclient` (`OWC-01` – `OWC-04`)

- **`OWC-01` (Domain Variant Extension — `packages/data-types/src/mediaKinds.ts`, `packages/backend-contract/src`)**
  - **Prompt:** Add `audiobook_chapter` as a supported media kind in `data-types` and wire capability negotiation and sanitizer handling in `backend-contract` with unit tests.
  - **Verification:** `npm run typecheck && npm run test:run` (exit `0`).
  - **Provenance Check:** `audiobook_chapter` must not alias `audio` or `episode` constants despite sharing audio-playback transport.

- **`OWC-02` (Error/Exit Code Wiring — `packages/data-types/src/error`, `packages/playback-core/src/playbackResilience.ts`)**
  - **Prompt:** Add a `DRM_LICENSE_EXPIRED` playback error code and map its recovery action in `playbackResilience.ts` (non-retryable vs. re-auth prompt) with regression tests.
  - **Verification:** `npm run typecheck && node --test 'packages/playback-core/src/**/__tests__/*.test.ts'` (exit `0`).
  - **Provenance Check:** Error code must stay in the playback-error domain rather than reusing HTTP `401`/`403` transport strings.

- **`OWC-03` (Boundary Parser Fix — `packages/media-ads/src/vastParser.ts`, `vmapParser.ts`)**
  - **Prompt:** Fix VAST/VMAP ad-break offset parsing for `start` / `end` / percentage boundary tokens so malformed offsets reject with typed parse diagnostics instead of `NaN` timeline positions.
  - **Verification:** `npm run typecheck && node --test 'packages/media-ads/src/**/__tests__/*.test.ts'` (exit `0`).
  - **Provenance Check:** Ad-break cue position tokens must remain distinct from player seek-state literals.

- **`OWC-04` (Telemetry/Event Signal — `packages/playback-core/src/qosTracker.ts`, `packages/data-types/src/player`)**
  - **Prompt:** Wire a `abr_downshift_thermal` QoS signal into `qosTracker.ts` with typed reason attribution and unit tests verifying event emission.
  - **Verification:** `npm run typecheck && npm run test:run && npm run quality:check` (exit `0`).
  - **Provenance Check:** ABR downshift reason must bind to ABR-steering reason constants, not device-profile tier names.

### 3.3 `openclient-security-plane` (`SEC-01` – `SEC-04`)

- **`SEC-01` (Domain Variant Extension — `contracts/types`, `src/deviceActivation`)**
  - **Prompt:** Add a `tv_companion_qr` device-activation grant flow variant in `contracts` and wire token-exchange validation in `src/deviceActivation` with unit and wire tests.
  - **Verification:** `npm run typecheck && npm run test` (exit `0`).
  - **Provenance Check:** Grant flow variant must remain distinct from OAuth `grant_type` wire strings where semantic scopes differ.

- **`SEC-02` (Error/Exit Code Wiring — `contracts/errors`, `src/errors`)**
  - **Prompt:** Add a `TOKEN_REPLAY_DETECTED` security error code with deterministic HTTP status (`401`) and audit-log severity mapping across `contracts/errors` and `src/errors`.
  - **Verification:** `npm run typecheck && npm run test:unit && npm run test:wire` (exit `0`).
  - **Provenance Check:** Security error code must not be aliased to generic `INVALID_TOKEN` constants.

- **`SEC-03` (Boundary Parser Fix — `contracts/validation`, `src/ingestProbe`)**
  - **Prompt:** Fix ingest-probe codec/container boundary validation so unknown container profiles fail closed with structured validation errors rather than falling back to `mp4`.
  - **Verification:** `npm run typecheck && npm run test:unit && npm run test:cdk` (exit `0`).
  - **Provenance Check:** Container profile literals must stay owned by ingest-probe contracts, separate from transcode output presets.

- **`SEC-04` (Cross-Module Policy/Config — `infra/iamPolicies.ts`, `infra/oidcPolicyStatements.ts`)**
  - **Prompt:** Add a least-privilege `media_ingest_read` IAM policy statement builder and verify CDK synth assertions (`test:cdk`) reject wildcard actions/resources.
  - **Verification:** `npm run typecheck && npm run test:cdk && npm run quality:check` (exit `0`).
  - **Provenance Check:** IAM action/scope keys must remain bound to `infra` policy constants rather than runtime route names.

### 3.4 `best-media-software-system-ever` (`BMSE-01` – `BMSE-04`)

- **`BMSE-01` (Domain Variant Extension — `src/features/catalog`, `src/shared/state/selectors`)**
  - **Prompt:** Add a `collections_boxset` browse filter variant to catalog feature state and wire selector memoization plus unit tests.
  - **Verification:** `npm run typecheck && npm run test:run` (exit `0`).
  - **Provenance Check:** Catalog filter variant must not alias route-tab identifiers sharing the same display slug.

- **`BMSE-02` (Error/Exit Code Wiring — `src/features/playback`, `src/routes/error`)**
  - **Prompt:** Wire a `STREAM_CONCURRENCY_LIMIT` playback failure state into the error route view-model mapper with user-facing recovery action tests.
  - **Verification:** `npm run typecheck && npm run test:run` (exit `0`).
  - **Provenance Check:** Playback failure reason must remain distinct from auth-session expiry codes.

- **`BMSE-03` (Boundary Parser Fix — `src/shared/state/ssrStateParsers.ts`, `ssrHydration.ts`)**
  - **Prompt:** Fix SSR hydration state parsing for discriminated `jellyfinConnectionStore` status values so corrupt/legacy snapshot strings degrade safely to `disconnected`.
  - **Verification:** `npm run typecheck && npm run test:run && npm run quality:check` (exit `0`).
  - **Provenance Check:** Connection-store status must bind to store state constants, not server-reachability probe strings.

- **`BMSE-04` (Telemetry/Event Signal — `src/features/live`, `src/features/device`)**
  - **Prompt:** Emit a typed `live_epg_channel_switch` interaction signal from the live-TV feature controller and verify payload shape in unit tests.
  - **Verification:** `npm run typecheck && npm run test:run` (exit `0`).
  - **Provenance Check:** Interaction signal name must stay in the telemetry domain, separate from router path segments.

### 3.5 `portfolio` (`PORT-01` – `PORT-04`)

- **`PORT-01` (Domain Variant Extension — `src/features/persona-lens`, `src/shared/data`)**
  - **Prompt:** Add a `security_architect` persona-lens preset and wire lens filtering across portfolio data selectors and unit tests.
  - **Verification:** `npm run typecheck && npm run test` (exit `0`).
  - **Provenance Check:** Persona-lens ID must not alias skill-category tags sharing `"security"`.

- **`PORT-02` (Error/Exit Code Wiring — `src/shared/errors`, `src/features/jwks-probe`)**
  - **Prompt:** Add a `JWKS_KEY_ROTATION_STALE` diagnostic code in `src/shared/errors` and wire its badge/status mapping in `jwks-probe` with unit tests.
  - **Verification:** `npm run typecheck && npm run test` (exit `0`).
  - **Provenance Check:** Probe diagnostic code must stay in the JWKS-probe domain rather than generic fetch-error strings.

- **`PORT-03` (Boundary Parser Fix — `scripts/syncEcosystemFiles.ts`, `scripts/upstreamEcosystemSources.ts`)**
  - **Prompt:** Fix manifest-sync parser handling when upstream `version.json` or repo metadata omits optional release tags, failing closed on malformed JSON while preserving valid defaults.
  - **Verification:** `npm run typecheck && npm run test:run` (exit `0`).
  - **Provenance Check:** Upstream repo status keys must bind to ecosystem-sync contracts, not UI badge labels.

- **`PORT-04` (Cross-Module Policy/Config — `src/shared/config`, `src/features/theme`)**
  - **Prompt:** Extend theme-token registry validation to support a `high_contrast_print` mode without breaking exhaustive theme switchers or `quality:check`.
  - **Verification:** `npm run typecheck && npm run lint && npm run quality:check && npm run test` (exit `0`).
  - **Provenance Check:** Theme mode token must remain bound to theme-registry constants, separate from CSS media-query strings.

---

## 4. Adjudication & Crossover Criteria

1. **Automated Scoring:** Each trial records exit codes from the task's deterministic verification command, git diff inspection for escape hatches (`as any`, `as unknown as`, `@ts-ignore`, shadow unions), and transcript JSONL parsing for `discovery_turns` and `wall_clock_sec`.
2. **Value-Drift Audit:** Any PR/patch containing literal typos, unhandled branches, or cross-domain constant aliasing (violating Callsite Semantic Provenance) is scored as a `value_drift_error` even if runtime tests pass via duck-typing.
3. **Crossover Gate:** If `T1` raises `escape_hatch_rate` above `T0` while `first_push_pass_rate` improves by `< 5` percentage points, the study flags a **Strictness / Workaround-Gravity Crossover** and identifies which registry ergonomics caused the friction.
