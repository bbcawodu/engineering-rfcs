<div align="center">

# RFC-004 / 04d: Pre-Push Parity & Pre-Submit PR Policy Gate

**Section 4.14, 4.16 & 4.17 — VCS-agnostic tree-digest verification stamps, offline lockfile parity, `ChangeSubmissionPort` pre-submit policy validation, `--no-verify` prohibition, frequent base-branch rebasing, and post-wave context/governance sync.**

[![RFC-004 v1.15](https://img.shields.io/badge/RFC--004-v1.15%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Hub →**](./README.md) &nbsp;·&nbsp; [**4.14 Pre-Push Parity Gate →**](#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate)

</div>

---

### 4.14 Pre-Push Parity & Pre-Submit PR Policy Gate (`MUST` — `RFC-004-PRE-PUSH-PARITY-GATE`)

> **Examples & Counter-Examples:** [`RFC-004-PRE-PUSH-PARITY-GATE`](../../examples/rfc-004.md#rfc-004-pre-push-parity-gate)

**Problem Statement:** Pushing unverified commits, mismatched `package.json` / lockfile pairs, or incomplete PR/MR metadata wastes remote CI minutes, triggers avoidable `pr-policy` failures, and creates a false sense of readiness when local hooks are bypassed with `--no-verify`. Enforcing deterministic parity locally—across any VCS or CI host—catches drift before bytes leave the workstation.

1. **VCS-Agnostic Tree-Digest Verification Stamp (`MUST`):** Local verification (`build-once-gov verify`) **MUST** compute a deterministic working-tree digest and emit `.build-once/verified-tree.json` keyed by that digest before any remote push proceeds. A pre-push gate **MUST** fail closed if the stamp is missing, expired, or does not match the current tree digest (excluding untracked ignored files). Keying by tree digest rather than host-specific branch refs keeps verification portable across Git, Jujutsu, and CI mirrors.
2. **Offline Lockfile Parity on `package.json` Edits (`MUST`):** Whenever `package.json` is modified, local pre-push and pre-submit checks **MUST** verify lockfile-to-manifest parity offline (e.g., `npm ci --dry-run` / `npm install --package-lock-only --ignore-scripts` parity or lockfile graph check) prior to pushing or opening a PR/MR so broken dependency graphs never reach remote CI.
3. **Pre-Submit PR/MR Policy Validation via `ChangeSubmissionPort` (`MUST`):** Before creating or updating a remote PR/MR (`gh pr create` / `gh pr edit`), tooling **MUST** write the PR body to a file and validate PR/MR metadata locally—conventional title, linked issue/ticket (`Closes #<N>` or tracker reference), required template sections, checklist completeness, diff-size budgets, and Zone 1 safety—via `build-once-gov check-changeset --body-file <path> --title "<title>" --head-branch "<branch>"` (`ChangeSubmissionPort`), never relying on remote CI to catch PR policy errors.
4. **Prohibition of `--no-verify` Hook Bypasses (`MUST`):** Contributors and autonomous agents **MUST NOT** pass `--no-verify` (or equivalent hook-skipping flags) to `git commit` or `git push` to bypass local parity or policy gates. Under [`Section 3.3`](./README.md#33-human-accountability--irreversible-action-validation-gates-must), `--no-verify` is a Zone 1 bypass requiring explicit, single-use human approval for documented emergency recovery only.
5. **Generator-vs-Validator Fixed-Point Parity (`MUST`):** Whenever tooling both renders a governance artifact (such as a PR/MR template or checklist) and validates it in policy checks, automated unit tests **MUST** assert round-trip fixed-point parity (`validate(generate(artifact)) === PASS` with zero manual edits) so generator and validator contracts cannot drift apart.
6. **SHA-Bound Expected-vs-Completed Remote CI Completeness (`MUST`):** Before any agent, CLI, or merge gate reports remote CI as passing or *"all gates passed"*, it **MUST** verify all four conditions against the remote VCS/CI API rather than inferring readiness from local verification metrics or `mergeable` state alone:
   - **Exact `headRefOid` Binding:** Evaluated checks match the exact pushed PR/MR head commit SHA (`headRefOid`), never an earlier commit or local working tree.
   - **Expected-vs-Observed Required Check Completeness (`observed >= expected`):** Every required status check registered on the target branch ruleset/protection is present in the observed check roll-up (`observed >= expected`).
   - **Zero Pending Checks (`pending === 0`):** Zero required or active checks remain in `QUEUED`, `IN_PROGRESS`, `WAITING`, or `PENDING` state.
   - **All Required Checks `SUCCESS`:** Every required check concluded with `SUCCESS` (no `FAILURE`, `TIMED_OUT`, `CANCELLED`, or unexpected `SKIPPED`).
   Report local verification metrics separately from remote CI status (`headRefOid`, `X/Y` completed, `Z` pending).

- **Goodhart & Anti-Ceremony Guardrails (`SHOULD`):** Keep `.build-once/verified-tree.json` strictly local (`.gitignore`-excluded, never committed) and derive the tree digest solely from tracked/staged content plus lockfiles so unrelated editor metadata never invalidates a valid stamp.

### 4.16 Frequent Base-Branch Rebase Invariant (`SHOULD` — `RFC-004-FREQUENT-BASE-REBASE`)

> **Examples & Counter-Examples:** [`RFC-004-FREQUENT-BASE-REBASE`](../../examples/rfc-004.md#rfc-004-frequent-base-rebase)

Long-lived feature branches drift from `origin/main`, accumulating silent semantic conflicts and re-introducing superseded literals, rule counts, or retired patterns after upstream merges.

- **Frequent Rebase onto `origin/main` (`SHOULD`):** Contributors and autonomous agents **SHOULD** rebase feature branches onto `origin/main` at task start, after upstream merges, and immediately before pre-push verification so conflicts and stale-base literals fail fast locally rather than failing in remote CI.

### 4.17 Post-Wave Context Hub & Governance Package Sync (`MUST` — `RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`)

> **Examples & Counter-Examples:** [`RFC-004-POST-WAVE-CONTEXT-AND-GOV-SYNC`](../../examples/rfc-004.md#rfc-004-post-wave-context-and-gov-sync)

**Problem Statement:** When a governance or RFC wave merges and publishes, leaving the context hub or downstream repositories pinned to the previous manifest or governance package version creates a stale-context cascade: subsequent agents load outdated rules and violate newly merged invariants on pass 1.

1. **Context Hub Pin Bump (`MUST`):** Immediately after a governance or RFC wave merges (and after any Zone 1 package publish completes), bump the pinned RFC manifest version and governance package version in the context hub.
2. **Context Sync & Local Install (`MUST`):** Re-run context sync and local install in the context hub so compiled adapters (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`), rule registries, skills, and on-demand modules match the newly merged wave.
3. **Downstream Repository Sync (`MUST`):** Run `repo sync` across target repositories so every repository's checked-in agent contracts and governance pins inherit the new invariants on pass 1.
4. **Stage-2 Self-Host Validation (`MUST`):** Governance, compiler, and policy-engine repositories **MUST** execute a Stage-2 self-host check—running the freshly built candidate binary (`C_new`) against the repository's own tree before release or publish—rather than relying solely on the previously published binary (`C_old`), preventing Ouroboros self-violations.

### 4.18 Acyclic Stratification, Stage-2 Self-Hosting & Generator Fixed-Point Gate (`MUST` — `RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT`)

> **Examples & Counter-Examples:** [`RFC-004-STAGE2-SELF-HOSTING-FIXED-POINT`](../../examples/rfc-004.md#rfc-004-stage2-self-hosting-fixed-point)

**Problem Statement:** Self-referential governance engines, code generators, and layered libraries silently break bootstrap determinism when lower layers import upper layers, when a newly modified linter/checker is exempted from checking its own source, or when a generator emits artifacts that fail the repository's own validator.

1. **Acyclic `L0`/`L1`/`L2` Stratification (`MUST`):** Codebases and governance toolchains **MUST** maintain a strict, acyclic dependency DAG across three strata:
   - **`L0` (Kernel Contracts, Primitives & Enums):** Zero upward imports into `L1` or `L2` (analogous to `Type 0` foundations).
   - **`L1` (Domain Engines, Validators & Generators):** May import `L0` only; **MUST NOT** import `L2`.
   - **`L2` (CLI Entrypoints, Adapters & Compositions):** May import `L0` and `L1`.
2. **Stage-2 Self-Hosting Dogfood Gate (`MUST`):** Whenever a governance checker, linter, or validator (`Check_new`) is modified, CI and pre-push verification **MUST** run the newly built checker against its own modified source (`Check_new(Source_new) = PASS`) with `0` violations—never exempting the checker from its own rules.
3. **Generator-Validator Round-Trip Fixed Point (`MUST`):** Every code, context-pack, manifest, or documentation generator (`Generate(x)`) **MUST** satisfy the round-trip fixed-point invariant `Validate(Generate(x)) = PASS` (and idempotence `Generate(Generate(x)) == Generate(x)`), verified deterministically in CI.

---

## Where to Go Next

- **Status:** You have completed **RFC-004 Chapter 04d** — Pre-Push Parity, Frequent Rebase, Post-Wave Sync & Stage-2 Self-Hosting Fixed-Point Gate (`Sections 4.14, 4.16, 4.17, 4.18`).
- **Hub:** [**🤖 RFC-004 — AI Usage & Agentic Governance →**](./README.md)
- **Manifest:** [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json)
