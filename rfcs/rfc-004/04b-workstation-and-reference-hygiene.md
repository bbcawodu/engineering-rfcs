<div align="center">

# RFC-004 / 04b: Workstation Hygiene & Clickable Reference Hygiene

**Sections 4.8–4.9 — Durable workstation startup/teardown hygiene with local advisory metrics, and clickable exact-reference hygiene across responses, handoffs, and durable docs.**

[![RFC-004 v1.10](https://img.shields.io/badge/RFC--004-v1.10%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**🤖 RFC-004 Hub →**](./README.md) &nbsp;·&nbsp; [**4.8 Workstation Hygiene →**](#48-workstation--dev-workflow-startupteardown-hygiene-should--rfc-004-workstation-teardown-hygiene) &nbsp;·&nbsp; [**4.9 Clickable References →**](#49-clickable-reference-hygiene-must--rfc-004-clickable-reference-hygiene)

</div>

---

### 4.8 Workstation & Dev-Workflow Startup/Teardown Hygiene (`SHOULD` — `RFC-004-WORKSTATION-TEARDOWN-HYGIENE`)

**Rule Examples:** [`RFC-004-WORKSTATION-TEARDOWN-HYGIENE`](../../examples/rfc-004.md#rfc-004-workstation-teardown-hygiene)

**Problem Statement:** Machine and development-workflow startup degrades as AI agents become daily work: duplicate shell PATH/init blocks, long-lived ad-hoc agent daemons started without owned services, ephemeral `/tmp` teardown scripts, and contradictory runbooks accumulate. Root cause requires measurement, not assumption, and cleanup must not break user workflows or disable OS/security updates.

- **Shell Profile Hygiene (`SHOULD`):** Keep shell profiles minimal, single-source, and free of duplicate PATH/init blocks; measure heavy version-manager/tool initialization before making it lazy or optimized, and change it only when evidence shows a real win without breaking workflows.
- **Services & LaunchAgents (`SHOULD`):** Login/LaunchAgents and `brew services` carry an owner, purpose, and review note; only agent/tool-owned services are subject to teardown—never disable OS, security, or app updaters casually.
- **Agent/Daemon Ownership & Teardown (`MUST` for durable contract):** Default to one active interactive agent window per working copy; background services are intentional and bounded, with a status check before session end and stopped through a repeatable, idempotent teardown. The teardown helper/contract **MUST** live in a durable owned repo, tool, or runbook location (never `/tmp`), support `status`/`start`/`stop` semantics, fail safely, and never blindly kill unrelated user processes.
- **Post-Merge Working-Copy & Branch Hygiene (`SHOULD`):** After a PR merges, clean up local git state safely: fetch/prune (`git fetch --prune`), fast-forward `main` (`git merge --ff-only` / `git pull --ff-only`), switch clean `[gone]` or merged feature checkouts back to `main`, and prune `[gone]`/merged local branches. Explicitly skip (with a structured reason) whenever the working tree is dirty, an operation (`rebase`, `merge`, `cherry-pick`, `revert`, `bisect`) is active, `HEAD` is detached, the checkout is a linked worktree, or unmerged WIP exists.
- **Human Primary Checkout Read-Only Boundary (`MUST` — Option B Workspace Isolation):**
  - **Primary Human Checkouts Are Read-Only for Edits & Mutating Git:** Agents **MUST NOT** call `edit_file`, `write_file`, or run mutating `git` subcommands (`checkout`, `switch`, `commit`, `reset`, `rebase`, `merge`, `clean`, `cherry-pick`, `stash`, `am`, `apply`, `rm`, `mv`, or non-`--ff-only` `pull`) inside primary human repository checkouts.
  - **Disjoint Execution Root:** All agent edits, builds, tests, installs, and commits **MUST** run inside a disjoint workspace root (`/tmp/agent-workspaces/<repo>/<slug>` detached worktrees / `git clone --shared`, `/tmp/wt-*` worktrees, or harness-isolated `Workspace: "branch"` copies).
  - **Permitted Non-Destructive Sync & Inspection:** Read-only inspection (`git status`, `git diff`, `git log`, `git show`), `git fetch`, `git worktree`, `git pull --ff-only`, and explicit `npm install` remain allowed when requested.
- **Lightweight Measurement & Triggers (`SHOULD`):** Capture baseline metrics when auditing—shell startup latency (repeated medians/ranges), count/age of agent-owned daemons, duplicate profile entries, unmanaged LaunchAgents/services, obvious CPU/memory outliers—using conservative, configurable, local-only advisory thresholds; audit at end-of-session, weekly, or when slowdowns are noticed—not with always-on monitors or telemetry collectors.
- **Goodhart & Anti-Ceremony Guardrails (`MUST`):** Never kill useful services or disable updaters to hit a process-count or millisecond target; preservation of workflow reliability and security updates outranks minimal process count. Do not add brittle CI timing assertions, watchdog daemons, mandatory daily rituals, or broad cleanup commands that threaten unrelated processes. Keep measurements local/advisory, never record secrets, full environment dumps, process tables, or absolute home paths in Git/HANDOFF, and link the canonical teardown contract from the runbook/how-to rather than duplicating commands.
- **Applicability & Exemptions:** Applies to personal workstations and agent-run development tooling; stateless CI containers, ephemeral build runners, and repos with no local agent/desktop workflow are exempt.

### 4.9 Clickable Reference Hygiene (`MUST` — `RFC-004-CLICKABLE-REFERENCE-HYGIENE`)

**Rule Examples:** [`RFC-004-CLICKABLE-REFERENCE-HYGIENE`](../../examples/rfc-004.md#rfc-004-clickable-reference-hygiene)

**Problem Statement:** Responses, handoffs, PR bodies, and runbooks that contain bare issue numbers (`#N`), raw backticked URLs, unlinked file paths, or ambiguous `§` shorthand force humans and agents to search or guess targets—causing wrong-ticket and wrong-file actions.

- **What Must Be Linked (`MUST`):** Every concrete reference in prompt responses, handoff entries, agent-authored notes, PR descriptions, and durable docs uses a clickable, unambiguous Markdown link: GitHub issues/PRs as `[owner/repo#N](url)` or a descriptive label with the exact URL (never bare `#N` or vague "platform tickets"); files and line ranges as Markdown links (`file://` in chat; relative repo-relative links in tracked Markdown); RFC sections/anchors linked directly to the heading anchor with plain-English label (not bare `§4` when ambiguous); commits/SHAs, docs, dashboards, packages, and live/preview URLs linked to the exact target.
- **Link Hygiene & Graceful Fallback (`MUST`):** Link the first occurrence per artifact per response/section (avoid link spam and repeated linkification); never fabricate or guess URLs; verify links when authoring/updating durable docs and prefer direct deep links over generic homepages. When a clickable link cannot be generated (for example an ephemeral local path unavailable to the reader), give a precise unambiguous identifier/path plus why no link exists—never omit needed context.
- **Copy-Paste Safety Coexistence (`MUST`):** Use clickable Markdown links in prose and bullets; when the user must copy a URL or command, also provide it flush-left outside tables, blockquotes, or padded boxes rather than hiding it only behind link text.
- **Documentation Link Opening Preference (`SHOULD` — where possible):** Documentation links **SHOULD** default to opening in a **new tab** wherever the target format or renderer supports controlling link disposition (for example HTML/Markdown-preview anchors using `target="_blank" rel="noopener noreferrer"`). When a new tab cannot be requested, fall back to opening a **new window**; where neither is possible (for example standard GitHub-flavored Markdown, terminals, PDFs, or renderers that strip `target` attributes), keep normal same-tab behavior and provide a direct copyable URL rather than injecting scripts or popups. Same-page anchors and explicit in-page navigation controls are exempt; never break keyboard navigation, accessibility, or security (`noopener noreferrer`).
- **Goodhart & Anti-Ceremony Guardrails (`SHOULD`):** Do not optimize for raw link count, blanket-link every pronoun or word, add a heavy per-turn response linter, or fetch the network on every turn. Static AST checks (`clickable-reference-hygiene`) target durable handoffs, docs, templates, and `AGENTS.md` locally without network fetches or link quotas. Private `file://` links stay in local chat/HANDOFF and never enter public docs or generated AGENTS adapters. Broader template/adapter/check rollout is tracked separately (`#173`).

---

---

## Where to Go Next

- **Status:** You have completed **RFC-004 Chapter 04b** — Workstation Startup/Teardown Hygiene (Section 4.8) and Clickable Reference Hygiene (Section 4.9).
- **Hub:** [**🤖 RFC-004 — AI Usage & Agentic Governance →**](./README.md)
- **Manifest:** [**⚙️ Executable Rule Manifest →**](../../rules/rfc-manifest.json)
