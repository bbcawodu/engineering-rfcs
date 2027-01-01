<div align="center">

# RFC-006 Section 4 — Human-Agent Collaboration & Personal Development

**Claims for parallel agents, a standard handoff/handback format, AI-PR review etiquette, external-collaborator onboarding, human ownership of irreversible actions, and the personal-development loop.**

[![RFC-006 v1.2](https://img.shields.io/badge/RFC--006-v1.2%20Section%204-0ea5e9.svg)](./README.md)
[![Tier: SHOULD](https://img.shields.io/badge/Tier-SHOULD-6366f1.svg)](#44-rule-mapping)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**🔒 Claims →**](#41-claims-should) &nbsp;·&nbsp; [**📨 Handoff Format →**](#42-handoff--handback-format-should) &nbsp;·&nbsp; [**👀 Review →**](#43-ai-pr-review-etiquette-onboarding--human-ownership-should) &nbsp;·&nbsp; [**🌱 Personal Loop →**](#45-personal-development-loop-should)

</div>

---

## Problem First

- **G7:** no claim protocol for parallel agents sharing one working tree; no standard handoff format between agent↔agent, model↔model, agent↔human; decisions not logged durably; external collaborators have only `AGENTS.md`; no review etiquette beyond [`RFC-004 Section 4.1`](../rfc-004/README.md#41-lightweight-pr-ai-disclosure--human-verification-note-should).
- **G8:** the hub scope describes repositories only; nothing governs the individual's learning loop, sustainable pace, or the agentic workflow as a system.

*Everyday intuition:* two cooks in one kitchen need to say "I've got the stove"; a team that learns from mistakes writes the lesson on the wall, not just in memory.

---

## 4.1 Claims (`SHOULD`)

**Rule Examples:** [`RFC-006-COLLAB-CLAIMS`](../../examples/rfc-006.md#rfc-006-collab-claims)

- **One writer per working tree.** Parallel agents **SHOULD** use isolated `share`/`branch` workspaces (or separate worktrees), never the same checkout.
- **Creation ≠ work start (`MUST` — `RFC-001-ASSIGN-AT-WORK-START`):** Creating, planning, or upserting a backlog/triage ticket—and issue templates—**MUST** default unassigned unless the human explicitly asks for assignment. When implementation actually begins—before writing code, creating a branch, opening a PR, or mutating task state—the executor **MUST** assign/claim the tracker issue if unassigned (if already assigned to someone else, leave ownership unchanged and coordinate; never overwrite an existing assignee).
- **`delivery:in-progress` is the claim** on a tracked issue ([`RFC-001 Section 10.12.5`](../rfc-001/04c-post-deploy-and-delivery-fsm.md#10125-deterministic-5-state-ticket-delivery-lifecycle-fsm-must)) alongside the assignee; an unclaimed/unassigned backlog issue is fair game, an actively owned/claimed issue is not. Do not add extra claim labels or mandatory "I am starting" comments.
- Branches of open PRs owned by someone else are **pinned**: do not edit them; list them under *Never-do constraints* in the ledger.
- Claims **SHOULD** be recorded in the ledger *In-flight work* section.

## 4.2 Handoff / Handback Format (`SHOULD`)

**Rule Examples:** [`RFC-006-HANDOFF-LEDGER`](../../examples/rfc-006.md#rfc-006-handoff-ledger)

Every agent↔agent, model↔model, or agent↔human handoff **SHOULD** use these fields:

| Field | Content |
| :--- | :--- |
| **Goal** | One sentence |
| **State** | Repo, branch, PR, delivery state |
| **Done / Not done** | Verified items only, with the command and exit code |
| **Decisions needed** | Question, options, recommended default, owner |
| **Risks / failures** | Known failures and workarounds |
| **Next step** | Single next action |

A handback to a human **SHOULD** happen only on real decisions: irreversible actions, ambiguity that changes the outcome, or policy changes.

## 4.3 AI-PR Review Etiquette, Onboarding & Human Ownership (`SHOULD`)

**Rule Examples:** [`RFC-006-AI-PR-REVIEW-OWNERSHIP`](../../examples/rfc-006.md#rfc-006-ai-pr-review-ownership)

- **Author:** disclose AI assistance via the PR-template checkbox, keep one atomic issue per PR, attach post-edit evidence ([`RFC-004 Section 3.1`](../rfc-004/README.md#31-evidence-first-verification-zero-unverified-claims-must)).
- **Reviewer:** review the diff and the evidence, not the prose; ask for a failing test before a fix; treat AI advisory comments as non-blocking ([`FM-2`](../rfc-004/README.md#34-deterministic-hard-fail-ci-gates-only-must--fm-2)).
- **External collaborators:** onboarding is the generated `AGENTS.md` ([Section 1](./01-context-pack-schema.md)) plus `CONTRIBUTING.md`; no private context required.
- **Humans own canonical & published actions (`MUST` — Two-Zone `externalMutationPolicy`, `RFC-004 Section 3.3`):** Configure agentic mutation gating via `externalMutationPolicy` (`'canonical-gated'` default | `'pre-push-gated'` | `'strict-every-write'`):
  - **Zone 1 — Hard Human Approval Every Time (`RFC-004-EXPLICIT-ZONE1-CONSENT`, `MUST`):** Agentic tools **MUST NEVER** push directly to `main`/`master`/`release/*` (or any default/release branch) and **MUST NEVER** merge a PR on **any** remote repository—**public OR private**—without explicit, single-use, target-specific user approval in a fresh message first (enforced mechanically via server-side Repository Rulesets plus versioned `.githooks/pre-push` / `.git/hooks/pre-push` guards, never bypassed with `--no-verify`). Agentic tools **MUST** also obtain explicit user approval before publishing npm/registry packages, pushing annotated release tags (`v*`) or GitHub Releases, deploying live websites/cloud infra, modifying repo rulesets/settings/IAM/visibility, creating new public repos or unrequested public issues, publicly listed Gists (use **unlisted** Gists for PR visual evidence), or adding/removing human-only approval labels.
  - **Zone 2 — Scoped Proposal Staging (Pre-Authorized in default `'canonical-gated'`):** Within an active user-assigned task—only after local tests and `audit_publish_safety --strict` pass—agents may push non-default `feat/*`/`fix/*`/`docs/*`/`chore/*` branches, open/update unmerged PRs so CI verifies green, upload **unlisted** visual-evidence Gists, and sync `delivery:*` status on assigned tickets (`'pre-push-gated'` adds 1 batch approval before pushing branches; `'strict-every-write'` requires approval before every remote write).
  - **Explicit Approval Semantics (`MUST` — [`RFC-004 Section 3.3`](../rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must)):** Zone 1 approval **MUST** be an explicit, single-use, target-specific user directive issued after the agent reports the exact action/target and verification status; it is void after any new commit, target change, or turn end. Agents **MUST NOT** infer approval from bug reports, *"finish"*/*"continue"*/*"looks good"*, approval of an earlier plan or different PR, green CI, or fan-out/rollout rules, and **MUST** end their turn at the Zone 2 handoff boundary instead of merging in the same run. `gh pr merge --auto`/`--admin` and `--no-verify` require the same per-action approval.

## 4.4 Rule Mapping

| Rule ID | Tier | Check |
| :--- | :---: | :--- |
| `RFC-001-ASSIGN-AT-WORK-START` | `MUST` | Tickets and templates default unassigned unless explicitly requested; assign/claim at implementation start; never overwrite existing assignee |
| `RFC-006-COLLAB-CLAIMS` | `SHOULD` | One writer per tree; create/plan tickets unassigned and assign at work start; `delivery:in-progress` claim; standard handoff fields; decisions logged |
| `RFC-004-EXPLICIT-ZONE1-CONSENT` | `MUST` | Explicit, single-use, target-specific consent for Zone 1 actions (including no direct `main`/`master` push or agent PR merge on any remote repo, no `--auto`/`--admin`/`--no-verify` bypass, rulesets + `pre-push` hooks); approval void on new commit/target change; no inferred consent; mandatory stop at the Zone 2 handoff boundary |

## 4.5 Personal Development Loop (`SHOULD`)

**Rule Examples:** [`RFC-006-PERSONAL-DEV-LOOP`](../../examples/rfc-006.md#rfc-006-personal-dev-loop)

1. **Invariant ratchet:** after any correction from a human or a failed check, promote the lesson into a persistent invariant (rule, test, or audit script) rather than leaving it in chat ([`RFC-001 Section 14.1 C`](../rfc-001/README.md#c-design-shift-detection--automatic-amendment-triggers)).
2. **Milestone retros** reuse the [`RFC-004 Section 4.5`](../rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence) Goodhart audit, including pruning rules that caught nothing in `30+` days.
3. **Sustainable pace / crunch guard:** track after-hours and weekend load as a structural metric; a sustained spike is a schedule-risk signal, not a badge of honor.
4. **Personal documents stay outside git** ([`RFC-004 Section 3.2`](../rfc-004/README.md#32-data-privacy--secret-isolation-boundary-must)).

## 4.6 Before vs After (Assumptions: `$135/hr`)

| Metric | Before | After (target; `Est. Pending Benchmark`) |
| :--- | :--- | :--- |
| Edit collisions between parallel agents | possible on a shared tree | `0` (isolated workspaces) |
| Decisions recoverable after compaction | chat summary only | ledger + decision log |
| Lessons surviving a correction | chat only | persisted invariant |

> **Where *Not* to Adopt:** single-agent solo sessions need no claims; do not add retros below the `~10–15` PR cadence.

---

## Where to Go Next

- **Status:** You have completed **RFC-006 Section 4** (end of RFC-006).
- **Next:** [**🔎 PM-007 — Inferred Merge Consent & Rollout Gate Bypass →**](../../docs/post-mortems/PM-007-inferred-merge-consent-and-rollout-gate-bypass.md) or the [**RFC-004 v1.7 amendments →**](../rfc-004/README.md)
- **Navigation:** [**🏠 RFC-006 Hub →**](./README.md) &nbsp;·&nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json)
