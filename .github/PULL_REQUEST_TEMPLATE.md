## Linked Issue / Ticket

- Closes #

## Overview

<!-- Concise one-line summary of the RFC addition, amendment, or manifest change. -->

## Problem, Options & Design-Shift Delta

<!--
1. Concrete problem / failure mode solved.
2. Rejected alternatives & trade-offs (including where NOT to adopt).
3. Predicate tier classification (Tier 1 MUST vs. Tier 2 SHOULD vs. Tier 3 MAY).
-->

## Verification Checklist

- [ ] **Spec-to-Manifest Parity (`RFC-001 Section 10.5 FM-5`):** Ran `node scripts/verify-manifest-parity.mjs --base origin/main` after the final edit (or justified `[manifest-exempt: <reason>]` above).
- [ ] **Rule Lifecycle & Migration (if renaming/merging/retiring a rule ID):** Kept canonical rules in `rules[]`, added one-hop `ruleAliases`/deprecation metadata with owner, reason, and review/expiry dates, preserved the strongest tier, left historical tags/changelog/pinned links untouched, and verified with `build-once-gov rfc-rules validate` and `migration-map`.
- [ ] **Relative Links, Hero Anchors & Mermaid Syntax:** Verified all relative links resolve, centered `<div align="center">` heroes include bold `Jump to:` links, and Mermaid diagrams render cleanly.
- [ ] **Publish Safety & Privacy (`RFC-004 Section 3.2`):** Confirmed zero secrets, `.env` values, hardcoded local workstation paths, or proprietary former-employer identifiers.
- [ ] **AI-Assisted Review & Verification (`RFC-004`):** Any AI-assisted text/JSON was reviewed line-by-line by the PR author, verified post-edit, and contains zero fabricated benchmarks, URLs, or placeholder stubs.
- [ ] **Product Spec Contract IDs (`RFC-005`, if opted in):** Affected `SPEC-*` invariants in `spec/product-spec.json` were verified via bound E2E tests (or updated in the same PR); mark `N/A` for non-UI/spec-only changes.
