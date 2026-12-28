<div align="center">

# AI-Assisted Development Playbook — Engineering RFCs

**Single-entrypoint workflow, 3-tier model routing, manifest parity checks, end-of-session teardown, and anti-atrophy habits for specification work.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: How-To](https://img.shields.io/badge/Diataxis-How--To-0ea5e9.svg)](../README.md)
[![RFC-006 & RFC-007](https://img.shields.io/badge/Standards-RFC--006%20%2F%20007-6366f1.svg)](../../rfcs/rfc-007/README.md)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🧭 Codebase Tour →**](../../CODEBASE_TOUR.md) &nbsp;·&nbsp; [**⚙️ Agent Setup →**](../agent-setup.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](../reference/rfc-manifest-and-engine-contract.md)

</div>

---

## 1. Single-Entrypoint Rule (One Active Window)

**Your default daily-driver entrypoint is `agy` (Antigravity).** Never keep `agy`, `opencode`, and `gemini` CLI open as three simultaneous interactive terminals on the same repository. Multiple live sessions fragment context and collide on `git` state.

Choose one of two clean operating patterns:

1. **Pattern A — Default (Headless Delegation from `agy`):** Stay inside `agy` as your single interactive window. Delegate mechanical formatting, link audits, or draft outlines via one-shot non-interactive commands (`opencode run -m ...` or `gemini -p "..."`) that exit immediately after returning stdout.
2. **Pattern B — Sequential Single-Window Handoff:** For an extended `$0` mechanical sprint (such as bulk glossary cleanup), pause `agy`, record state in `HANDOFF.md`, open one `opencode` session, finish and commit, exit `opencode`, and resume `agy`.

---

## 2. Deterministic End-of-Session Teardown

When you finish a work session, stop idle agent-owned daemons cleanly so RAM and ports stay uncluttered, following the durable contract in [`RFC-004 Section 4.8`](../../rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene):

1. Exit your active interactive TUI (`Ctrl+C` or `/exit`).
2. Confirm any open branches, PR links, and next steps are logged in `HANDOFF.md`.
3. Run your owning repo/tool/runbook's durable `status` → `teardown` contract (never an ephemeral `/tmp` script), stopping only daemons you intentionally started and failing safely. Typical idempotent checks:

```bash
pgrep -fl "opencode serve|ollama" || true
opencode service stop 2>/dev/null || true
# Stop ollama only if you intentionally started it for this session
```

Keep shell profiles minimal and single-source, never blindly kill unrelated processes or disable OS/security updaters, and treat local startup/process metrics as advisory only. `gemini` CLI is stateless and exits automatically; intentional daemons restart on demand next session.

---

## 3. Three-Tier Model Routing for RFC Work

| Tier | Primary Tool & Model | Best RFC Tasks | Cost / Quota |
| :--- | :--- | :--- | :--- |
| **T0 (Mechanical / Draft)** | `opencode run -m opencode/deepseek-v4.1-flash-free` or local `ollama/qwen2.5-coder:7b` | Link checks, hero formatting, JSON syntax checks, table alignment, draft outlines | `$0` (preserves `agy` quota) |
| **T1 (Fast Review)** | `gemini -p "..."` (Gemini Flash) | Cross-RFC terminology consistency, plain-English jargon audits, PR checklist drafting | Free-tier / low-cost pool |
| **T2 (Normative Design)** | `agy` (Planning + Execution models) | New normative `MUST`/`SHOULD` clauses, Goodhart post-mortem audits, `rules/rfc-manifest.json` releases | Primary quota (reserved for high leverage) |

---

## 4. Mandatory Pre-Commit Verification

For every new AI-assisted task, create/update the ticket **unassigned** and end the turn at **plan → END TURN**; begin implementation only after a fresh explicit user directive approving that plan/ticket, then assign/claim the ticket at work start before coding/branching/PR (leave other-assignee ownership unchanged) ([`RFC-004 Section 3.3`](../../rfcs/rfc-004/README.md#33-human-accountability--irreversible-action-validation-gates-must)). Link concrete references with exact clickable Markdown links in responses, handoffs, and durable docs ([`RFC-004 Section 4.9`](../../rfcs/rfc-004/04b-workstation-and-reference-hygiene.md#49-clickable-reference-hygiene-must--rfc-004-clickable-reference-hygiene)).

Always verify manifest parity after any AI-assisted edit before opening a PR:

When merging, renaming, or retiring a rule ID, follow the [Rule Lifecycle & Compatible Migration Contract](../reference/rfc-manifest-and-engine-contract.md#rule-lifecycle--compatible-migration-contract): keep canonical rules in `rules[]`, add one-hop `ruleAliases` with owner/reason/expiry metadata, leave historical tags/changelog/pinned links untouched, and validate with `build-once-gov rfc-rules validate --check-references`.

```bash
node scripts/verify-manifest-parity.ts --base origin/main
```

> [!IMPORTANT]
> Never let an AI agent tag `v*`, push directly to `main`, or merge a PR. Tagging a new manifest version is a `Zone 1` human gate because every downstream repository pins an exact tag. After merging manifest updates to `main`, check release-tag freshness (`git describe --tags --abbrev=0 origin/main` vs. `rules/rfc-manifest.json` `version`) before running downstream `context sync`.

---

## 5. Five Anti-Atrophy Habits for Spec Authors

AI can draft prose quickly, but architectural judgment atrophies if you outsource the reasoning. Practice these five habits on every RFC change:

1. **Write the failure mode yourself first:** Before prompting any model, write two bullets naming the exact bug, outage, or drift that motivated the rule.
2. **Demand falsifiability:** Reject any drafted rule you cannot test with a concrete pass/fail example.
3. **Run a Goodhart check before adding:** Ask whether tightening or deleting an existing rule fixes the root cause better than adding another entry to the `106`-rule manifest (`v2.53`).
4. **Trace one real repo by hand:** Run `rfc-score` on one downstream repo and inspect how your rule evaluates a real file.
5. **Audit plain-English clarity:** Read the first occurrence of every technical term aloud; if a new engineer cannot parse it in 10 seconds, rewrite it.

---

## Where to Go Next

- **Hands-On Tutorial →** [01 — Author & Verify an Executable RFC Rule](../tutorials/01-author-and-verify-an-executable-rfc-rule.md)
- **Schema Reference →** [RFC Manifest & Engine Contract](../reference/rfc-manifest-and-engine-contract.md)
- **Hub →** [Documentation Hub](../README.md)
