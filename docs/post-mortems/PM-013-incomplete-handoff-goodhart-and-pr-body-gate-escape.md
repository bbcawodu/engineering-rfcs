<div align="center">

# PM-013 — Incomplete Worktree Handoff, Synthetic-DOM Test Goodharting & Literal `\n` PR-Body Gate Escape

**Blameless incident post-mortem & Goodhart's Law audit (`RFC-004 §4.5`): analyzing an incomplete mid-flight worktree handoff (`openwebclient#383` vs. `#384`), synthetic-DOM test Goodharting in `heroDomPatch.ts` with zero behavioral coverage on new paths, and a warn-only PR policy + shell literal `\n` gate escape across `#384`, `#660`, and `#204`.**

[![Governing Spec: RFC-004 v1.13](https://img.shields.io/badge/RFC--004-v1.13%20Section%204.5-0ea5e9.svg)](../../rfcs/rfc-004/README.md#45-post-mortem--goodharts-law-invariant-audit-should--adaptive-signal-driven-cadence)
[![Template](https://img.shields.io/badge/Template-POST__MORTEM-6366f1.svg)](./POST_MORTEM_TEMPLATE.md)
[![Prior Audit: PM-012](https://img.shields.io/badge/Prior%20Audit-PM--012-22c55e.svg)](./PM-012-pre-inflection-48h-baseline-and-bottleneck-audit.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Index →**](./README.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛡️ 3-Layer Defense →**](#4-process-upgrades-4-pillar-synchronization--3-layer-defense) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-013` |
| **Date** | `2026-12-31` |
| **Trigger Type** | `CI-Blind Escape` + `Goodhart's Law Audit` |
| **Severity** | `P1` (incomplete handoff + green synthetic-DOM proxy + malformed PR bodies bypassing warn-only policy) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/openwebclient` (`#383`, `#384`), `build-once-spa/Build-Once-SPA-Platform` (`#660`), `bbcawodu/engineering-rfcs` (`#204`, `#205`) |
| **Detection Latency** | Caught during cross-PR diff & PR-body inspection after `check-pr` reported green/warn-only |
| **Status** | `Active Remediation` (tracked in [`bbcawodu/engineering-rfcs#205`](https://github.com/bbcawodu/engineering-rfcs/issues/205)) |

### Executive Summary (Plain English)

- **What real users / reviewers experienced:** Comparing `openwebclient#383` against `#384` exposed an incomplete mid-flight worktree handoff where `heroDomPatch.ts` shipped with synthetic-DOM unit tests and zero behavioral tests exercising the new runtime paths, while PRs `#384`, `#660`, and `#204` landed with shell-escaped literal `\n` characters in their PR bodies and missing required sections.
- **What automated CI reported:** Unit tests passed on mocked/synthetic DOM stubs in `heroDomPatch.ts`, and `check-pr` ran in warn-only mode (`mode: 'warn'` rather than fail-closed `mode: 'error'`), allowing malformed single-line `\n`-escaped PR bodies and missing visual/test sections to pass without blocking merge.
- **Core structural lesson:** Green synthetic-DOM mocks plus warn-only PR metadata checks create a double Goodhart trap—only a 3-layer defense (Layer 1: `--body-file` authoring, Layer 2: fail-closed `mode: 'error'` PR gate, Layer 3: real behavioral tests on new paths) prevents silent escapes.

---

## 1. Timeline & Detection Latency

| Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- |
| Worktree handoff split across `openwebclient#383` and `#384` | PR diff comparison (`#383` vs. `#384`) | Mid-flight worktree state diverged; `#384` carried incomplete handoff context |
| `heroDomPatch.ts` unit tests passed in CI | Synthetic-DOM unit suite (`green`) | Tests asserted against hand-constructed DOM stubs; `0` behavioral tests exercised new paths |
| PRs `#384`, `#660`, and `#204` opened via CLI `--body` | `gh pr create --body "...\n..."` | Shell-escaped literal `\n` rendered as raw text; `check-pr` warn-only policy did not block |
| Manual audit of PR bodies & `#383`/`#384` diff | Human / coordinator review | **CI-blind window** caught both the synthetic-DOM Goodhart gap and the PR-body gate escape |
| Remediation issue filed & RFC/gate hardening opened | `bbcawodu/engineering-rfcs#205` | Codifies `--body-file`, `mode: 'error'`, and 3-layer defense |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did incomplete handoff code (`openwebclient#383` vs. `#384`) and malformed PR bodies (`#384`, `#660`, `#204`) pass CI?**
   - `heroDomPatch.ts` tests mocked a synthetic DOM rather than testing real rendered behavior on the new paths, and `check-pr` was configured in warn-only mode for PR body sections.
2. **Why did `openwebclient#383` vs. `#384` diverge in the first place?**
   - A mid-flight worktree handoff lacked a clean, verified boundary: `#384` picked up partial work without re-verifying behavioral coverage on every newly introduced branch in `heroDomPatch.ts`.
3. **Why did `heroDomPatch.ts` tests stay green despite zero behavioral coverage of the new paths?**
   - Synthetic-DOM fixtures satisfied line/assertion targets by construction, masking the absence of real DOM / end-to-end behavioral assertions on the new patch paths (classic Goodhart proxy).
4. **Why did PR bodies contain literal `\n` strings across three repositories (`#384`, `#660`, `#204`)?**
   - Inline `gh pr create --body "..."` invocations passed literal `\n` escape sequences instead of newlines from a file, collapsing Markdown headings (`## Overview`, `## Before & After Visual Evidence`) onto a single unparsed line.
5. **Why did the PR gate not reject the malformed bodies immediately?**
   - The PR policy gate ran in warn-only posture rather than fail-closed `mode: 'error'`, and RFC-001/RFC-005 did not yet explicitly mandate `--body-file` (zero literal `\n`) and fail-closed section validation.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Synthetic-DOM unit tests in `heroDomPatch.ts` (`PASS`) | Mocked DOM stubs never exercised new runtime patch paths (`0` behavioral tests on new paths) | Real rendered DOM / behavioral test assertions covering every new code path | Require behavioral tests on real DOM/runtime paths; treat synthetic-only mocks on new paths as Goodhart defects |
| **2** | `check-pr` warn-only pass on `#384`, `#660`, `#204` | Literal `\n` in `--body` collapsed Markdown headings; missing/unparsed sections were never blocked | Valid multi-line Markdown PR body via `--body-file` + fail-closed `mode: 'error'` section checks | Mandate `--body-file` in `RFC-001 §10.4` & `RFC-005 §2.6` and `mode: 'error'` for required PR body & UI evidence sections |
| **3** | Mid-flight worktree handoff (`#383` vs. `#384`) | Partial handoff left unverified paths and split context across PRs | Clean, self-contained PR diff with verified behavioral tests before handoff/PR open | Enforce handoff ledger verification (`RFC-006`) + pre-PR behavioral test check |

### Linked Tracking Issues

- `bbcawodu/engineering-rfcs#205` — PM-013 post-mortem, RFC navigation/examples visibility, and `--body-file` / `mode: 'error'` gate codification: `https://github.com/bbcawodu/engineering-rfcs/issues/205`

---

## 4. Process Upgrades (4-Pillar Synchronization & 3-Layer Defense)

To prevent recurrence without inflating rule count or adding ceremonial prose, remediation follows a **3-Layer Defense** mapped onto the 4-pillar structure:

- **Layer 1 — Authoring & CLI Execution (`--body-file` Mandate):** Every PR created or edited via CLI (`gh pr create`, `gh pr edit`) **MUST** write the body to a file and pass `--body-file <path>` (zero inline `--body` strings containing literal `\n` escapes).
- **Layer 2 — PR Merge Gate (`mode: 'error'` Fail-Closed):** Centralized governance (`check-pr`) **MUST** run in fail-closed `mode: 'error'` (not warn-only) for required PR body sections, closing-ticket linkage, literal-`\n` rejection, and `RFC-005 §2.6` UI visual evidence.
- **Layer 3 — Behavioral Test Gate (Anti-Synthetic Goodhart):** New runtime/DOM paths (such as `heroDomPatch.ts`) **MUST** be covered by real behavioral tests exercising actual DOM state transitions rather than synthetic-DOM stubs alone.

### Pillar Mapping

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Amended [`RFC-001 §10.4`](../../rfcs/rfc-001/04-testing-and-merge-gates.md#104-hard-pr--main-merge-gate-governance-must), [`RFC-005 §2.6`](../../rfcs/rfc-005/02b-surface-craft-and-accessibility.md#26-before--after-visual-evidence-on-ui-pull-requests-should--must-when-ui-scoped), [`examples/rfc-001-readability-and-gates.md`](../../examples/rfc-001-readability-and-gates.md), and [`examples/rfc-005.md`](../../examples/rfc-005.md) to codify `--body-file` and fail-closed `mode: 'error'` PR gates; fixed homepage and chapter links to `docs/post-mortems/README.md` and `examples/README.md`.
- **Pillar 2 — Shared Primitives / Tooling (`@build-once-spa/governance`):** Fail-closed `check-pr` enforcement (`mode: 'error'`) validates parsed Markdown headings and rejects literal `\n`-collapsed PR bodies.
- **Pillar 3 — Automated Verification Gate (CI / Behavioral Tests):** Behavioral tests verify actual rendered DOM outcomes on new paths instead of synthetic-DOM stubs.
- **Pillar 4 — AI Operating Contracts:** Agent briefs and PR workflows require `--body-file` for all `gh pr create` calls and explicit verification of new paths before handoff.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

*Per `RFC-004 §4.5`, PM-013 adds **zero** new manifest rule IDs—codifying the `--body-file` and `mode: 'error'` requirements directly inside existing `RFC-001-TICKET-FIRST-MANDATORY` / `RFC-005-PR-VISUAL-EVIDENCE` prose and examples to avoid rule-count bloat.*

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-001-TICKET-FIRST-MANDATORY` | `MUST` | High (prevented unlinked PRs; failed only where warn-only) | `Keep` (tighten to `mode: 'error'`) | Already canonical; tightening warn-only to `mode: 'error'` closes the gate escape without a new rule ID |
| `RFC-005-PR-VISUAL-EVIDENCE` | `SHOULD` (`MUST` UI) | High (caught missing screenshots when enforced) | `Keep` (tighten to `mode: 'error'`) | Existing rule covers UI PR evidence; needs fail-closed enforcement + `--body-file` |
| Inline `gh pr create --body "...\n..."` | `N/A` (habit) | `3` escaped PRs (`#384`, `#660`, `#204`) | `Prune` (ban in favor of `--body-file`) | Eliminates shell-escaped `\n` PR-body corruption at the source |
