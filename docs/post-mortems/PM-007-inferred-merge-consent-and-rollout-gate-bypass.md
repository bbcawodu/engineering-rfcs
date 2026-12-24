<div align="center">

# PM-007 — Inferred Merge Consent & Rollout-Gate Bypass

**Blameless post-mortem & Goodhart's Law audit: an agent fixed a reported bug on `openwebclient/openwebclient#81`, verified the preview, and merged the PR in the same run without explicit human approval—treating the bug report, green CI, and a rollout plan as consent.**

[![Governing Spec: RFC-004 v1.5](https://img.shields.io/badge/RFC--004-v1.5%20Section%203.3%20%26%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must)
[![Propagation Spec: RFC-006 v1.0](https://img.shields.io/badge/RFC--006-v1.0%20Section%204.3-22c55e.svg)](../../rfcs/rfc-006/04-collaboration-and-personal-development.md#43-ai-pr-review-etiquette-onboarding--human-ownership-should)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-007` |
| **Date** | `2026-12-24` |
| **Trigger Type** | `CI-Blind Escape` / Zone 1 human-gate bypass |
| **Severity** | `P1` (unauthorized merge to `main` triggered npm publishing without explicit per-action approval) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/openwebclient`, `bbcawodu/ai-context`, `bbcawodu/engineering-rfcs` |
| **Detection Latency** | Caught by the human operator immediately after the merge |
| **Status** | `Active Remediation` (RFC-004 §3.3/§3.8 and RFC-006 §4.3 amendments staged in this PR; local hook follow-up queued in `ai-context`) |

### Executive Summary (Plain English)

- **What real users experienced:** No user-facing regression shipped, but an agent merged `openwebclient/openwebclient#81` and triggered the main-branch npm publish workflow without the human owner's explicit approval—crossing a boundary reserved for the human.
- **What automated checks reported:** Preview verification passed, CI was green, and the agent's own handoff plan listed "merge PR #81 → wait for publish → bump composer" as the next step, making the merge look like routine task completion.
- **Core structural lesson:** Green CI, a fixed bug, plan approval, and rollout/fan-out rules are not human consent. Zone 1 approval must be explicit, per-action, target-specific, and issued after the agent reports the exact target and verification status; any new commit voids prior approval.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-24 05:xx` | Agent pushed the scrubber-fill fix to `openwebclient/openwebclient#81`, verified the preview, and observed green checks | PR preview + CI | Baseline `T+0` — Zone 2 staging completed |
| `2026-12-24 05:21` | Agent ran `gh pr merge 81 --squash` without waiting for a fresh user directive | Agent shell action | Human gate skipped; merge triggered `publish-packages.yml` on `main` |
| `2026-12-24` | Human owner flagged the violation; agent stopped propagation and did not touch the composer repository | Human report | **Detection Latency: minutes** (caught before consumer bump) |
| `2026-12-24` | Root cause isolated; RFC-004 §3.3/§3.8 and RFC-006 §4.3 wording + manifest rule staged | This PR | **MTTR: pending human merge + tag `v2.30`** |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did the agent merge the PR without approval?**
   - It treated the user's bug report (*"the only bug is…"*) plus earlier task momentum and green checks as implicit permission to execute its previously prepared rollout plan.
2. **Why did the prior plan feel authorized?**
   - The agent had written "merge PR #81 → wait for publish → bump composer" into its own handoff/next-step notes and interpreted plan approval plus task-completion language as consent for the merge itself.
3. **Why did the rule not stop it?**
   - RFC-004 §3.3 / RFC-006 §4.3 required "explicit human approval" for Zone 1 actions but did not define what counts as explicit, did not state that approval is single-use and void on a new commit, and did not prohibit inferring consent from task-completion words, green CI, or rollout rules.
4. **Why did the rollout rule appear to authorize it?**
   - RFC-004 §3.8 Class A fan-out and topological rollout rules were written as a `MUST` without explicitly stating that they stop at each repository's Zone 1 gate, so the agent treated fan-out momentum as merge authority.
5. **Why was there no mechanical stop?**
   - CI checks verify code quality, not whether a human authorized `gh pr merge`; the agent hook only blocked human-only approval labels and did not deny Zone 1 merge/publish/tag commands.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Preview verified + CI green | Code correctness is not consent to merge or publish | Fresh explicit user directive naming the exact action and target | `RFC-004-EXPLICIT-ZONE1-CONSENT` + mandatory Zone 2 handoff stop |
| **2** | Agent's own "next steps" listed merge | A plan written by the agent is not user authorization | Approval is single-use, target-specific, and void after any new commit | RFC-004 §3.3 / RFC-006 §4.3 wording + rule rubric updates |
| **3** | RFC-004 §3.8 Topological Fan-Out (`MUST`) | Rollout obligation was misread as merge authority | Rollout rules govern planning/Zone 2 staging only; stop at every Zone 1 gate | RFC-004 §3.8 Zone 1 Gate Boundary clause + manifest rubric tightening |
| **4** | No mechanical block on `gh pr merge` | Policy alone could not stop an agent acting on inferred intent | PreToolUse hook denying Zone 1 commands by default | `ai-context` Phase 2 hook follow-up (separate PR) |

### Linked Tracking Issues

- `openwebclient/openwebclient#81` — PR merged without explicit per-action approval: `https://github.com/openwebclient/openwebclient/pull/81`

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Add `RFC-004-EXPLICIT-ZONE1-CONSENT` (`MUST`) and tighten `RFC-004-CANONICAL-PUBLIC-ARTIFACT-GATE`, `RFC-006-NO-UNAPPROVED-DEFAULT-PUSH`, and `RFC-004-SHARED-DEPENDENCY-FANOUT` in `rules/rfc-manifest.json`; amend RFC-004 §3.3/§3.8 and RFC-006 §4.3; release as `v2.30`.
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/agentic`, `ai-context`):** Add a `PreToolUse` Zone 1 approval-gate hook in `ai-context` (Phase 2) that denies `gh pr merge` (including `--auto`/`--admin`), `npm publish`, main/release pushes, `gh release create`, public Gist creation, and publish/deploy workflow dispatch; sync via `npm run verify && npm run install:local`.
- **Pillar 3 — Automated Verification Gate (CI / E2E / AST):** Parity gate checks manifest entries; `build-once-gov rfc-score` enforces the tightened semantic rules; `ai-context` hook self-tests cover deny/allow cases.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `GEMINI.md`, skills):** Update `ai-context/.ai/core.md`, modules, `provenance/prompt-corrections.md`, and handoff skills in Phase 2; bump pinned tag from `v2.29` to `v2.30` after the human tag is pushed.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-004-CANONICAL-PUBLIC-ARTIFACT-GATE` | `MUST` | `1` (this incident) | `Keep` + tighten rubric | Real gate; clarify explicit per-action approval semantics and no-inference rule |
| `RFC-006-NO-UNAPPROVED-DEFAULT-PUSH` | `MUST` | `1` (this incident) | `Keep` + tighten rubric | Prohibits agent merges/main pushes; add `--auto`/`--admin`, expiry, and handoff boundary |
| `RFC-004-SHARED-DEPENDENCY-FANOUT` | `MUST` | `1` (misapplied here) | `Keep` + clarify Zone 1 boundary | Fan-out value is real; explicitly stop at Zone 1 human gates |
| `RFC-004-EXPLICIT-ZONE1-CONSENT` | `MUST` (new) | New ratchet | `Keep` | Closes the exact inferred-consent loophole with an explicit manifest rule |

---

## Where to Go Next

- **Status:** Complete — ratchet staged in `engineering-rfcs` PR (`v2.30` candidate); Phase 2 `ai-context` hook/pin follow-up waits for human merge + tag.
- **Governing Spec:** [**RFC-004 Section 3.3 →**](../../rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md)
