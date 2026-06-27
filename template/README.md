# <PROJECT>

> A [Ticket-Driven Dev](https://github.com/Teodagher/ticket-driven-dev) project — Ticket-Driven Development for AI agents.

## First run: onboarding

This project starts with placeholders (the "What this project is" line in
`CLAUDE.md`, and the vision/goals/milestones in `PRD.md`). **You don't fill these
in by hand.** Open the project in [Claude Code](https://claude.com/claude-code)
and say:

> "Onboard me onto Ticket-Driven Dev."

The bundled `onboarding` skill takes over. It first asks whether this is a
**brand-new project** or you're **adding Ticket-Driven Dev to an existing
codebase**, then runs the matching flow — asking a few questions (or reading your
existing code) and filling in `CLAUDE.md`, `PRD.md`, and your first tickets for
you. After that, the read order below is all you need.

## Start here

If you're an AI agent (or a human): read **`CLAUDE.md`** first. It defines the
read order and how this project's memory works.

The 30-second version:

| Read in this order | What it is |
|--------------------|------------|
| `PRD.md` | The plan — vision, scope, milestones. Stable. |
| `backlog/board.md` | The live task list. **This tells you what to work on next.** |
| `wiki/index.md` | Everything we've learned and decided. |

## Hooks & the trust prompt (read this first)

This project ships a **Claude Code hook** in `.claude/settings.json`. After every
turn it runs `scripts/backlog.py` to rebuild `backlog/board.md` from the ticket
files — that's what keeps the board from ever going stale.

Two things to know the first time you open the project:

1. **You have to approve the hook once.** For your safety, Claude Code never runs
   a project's hooks automatically — the first time you open this folder it shows
   the hook command and asks you to trust it. Approve it once and the board
   rebuilds itself from then on. Until you do, the board just won't auto-update
   (nothing breaks — you can always run the command by hand).
2. **You need `python3` on your PATH.** The hook (and the commands below) call
   `python3`. It ships with macOS and most Linux; on Windows install Python and
   make sure `python3` resolves.

## Working on this project

```bash
# rebuild the board + lint the tickets (also runs automatically after each turn)
python3 scripts/backlog.py

# lint only (CI-friendly; exits non-zero on problems)
python3 scripts/backlog.py --check
```

To add work: copy `backlog/tickets/_TEMPLATE.md` to `T-<next>-<slug>.md`, fill it
in, done — the board regenerates itself. Never edit `backlog/board.md` by hand.

---

_Scaffolded with Ticket-Driven Dev. Created by Teo Dagher._
