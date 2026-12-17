<div align="center">

# AGENTS.md — Engineering RFCs

**AI agent operating contract for authoring, amending, and synchronizing RFC-001 (v2.5), RFC-002 (v1.5), and RFC-003 (v1.5).**

**Jump to:** &nbsp; [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**📐 RFC-001 →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002 →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003 →**](./rfcs/rfc-003/README.md)

</div>

---

## Core Invariants for AI Agents

1. **Problem-First & Normative Tiers (`MUST`):** Frame every RFC amendment problem-first (concrete failure modes + costs mapped 1-to-1 to requirements) and declare each rule's tier: **Tier 1 (`MUST`)** binary mechanical safety/isolation/contract invariants vs. **Tier 2 (`SHOULD`)** cohesion/efficiency heuristics vs. **Tier 3 (`MAY` / Provisional)** `0 → 1` rules.
2. **Quantitative Cost, Engineering-Time & Deep Structural Metrics (`SHOULD` — RFC-001 Section 10.7):** For every adoption-facing RFC, architecture proposal, `README.md`, `DEMO.md`, or study guide where an alternative exists, pair a Before-vs-After comparative table (including explicit trade-offs / where *not* to adopt) with assumption-stated quantitative deltas (`$/mo`, `$/yr`, `eng-hrs/yr`, and concrete operational/pedagogical metrics like ops/latency at realistic `n`, RAM floor, or blast-radius `%`). When evaluating engineering impact, codebase health, or architecture portfolios, **default to deep structural metrics** (architectural fan-out, complexity/duplication deletion ratio, core bus-factor ownership across layers, incident MTTR & reliability, test/CI/type-safety hardening, schedule risk surfacing, and crunch concentration) rather than raw commit counts or LOC (which belong strictly as secondary audit footnotes). Use conservative ranges and never fabricate ungrounded numbers.
3. **Plain-Language Jargon, Self-Explanatory Links, UI Craft & Zero Dead-End Footers (`SHOULD`):** Pair technical/security jargon with concise plain-language definitions on first occurrence, replace bare opaque section shorthand (`§4`, `§7.5`) with plain-English clickable `Section N — Topic` links, end every doc/chapter with a **"Where to Go Next"** footer, and apply `RFC-001 Section 10.8` Cinema-Grade UI Craft + milestone cold-outsider visual benchmark reviews (`Section 10.6 Level 4`) on client apps.
4. **Verified, Non-Compressed Manual UI / Console Walkthroughs (`MUST`):** When authoring manual cloud/web UI onboarding steps (AWS Console, GitHub Settings, npmjs tokens), never guess or fabricate UI button labels or radio options from memory — verify current live official docs first and list every screen, required field, email/MFA pause, and success cue explicitly.
5. **4-Pillar Invariant Sync, Ticket Sync, Downstream Surface Freshness & 3-Strike Escalation:** Promote true invariant or contract shifts across RFCs, IaC/CI gates, applicable repositories (in small, opt-in per-invariant slices), and AI tooling (`AGENTS.md`, AST linters) — never leave invariants stranded in prose alone. When the same defect class recurs 2–3 times (e.g., stale derived artifacts, SHA drift, unlinked tickets), escalate structurally via single-source derivation, automated sync, or CI/AST enforcement rather than shipping another point patch (`RFC-001 Section 14.1 C`). Link every contributor PR to its atomic native sub-issue (`Closes #<N>`) or apply `chore:no-ticket`/`hotfix`, and keep the personal portfolio, all live demos/workbenches, screenshots, `README.md`, and `DEMO.md` synchronized and visually verified.
6. **Public Hygiene (`MUST`):** Use relative links (`./file.md`), centered `<div align="center">` heroes with `**Jump to:**` anchors, zero hardcoded local paths, zero secrets, and zero proprietary former-employer identifiers.
