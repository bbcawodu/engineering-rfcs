# Rule Examples & Counter-Examples Catalog

**Jump to Polyglot Catalog:** &nbsp; [**TypeScript →**](./ts/README.md) &nbsp;·&nbsp; [**Python →**](./python/README.md) &nbsp;·&nbsp; [**Go →**](./go/README.md) &nbsp;·&nbsp; [**Rust →**](./rust/README.md) &nbsp;·&nbsp; [**Java →**](./java/README.md) &nbsp;·&nbsp; [**Lean 4 →**](./lean/README.md) &nbsp;·&nbsp; [**⚙️ Polyglot Tool Map →**](../rules/polyglot-tool-map.json)

Out-of-line companion catalog for `rules/rfc-manifest.json` (`examplesRef`). Keeping concrete **Counter-Example (Bad)** and **Example (Good)** pairs out-of-line avoids inflating L0/L1 agent context windows while giving engineers and `rfc-score` deterministic remediation ground truth.

<details>
<summary><b>Polyglot L0 Coverage (100% of Active Rules across 6 Languages + Native Compiler/Linter Map)</b></summary>

Every active rule in `rules/rfc-manifest.json` is mapped in [`rules/polyglot-tool-map.json`](../rules/polyglot-tool-map.json) across `ts`, `python`, `go`, `rust`, `java`, and `lean` (Lean 4) with an explicit `applicability` tag (`direct` | `idiomatic-analog` | `formal-contract`):

| Language | Native Tools | Directory |
| :--- | :--- | :--- |
| **TypeScript** | `tsc`, `eslint`, `build-once-gov` | [`examples/ts/`](./ts/README.md) |
| **Python** | `pyright`, `ruff`, `mypy` | [`examples/python/`](./python/README.md) |
| **Go** | `go vet`, `golangci-lint` | [`examples/go/`](./go/README.md) |
| **Rust** | `rustc`, `clippy` | [`examples/rust/`](./rust/README.md) |
| **Java** | `javac`, `error-prone`, `spotbugs` | [`examples/java/`](./java/README.md) |
| **Lean 4** | `lean4`, `lake` | [`examples/lean/`](./lean/README.md) |

</details>

## Layout & Constraints

- Grouped by RFC chapter (`rfc-001-arch-and-types.md`, `rfc-001-readability-and-gates.md`, `rfc-002.md`, `rfc-003.md`, `rfc-004.md`, `rfc-005.md`, `rfc-006.md`, `rfc-007.md`), `<= 15` files per directory, `<= 2500` words per file.
- Every `#<rule-id>` section contains both `**Counter-Example (Bad):**` and `**Example (Good):**` blocks plus a relative backlink to its owning doc.
- Owning docs (`rfcs/**` and `docs/**`) **MUST** co-locate each rule's `**Rule Examples:**` forward link directly inside its owning rule section (`docUrl` `#anchor`) and **MUST NOT** place a `**Rule Examples:**` block in the top-of-page preamble before the first section heading.
- Verified mechanically by `node scripts/verify-examples-parity.ts --require-all` (`npm run verify:examples`).

## Examples by RFC

| Examples File | Governing RFC Hub | Focus |
| :--- | :--- | :--- |
| [`rfc-001-arch-and-types.md`](./rfc-001-arch-and-types.md) | [RFC-001](../rfcs/rfc-001/README.md) | Architecture, DI & Type Safety |
| [`rfc-001-readability-and-gates.md`](./rfc-001-readability-and-gates.md) | [RFC-001](../rfcs/rfc-001/README.md) | Readability, Budgets & Gates |
| [`rfc-002.md`](./rfc-002.md) | [RFC-002](../rfcs/rfc-002/README.md) | Cloud & Vendor Agnosticism |
| [`rfc-003.md`](./rfc-003.md) | [RFC-003](../rfcs/rfc-003/README.md) | Security, IAM & Constrained Devices |
| [`rfc-004.md`](./rfc-004.md) | [RFC-004](../rfcs/rfc-004/README.md) | Agentic Delivery & Governance |
| [`rfc-005.md`](./rfc-005.md) | [RFC-005](../rfcs/rfc-005/README.md) | Product Specs & Surface Craft |
| [`rfc-006.md`](./rfc-006.md) | [RFC-006](../rfcs/rfc-006/README.md) | Context Engineering & Model Switching |
| [`rfc-007.md`](./rfc-007.md) | [RFC-007](../rfcs/rfc-007/README.md) | Observability, Rollback & Tool Floor |
