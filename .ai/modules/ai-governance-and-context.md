---
description: Closed-loop AI supervision, adaptive Goodhart audits, explicit Zone 1 consent, reference/workstation hygiene, strongly-typed scripts, and portable context packs
---

# AI Governance, Supervision, Strongly-Typed Code & Portable Context

## Closed-Loop Supervision, Zero-Stubs & Goodhart Audits (`MUST`/`SHOULD` — `RFC-004`)
- Never claim tests/builds/deploys pass without post-edit execution, never hallucinate *"Done / Live"* before `delivery:live-verified` proves production/registry success (`RFC-004 Section 3.7`), never ship `TODO: implement` / `Not implemented` placeholder stubs, and never fabricate URLs/benchmarks/UI steps.
- Keep hard-fail CI gates strictly deterministic (`FM-2`) and keep irreversible actions (public pushes, npm publishes, live AWS deploys, IAM/RFC shifts) human-gated.
- **Plan/Ticket Gate & Explicit Zone 1 Consent (`RFC-004 Section 3.3`):** End every new agent task at plan/ticket creation: present the concise plan and explicit approval question in the user-visible assistant message (unassigned ticket -> plan -> END TURN; file-only or tool-log-only plans do not count), then after fresh explicit approval assign/claim the ticket and implement. Require explicit per-action target-specific consent in a fresh user message for every Zone 1 action (never inferred from bug reports, *"finish"*, plan approval, green CI, or rollout rules; approval is void after any new commit and agents stop at the Zone 2 handoff boundary rather than merging in the same run).
- **Adaptive Signal-Driven Goodhart Audits (`RFC-004 Section 4.5` via [`POST_MORTEM_TEMPLATE.md`](../../docs/post-mortems/POST_MORTEM_TEMPLATE.md)):** Run on CI-Blind Escapes, 3-strike defects, P0/P1 reopens, or `~10–15` PR milestones—auditing both gamed green proxies (false negatives) and dead-weight rules with `0` real catches over `30+` days (false positives).
- **Consumer, External Claim & Composition-Root Hygiene (`RFC-004 Sections 3.9, 4.6, 4.7`):** Reference durable coordinates (released semver, internal/pre-release channel, immutable SHA/tag, or workspace path) and avoid mutable feature-branch refs/placeholder pins (`Temporary wiring exception:` only for urgent/blocking atomic rollouts). Validate external identity/protocol claims (`OIDC sub`/`aud`, cloud trust principals, registry metadata) against provider config/live metadata; keep repository-specific defaults only in a named composition-root defaults module with documented `-c`/env override seams and require injected identifiers in reusable modules.
- **Workstation, Clickable Reference, Queue, Observability & Skills Hygiene (`RFC-004 Sections 4.8–4.13`):**
  - Follow workstation startup/teardown hygiene with a durable `status`/`teardown` contract outside `/tmp` (`Section 4.8`).
  - Link first occurrence of concrete references in responses/handoffs/docs; make documentation links default to a new tab where supported (`target="_blank" rel="noopener noreferrer"`), falling back to a new window and graceful same-tab behavior (`Section 4.9`).
  - Give order-sensitive instructions/merge queues exact linked targets, rationale, prerequisites, stop conditions, post-step verification, and a valid example while marking queues plan-only; persist dependency-ordered queues before reporting a multi-target fan-out ready and verify `install:local` parity or report pending approval (`Section 4.10`).
  - Emit concise `Running/Why/Result/Next` checkpoint progress plus observable `Commands/Method` provenance and first-use teaching notes without fabricated progress or hidden reasoning (`Section 4.11`).
  - Keep universal skills/tools/tasks canonically inventoried, harness-portable, reuse-first, usage-audited, and gap-closed (`Section 4.13`).

## Language-Agnostic Strongly-Typed-First Code & Scripts (`SHOULD` — `RFC-001 Section 7.7`)
- Prefer statically/strongly typed languages and strict modes over untyped dynamic scripts for app code, CLIs, CI helpers, IaC, and automation:
  - Strict erasable `.ts` on Node `>= 22.18` (limiting `.js`/`.mjs`/`.cjs` strictly to `bin/` entry shims or non-`.ts` third-party configs)
  - Full PEP 484/604 annotated Python (`from __future__ import annotations`, `dataclass`/`TypedDict`/`Protocol`, `mypy --strict`/`pyright`)
  - Typed TypeScript/Python/Go/Rust CLIs over untyped Bash/zsh once logic exceeds `~30` lines or performs JSON parsing, branching, or API calls.

## Portable Agentic Context, Model-Switch Continuity & Cost (`SHOULD` — `RFC-006`)
- Keep the always-loaded core `<= 16,384` bytes with overflow in indexed on-demand modules; generate `AGENTS.md` and vendor adapters (`CLAUDE.md`, `GEMINI.md`) from `.ai/` with RFC versions pinned from `rules/rfc-manifest.json` (never hand-typed).
- Refresh the 7-section handoff ledger at every model switch, compaction, handback, and session end (never in the always-loaded core).
- Propagate `source -> dist/* -> installed workstation` copies via approval-gated `install:local` and verify with local `install:check` (never remote CI failure).
- Apply the 11-dimension AI cost model without ever trading Tier 1 correctness for savings; enforce one writer per working tree.
