# <PROJECT> — Agent Operating Manual

This file is read first by any AI agent working in this repo. It defines what
this project is and how its **memory** works, so context is never lost as the
scope grows.

> This is a Ticket-Driven Development project. The code will change
> constantly; this memory layer is what stays stable. Read it before doing anything.

## What this project is

<!-- One paragraph: what you are building and why. Replace this. The full,
living version lives in PRD.md — keep this to a couple of sentences so an agent
gets the gist instantly, then sends it to the PRD for detail. -->

_TODO: describe the project in 2–3 sentences. The full plan lives in `PRD.md`._

---

## 0. First run — onboard before anything else

If this section's placeholder above (and the `_TODO_`s in `PRD.md`) are still
unfilled, the project hasn't been set up yet. **Do not start coding.** Run the
**`onboarding`** skill (`.claude/skills/onboarding/SKILL.md`) — or just tell the
user *"let's onboard"*. It asks one thing first — **new project, or adding this
to an existing codebase?** — and runs the matching setup flow, filling in this
file, `PRD.md`, and the first tickets **for** the user from a short Q&A. Once the
placeholders are filled, skip this and follow the read order below.

---

## 1. Read order at the start of EVERY session

Before writing code or answering planning questions, read in this order:

1. `PRD.md` — what we're building right now: vision, scope, milestone scoreboard, open questions. Changes deliberately.
2. `backlog/board.md` — the live task list: what's done, doing, blocked, todo. **Read this to know what to work on next.**
3. `wiki/index.md` — the table of contents for everything we've learned and decided.
4. Any wiki pages or backlog tickets relevant to the current task.

If the task touches something not yet captured, capture it (see §3) before moving on.

## 2. The memory model (4 layers)

The whole point of Ticket-Driven Dev: split memory by **rate of change** so the stable
strategy is never buried under fast-churning task updates.

| Layer | File / dir | Who owns it | Changes |
|-------|-----------|-------------|---------|
| **Product** | `PRD.md` | User + agent together | Deliberately, with a changelog entry |
| **Execution** | `backlog/` | Agent runs, user steers | Constantly — tickets move every work session |
| **Knowledge** | `wiki/` | Agent writes, user reads | Continuously, as we learn |
| **Sources** | `raw/` | Append-only, immutable | Never edited, only added to |

The layers join through **milestone IDs** — `PRD.md` owns milestones `M0, M1…`;
every backlog ticket names the milestone it serves. Scope grows → add a
milestone in `PRD.md`, then add tickets under it.

`inbox/` is a scratch drop zone for unprocessed material (paste a big prompt or
doc here). Process inbox items into `raw/` + `wiki/`, then clear them.

## 3. How to capture things (so nothing is forgotten)

Knowledge capture follows a simple rule, inspired by Andrej Karpathy's
LLM-wiki idea — *"the LLM writes and maintains the wiki; the human reads and
asks questions"*:

- **New external source** (article, doc, transcript, the user's big prompt) →
  save the original verbatim into `raw/<topic>/YYYY-MM-DD-slug.md`, then compile
  the durable knowledge into a `wiki/<topic>/<concept>.md` article. Always both.
- **A decision was made** → record it in `wiki/decisions/` (copy
  `wiki/decisions/_TEMPLATE.md`) AND, if it changes scope, update `PRD.md`.
  Append a one-line entry to `wiki/log.md`.
- **Answered a "what do we know about X" question** → answer from the wiki; only
  write a page if asked to archive it.
- Every wiki article links to related articles (`See Also`) and to its sources
  (`Raw:` field). `wiki/index.md` lists every article. Cross-links are what make
  the knowledge compound instead of scatter.

The full knowledge-base workflow (ingest / query / lint) lives in
`.claude/skills/knowledge-base/SKILL.md`.

## 3b. The backlog (tickets for agents)

`backlog/` is where work is tracked so any agent can pick up a self-contained unit.

**The ticket files are the single source of truth. `board.md` is GENERATED from
them — never edit the board by hand.**

- `backlog/tickets/T-XXX-slug.md` — one file per ticket, with frontmatter
  (`id`, `title`, `milestone`, `status`, …) plus goal, acceptance criteria, and a
  work log. You can be handed a single ticket file and have everything to do it.
- `backlog/board.md` — auto-generated index table. Scan it to see what's
  done / doing / blocked / todo. Do not edit it; change the ticket instead.
- To create work: copy `backlog/tickets/_TEMPLATE.md`, give it the next `T-`
  number, fill in the frontmatter + body. The board rebuilds itself.
- To update progress: change `status` in the ticket file only. Status values:
  `todo · doing · blocked · done`.
- `scripts/backlog.py` rebuilds the board and lints the tickets. It runs
  automatically after every turn (a `Stop` hook). Run it by hand with
  `python3 scripts/backlog.py` (rebuild + lint) or `--check` (lint only).
- Every ticket's `milestone` must be an ID that exists in `PRD.md` (M0, M1…),
  or the lint will block.

## 4. Working agreement

- **One task at a time.** Commit finished work before starting the next thing.
- **Never edit anything under `raw/`.** It is the immutable source of truth.
- Keep `PRD.md` lean and stable; keep the churn in `backlog/`.
- When in doubt about scope or direction, check `PRD.md` → then ask.

## 5. Authority to evolve this system

You have authority to improve how this project runs — the PRD structure, the
ticket template, the board generator, the hooks, even this `CLAUDE.md`. Treat
the project like its owner: you own *how it runs*, not just *what gets built*.

- **Propose before large reshapes** (dropping a layer, changing the memory
  model). For smaller improvements (a clearer template, a better lint rule),
  just do it.
- **Always record the change.** Any change to how the system works gets a
  decision record in `wiki/decisions/`, a line in `wiki/log.md`, and an update
  to the docs it affects.
- **Improve, don't churn.** Change things to make the workflow better, not for
  novelty. If it works and isn't in the way, leave it.
