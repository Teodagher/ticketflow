# <PROJECT>

> A [Ticket-Driven Dev](https://github.com/Teodagher/ticket-driven-dev) project — Ticket-Driven Development for AI agents.

## Start here

If you're an AI agent (or a human): read **`CLAUDE.md`** first. It defines the
read order and how this project's memory works.

The 30-second version:

| Read in this order | What it is |
|--------------------|------------|
| `PRD.md` | The plan — vision, scope, milestones. Stable. |
| `backlog/board.md` | The live task list. **This tells you what to work on next.** |
| `wiki/index.md` | Everything we've learned and decided. |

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
