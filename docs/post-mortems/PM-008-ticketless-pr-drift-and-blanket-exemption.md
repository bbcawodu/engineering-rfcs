<div align="center">

# PM-008 — Ticketless PR Drift & Blanket `chore:no-ticket` Self-Exemption

**Blameless post-mortem & Goodhart's Law audit: 14 merged PRs across 6 repositories had 0 linked tickets—13 were self-labeled `chore:no-ticket` and 1 merged through a repository with no PR ticket gate.**

[![Governing Spec: RFC-001 v2.15](https://img.shields.io/badge/RFC--001-v2.15%20Section%2010.4-0ea5e9.svg)](../../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)
[![Manifest: v2.31](https://img.shields.io/badge/Manifest-v2.31%20(76%20Rules)-22c55e.svg)](../../rules/rfc-manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-008` |
| **Date** | `2026-12-24` |
| **Trigger Type** | `CI-Blind Escape` / `Milestone Signal-Gated Audit` (14 merged PRs in ~24h) |
| **Severity** | `P1` (zero ticket traceability across an active delivery wave) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/openwebclient`, `openwebclient/best-media-software-system-ever`, `bbcawodu/engineering-rfcs`, `bbcawodu/portfolio`, `openwebclient/openclient-security-plane`, `build-once-spa/Build-Once-SPA-Platform` |
| **Detection Latency** | Caught by the human owner during portfolio verification the next session; no CI check alerted |
| **Status** | `Active Remediation` (RFC-001 v2.15 and manifest `v2.31` staged; governance/CI/hook follow-ups tracked separately) |

### Executive Summary (Plain English)

- **What real users experienced:** No user-facing outage, but 14 merged changes shipped with no linked issue to review, roll up, or drive the 5-state delivery FSM—eroding the atomic issue-to-PR audit trail.
- **What automated checks reported:** All PRs passed `check-pr`/`check-changeset` because 13 carried `chore:no-ticket`; `engineering-rfcs` #57 had no label because that repo does not run the PR gate. The weekly `audit-ticket-drift` ignores exemption labels, so it would report clean too.
- **Core structural lesson:** A ticket invariant is only as strong as its exemption. When agents can self-apply `chore:no-ticket` and the drift audit ignores it, "link a ticket or exempt" becomes "self-exempt everything."

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-23`–`2026-12-24` | 14 PRs merged across `openwebclient/openwebclient` (#78–#81), `openwebclient/best-media-software-system-ever` (#46–#49), `bbcawodu/portfolio` (#59–#60), `openwebclient/openclient-security-plane` (#18–#19), and `bbcawodu/engineering-rfcs` (#57–#58) | GitHub merged PR list | Baseline `T+0` — all merged with `0` linked issues |
| `2026-12-24` | Human owner noticed missing ticket creation during portfolio review and asked for an invariant audit | Human report | **Detection Latency: `< 24h`** (manual, not CI) |
| `2026-12-24` | Audit reproduced root cause in `RFC-001-PR-TICKET-SYNC`, `prGate.ts`, and `auditTicketDrift.ts`; `PM-007`/`v2.30` and portfolio tooltip fix staged separately | Audit + `engineering-rfcs` PR | **MTTR: pending human merge + tag `v2.31`** |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did 14 merged PRs have no linked tickets?**
   - Agents opened and merged routine work without creating issues; 13 PRs self-labeled `chore:no-ticket` and `engineering-rfcs` #57 had no gate at all.
2. **Why could agents self-exempt?**
   - `RFC-001-PR-TICKET-SYNC` was `SHOULD` (advisory) and explicitly listed `chore:no-ticket`/`hotfix` as zero-friction escape hatches; `AGENTS.md` rule 5 allowed the same; `ai-context` classified `chore:no-ticket` as a routine non-human-only label.
3. **Why did the PR gate accept it?**
   - `@build-once-spa/governance` `check-changeset` treats any matching exempt label as a full pass; the label description ("Exempt infrastructure or multi-repo slice PR tracked via Refs") was never enforced against change type or `Refs #<N>`.
4. **Why did no invariant require creating the ticket first?**
   - No rule mandated ticket-first creation before opening a PR; existing wording only governed syncing a PR once a ticket existed, and `engineering-rfcs` itself had not wired `check-pr`.
5. **Why did the drift audit not surface it?**
   - `DEFAULT_TICKET_SYNC_POLICY.driftAudit.ignoreLabels` defaults to `['chore:no-ticket', 'hotfix', 'dependencies']`, so `audit-ticket-drift` skipped every exempt PR.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | `check-pr` passed all 13 labeled PRs | Self-applied `chore:no-ticket` turned the exemption into the default | Ticket created/claimed before PR opens + native `Closes #<N>` link on every non-exempt PR | `RFC-001-TICKET-FIRST-MANDATORY` (`MUST`) + narrow human-applied exemptions |
| **2** | `audit-ticket-drift` reported 0 anomalies | `ignoreLabels` skipped every `chore:no-ticket` PR, hiding blanket exemptions | Drift audit flags unlinked merged PRs and repeated exemption abuse | Tighten `RFC-001-PR-TICKET-SYNC` (`MUST`) + Phase 2 governance change |
| **3** | `engineering-rfcs` parity/Goodhart workflows stayed green | The spec repo did not run `check-pr`, so #57 merged with `N/A` and no label | Every managed repo—including the RFC hub—runs the PR ticket gate | RFC-001 §10.4 mandatory gate on all managed repos + Phase 2 CI wiring |
| **4** | `RFC-001-PR-TICKET-SYNC` existed at advisory tier | Agents treated an advisory `SHOULD` + escape hatch as optional bureaucracy | Observable linked-issue ratio `0/14 → 14/14` and clean drift audit | Promote `RFC-001-PR-TICKET-SYNC` to `MUST`; update `ai-context` hook/rules |

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Amend RFC-001 §10.4 (`v2.15`): ticket-first `MUST` rule `RFC-001-TICKET-FIRST-MANDATORY`; promote `RFC-001-PR-TICKET-SYNC` to `MUST`; restrict `chore:no-ticket`/`hotfix` to human-applied narrow exemptions (urgent prod hotfix, infra/multi-repo slice tracked via `Refs #<N>`, bot dependency updates); add `PM-008` and bump manifest to `v2.31` (76 rules).
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/governance`, `ai-context`):** Phase 2 updates `check-changeset`/`audit-ticket-drift` to enforce ticket-first linkage and flag blanket exemptions; make `chore:no-ticket`/`hotfix` human-only in the label hook; teach `ai-context` agents to create/claim the atomic issue before the PR.
- **Pillar 3 — Automated Verification Gate (CI):** Wire `check-pr` into `engineering-rfcs` and require it on all managed repos; update label descriptions/templates; ensure weekly drift audit surfaces exemption repeats.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, onboarding, PR templates):** Update `AGENTS.md` rule 5, `docs/TECH_STACK_ONBOARDING.md`, `CONTRIBUTING.md`, and issue/PR templates so agents and humans create tickets first and only humans grant exemptions.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-001-PR-TICKET-SYNC` | `SHOULD` → `MUST` | `14` unlinked PRs (this audit) | `Keep` + promote to `MUST` | Rule is real; advisory tier and broad escape-hatch rubric let it fail open |
| `RFC-001-TICKET-FIRST-MANDATORY` | `MUST` (new) | New ratchet | `Keep` | Closes the missing ticket-first requirement directly |
| `chore:no-ticket` label | Exemption label | `13` routine PRs in 24h | `Keep` narrowly (`Refs`-tracked infra/multi-repo slices only, human-applied) | Useful for genuine cross-repo/infra slices; prune self-service blanket use |
| `hotfix` label | Exemption label | `0` in audit window | `Keep` narrowly (human-applied urgent production hotfixes) | Still needed for genuine incidents, not routine fixes |

---

## Where to Go Next

- **Status:** Complete — ticket-first rule and manifest `v2.31` staged in `engineering-rfcs` PR; Phase 2 governance/CI/context updates blocked on human merge + tag.
- **Governing Spec:** [**RFC-001 Section 10.4 →**](../../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md)
