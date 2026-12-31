<div align="center">

# RFC-005 / 01: Canonical Thin Product Contract Schema & Workflow

**Single-source `spec/product-spec.json` data contract, the 4 behavioral invariant taxonomies (`SPEC-VIS`, `SPEC-INT`, `SPEC-BIZ`, `SPEC-PERF`), explicit anti-lock-in boundaries, and the single-PR change workflow.**

[![RFC-005 v1.3](https://img.shields.io/badge/RFC--005-v1.3%20Active-0ea5e9.svg)](./README.md)
[![Normative](https://img.shields.io/badge/Normative-RFC%202119-6366f1.svg)](./README.md#4-normative-tier-summary-opt-in-posture)
[![Chapter](https://img.shields.io/badge/Chapter-01%20Schema-22c55e.svg)](#11-single-lightweight-artifact-vs-optional-prose-view)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Schema →**](./01-canonical-product-spec-schema.md) &nbsp;·&nbsp; [**02 Surface Contracts →**](./02-media-and-surface-contracts.md) &nbsp;·&nbsp; [**03 CI & Governance Sync →**](./03-ci-cd-architecture-and-contribution-sync.md)

</div>

---

## 1.1 Single Lightweight Artifact vs. Optional Prose View (`SHOULD` — `RFC-005-PRODUCT-SPEC-CONTRACT`)

> **Examples & Counter-Examples:** [`RFC-005-PRODUCT-SPEC-CONTRACT`](../../examples/rfc-005.md#rfc-005-product-spec-contract)

Maintaining parallel product documents (a JSON spec *plus* a hand-edited Markdown PRD *plus* Jira tickets) guarantees specification drift within 60 days. To eliminate dual-maintenance drag:

- **Canonical Source of Truth (`MUST` *when opted in*):** `spec/product-spec.json` at the repository root (or per-app package root in a multi-app monorepo, e.g., `apps/<app>/spec/product-spec.json`) is the **single authoritative contract**. Every entry carries a concise plain-English `summary` so humans and AI agents can read it directly without external docs.
- **Human-Readable Overview (`MAY` — Strictly Optional):** A companion `docs/PRODUCT_SPEC.md` is **never mandatory**. Teams that want a stakeholder-facing narrative **MAY** maintain a thin `docs/PRODUCT_SPEC.md` (or auto-render a Markdown table from `spec/product-spec.json`), referencing `SPEC-*` IDs rather than duplicating assertions.
- **Ownership (`SHOULD`):** The product/app repository's code owners own `spec/product-spec.json` directly alongside the E2E tests—never a disconnected external wiki.

---

## 1.2 The Four Behavioral Invariant Taxonomies (What Goes In vs. What Stays Out)

Every invariant in `spec/product-spec.json` belongs to one of four behavioral categories designed to catch real user regressions while leaving visual craftsmanship and creative iteration completely free:

| Prefix | Domain | What Belongs Here *(Behavioral Invariant)* | What Stays Out *(Never Lock Down)* |
| :--- | :--- | :--- | :--- |
| **`SPEC-VIS-*`** | **Structural Visual Fidelity & Reachability** | Controls anchored inside video viewport; controls preserved inside `document.fullscreenElement`; zero clipped/unreachable primary actions; non-overlapping captions & scrubber; zero horizontal overflow | Hex colors, gradients, border radii, font sizes, spacing tokens, icon styling, full-screen pixel-diff hashes |
| **`SPEC-INT-*`** | **Interaction, Keyboard & 10-Foot LRUD** | Desktop shortcuts (`Space`, `F`, `M`, `Arrow*`, `C`, `Escape`); IME/text-input guard so shortcuts never hijack typing; 10-foot TV LRUD reachability, visible focus rings, modal focus traps, deterministic post-overlay focus recovery | Exact animation duration curves, hover easing functions, micro-interaction styling |
| **`SPEC-BIZ-*`** | **Business Logic & Structured Diagnostics** | Distinguishing `source-unavailable` vs. `fetch-error`/`parse-error`/`render-error`; tri-state auth/entitlement gating (never flashing restricted media); `BEX-*` business-gate separation; zero silent error swallowing | Marketing copy wording, promotional banner layouts, transient A/B experiment variants |
| **`SPEC-PERF-*`** | **Device, Viewport & Stability Floor** | Core surfaces hydrate cleanly across Desktop (`1440×900`), TV (`1280×720`), and Mobile (`390×844`) with `0` console/404 asset errors; `0.00` layout shift on critical overlays; bundle/RAM ceiling enforcement | Synthetic micro-benchmark noise prone to CI runner jitter |

> [!TIP]
> **The Thinness Heuristic (`SHOULD`):** Target **`5–15` invariants per flagship application surface**. If a repository accumulates `> 25` invariants, audit and prune low-signal entries so the contract remains readable in `< 60 seconds` by any incoming engineer or AI agent.

---

## 1.3 Explicit Configuration & Data Contract (`spec/product-spec.json`)

In accordance with [RFC-001 Section 10.10 — Explicit Data Contracts](../rfc-001/04b-ci-pipelines-and-scorecard.md#1010-explicit-data-contracts-for-configurable-abstractions-should--tier-2-soft-heuristic-must-for-published-clis--configs), `spec/product-spec.json` defines a strict, minimal, zero-ambiguity schema:

### Top-Level Schema

| Field | TypeScript Type | Required | Default | Constraints & Semantics |
| :--- | :--- | :---: | :--- | :--- |
| `schemaVersion` | `'1.0'` | Yes | — | Exact literal `'1.0'` for forward-compatible tooling |
| `product` | `string` | Yes | — | Short human-readable app or surface name (e.g., `'OpenWebClient Media Composer'`) |
| `surfaces` | `Array<'desktop-web' \| 'mobile-web' \| 'smart-tv' \| 'demo'>` | Yes | — | Non-empty list of user-facing targets covered by this contract |
| `docsPath` | `string` | No | `undefined` | Optional relative path to a companion narrative (e.g., `'docs/PRODUCT_SPEC.md'`) |
| `invariants` | `ProductInvariant[]` | Yes | — | Non-empty array of unique `SPEC-*` behavioral invariants (`5–15` recommended) |

### `ProductInvariant` Entry Schema

| Field | TypeScript Type | Required | Default | Constraints & Semantics |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `` `SPEC-${'VIS' \| 'INT' \| 'BIZ' \| 'PERF' \| 'LAY' \| 'MED'}-${string}` `` | Yes | — | Unique immutable-per-meaning ID (e.g., `'SPEC-VIS-001'`, `'SPEC-BIZ-SUB-001'`, `'SPEC-LAY-001'`, `'SPEC-MED-001'`) |
| `category` | `'visual' \| 'interaction' \| 'business' \| 'performance' \| 'layout' \| 'media'` | Yes | — | Must align with ID prefix (`VIS` → `visual`, `INT` → `interaction`, `BIZ` → `business`, `PERF` → `performance`, `LAY` → `layout`, `MED` → `media`). `'business-logic'` is a **deprecated alias** of `'business'` (accepted until `@build-once-spa/governance` `0.2.0`; use `'business'`). |
| `title` | `string` | Yes | — | Concise imperative summary (`<= 100` chars) |
| `contract` | `string` | Yes | — | Single-sentence testable behavioral truth observable by an end user |
| `surfaces` | `string[]` | No | Inherits root `surfaces` | Optional subset of root `surfaces` when an invariant applies only to specific targets (e.g., `['smart-tv']`) |
| `blocking` | `boolean` | No | `true` | `true` = bound test **MUST** exist and pass in CI; `false` = advisory/in-progress invariant |
| `verification` | `{ testFile: string; testTag?: string }` | Yes (when `blocking: true`) | — | Relative path to the E2E or integration test file enforcing this invariant; `testTag` defaults to `id` (e.g., `[SPEC-VIS-001]` inside the test title) |
| `diagnostics` | `string[]` | No | `undefined` | Optional list of expected structured error/state codes (e.g., `['source-unavailable', 'fetch-error', 'parse-error', 'render-error']`) |

### Minimal Working Example (`~40 lines` — Complete & Self-Documenting)

```json
{
  "schemaVersion": "1.0",
  "product": "OpenWebClient Media Composer",
  "surfaces": ["desktop-web", "mobile-web", "smart-tv"],
  "invariants": [
    {
      "id": "SPEC-VIS-001",
      "category": "visual",
      "title": "Integrated player controls inside video viewport",
      "contract": "Primary playback controls render overlaid within the video viewport bounding box and remain contained inside document.fullscreenElement during fullscreen.",
      "blocking": true,
      "verification": {
        "testFile": "tests/e2e/playerContracts.e2e.test.ts",
        "testTag": "SPEC-VIS-001"
      }
    },
    {
      "id": "SPEC-INT-001",
      "category": "interaction",
      "title": "Dual-mode Desktop keyboard and 10-foot LRUD playback control",
      "contract": "Space/F/M/ArrowLeft/ArrowRight/C control playback on Desktop outside text inputs, and all transport controls remain LRUD-focusable with visible focus rings on 10-foot TV.",
      "blocking": true,
      "verification": {
        "testFile": "tests/e2e/playerContracts.e2e.test.ts",
        "testTag": "SPEC-INT-001"
      }
    },
    {
      "id": "SPEC-BIZ-001",
      "category": "business",
      "title": "Structured 4-state subtitle diagnostics",
      "contract": "Subtitle toggle and track loader distinguish expected source-unavailable from actionable fetch-error, parse-error, and render-error without silent catch swallowing.",
      "blocking": true,
      "diagnostics": ["source-unavailable", "fetch-error", "parse-error", "render-error"],
      "verification": {
        "testFile": "tests/e2e/playerContracts.e2e.test.ts",
        "testTag": "SPEC-BIZ-001"
      }
    }
  ]
}
```

---

## 1.4 Frictionless Single-PR Spec-First Workflow

`RFC-005` intentionally avoids multi-stage specification sign-off queues. Every contract lifecycle operation executes inside **one normal pull request**:

1. **Adding a Critical User Capability:** Add `1–2` behavioral invariants to `spec/product-spec.json`, implement the feature, and tag the corresponding E2E assertions (`[SPEC-...]`) in the same PR.
2. **Fixing an Escaped UX / Interaction Defect (Ratchet Rule — `SHOULD`):** Whenever a user-facing layout, fullscreen, keyboard/LRUD, or silent-diagnostic bug escapes to a preview or live environment, add **one** regression invariant to `spec/product-spec.json` + a failing-then-passing E2E assertion in the bugfix PR so that defect class cannot recur.
3. **Intentional Product Evolution:** When product direction intentionally changes (e.g., a shortcut mapping changes or a flow is redesigned), edit `spec/product-spec.json`, the implementation, and the bound E2E test together in one PR. Reviewers immediately see the intentional contract delta in the JSON diff.
4. **Retiring an Obsolete Surface:** Delete the retired `SPEC-*` entry and its test cleanly—zero deprecated tombstones required.

---

## Where to Go Next

- **Status:** You have completed **Chapter 01 of 03** — Canonical Thin Product Contract Schema & Workflow.
- **Previous:** [**← RFC-005 Executive Overview**](./README.md)
- **Next:** [**Chapter 02 — Reference Media & Surface Contracts →**](./02-media-and-surface-contracts.md)
- **Hub:** [**🏠 Engineering RFC Hub →**](../../README.md)
