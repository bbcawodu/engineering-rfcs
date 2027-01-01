# Engineering Research Studies

**Pre-registered empirical benchmarks evaluating how architectural standards, closed-world domain modeling, and governance invariants affect autonomous agentic coding.**

---

## Active & Planned Studies

| Study | Status | Scope | Specification |
| :--- | :--- | :--- | :--- |
| **T0 vs. T1 Closed-World Compaction A/B** (`#251`) | Pre-registered (awaiting `T1` tag) | 20 tasks across 5 TypeScript repositories (`Build-Once-SPA-Platform`, `openwebclient`, `openclient-security-plane`, `best-media-software-system-ever`, `portfolio`) | [T0 vs. T1 Benchmark Task Suite & Evaluation Spec](./t0-vs-t1-task-suite.md) ([PDF](./t0-vs-t1-task-suite.pdf)) |

---

## Core Design Principles

1. **Pre-Registration Before `T1` Execution:** Task prompts, pinned `T0` commit SHAs, deterministic pass/fail commands, and transcript metrics are frozen prior to `T1` evaluation to prevent post-hoc task selection bias.
2. **Strict Control Variables:** Model, `@build-once-spa/agentic` harness, toolset, and task prompts remain identical across `T0` (scattered literals, open `Record<string, unknown>` bags) and `T1` (`Object.freeze` L0 enum-objects, co-located `isX` guards, exhaustive registries).
3. **Callsite Semantic Provenance:** Per [`RFC-001 §4.21`](../../rfcs/rfc-001/01-architecture-and-isolation.md#421-strict-closed-world-state--parameter-types-with-l0-runtime-enum-objects-must--rfc-001-strict-closed-param-and-state-types), compaction must preserve domain ownership—distinct concepts sharing a runtime string stay bound to their owning enum-object rather than aliasing unrelated constants.
4. **Falsifiability:** Studies explicitly measure both gains (fewer discovery turns, higher first-push pass rate) and potential regressions (strictness/workaround-gravity crossover via `as any`, `as unknown as`, or shadow unions).

---

## Navigation

- **Task Suite:** [T0 vs. T1 Benchmark Task Suite](./t0-vs-t1-task-suite.md)
- **Docs Hub:** [Engineering RFCs Documentation Hub](../README.md)
- **Normative Standard:** [RFC-001 §4.21 Closed-World Domain Modeling](../../rfcs/rfc-001/01-architecture-and-isolation.md)
