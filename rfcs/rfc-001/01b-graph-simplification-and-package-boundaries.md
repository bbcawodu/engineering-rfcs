<div align="center">

# RFC-001 / 01b: Graph Simplification & Package-Boundary Soft Recommendations

**Advisory Companion (Tier 2–3 Heuristics) — Pragmatic wave flattening, Wave-0 pure-type lifting, and boundary-first package clustering.**

![RFC-001 Advisory](https://img.shields.io/badge/RFC--001-Advisory%20Guidance-0ea5e9.svg)
![Normative](https://img.shields.io/badge/Level-SHOULD%20(Non--Blocking)-6366f1.svg)
![Chapter](https://img.shields.io/badge/Chapter-01b%20Boundaries-22c55e.svg)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**01 Architecture →**](./01-architecture-and-isolation.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**03 Readability →**](./03-readability-and-conventions.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)

</div>

---

> **Advisory Status (`SHOULD` — Non-Blocking):** Everything in this chapter is **engineering judgment guidance**, not a hard CI gate. Apply these heuristics when designing or simplifying multi-package monorepos, and document deliberate exceptions when domain boundaries justify them.

## 1. Why Package Boundaries Drift (Problem Statement)

As monorepos grow, two opposite failure modes appear:
1. **Fragmentation & Phantom Depth:** Small helper packages proliferate, and cross-package `import type` references to heavyweight core or platform packages create artificial dependency waves even when zero runtime code is shared.
2. **Goodhart Over-Flattening:** Teams react to a high wave count or small file counts by merging unrelated packages together until a single "shared" bundle drags optional SDKs, vendor drivers, or DOM code into constrained targets (such as Smart TVs or Web Workers).

```mermaid
flowchart LR
    W0["Wave 0: Pure Types and Primitives (0 B Runtime)"]
    W1["Wave 1: Core, Slim Platform, Wire Contracts, Transport, Leaf Media"]
    W2["Wave 2: Engine-Agnostic Policy Core, Mocks, Providers, UI Views"]
    W3["Wave 3: Concrete Hardware and SDK Drivers, Conformance, App Shells"]

    W0 --> W1 --> W2 --> W3
```

---

## 2. Five Soft Recommendations (`SHOULD`)

### 2.1 Boundary-First Clustering Over File-Count Thresholds (`SHOULD`)

**Rule Examples:** [`RFC-001-ZERO-DEP-SHARED-CONTRACTS`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-dep-shared-contracts)

* **Guidance:** Teams **SHOULD** group or split packages along **architectural boundaries**—dependency wave, runtime environment (pure JS/Worker vs. DOM/host APIs), change lifecycle, and standalone open-source adoptability—rather than arbitrary file-count minimums (`< 5` or `< 10` files).
* **Plain Language:** A 4-file pure parser or conformance kit that works in any JS runtime has high standalone value and **SHOULD** stay independent. Conversely, three tiny UI packages that always change together, share the same DOM lifecycle, and sit in the same wave **SHOULD** be consolidated into one cohesive package.

### 2.2 Pragmatic Wave-Depth Flattening & Avoiding Goodhart Over-Flattening (`SHOULD`)

**Rule Examples:** [`RFC-001-ZERO-DEP-SHARED-CONTRACTS`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-dep-shared-contracts)

* **Guidance:** Multi-package monorepos **SHOULD** target a healthy topological depth (typically **`<= 4` waves / `maxDepth <= 3`**) by resolving genuine dependency inversions along the critical path (`criticalPath`), while stopping short of merges that break Ports & Adapters isolation or pull optional heavy SDKs into core bundles.
* **Plain Language:** Dropping from 6 waves to 4 by removing legacy compat shims and type inversions speeds up builds and clarifies ownership. Trying to force 4 waves down to 3 by folding platform drivers back into core is a Goodhart trap—the metric looks smaller while bundle size and coupling get worse.

### 2.3 Wave-0 Pure-Type Boundary & The `>= 2` Cross-Domain Consumer Rule (`SHOULD`)

**Rule Examples:** [`RFC-001-ZERO-DEP-SHARED-CONTRACTS`](../../examples/rfc-001-arch-and-types.md#rfc-001-zero-dep-shared-contracts)

* **Guidance:** Pure TypeScript interfaces and type aliases (`0 B` compiled runtime cost) referenced by **`>= 2` sibling domain packages** **SHOULD** be lifted into domain-scoped Wave-0 subpaths (e.g., `types/runtime`, `types/device`, `types/media`). Single-domain types **SHOULD** remain local to their owning package. Once a Wave-0 types package grows past roughly `35–40` files, teams **SHOULD** split it by domain rather than letting it become a compile-time god-package.
* **Plain Language:** When leaf subsystems only import an interface (such as an event-bus contract or device-context shape) from a heavy Wave-1 core package, they inherit Wave-1's entire build order unnecessarily. Lifting shared `>= 2`-consumer interfaces to Wave 0 eliminates phantom type-only edges and drops downstream leaf packages by a full wave—without bloating Wave 0 with private single-package types.

### 2.4 Ports & Adapters for Pluggable Engines & Hardware Drivers (`SHOULD`)

* **Guidance:** Engine-agnostic orchestration and policy **SHOULD** live in a pure core package (typically Wave 2), decoupled from concrete per-platform or per-SDK drivers sitting symmetrically at the outer wave (typically Wave 3, e.g., standard HTML media driver, Smart TV native hardware driver, third-party MSE/DASH SDK driver). Similarly, bulky hardware/OEM device-profile registries and optional billing adapters **SHOULD** be separated from slim runtime capability detection so constrained targets only bundle the profiles they ship.
* **Plain Language:** Core playback policy decides *what* should happen (ABR caps, retry state machine, error classification); outer-wave drivers decide *how* a specific browser, TV firmware, or third-party SDK executes it.

### 2.5 Wire-Protocol Contracts vs. Transport vs. Execution Separation (`SHOULD`)

**Rule Examples:** [`RFC-001-WIRE-CONTRACT-SEPARATION`](../../examples/rfc-001-arch-and-types.md#rfc-001-wire-contract-separation)

* **Guidance:** Pure wire-protocol schemas, DTOs, and validators **SHOULD** remain decoupled from concrete HTTP/WebSocket transport clients and from playback or UI execution packages.
* **Plain Language:** Separating "what the payload looks like" from "how bytes cross the network" lets mock servers, conformance suites, and alternative backend adapters share one contract at Wave 1 without dragging runtime fetch/retry code along.

---

## 3. Quick Decision & Anti-Pattern Matrix

| Heuristic | Healthy Application (`SHOULD`) | Anti-Pattern to Avoid |
| :--- | :--- | :--- |
| **Small Packages (`< 10` files)** | Keep independent if pure-JS/DOM-free, distinct lifecycle, or standalone OSS utility. | Merging a pure-JS protocol parser into a DOM UI package just to raise file count. |
| **Wave Flattening** | Retire compat shims and invert type-only dependencies to reach `<= 4` waves. | Collapsing Ports & Adapters drivers into core solely to hit `3` waves. |
| **Wave-0 Type Lifts** | Lift pure interfaces shared by `>= 2` sibling domains into domain subpaths. | Dumping every internal DTO from single-domain packages into one global types barrel. |
| **Hardware & Platform Profiles** | Isolate static OEM profile tables and optional billing away from core runtime detection. | Shipping 50+ TV profile definitions inside every mobile or lightweight shell bundle. |
| **Backend Contracts** | Keep schemas/OpenAPI types pure; inject transport at Wave 2/3. | Importing concrete HTTP retry/auth transport inside the wire-contract package. |

---

## Where to Go Next

- **Related Architecture:** [**← Back to Chapter 01 — Architecture & Layer Isolation**](./01-architecture-and-isolation.md)
- **Navigation:** [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📐 Overview →**](./README.md) &nbsp;·&nbsp; [**02 DI & Backend →**](./02-backend-middleware-di.md) &nbsp;·&nbsp; [**05 Checklist →**](./05-checklist-and-anti-patterns.md)
