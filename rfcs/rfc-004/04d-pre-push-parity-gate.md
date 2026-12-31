<div align="center">

# RFC-004 / 04d: Pre-Push Parity & Pre-Submit PR Policy Gate

**Section 4.14 — VCS-agnostic tree-digest verification stamps, offline lockfile parity, `ChangeSubmissionPort` pre-submit policy validation, and `--no-verify` prohibition.**

[![RFC-004 v1.14](https://img.shields.io/badge/RFC--004-v1.14%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Hub →**](./README.md) &nbsp;·&nbsp; [**4.14 Pre-Push Parity Gate →**](#414-pre-push-parity--pre-submit-pr-policy-gate-must--rfc-004-pre-push-parity-gate)

</div>

---

**Rule Examples:** [`RFC-004-PRE-PUSH-PARITY-GATE`](../../examples/rfc-004.md#rfc-004-pre-push-parity-gate)

### 4.14 Pre-Push Parity & Pre-Submit PR Policy Gate (`MUST` — `RFC-004-PRE-PUSH-PARITY-GATE`)

**Problem Statement:** Pushing unverified commits, mismatched `package.json` / lockfile pairs, or incomplete PR/MR metadata wastes remote CI minutes, triggers avoidable `pr-policy` failures, and creates a false sense of readiness when local hooks are bypassed with `--no-verify`. Enforcing deterministic parity locally—across any VCS or CI host—catches drift before bytes leave the workstation.

1. **VCS-Agnostic Tree-Digest Verification Stamp (`MUST`):** Local verification (`build-once-gov verify`) **MUST** compute a deterministic working-tree digest and emit `.build-once/verified-tree.json` keyed by that digest before any remote push proceeds. A pre-push gate **MUST** fail closed if the stamp is missing, expired, or does not match the current tree digest (excluding untracked ignored files). Keying by tree digest rather than host-specific branch refs keeps verification portable across Git, Jujutsu, and CI mirrors.
2. **Offline Lockfile Parity on `package.json` Edits (`MUST`):** Whenever `package.json` is modified, local pre-push and pre-submit checks **MUST** verify lockfile-to-manifest parity offline (e.g., `npm ci --dry-run` / `npm install --package-lock-only --ignore-scripts` parity or lockfile graph check) prior to pushing or opening a PR/MR so broken dependency graphs never reach remote CI.
3. **Pre-Submit PR/MR Policy Validation via `ChangeSubmissionPort` (`MUST`):** Before creating or updating a remote PR/MR, tooling **MUST** validate PR/MR metadata—conventional title, linked issue/ticket (`Closes #<N>` or tracker reference), required template sections, checklist completeness, diff-size budgets, and Zone 1 safety—through the provider-agnostic `ChangeSubmissionPort` abstraction (`build-once-gov check-changeset`).
4. **Prohibition of `--no-verify` Hook Bypasses (`MUST`):** Contributors and autonomous agents **MUST NOT** pass `--no-verify` (or equivalent hook-skipping flags) to `git commit` or `git push` to bypass local parity or policy gates. Under [`Section 3.3`](./README.md#33-human-accountability--irreversible-action-validation-gates-must), `--no-verify` is a Zone 1 bypass requiring explicit, single-use human approval for documented emergency recovery only.

- **Goodhart & Anti-Ceremony Guardrails (`SHOULD`):** Keep `.build-once/verified-tree.json` strictly local (`.gitignore`-excluded, never committed) and derive the tree digest solely from tracked/staged content plus lockfiles so unrelated editor metadata never invalidates a valid stamp.

### 4.16 Frequent Base-Branch Rebase Invariant (`SHOULD` — `RFC-004-FREQUENT-BASE-REBASE`)

**Rule Examples:** [`RFC-004-FREQUENT-BASE-REBASE`](../../examples/rfc-004.md#rfc-004-frequent-base-rebase)

Long-lived feature branches drift from `origin/main`, accumulating silent semantic conflicts and re-introducing superseded literals, rule counts, or retired patterns after upstream merges.

- **Frequent Rebase onto `origin/main` (`SHOULD`):** Contributors and autonomous agents **SHOULD** rebase feature branches onto `origin/main` at task start, after upstream merges, and immediately before pre-push verification so conflicts and stale-base literals fail fast locally rather than failing in remote CI.

---

## Where to Go Next

- **Status:** You have completed **RFC-004 Chapter 04d** — Pre-Push Parity & Pre-Submit PR Policy Gate (`Section 4.14`).
- **Hub:** [**🤖 RFC-004 — AI Usage & Agentic Governance →**](./README.md)
- **Manifest:** [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json)
