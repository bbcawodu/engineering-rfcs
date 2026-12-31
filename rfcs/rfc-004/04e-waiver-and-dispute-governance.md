<div align="center">

# RFC-004 / 04e: Time-Boxed Waiver, Exception Expiry & Dispute Governance

**Section 4.15 — Auditable `.build-once/waivers.json` manifest, fail-closed `expiresAt` (`<= 90d`) CI enforcement, and empirical signal-to-noise rule dispute/appeal workflow.**

[![RFC-004 v1.15](https://img.shields.io/badge/RFC--004-v1.15%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#415-time-boxed-waiver-exception-expiry--dispute-governance-must--rfc-004-waiver-and-dispute-governance)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Hub →**](./README.md) &nbsp;·&nbsp; [**4.15 Waiver & Dispute Governance →**](#415-time-boxed-waiver-exception-expiry--dispute-governance-must--rfc-004-waiver-and-dispute-governance)

</div>

---

### 4.15 Time-Boxed Waiver, Exception Expiry & Dispute Governance (`MUST` — `RFC-004-WAIVER-AND-DISPUTE-GOVERNANCE`)

> **Examples & Counter-Examples:** [`RFC-004-WAIVER-AND-DISPUTE-GOVERNANCE`](../../examples/rfc-004.md#rfc-004-waiver-and-dispute-governance)

**Problem Statement:** Org-wide adoption across multiple teams inevitably encounters legitimate legacy boundaries or edge-case exceptions. Without a formal, time-boxed escape hatch, teams resort to permanent silent suppressions (`eslint-disable`, `@ts-expect-error`, or ad-hoc CI skips) that rot indefinitely, or engage in ungrounded debates over rule validity without false-positive data.

1. **Time-Boxed Waiver Manifest (`.build-once/waivers.json`) (`MUST`):** Every temporary rule exception **MUST** be declared in `.build-once/waivers.json` rather than via inline suppressions or undocumented CI overrides. Each waiver entry **MUST** include all seven required fields:
   - `ruleId`: exact canonical rule ID from `rules/rfc-manifest.json` (retired aliases **MUST NOT** be waived; resolve to `canonicalId`).
   - `scope`: narrow, explicit file glob or package path (repo-wide `**/*` waivers are forbidden).
   - `owner`: accountable engineer or team handle responsible for remediation.
   - `reason`: concise technical justification explaining why the rule cannot yet be satisfied.
   - `issueUrl`: clickable link to the tracked remediation ticket.
   - `expiresAt`: ISO-8601 date/timestamp with a maximum TTL of `90` days (`<= 90d` from creation or renewal).
   - `approvedBy`: human reviewer/approver identity (self-approval by the waiver author is forbidden for `MUST`-tier rules).
2. **Fail-Closed Expiry & Schema Validation (`MUST`):** CI and local governance gates **MUST** fail hard when `now > expiresAt`, when `expiresAt` exceeds the `90d` maximum TTL, or when any required metadata field (`ruleId`, `scope`, `owner`, `reason`, `issueUrl`, `expiresAt`, `approvedBy`) is missing, empty, or malformed. Expired waivers **MUST** be remediated or explicitly renewed with updated evidence and fresh `approvedBy` sign-off—never silently extended.
3. **Dispute / Appeal RFC Workflow (`MUST`):** When a team contests a rule's validity or scope, challenges **MUST** follow a structured appeal process backed by empirical signal-to-noise / false-positive data (such as `>= 30` days of waiver density, false-positive rate across merged PRs, or concrete `CI-Blind Escape` / `Goodhart` evidence under [`Section 4.5`](./README.md#45-post-mortem--goodharts-law-invariant-audit-must--auto-triggered-combo-gate)) rather than ad-hoc overrides. Appeals either narrow `appliesTo`/`exclude` patterns, demote `MUST` → `SHOULD`, or retire the rule via `ruleAliases` in `rules/rfc-manifest.json`.

- **Goodhart & Anti-Ceremony Guardrails (`SHOULD`):** Track active waiver counts per `ruleId` in the `Section 4.5` Goodhart audit; any rule accumulating repeated waivers across `>= 2` teams signals an over-broad predicate or missing framework seam and **SHOULD** trigger an appeal or predicate refinement rather than rubber-stamped renewals.

---

## Where to Go Next

- **Status:** You have completed **RFC-004 Chapter 04e** — Time-Boxed Waiver, Exception Expiry & Dispute Governance (`Section 4.15`).
- **Hub:** [**🤖 RFC-004 — AI Usage & Agentic Governance →**](./README.md)
- **Manifest:** [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json)
