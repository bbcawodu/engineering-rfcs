<div align="center">

# Unit of Abstraction & Boundary of Control

**A canonical L1–L5 hierarchy across Compute/Infra, Frontend, and Backend—anchoring design on Unit of Execution and Boundary of Control.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Diataxis: Explanation](https://img.shields.io/badge/Diataxis-Explanation-f59e0b.svg)](../README.md)

**Jump to:** &nbsp; [**📚 Docs Hub →**](../README.md) &nbsp;·&nbsp; [**🧠 Architecture & Domain Model →**](./architecture-and-domain-model.md) &nbsp;·&nbsp; [**📐 RFC-001 →**](../../rfcs/rfc-001/01-architecture-and-isolation.md) &nbsp;·&nbsp; [**🚀 RFC-002 →**](../../rfcs/rfc-002/02-cloud-capability-contracts.md) &nbsp;·&nbsp; [**🛡️ RFC-003 →**](../../rfcs/rfc-003/03-provider-agnostic-security-capabilities.md)

</div>

---

## Why "High-Level" vs. "Low-Level" Causes Ambiguity

In ADR and RFC reviews, "high-level" and "low-level" shift with the speaker's seat: an infrastructure engineer's Kubernetes Pod is a backend engineer's runtime substrate, while a frontend engineer's WebGPU/EME pipeline sits inside a browser sandbox that infrastructure treats as an opaque edge client.

Replacing relative labels with two invariant axes removes the ambiguity:

1. **Unit of Execution:** The smallest schedulable or deployable entity at that layer (VM, process, Pod, container artifact, function/isolate, DOM frame, or service handler).
2. **Boundary of Control:** What the engineer owns versus what the substrate abstracts away.

---

## 1. Refined 5-Layer Compute / Infrastructure Hierarchy

| Layer | Name & Abstraction | Unit of Execution | What Is Abstracted | Boundary of Control |
| :--- | :--- | :--- | :--- | :--- |
| **L1** | **Hardware & Virtualization** *(Machine)* | Bare Metal / VM (`EC2`, `Compute Engine`) | Silicon, hypervisor, physical NICs | Guest OS, kernel, patches, hardware |
| **L2** | **Host OS & Kernel** *(Process)* | OS Process / Standalone Docker (`systemd`, cgroups) | CPU scheduling, virtual memory, I/O, sockets | User-space deps, runtime, single-host lifecycle |
| **L3** | **Cluster Orchestration** *(Fleet)* | Workload / Pod (Kubernetes) | Host boundaries into a fungible pool | CPU/memory limits, network policies, volumes, replicas |
| **L4** | **Application Platform / PaaS** *(Runtime)* | App Artifact / Container (`Cloud Run`, `Heroku`, `Fly.io`) | Cluster topology, node scaling, ingress, OS patches | App config, env vars, built artifact |
| **L5** | **Serverless / FaaS** *(Event & Isolate)* | Function / Request (`AWS Lambda`, `Cloudflare Workers`) | Processes, servers, scale-to-zero, concurrency | Pure event-triggered business logic |

### Distinguished Systems Nuances

- **L5 Isolation Split (Firecracker microVM vs. V8 Isolate):** `AWS Lambda` runs each execution environment in a Firecracker microVM with an isolated guest kernel and full Linux/Node runtime, trading tens-to-hundreds of milliseconds of cold start for OS isolation and native binaries. `Cloudflare Workers` run V8 Isolates inside a shared multi-tenant process, achieving sub-millisecond cold starts while restricting APIs to the Web Standards/WinterCG subset (no raw POSIX sockets or native binaries).
- **State vs. Compute Asymmetry:** Stateless compute scales cleanly to zero at L4/L5 because replicas are interchangeable. Stateful data planes (databases, caches, queues) carry durability, replication, and connection-pool gravity—they cannot scale to zero without externalizing state into managed TTL/KV stores (`DocumentAndTtlKvStorePort`) or serverless connection multiplexers.
- **Observability & Debuggability Inversion:** Climbing L1 → L5 trades away interactive host inspection (`ssh`, `strace`, `tcpdump`, heap dumps). Teams must establish distributed tracing (`traceparent`), structured JSON logs, and RED/USE metrics *before* adopting L4/L5, or failures vanish into opaque platform boundaries.
- **Escape Hatches:** Drop down one layer when the abstraction ceiling blocks correctness or cost: L5 → L4 for jobs exceeding timeout limits, persistent WebSockets, or heavy native binaries; L4 → L3 for sidecar meshes, DaemonSets, or GPU scheduling; L3 → L2/L1 for kernel tuning (`io_uring`), NUMA pinning, or bare-metal latency.

---

## 2. Canonical 5-Layer Frontend Engineer Breakdown

| Layer | Name | Unit of Execution & Primitives | Boundary of Control |
| :--- | :--- | :--- | :--- |
| **L1** | **Hardware, Media & Binary Execution** | `WebGL`/`WebGPU`, `WASM`, `MSE`/`EME` DRM enclaves, `SharedArrayBuffer` | Frame budgets, codec/buffer pipelines, worker memory |
| **L2** | **Browser Engine & Host Sandbox** | DOM, Shadow DOM, CSSOM, Event Loop, Web Workers, Web Storage | Single-origin sandbox, layout/paint, main-thread responsiveness |
| **L3** | **Platform-Agnostic Component & Capability Layer** | `sbc-*` Web Components, Design Tokens, `DeviceContext`, Event Buses, headless a11y/focus | Reusable UI primitives and capability flags (zero `userAgent` leaks per `RFC-001`) |
| **L4** | **Application Composition & State Architecture** | Feature `src/`, views, atomic selectors, client router, DI `BackendContract` + `HttpApiError` | Unidirectional state flow, route composition, error normalization |
| **L5** | **Build-Once Artifact & Edge Delivery** | Immutable SHA bundle, runtime base-path resolver, `StaticHostingAndCdnPort`, split-cache, previews | `version.json` identity, `no-store` HTML vs. `immutable` assets, PR previews (`RFC-002`) |

---

## 3. Canonical 5-Layer Backend Engineer Breakdown

| Layer | Name | Unit of Execution & Primitives | Boundary of Control |
| :--- | :--- | :--- | :--- |
| **L1** | **Kernel, Storage Engine & Network Primitives** | Syscalls, `epoll`/`io_uring`, TCP/TLS, WAL/`fsync`, HSM/KMS | I/O multiplexing, durability, key isolation |
| **L2** | **Language Runtime & Process/Concurrency Model** | Event loop / Worker pools, HTTP/2 & `RFC-6455` WSS, GC bounds, backpressure | Heap ceilings, pool limits, graceful `SIGTERM` |
| **L3** | **Service Boundary, DI & Cluster/Mesh Workload** | `Router -> Middleware DI -> Controller -> Service`, `DocumentAndTtlKvStorePort`, OpenAPI 3.1, DLQs, `0` controller `process.env` | Domain invariants, ABAC keys, idempotent retries (`RFC-001`, `RFC-003`) |
| **L4** | **Managed Platform, API Gateway & Data Plane** | API Gateway, Managed PaaS, NoSQL/KMS/PubSub, native IaC | Least-privilege IAM, TTL policies, KMS rotation, DLQ alarms |
| **L5** | **Event-Driven FaaS, Workflows & Triggers** | Stateless handlers, stream/queue triggers, step workflows, edge token hooks | Event schemas, cold-start budgets, idempotent checkpoints |

---

## 4. Comparative Breakdowns

### 4.1 3-Way Matrix: Compute/Infra vs. Frontend vs. Backend (L1–L5)

| Layer | Compute / Infra Unit | Frontend Unit | Backend Unit | Primary Failure Modes | Escape Hatch (Drop 1 Layer) | Vendor Lock-in Risk |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **L1** | Bare Metal / VM | GPU / `WASM` / `MSE`+`EME` | Kernel / WAL / HSM | Hardware fault, GPU/CDM drop, disk full | Bare-metal / driver tuning | Low (POSIX/Web specs) |
| **L2** | OS Process / Container | DOM / Event Loop / Worker | Runtime / HTTP2 / WSS | OOM, loop stall, GC pause, FD exhaustion | Syscall / Worker offload | Low |
| **L3** | Cluster Pod / Fleet | `sbc-*` / `DeviceContext` | DI Service / `DocumentAndTtlKvStorePort` | Pod eviction, focus/DOM leak, lock contention | Dedicated host / vanilla DOM / SQL | Low–Med (port-isolated) |
| **L4** | PaaS Image | Feature `src/` + `BackendContract` | API Gateway + Managed Data/KMS | Cold image pull, stale selector, IAM denial | Self-managed K8s / custom adapter | Med–High (IaC-contained) |
| **L5** | Function / V8 Isolate | Bundle + `StaticHostingAndCdnPort` | FaaS Trigger / Step Workflow | Cold start, cache poisoning, DLQ poison pill | L4 container / custom CDN origin | High without port interfaces |

### 4.2 Frontend vs. Backend Comparative Breakdown

| Dimension | Frontend (L1–L5) | Backend (L1–L5) |
| :--- | :--- | :--- |
| **Execution Environment** | Hostile, heterogeneous user devices; single-origin browser sandbox + CDM enclave | Controlled multi-tenant cloud/kernel runtime; hardware KMS & VPCs |
| **Concurrency & Scheduling** | Single-threaded UI event loop + `requestAnimationFrame` (16.6ms budget) + Web Workers | Multi-core worker pools, async I/O (`epoll`/`io_uring`), queue/stream fan-out |
| **State & Durability** | Ephemeral memory + quota-evictable `localStorage`/IndexedDB; optimistic caches | Authoritative ACID/ABAC persistence (`DocumentAndTtlKvStorePort`) + WAL/DLQs |
| **Trust & Security Posture** | Zero secret custody; all client inputs/tokens treated as untrusted | Authoritative policy enforcement, `CryptographicKmsPort`, `SecretAndConfigVaultPort` |
| **Observability & Debugging** | Remote RUM/QoE beacons, anonymized telemetry, browser DevTools | Structured logs, `traceparent` spans, metrics, DLQ replay, wire tests |

---

## 5. Where Frontend & Backend Overlap vs. Hard Boundaries

### Overlap Zones (Shared Engineering Surface)

1. **L5 Edge / BFF / Workers:** Edge SSR, SPA deep-link rewrites (`404` for missing `.js`/`.css`/`.json`/`.wasm` assets), OAuth/PKCE token exchange, and CSP/security header injection (`version.json` and `/previews/pr-<n>/` routing).
2. **L3/L4 Shared Typed Wire Contracts:** OpenAPI 3.1 / JSON Schemas, shared DTOs, and deterministic `BEX-*` / `HttpApiError` taxonomies so UI boundaries never parse raw vendor strings.
3. **Real-Time Protocol Framing & Sync:** WebSockets (`RFC-6455` via `RealtimeWssPort`), SSE, and CRDT/clock-offset reconnect protocols.
4. **End-to-End Observability:** W3C `traceparent` / correlation IDs propagated from client fetch/WSS frames into backend spans and QoE telemetry (with PII/token redaction).
5. **Portable Compute Modules:** Pure TypeScript or `WASM` validators, parsers, and media/crypto helpers shared across browser Workers and Node/Edge runtimes.

### Hard Boundaries (Never Blur)

- **Trust & Security Boundary:** Never enforce authorization or store secrets/keys solely in frontend bundles or browser storage; authority flows through server IAM, `CryptographicKmsPort`, and `SecretAndConfigVaultPort`.
- **State & Durability Boundary:** Browser storage (`localStorage`, IndexedDB, Cache API) is user-clearable and quota-evictable; authoritative state, leases, and token families live in backend TTL/ACID stores.
- **Execution Sandbox Boundary:** Frontend code runs inside a single-origin UI thread, compositor, and CDM enclave; it never assumes server sockets, filesystem paths, or `process.env`.
- **Failure & Latency Physics:** Frontend optimizes for offline/flaky networks and frame budgets; backend optimizes for thundering-herd backpressure, connection-pool bounds, and DLQ durability.

### 5.1 Coupled Registries: Span vs. Cospan / Pullback & When to Fuse vs. Split

When two or more tables share a finite key domain `K` across a boundary (e.g., `routes` ↔ `viewRegistry`, `navItems` ↔ `routes`, or error codes ↔ recovery copy), choosing the right algebraic shape prevents silent key drift (`RFC-001-TOTAL-COUPLED-REGISTRIES`):

| Shape | Plain-Language Meaning | Concrete Example | Failure Mode If Misapplied |
| :--- | :--- | :--- | :--- |
| **Cohesive Fusion** *(Single Product)* | One table holds both metadata and behavior per key `k ∈ K`. | `defineRoute({ id, path, load })` | Unnecessary if fusion forces heavy lazy views into the eager entry chunk. |
| **Categorical Span** *(`A ← K → B`)* | Shared finite key union `K` (`<TKey extends string>`) projects into two separate tables `A` and `B` with `assertAllKeysCovered(A, B)`. | `RouteMeta<TKey>` + `ViewLoaders<TKey>` locked at `createSpaBootPipeline<..., TKey>` | Drift if `K` is erased to `string` or one table falls back to a silent default. |
| **Cospan / Pullback** *(`A → C ← B`)* | Two independent sources map into a shared target/router `C` (an open-world outer parser). | Raw URL strings + deep-link aliases → outer router `parseRoute(url)` → `TKey \| 'not-found'` | Leaking unmatched-input fallback logic *inside* the closed-world `TKey` registry masks bugs. |

#### When to Fuse vs. When to Split into a Span

- **Fuse into one definition** when metadata and behavior share the same lifecycle, bundle chunk, and runtime environment (e.g., CLI command metadata + synchronous handler, error code + static recovery copy).
- **Split into a type-locked Span (`<TKey extends string>`)** when bundle code-splitting, Wave-0/Wave-1 layer isolation, or server/client separation requires metadata to stay lightweight and eager while loaders or drivers stay lazy—and assert `assertAllKeysCovered` at boot with `UnknownRegistryKeyError` on missing keys.

---

## 6. Architecture Map: RFC-001, RFC-002, RFC-003 & Overlap Zone

```mermaid
flowchart TB
  subgraph L5["L5: Serverless / Edge / Build-Once Delivery"]
    FE5["FE L5: Immutable Bundle + StaticHostingAndCdnPort (RFC-002)"]
    OV5["Overlap: Edge Workers, BFF Token Exchange, CSP & Preview Routing"]
    BE5["BE L5: Event FaaS, Stream Triggers & Step Workflows"]
  end

  subgraph L4["L4: App Composition & Managed Platform"]
    FE4["FE L4: Feature src/, Selectors & BackendContract (RFC-001)"]
    OV34["Overlap: OpenAPI 3.1, HttpApiError, traceparent & RFC-6455 WSS"]
    BE4["BE L4: API Gateway, Managed NoSQL/KMS/PubSub & Native IaC (RFC-003)"]
  end

  subgraph L3["L3: Component Capabilities & Service DI"]
    FE3["FE L3: sbc-* Web Components, DeviceContext & Event Buses (RFC-001)"]
    BE3["BE L3: Router -> Middleware DI -> Controller -> Service (RFC-001 / RFC-003)"]
  end

  subgraph L2["L2: Browser Sandbox & Runtime Process"]
    FE2["FE L2: DOM, Shadow DOM, Event Loop, Web Workers"]
    BE2["BE L2: Node/Worker Pools, HTTP/2 & WSS Framing, Backpressure"]
  end

  subgraph L1["L1: Hardware, Media & Kernel Primitives"]
    FE1["FE L1: WebGL/WebGPU, WASM, MSE/EME Enclaves"]
    BE1["BE L1: Syscalls, epoll/io_uring, WAL/fsync, HSM/KMS"]
  end

  FE5 --- OV5 --- BE5
  FE4 --- OV34 --- BE4
  FE3 --> FE2 --> FE1
  FE4 --> FE3
  FE5 --> FE4
  BE5 --> BE4 --> BE3 --> BE2 --> BE1
  OV34 -.->|"Hard Trust & Durability Boundary"| BE3
```

---

## Where to Go Next

- **Governance & Manifest Loop →** [Architecture & Domain Model](./architecture-and-domain-model.md)
- **Code Granularity & Layer Isolation →** [RFC-001 Chapter 01](../../rfcs/rfc-001/01-architecture-and-isolation.md)
- **L5 Delivery & Hosting Ports →** [RFC-002 Chapter 02](../../rfcs/rfc-002/02-cloud-capability-contracts.md)
- **L3/L4 Security & Persistence Ports →** [RFC-003 Chapter 03](../../rfcs/rfc-003/03-provider-agnostic-security-capabilities.md)
