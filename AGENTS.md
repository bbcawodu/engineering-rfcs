<div align="center">

# AGENTS.md — Engineering RFCs

**AI agent operating contract for authoring, amending, and synchronizing RFC-001 (v2.5), RFC-002 (v1.5), and RFC-003 (v1.5).**

**Jump to:** &nbsp; [**🏠 RFC Hub →**](./README.md) &nbsp;·&nbsp; [**📐 RFC-001 →**](./rfcs/rfc-001/README.md) &nbsp;·&nbsp; [**🚀 RFC-002 →**](./rfcs/rfc-002/README.md) &nbsp;·&nbsp; [**🛡️ RFC-003 →**](./rfcs/rfc-003/README.md)

</div>

---

## Core Invariants for AI Agents

1. **Problem-First & Normative Tiers (`MUST`):** Frame every RFC amendment problem-first (concrete failure modes + costs mapped 1-to-1 to requirements) and declare each rule's tier: **Tier 1 (`MUST`)** binary mechanical safety/isolation/contract invariants vs. **Tier 2 (`SHOULD`)** cohesion/efficiency heuristics vs. **Tier 3 (`MAY` / Provisional)** `0 → 1` rules.
2. **Plain-Language Jargon, Self-Explanatory Links & Zero Dead-End Footers (`SHOULD`):** Pair technical/security jargon with concise plain-language definitions on first occurrence, replace bare opaque section shorthand (`§4`, `§7.5`) with plain-English clickable `Section N — Topic` links, and end every doc/chapter with a **"Where to Go Next"** completion & navigation footer.
3. **Verified, Non-Compressed Manual UI / Console Walkthroughs (`MUST`):** When authoring manual cloud/web UI onboarding steps (AWS Console, GitHub Settings, npmjs tokens), never guess or fabricate UI button labels or radio options from memory — verify current live official docs first and list every screen, required field, email/MFA pause, and success cue explicitly.
4. **4-Pillar Invariant Sync (Gated to True Shifts):** Promote true invariant or contract shifts across RFCs, IaC/CI gates, applicable repositories (in small, opt-in per-invariant slices), and AI tooling (`AGENTS.md`, AST linters) — never leave invariants stranded in prose alone.
5. **Public Hygiene (`MUST`):** Use relative links (`./file.md`), centered `<div align="center">` heroes with `**Jump to:**` anchors, zero hardcoded local paths, zero secrets, and zero proprietary former-employer identifiers.
