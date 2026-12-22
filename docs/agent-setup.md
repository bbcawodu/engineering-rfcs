<div align="center">

# Engineering RFCs — Focused Agent Setup (`RFC-007`)

**Minimal, high-signal task contract for AI agents editing specifications, manifest rules, and post-mortems in this repository.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../LICENSE)
[![RFC-007](https://img.shields.io/badge/Contract-RFC--007%20Setup-6366f1.svg)](../rfcs/rfc-007/README.md)

**Jump to:** &nbsp; [**📚 Docs Hub →**](./README.md) &nbsp;·&nbsp; [**🤖 AI Playbook →**](./how-to/ai-assisted-development.md) &nbsp;·&nbsp; [**📘 Manifest Contract →**](./reference/rfc-manifest-and-engine-contract.md)

</div>

---

## Hard Repository Invariants

1. **RFC-to-Manifest Parity (`FM-5`):** Any PR adding `MUST`, `SHOULD`, `REQUIRED`, or `SHALL` lines under `rfcs/**/*.md` MUST update `rules/rfc-manifest.json` or explicitly justify `[manifest-exempt: <reason>]` in the PR body.
2. **Preserve External Reference Paths:** Never move or rename `docs/TECH_STACK_ONBOARDING.md`, `docs/post-mortems/*.md`, `rules/rfc-manifest.json`, or `rfcs/rfc-001/*.md` — downstream repos and CI pin these exact paths.
3. **Guide Isolation in RFC-001:** `rfcs/rfc-001/` MUST remain org-agnostic and never reference specific downstream application repository names.
4. **Human Gate (`Zone 1`):** Never push directly to `main`, never merge PRs, and never create or push release tags (`v*`) without explicit human approval.

---

## Verification Gate (Run Before Every Commit)

```bash
node scripts/verify-manifest-parity.mjs --base origin/main
```

---

## Where to Go Next

- **Operator Playbook →** [AI-Assisted Development](./how-to/ai-assisted-development.md)
- **Schema Reference →** [RFC Manifest & Engine Contract](./reference/rfc-manifest-and-engine-contract.md)

End of setup file.
