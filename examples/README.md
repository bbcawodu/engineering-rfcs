# Rule Examples & Counter-Examples Catalog

Out-of-line companion catalog for `rules/rfc-manifest.json` (`examplesRef`). Keeping concrete **Counter-Example (Bad)** and **Example (Good)** pairs out-of-line avoids inflating L0/L1 agent context windows while giving engineers and `rfc-score` deterministic remediation ground truth.

## Layout & Constraints

- Grouped by RFC chapter (`rfc-001-arch-and-types.md`, `rfc-001-readability-and-gates.md`, `rfc-004.md`, `rfc-007.md`, etc.), `<= 15` files per directory, `<= 2500` words per file.
- Every `#<rule-id>` section contains both `**Counter-Example (Bad):**` and `**Example (Good):**` blocks.
- Verified mechanically by `node scripts/verify-examples-parity.ts` (`npm run verify:examples`).
