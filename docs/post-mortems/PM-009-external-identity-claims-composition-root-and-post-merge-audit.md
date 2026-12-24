<div align="center">

# PM-009 — Immutable GitHub OIDC Subject Claims, Composition-Root Defaults & Incomplete Post-Merge Run Audits

**Blameless post-mortem & Goodhart's Law audit: `openwebclient/openclient-security-plane` assumed legacy GitHub OIDC subject claims while the repository required immutable claims—main AWS deploys failed twice at `AssumeRoleWithWebIdentity` with green pre-merge CI, and the post-merge audit initially missed two unrelated workflow failures on the same wave.**

[![Governing Spec: RFC-004 v1.7](https://img.shields.io/badge/RFC--004-v1.7%20Section%203.9-0ea5e9.svg)](../../rfcs/rfc-004/README.md#39-external-identity--protocol-claim-validation-must)
[![Post-Merge Gate: RFC-001 v2.16](https://img.shields.io/badge/RFC--001-v2.16%20Section%2010.12-22c55e.svg)](../../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)
[![Manifest: v2.33](https://img.shields.io/badge/Manifest-v2.33%20(81%20Rules)-22c55e.svg)](../../rules/rfc-manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)

**Jump to:** &nbsp; [**🏠 RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**📋 Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**⏱️ Timeline →**](#1-timeline--detection-latency) &nbsp;·&nbsp; [**🔍 5-Whys →**](#2-5-whys-root-cause-analysis) &nbsp;·&nbsp; [**⚖️ Goodhart Audit →**](#3-goodharts-law-audit-table) &nbsp;·&nbsp; [**🛠️ 4-Pillar Upgrades →**](#4-process-upgrades-4-pillar-synchronization) &nbsp;·&nbsp; [**✂️ Rules Pruned →**](#5-bidirectional-rule-pruning-dead-weight-audit)

</div>

---

## Metadata

| Field | Value |
| :--- | :--- |
| **Post-Mortem ID** | `PM-009` |
| **Date** | `2026-12-24` |
| **Trigger Type** | `CI-Blind Escape` / `P0-P1 Outage` (production deploy blockage) / post-merge audit gap |
| **Severity** | `P1` (main AWS deploys blocked ~13h; live dev API stayed healthy) |
| **Author / Facilitator** | Bradley Awodu |
| **Affected Repositories** | `openwebclient/openclient-security-plane`, `build-once-spa/Build-Once-SPA-Platform`, `bbcawodu/portfolio`, `bbcawodu/engineering-rfcs` |
| **Detection Latency** | First deploy failure at `2026-12-23T22:45:11Z`; diagnosed and ticketed from a human incident report at `2026-12-24T12:13:18Z` (`~13.5h`) |
| **Status** | `Active Remediation` (RFC-001 `v2.16`, RFC-004 `v1.7`, manifest `v2.33` staged; platform `/portfolio` CI flake follow-ups tracked separately) |

### Executive Summary (Plain English)

- **What real users experienced:** The public dev API stayed healthy, so no end-user outage occurred; however, automated main-branch AWS deploys and the post-deploy CORS verification were blocked while GitHub Actions could not assume the deploy role.
- **What automated CI/dashboards reported:** Pre-merge checks were green because they synthesized the same legacy trust subject that the repository code assumed instead of comparing it with GitHub's live OIDC customization. After the fix merged, a push-triggered deploy still failed at `AssumeRoleWithWebIdentity` (`run 51591431453`); a `workflow_dispatch` run on the same SHA (`51592739907`) then succeeded.
- **Core structural lesson:** External provider claims (OIDC `sub`/`aud`, trust principals, metadata) must be validated against provider configuration or live metadata—not assumed—and post-merge verification must inspect every workflow run for the exact merged SHA, not just required checks or the first green run.

---

## 1. Timeline & Detection Latency

| Timestamp (UTC) | Event | Signal Source | Latency / Gap Note |
| :--- | :--- | :--- | :--- |
| `2026-12-23T22:44:07Z` | `17b6d8e` merged/deployed; deploy run `51456137620` failed at `AssumeRoleWithWebIdentity` | GitHub Actions (`Deploy Security Plane to AWS (Keyless OIDC)`) | Baseline `T+0` — first observed deploy failure |
| `2026-12-24T12:05:31Z` | `d43512e` (governance pin) deploy run `51581345186` failed the same way | GitHub Actions | Second failure, same root cause |
| `2026-12-24T12:13:18Z` | Human incident report → issue `#22` filed; related tickets `#23`/`#25` created | Human report / issue tracker | **Detection Latency: `~13.5h`** (human, not CI) |
| `2026-12-24T12:29:14Z` | Profile-aware SSO docs PR `#24` opened (closes `#23`) | PR | Docs fixes placeholder session name drift |
| `2026-12-24T13:07:49Z` | Immutable-subject fix PR `#26` merged as `b5aa79d`; push deploy run `51591431453` still failed at `AssumeRole` | PR / Actions run | First fix merged, trust rollout still incomplete |
| `2026-12-24T13:15:47Z` | `workflow_dispatch` run `51592739907` on `b5aa79d` succeeded through OIDC assume, CDK deploy, `/healthz` and JWKS CORS probes | GitHub Actions | **Deploy restored** |
| `2026-12-24T13:17:48Z` | Docs PR `#24` merged as `f18f21d`; deploy run `51593076613` succeeded | PR / Actions run | Docs + post-merge deploy green |
| `2026-12-24T13:19:08Z` | Issue `#22` closed; `#23`/`#25` closed | Issue tracker | **MTTR: `~15h`** from first failure |

---

## 2. 5-Whys Root-Cause Analysis

1. **Why did the user-visible pipeline fail?**
   - GitHub Actions could not assume the AWS deploy role (`Not authorized to perform sts:AssumeRoleWithWebIdentity`), blocking main-branch CDK deploy and post-deploy CORS checks while the live API stayed up.
2. **Why did the deploy role reject the token?**
   - The role trust policy expected the legacy GitHub OIDC subject `repo:openwebclient/openclient-security-plane:ref:refs/heads/main`, while GitHub issued the immutable format `repo:openwebclient@370014493/openclient-security-plane@1498507500:ref:refs/heads/main` because immutable subject claims are enabled for this repository created after the July 15, 2026 rollout cutoff.
3. **Why did pre-merge CI pass while the deploy role was wrong?**
   - Nothing compared the synthesized trust policy against GitHub's live OIDC customization metadata (`actions/oidc/customization/sub`); CDK synth/assertions only re-checked the same assumed legacy format.
4. **Why did the fix and docs drift in the first place?**
   - Repository-specific numeric IDs and a literal `org-sso` SSO placeholder were embedded in code/docs assumptions: the first fix attempt hardcoded repository IDs in a reusable-module default path (caught in review), and operator docs presented a placeholder profile as a usable command instead of matching real local profiles.
5. **Why did post-merge verification not immediately surface everything?**
   - The audit inspected only the primary successful deploy/required checks and initially missed two other workflow failures on the same wave (`build-once-spa/Build-Once-SPA-Platform#135` Firebase headless Chrome startup timeout + auto-revert branch 404, `bbcawodu/portfolio#65` GitHub Pages root verification Chrome startup timeout). No invariant required inspecting **all** workflow runs for the exact merged SHA before reporting completion.

---

## 3. Goodhart's Law Audit Table

| Trap # | Green Proxy (What Passed) | How It Failed Reality (False Negative) | True Outcome Metric (What Matters) | Structural Action |
| :-: | :--- | :--- | :--- | :--- |
| **1** | Pre-merge CDK tests and `test:cdk` IAM assertions passed | Tests re-asserted the same legacy subject the code assumed; real STS `AssumeRoleWithWebIdentity` rejected it | Synthesized trust subject equals GitHub live OIDC customization / metadata subject format | `RFC-004-EXTERNAL-CLAIM-VALIDATION` (`MUST`); security-plane now requires numeric IDs + immutable subject and workflow injects `${{ github.repository_owner_id }}` / `${{ github.repository_id }}` |
| **2** | Reusable module exposed a default path that compiled and synthesized | Repository IDs defaulted inside a reusable module/entry path; review caught overreach before merge | Composition-root defaults live only as named constants in a dedicated defaults module/entrypoint with explicit `-c`/env overrides; reusable modules require injected values | `RFC-004-COMPOSITION-ROOT-DEFAULTS` (`MUST`); `infra/deploymentDefaults.ts` + `infra/bin/app.ts` |
| **3** | Docs showed a runnable `aws sso login --profile org-sso` command | The engineer's workstation had `bradley-org`; the literal placeholder failed | Profile/session-aware commands or discovery guidance that matches real local config | `RFC-004-OPERATOR-DOCS-PROFILE-AWARE` (`SHOULD`); `CONTRIBUTING.md` profile-aware docs |
| **4** | Deploy/required checks reported success on the merge SHA | Non-required/other workflow failures on the same SHA were nearly missed | Every workflow run for the exact merged SHA inspected and triaged (`success` / `failure` / `skipped`) before reporting completion | `RFC-001-POST-MERGE-ALL-RUNS-AUDIT` (`MUST`); RFC-001 §10.12 Stage 5 |
| **5** | Live dev API `/healthz` stayed `200` during the incident | Green runtime health masked blocked automated deploy/CORS verification | End-to-end deploy + post-deploy CORS verification succeeding after merge | Tracked via FSM/remediation; deploy restored and verified via runs `51592739907` & `51593076613` |

### Linked Tracking Issues

- `openwebclient/openclient-security-plane#22` — AWS OIDC deploy role rejects `AssumeRoleWithWebIdentity`: https://github.com/openwebclient/openclient-security-plane/issues/22
- `openwebclient/openclient-security-plane#23` — SSO placeholder docs fix: https://github.com/openwebclient/openclient-security-plane/issues/23
- `openwebclient/openclient-security-plane#25` — immutable OIDC subject fix PR: https://github.com/openwebclient/openclient-security-plane/issues/25
- `build-once-spa/Build-Once-SPA-Platform#135` — Firebase post-deploy Chrome timeout + auto-revert 404: https://github.com/build-once-spa/Build-Once-SPA-Platform/issues/135
- `bbcawodu/portfolio#65` — GitHub Pages root verification Chrome timeout: https://github.com/bbcawodu/portfolio/issues/65
- `bbcawodu/engineering-rfcs#71` — PM-009 + invariant amendment ticket: https://github.com/bbcawodu/engineering-rfcs/issues/71

---

## 4. Process Upgrades (4-Pillar Synchronization)

- **Pillar 1 — RFC & Specification (`engineering-rfcs`):** Add RFC-004 §3.9 (`RFC-004-EXTERNAL-CLAIM-VALIDATION`, `MUST`) and §4.7 (`RFC-004-COMPOSITION-ROOT-DEFAULTS` `MUST`, `RFC-004-OPERATOR-DOCS-PROFILE-AWARE` `SHOULD`), plus RFC-001 §10.12 Stage 5 (`RFC-001-POST-MERGE-ALL-RUNS-AUDIT`, `MUST`). Bump RFC-001 `v2.15 → v2.16`, RFC-004 `v1.6 → v1.7`, manifest `v2.32 → v2.33` (`81` rules).
- **Pillar 2 — Shared Primitives / Libraries (`@build-once-spa/*`, IaC):** Keep composition-root defaults in a dedicated named constants module with explicit override seams; reusable stacks/libraries require injected identifiers and never embed repository IDs. Security-plane now passes `${{ github.repository_owner_id }}` / `${{ github.repository_id }}` from the workflow and validates numeric IDs in `createGitHubOidcDeployRole`.
- **Pillar 3 — Automated Verification Gate (CI / E2E):** Decision: **do not add a noisy mandatory pre-merge OIDC gate upfront** (anti-theater guard). The deterministic deploy check already fails closed on STS; add a lightweight optional preflight/documentation path for comparing synthesized trust principals against `actions/oidc/customization/sub` when available, and rely on provider-echo run verification. Every post-merge audit must list **all** workflow runs for the exact merged SHA (including non-required deploy/preview/ticket-sync workflows) before reporting completion.
- **Pillar 4 — AI Operating Contracts (`AGENTS.md`, `ai-context`):** Add guidance to validate external identity/protocol claims against live provider metadata, keep composition-root defaults isolated with documented override seams, make operator commands profile/session-aware, and audit all workflow runs on the merged SHA.

---

## 5. Bidirectional Rule Pruning (Dead-Weight Audit)

| Rule / Check Reviewed | Current Tier | Real Catches (Last 30+ Days) | Decision (`Keep` / `Downgrade` / `Prune`) | Rationale |
| :--- | :---: | :---: | :---: | :--- |
| `RFC-004-EXTERNAL-CLAIM-VALIDATION` | `MUST` (new) | `1` incident (`#22`), `2` failed deploy runs | `Keep` | Real provider-claim mismatch escaped green synth; codify format validation rather than hardcoding one provider's legacy syntax |
| `RFC-004-COMPOSITION-ROOT-DEFAULTS` | `MUST` (new) | `1` review catch (hardcoded IDs in reusable default path) | `Keep` | Prevents repo-specific identifiers leaking into reusable constructs; allows a dedicated composition-root defaults module |
| `RFC-004-OPERATOR-DOCS-PROFILE-AWARE` | `SHOULD` (new) | `1` docs incident (`#23`/`#24`) | `Keep` as `SHOULD` | Operator session drift causes real friction; excessive gate ceremony would not be justified |
| `RFC-001-POST-MERGE-ALL-RUNS-AUDIT` | `MUST` (new) | `2` initially missed platform/portfolio failures | `Keep` | Directly closes incomplete post-merge reporting gap without adding another CI job |
| Proposed mandatory `actions/oidc/customization/sub` pre-merge gate | Not added | `0` (would not have prevented hardcoded placeholder/doc drift) | `Prune` / defer | Optional preflight only; mandatory gate would add API-permission and provider-specific coupling without broad catches |

---

## Where to Go Next

- **Status:** `Active Remediation` — RFC-001 `v2.16`, RFC-004 `v1.7`, manifest `v2.33` (`81` rules) staged in `engineering-rfcs`; security-plane fixes already live; platform/portfolio CI flake tickets remain open separately.
- **Governing Spec:** [**RFC-004 Section 3.9 — External Identity & Protocol Claim Validation →**](../../rfcs/rfc-004/README.md#39-external-identity--protocol-claim-validation-must) &nbsp;·&nbsp; [**RFC-001 Section 10.12 — Post-Merge Gate →**](../../rfcs/rfc-001/04c-post-deploy-and-delivery-fsm.md#1012-mandatory-post-merge-ci--post-deploy-live-origin-regression-gate-must)
- **Navigation:** [**🏠 Engineering RFC Hub →**](../../README.md) &nbsp;·&nbsp; [**⚙️ Rule Manifest →**](../../rules/rfc-manifest.json) &nbsp;·&nbsp; [**📋 Post-Mortem Template →**](./POST_MORTEM_TEMPLATE.md) &nbsp;·&nbsp; [**🔎 PM-008 →**](./PM-008-ticketless-pr-drift-and-blanket-exemption.md)
