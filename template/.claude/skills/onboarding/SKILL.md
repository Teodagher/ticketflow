---
name: onboarding
description: "Use ONCE at the very start of a Ticket-Driven Dev project to set it up with the user. Triggers: 'onboard me', 'set up this project', 'get me started', or whenever CLAUDE.md / PRD.md still contain the placeholder TODOs. Branches between a brand-new project and adding the framework to an existing codebase."
---

# Onboarding

Your job is to turn a fresh Ticket-Driven Dev scaffold into a real, working
project **with the user**, in one short conversation. Keep it smooth: ask a few
questions, do the writing yourself, confirm at the end. The user should never
have to edit a Markdown file by hand.

This skill runs **once**. After it, the normal read order in `CLAUDE.md` takes
over (`PRD.md` → `backlog/board.md` → `wiki/index.md`).

## When to run

Run onboarding if **any** of these is true:
- The user asks to be onboarded / set up / "get started".
- `CLAUDE.md` still has the `_TODO: describe the project…_` placeholder.
- `PRD.md` still has `_TODO_` in the Vision section.

If none are true, the project is already set up — skip this and just follow
`CLAUDE.md`.

## Step 0 — Pick the path (ALWAYS ask this first)

Ask the user one question before anything else:

> **Are we starting a brand-new project, or adding Ticket-Driven Dev to a
> codebase that already exists?**

You can usually guess from the repo (is there real source code, a populated
`README`, a `package.json`/`pyproject`/etc. that isn't part of the scaffold?) —
but still confirm, because it decides which flow you run.

- **New project** → run **Flow A**.
- **Existing codebase** → run **Flow B**.

---

## Flow A — New project

The repo is essentially just the scaffold. You're capturing intent from scratch.

1. **Interview the user briefly.** Ask these as a short, friendly batch — not one
   message per question — and accept rough answers:
   - What are you building, in one or two sentences?
   - Who is it for? (primary user, maybe a secondary)
   - What problem does it solve / what pain goes away?
   - What does the **first** real milestone (M1) look like — the smallest thing
     that would feel like real progress?
   - Any hard constraints already known (stack, deadline, budget, platform)?

2. **Fill the docs yourself** from their answers:
   - `CLAUDE.md` → replace the `## What this project is` placeholder with a tight
     2–3 sentence description.
   - `PRD.md` → fill Vision, Problem & goals, Target users, Scope (in/out), and
     describe milestone **M1** (and M2 if it's obvious). Set `Status:` to a real
     state and add a dated Changelog line.
   - Keep the PRD lean. Detail belongs in `backlog/` and `wiki/`, not here.

3. **Replace the example ticket with real work.** Delete (or rewrite)
   `backlog/tickets/T-001-example.md` and create one or two genuine tickets for
   the first steps toward M1, by copying `backlog/tickets/_TEMPLATE.md`. Every
   ticket's `milestone` must be an ID that exists in `PRD.md`.

4. **Capture any decisions** the user already made (stack choice, key tradeoff) as
   a record in `wiki/decisions/` (copy its `_TEMPLATE.md`) and add a line to
   `wiki/log.md`.

5. **Finish** (see "Wrap-up" below).

---

## Flow B — Existing codebase

The framework is being added *on top of* a real project. **Do not invent** — read
what's there, draft from evidence, then confirm with the user. Nothing about
their code gets overwritten; you are only adding the memory layer around it.

1. **Read the project first.** Before asking anything, build a picture from the
   repo itself:
   - Root docs: `README*`, existing `CLAUDE.md`/`AGENTS.md`, `docs/`, any
     `ROADMAP`/`CHANGELOG`.
   - Manifests: `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, etc. —
     name, scripts, dependencies, stack.
   - Shape of the code: top-level dirs, the main entrypoints, obvious modules.
   - Recent `git log` (last ~30 commits) to see what's actively being worked on.

2. **Then ask the user to fill the gaps** — short batch, framed as "here's what I
   inferred, correct me":
   - "Here's what I think this project is: _<your one-paragraph read>_ — right?"
   - What's the current state — what already works, and what's in progress right now?
   - What are you trying to do next (the next milestone)? Any near-term goal/deadline?
   - Anything important that isn't visible in the code (business context,
     constraints, decisions already made)?

3. **Draft the memory layer from what exists:**
   - `PRD.md` → Vision and Problem from the README/their answers; Target users;
     Scope reflecting what's **already built** vs what's next. In Milestones, mark
     already-shipped capabilities as a `✅ done` milestone (e.g. "M0 — current
     system") so the board reflects reality, then add the next milestone(s) as
     `⬜`. Add a dated Changelog line: "PRD bootstrapped from existing codebase."
   - `CLAUDE.md` "What this project is" → 2–3 sentence description.
   - `wiki/` → write a short `wiki/architecture/overview.md` capturing how the
     existing system fits together (from your read of the code), and add it to
     `wiki/index.md`. This gives future sessions an instant map. Record any
     already-made decisions you can infer or that the user states in
     `wiki/decisions/`.

4. **Turn current/next work into tickets.** Replace the example ticket. Create
   tickets for the in-flight and next-up work you found, each pointing at a
   milestone in `PRD.md`. Don't try to backfill the entire history — capture the
   **present and next**, not the past.

5. **Handle an existing `CLAUDE.md` cleanly.** The scaffolder does **not**
   overwrite a `CLAUDE.md` you already had — if one was there, it saved the
   Ticket-Driven Dev operating manual next to it as `CLAUDE.ticket-driven-dev.md`.
   Merge them: fold the "read order" + "4-layer memory model" + "backlog" sections
   into the user's existing `CLAUDE.md` (so agents still get those rules), keep
   their project-specific instructions, then delete the `CLAUDE.ticket-driven-dev.md`
   sidecar. If there was no prior `CLAUDE.md`, the scaffold's one is already in
   place — just fill its "What this project is" section.

6. **Don't touch their `.gitignore`/`README` beyond what the scaffold already did.**
   The scaffolder appended its ignore lines and left the user's README alone. Leave
   it that way unless the user asks.

7. **Finish** (see "Wrap-up" below).

---

## Wrap-up (both flows)

1. Run `python3 scripts/backlog.py` so the board rebuilds, then
   `python3 scripts/backlog.py --check` to confirm the lint passes (no placeholder
   milestones, no orphan ticket references). Fix anything it flags.
2. Give the user a short plain-language recap: what the project is now recorded as,
   what milestone is next, and the first ticket(s) on the board.
3. Tell them the loop from here on: *"each session I read `PRD.md` →
   `backlog/board.md` → `wiki/index.md` and pick up the next ticket — you just
   steer."*
4. Commit the onboarding result (the user can do it, or do it for them if they ask).

## Principles

- **Do the writing for them.** Ask questions, then fill the files. The user reads
  and corrects; they don't author Markdown.
- **Evidence over invention** (Flow B especially). If you're unsure, ask — don't
  guess the project into the PRD.
- **Leave a trail.** Real decisions made during onboarding go in `wiki/decisions/`
  with a line in `wiki/log.md`.
- **One short conversation.** Onboarding should feel like a setup wizard, not a
  long interview.
