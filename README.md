# Hephaestos (Ήφαιστος)

Modular, deep-linked **retrospective plugin**. Hephaestos — the forge god — shapes a
report from raw evidence: it pulls git state, contract/doctrine audit, and (with
`--live`) the live player snapshot, and emits a **deep-linkable** Markdown report.
Every section and audit rule carries a stable `hephaestos://` id so any part of a
retrospective can be referenced or driven by another tool (an agent, a CI gate, a docs
surface).

> Successor-in-spirit to the ad-hoc retro (see `docs/retro-2026-11-01-livetv.md`).
> Fills a niche the founder flagged: **"make the webOS playback lesson a repeatable
> tool, not session scripting"** — Hephaestos is that tool, plus a deep-link model.

## Design (modular)

```
hephaestos/
  hephaestos.mjs        # CLI entry — assembles providers -> report
  deeplinks.js          # hephaestos:// section/rule id model
  resolver.js           # resolve a deep-link back to a section (for consumers)
  providers/
    git.js              # evidence provider: branch/head/unpushed/history
    audit.js            # contract provider: tree-clean/pushed rule auditing
    live.js             # evidence provider: live TV player state via CDP
```

- **One concern per provider file** — add/swap providers without touching the core.
- **Deep-linkable** — `sectionLink()/ruleLink()` give every section and rule a stable
  `hephaestos://retro/<stamp>#s<i>-<slug>` id.
- **Evidence-first** — the report stamps live/probe state, so it's verifyable, not
  asserted.

## Usage

```bash
# git+audit retrospective for the CWD repo
bun hephaestos.mjs --output retro-nuvio.md

# add the live TV player snapshot (needs the LG CDP tunnel up)
bun hephaestos.mjs --live --scope nuvio-webos --output /tmp/nuvio-retro.md

# resolve a deep-link (for a consumer tool)
bun -e 'import {resolveLink} from "./resolver.js"; console.log(resolveLink(process.argv[1]))' 'hephaestos://retro/2026-11-01-nuvio-webos#s3-audit-rules:tree-clean'
```

## Example deep-links

- `hephaestos://retro/2026-11-01-nuvio-webos#s0-summary`
- `hephaestos://retro/2026-11-01-nuvio-webos#s3-audit-rules:pushed`

## Product lineage (why this is a distinct Greek product)

- **kleio** — session historian: audits tau/kappa **session JSONL**. (Hephaestos is
  not that: it audits a **repo + live state**, not sessions.)
- **chronos-forge** — repo state/manifest backplane (hash-keyed, proof-gated). (Adjacent,
  but not a retrospective/documents producer.)
- **mneme** — bge-m3 embeddings lib (the model family behind the genre layer Hephaestos
  documents).

Hephaestos is the **report/retrospective document producer** in the lineage — it turns
raw evidence into a deep-linked, reviewable document. No duplication of the others'
cores.

## Status

v0.1 — scaffolding + CLI wired, providers modular, deep-links modeled. Standalone
product repo (repo-per-product doctrine), posts to `toxicwind/hephaestos`.