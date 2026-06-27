# Decision: Run this project on Ticket-Driven Dev (Ticket-Driven Development)

**Date:** 2026-01-01
**Status:** Adopted

## Decision
Track all work as self-contained **tickets** under `backlog/tickets/`, and split
the project's memory into four layers separated by how fast each one changes:
`PRD.md` (product), `backlog/` (execution), `wiki/` (knowledge), `raw/` (sources).

## Why
On a long-running, AI-driven project the biggest failure mode is **lost context**:
the stable plan gets buried under day-to-day churn, and the agent forgets why
things were decided. Separating memory by rate of change keeps the north star
(`PRD.md`) readable in seconds while the backlog grows without limit. Tickets are
the agile unit: each one carries its own context, so an agent can be handed a
single file and start immediately — and from `backlog/board.md` it always knows
what to work on next.

## Alternatives considered
- **Spec-driven (BMAD / Spec Kit style)** — heavy upfront spec ceremony per
  feature. Great for a single well-defined feature, heavy for a continuously
  evolving project. Ticket-Driven Dev is the lighter, agile counterpart.
- **Everything in one doc** — simplest, but mixes stable strategy with task
  churn and becomes unreadable. Rejected.
- **A single growing `backlog.md`** — can't hand an agent one self-contained
  ticket; unwieldy at scale. Rejected.

## Consequences
- `board.md` is generated from tickets and must never be hand-edited.
- Every ticket names a milestone that exists in `PRD.md`.
- Decisions like this one get recorded here and logged in `wiki/log.md`.
