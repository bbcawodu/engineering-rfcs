---
description: Verified local runtime, test, typecheck, and governance check commands for engineering-rfcs
---

# Verified Environment Facts

- Node runtime version floor is 22.18.0 pinned in `.nvmrc` and `package.json#engines.node` (verifiedAt: 2026-12-27)
- Manifest parity gate executes `node scripts/verify-manifest-parity.ts --base origin/main` with zero runtime npm dependencies (verifiedAt: 2026-12-27)
- Unit test suite executes `node --test scripts/__tests__/*.test.ts` using Node native type-stripping (verifiedAt: 2026-12-27)
- Strict TypeScript typechecking runs `tsc --noEmit` over `scripts/**/*.ts` with all 6 strict compiler flags enabled (verifiedAt: 2026-12-27)
- Single-source AI context adapters (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`) are generated from `.ai/` and pinned from `rules/rfc-manifest.json` (verifiedAt: 2026-12-27)
