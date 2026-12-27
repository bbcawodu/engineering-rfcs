---
description: Problem-first RFC authoring, quantitative cost/structural metrics, cognitive accessibility floors, verified UI walkthroughs, and public link hygiene
---

# Authoring, Metrics, Cognitive Accessibility & Public Hygiene

## Problem-First Framing & Normative Tiers (`MUST`)
- Frame every RFC amendment problem-first (concrete failure modes and costs mapped 1-to-1 to requirements).
- Explicitly classify each rule's tier:
  - **Tier 1 (`MUST`)**: binary mechanical safety, isolation, or contract invariants.
  - **Tier 2 (`SHOULD`)**: cohesion, clarity, or efficiency heuristics.
  - **Tier 3 (`MAY` / Provisional)**: `0 -> 1` experimental rules.

## Quantitative Cost, Engineering-Time & Deep Structural Metrics (`SHOULD` — `RFC-001 Section 10.7`)
- For every adoption-facing RFC, architecture proposal, `README.md`, `DEMO.md`, or study guide where an alternative exists, pair a Before-vs-After comparative table (including explicit trade-offs / where *not* to adopt) with assumption-stated quantitative deltas (`$/mo`, `$/yr`, `eng-hrs/yr`, and concrete operational/pedagogical metrics like ops/latency at realistic `n`, RAM floor, or blast-radius `%`).
- When evaluating engineering impact, codebase health, or architecture portfolios, **default to deep structural metrics** (architectural fan-out, complexity/duplication deletion ratio, core bus-factor ownership across layers, incident MTTR & reliability, test/CI/type-safety hardening, schedule risk surfacing, and crunch concentration) rather than raw commit counts or LOC (secondary audit footnotes only).
- Use conservative ranges and never fabricate ungrounded numbers.

## Universal Cognitive Accessibility, Plain-Language Scaffolding & UI Craft (`SHOULD` — `RFC-005 Section 2.5` & `RFC-001 Section 10.8`)
- Preserve 100% of formal technical rigor while meeting both cognitive accessibility floors (`N/A` for internal CLI plumbing & pure machine schemas):
  1. **Middle-Schooler UI Intuitiveness Floor (Grade 6–8):** Unmistakable single above-the-fold primary CTA, everyday action verbs paired with optional technical subtitles (never acronym-only buttons), `< 150ms` visual cause-and-effect cues, and a 1-click dismissible `3–5` step Interactive Guided Walkthrough quest bar (modeled on Lean *Set Theory Game* / *Tableau* tours) that auto-checks `[✓]` upon real interaction.
  2. **High-Schooler Pedagogical Documentation Floor (Grade 9–12):** Everyday intuition/analogy *before* formal notation/diagrams, plain-English definition at first occurrence of every technical acronym (`ABAC`, `FSM`, `SARIF`, `LRUD`, `Brier Score`, `Columnar TypedArray`), concrete worked numbers, clickable `Section N — Topic` links (never bare section symbols), and **"Where to Go Next"** footers.
- Pair with `RFC-001 Section 10.8` Cinema-Grade UI Craft + milestone visual benchmark reviews (`Section 10.6 Level 4`).

## Verified, Non-Compressed Manual UI / Console Walkthroughs (`MUST`)
- When authoring manual cloud/web UI onboarding steps (AWS Console, GitHub Settings, npmjs tokens), never guess or fabricate UI button labels or radio options from memory.
- Verify current live official docs first and list every screen, required field, email/MFA pause, and success cue explicitly.

## Public Hygiene (`MUST`)
- Use relative links (`./file.md`), centered `<div align="center">` heroes with `**Jump to:**` anchors, zero hardcoded local paths, zero secrets, and zero proprietary former-employer identifiers.
- Keep `rfcs/rfc-001/` org-agnostic (never reference specific downstream application repository names).
- Enforce RFC-001 §7.1.1 feature-first browser SPA `src/` topology (`RFC-001-SPA-SRC-TOPOLOGY`, `RFC-001-SPA-LAYER-BOUNDARIES`) when a repo opts into `lint.structure.spaSrcTopology` (`off` default → `audit` → `enforce`).
- Follow RFC-001 §15.6 directory landing README applicability (`RFC-001-DIRECTORY-LANDING-README`): concise `README.md` in browsable docs/hubs (`docs/quadrants`, `docs/post-mortems/`, `rfcs/`, curated package/domain collections) and no boilerplate in generated, leaf-asset, test/fixture, helper, empty, or trivial folders.
