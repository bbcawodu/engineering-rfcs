---
description: 4-Pillar sync, ticket-first & assign-at-start, onboarding freshness, explicit data contracts, 6-class propagation, 5-state Delivery FSM, and workflow stage DAGs
---

# Delivery, Lifecycle, Data Contracts & Workflow DAGs

## 4-Pillar Invariant Sync, Ticket Sync & 3-Strike Escalation
- Promote true invariant or contract shifts across RFCs, IaC/CI gates, applicable repositories (in small, opt-in per-invariant slices), and AI tooling (`AGENTS.md`, AST linters) — never leave invariants stranded in prose alone.
- When the same defect class recurs 2–3 times (e.g., stale derived artifacts, SHA drift, unlinked tickets), escalate structurally via single-source derivation, automated sync, or CI/AST enforcement rather than shipping another point patch (`RFC-001 Section 14.1 C`).
- Create or claim the atomic issue in the repository where the code lives **before** opening the PR and link every contributor PR to it (`Closes #<N>`); `chore:no-ticket`/`hotfix` are narrow human-applied exemptions only (never self-applied by agents).
- Keep backlog creation/planning unassigned unless the human explicitly asks; assign/claim the owner only at work start before branching/coding (`RFC-001 Section 10.4`), and never overwrite an existing assignee.
- Keep personal portfolio, all live demos/workbenches, screenshots, `README.md`, and `DEMO.md` synchronized and visually verified.

## Scalable Identity Defaults & Onboarding Freshness (`SHOULD` — `RFC-001 Section 10.9`)
- Default to short-lived federated/app-scoped credentials (AWS/npm OIDC and single multi-org GitHub App Organization Actions Secrets `GOV_APP_ID` + `GOV_APP_PRIVATE_KEY`) over per-repo PAT rotation.
- Whenever runtime versions (`.nvmrc`), registry publishing, CI auth/secrets, cloud bootstrap, or target-device packaging change, update [`docs/TECH_STACK_ONBOARDING.md`](../../docs/TECH_STACK_ONBOARDING.md), downstream `CONTRIBUTING.md`/`README.md` pointers, and `.ai/` sources in the same rollout.

## Explicit Data Contracts, Backwards Compatibility & 6-Class Propagation (`MUST`/`SHOULD` — `RFC-001 Sections 7.4, 10.10–10.11`)
- Default changes across public APIs, npm exports, CLI flags, CSS custom properties (`var(--token, fallback)`), URL query parameters, config schemas, and wire contracts to additive backwards compatibility with `@deprecated` shims during migrations; when a breaking change is justified, ship explicit notice, migration path/shim, and SemVer alignment (`RFC-001 Section 7.4`).
- Every configurable package, CLI, preset, runtime payload, or IaC construct ships a source-verified 5-part Configuration & Data Contract in `README.md`:
  1. Schema/types/defaults/merge behavior
  2. Deterministic precedence order
  3. Explicit preset expansion matrix
  4. CLI flags/env vars/exit codes
  5. Exported interfaces
- Evaluate non-trivial changes against the **6 Propagating Changeset Classes** (Breaking Contracts, New Configurable Capabilities, UX/Visual Shifts, Architecture/Governance/Security Invariants, Distribution/Packaging Boundaries, Recurring 3-Strike Error Classes) and propagate across affected surfaces, skipping isolated leaf refactors/typos.

## Mandatory Post-Merge CI, Live-Origin Regression & 5-Phase Delivery FSM (`MUST` — `RFC-001 Sections 10.12, 10.12.5, 10.12.6`)
- Never treat *"PR merged"* as *"verified live."* Enforce:
  1. Post-merge `main` merge-gate re-execution
  2. Canonical `<origin>/version.json` source-SHA parity polling (absorbing CDN propagation)
  3. Non-root deep-link HTML fallback checks
  4. Live headless Chromium smoke/regression (`0` console/page errors, `0` HTTP `>= 400` asset failures, populated DOM hydration, `0px` desktop/mobile overflow, and critical interactive/API or opted-in `RFC-005` `[SPEC-*]` probes)
  5. Complete all-run audit for the exact merged SHA (`RFC-001 Section 10.12 Stage 5`) before reporting completion.
- Advance tracked issues via strictly `1` active CI-driven mutually exclusive `delivery:*` label:
  `delivery:in-progress` -> `delivery:merged-pending-prod` -> `delivery:verification-failed` (auto-reopening `#N` + failing run URL) / `delivery:remediating` -> `delivery:live-verified` (with verified live URL or package version + commit SHA).
- Verification tiers/floors (`agentic`, `dev`, `qa`) are orthogonal SHA-bound ledger state — never disjoint `delivery:*` labels; `delivery:live-verified` means the configured stage floor (default `agentic`) passed at the verified SHA and the Project `Verification` field is an advisory projection.

## Workflow Stage DAGs (`MUST` — `RFC-001 Section 10.4.1`)
- Every CI/deploy/preview/publish/agentic automation workflow MUST express explicit stage dependencies (`needs:` / stages / `depends_on` or fail-fast awaited orchestration): `typecheck/lint -> build -> test -> deploy -> post-deploy verify -> downstream side effects`.
- Fail closed on failure, cancel, timeout, or unexpected skip; keep only labeled cleanup/rollback/report branches off the correctness path; avoid cross-workflow races; preserve parallel independent checks; scope fast paths/human-approved exceptions explicitly.
