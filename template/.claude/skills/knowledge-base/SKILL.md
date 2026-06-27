---
name: knowledge-base
description: "Use when building or maintaining this project's knowledge base. Triggers: ingesting a source into the wiki, recording a decision, answering 'what do we know about X', linting the wiki, 'add to wiki'."
---

# Knowledge Base

Maintain this project's compounding memory across two directories: `raw/`
(immutable source material) and `wiki/` (compiled knowledge articles). Sources go
into `raw/`; you compile them into `wiki/` articles; the wiki compounds over time.

The principle (inspired by Andrej Karpathy's LLM-wiki idea): **the LLM writes and
maintains the wiki; the human reads it and asks questions.** The wiki is a
persistent, compounding artifact — not a chat log.

## Layout

- **`raw/`** — Immutable source material. Read it, never modify it. Organized by
  topic subdirectory, e.g. `raw/research/`.
- **`wiki/`** — Compiled articles you fully own. One level of topic subdirectory:
  `wiki/<topic>/<article>.md`. Plus two special files:
  - `wiki/index.md` — global index: one row per article, grouped by topic, with
    link + summary + Updated date.
  - `wiki/log.md` — append-only operation log (newest at top).
- **`wiki/decisions/`** — decision records. Copy `_TEMPLATE.md` for each.

## Ingest (a new source)

Always do both steps — fetch, then compile.

1. **Fetch into `raw/`.** Save the original verbatim as
   `raw/<topic>/YYYY-MM-DD-descriptive-slug.md` (kebab-case slug, ≤60 chars).
   Include a small header: source URL, collected date, published date. Clean
   formatting noise but do not rewrite the content.
2. **Compile into `wiki/`.**
   - Same thesis as an existing article → merge into it; add the new source to its
     `Raw:` field; update affected sections.
   - New concept → create `wiki/<topic>/<concept>.md`, named after the concept.
   - Each article links related articles (`See Also`) and its sources (`Raw:`).
   - If the new source contradicts an existing article, annotate the disagreement
     with attribution rather than silently overwriting.
3. **Update `wiki/index.md`** (add/refresh the row) and **append to `wiki/log.md`**:
   `## [YYYY-MM-DD] ingest | <article title>`.

## Record a decision

When a decision is made, copy `wiki/decisions/_TEMPLATE.md` to
`wiki/decisions/YYYY-MM-DD-slug.md`, fill it in (decision, why, alternatives,
consequences), add it to `wiki/index.md`, and append to `wiki/log.md`. If the
decision changes scope, also update `PRD.md` and its Changelog.

## Query ("what do we know about X")

Read `wiki/index.md`, open the relevant articles, and answer from them — prefer
wiki content over general knowledge, and cite the articles you used. Don't write
files unless the user asks you to archive the answer.

## Lint

- **Index consistency** — every wiki article appears in `index.md`; every index
  row points to a real file (mark missing ones, don't delete).
- **Links** — internal links and `Raw:` links resolve to existing files; fix
  obvious path errors, report ambiguous ones.
- **Heuristics (report, don't auto-fix)** — contradictions across articles,
  outdated claims, orphan pages with no inbound links, concepts mentioned often
  but lacking a page.
- Append to `wiki/log.md`: `## [YYYY-MM-DD] lint | <N> issues, <M> fixed`.

## Conventions

- Standard markdown, relative links. One level of topic subdirectories only.
- Inside `wiki/` files, links are relative to the current file. From
  `wiki/<topic>/` a raw source is `../../raw/<topic>/<file>.md`.
- `Updated` dates reflect when an article's knowledge last changed, not the file
  timestamp.
