#!/usr/bin/env python3
"""
Ticket-Driven Dev backlog tool — the single source of truth is the ticket files.

What it does:
  - Reads every backlog/tickets/T-*.md ticket (skips files starting with "_").
  - Regenerates backlog/board.md from their frontmatter. The board is a REPORT,
    never hand-edited — so it can never drift from the tickets.
  - Lints for structural problems it CAN'T auto-fix and reports them.

Usage:
  python3 scripts/backlog.py          # regenerate board + lint  (default)
  python3 scripts/backlog.py --check  # lint only, no writes; exit 1 on problems
  python3 scripts/backlog.py --hook   # Stop-hook mode (self-heal + block on errors)

Exit codes:
  0  = clean
  1  = structural problems found (bad ticket, unknown milestone, etc.)

This file is part of Ticket-Driven Dev (Ticket-Driven Development). Created by Teo Dagher.
"""

import os
import re
import sys
import glob
import json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TICKETS_DIR = os.path.join(ROOT, "backlog", "tickets")
BOARD = os.path.join(ROOT, "backlog", "board.md")
PRD = os.path.join(ROOT, "PRD.md")

VALID_STATUS = ["todo", "doing", "blocked", "done"]
REQUIRED = ["id", "title", "milestone", "status"]
OPEN_STATUS = ["doing", "blocked", "todo"]  # display order in the board


def project_name():
    """Derive the project name from the PRD's first H1, e.g. '# Acme — PRD' -> 'Acme'.
    Falls back to 'Project' so the tool works before the PRD is filled in."""
    if os.path.exists(PRD):
        with open(PRD, encoding="utf-8") as f:
            for line in f:
                m = re.match(r"#\s+(.+)", line)
                if m:
                    title = m.group(1).strip()
                    # take the part before an em/en dash or hyphen separator
                    title = re.split(r"\s+[—–-]\s+", title)[0].strip()
                    return title or "Project"
    return "Project"


def parse_frontmatter(text):
    """Parse a simple `--- key: value ---` block. Returns dict or None."""
    if not text.startswith("---"):
        return None
    end = text.find("\n---", 3)
    if end == -1:
        return None
    block = text[3:end].strip("\n")
    data = {}
    for line in block.splitlines():
        line = line.rstrip()
        if not line or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            continue
        key, _, val = line.partition(":")
        key = key.strip()
        val = val.strip()
        if val.startswith("[") and val.endswith("]"):  # simple list
            inner = val[1:-1].strip()
            val = [x.strip() for x in inner.split(",") if x.strip()] if inner else []
        data[key] = val
    return data


def load_tickets():
    tickets, errors = [], []
    paths = sorted(glob.glob(os.path.join(TICKETS_DIR, "T-*.md")))
    for path in paths:
        name = os.path.basename(path)
        if name.startswith("_"):
            continue
        with open(path, encoding="utf-8") as f:
            text = f.read()
        fm = parse_frontmatter(text)
        rel = os.path.relpath(path, ROOT)
        if fm is None:
            errors.append(f"{rel}: missing or malformed frontmatter block.")
            continue
        for field in REQUIRED:
            if not fm.get(field):
                errors.append(f"{rel}: missing required field '{field}'.")
        fm["_path"] = "tickets/" + name  # link relative to board.md
        fm["_rel"] = rel
        tickets.append(fm)
    return tickets, errors


def load_milestones():
    """Pull milestone IDs (M0, M1…) from the PRD milestone table."""
    ids = []
    if not os.path.exists(PRD):
        return ids
    with open(PRD, encoding="utf-8") as f:
        for line in f:
            m = re.match(r"\|\s*(M\d+)\s*\|", line)
            if m:
                ids.append(m.group(1))
    return ids


def lint(tickets, milestones):
    errors = []
    seen = {}
    for t in tickets:
        rel = t["_rel"]
        tid = t.get("id", "")
        if tid:
            if tid in seen:
                errors.append(f"{rel}: duplicate id '{tid}' (also in {seen[tid]}).")
            seen[tid] = rel
            fname_num = re.search(r"T-(\d+)", os.path.basename(rel))
            id_num = re.search(r"T-(\d+)", tid)
            if fname_num and id_num and fname_num.group(1) != id_num.group(1):
                errors.append(f"{rel}: id '{tid}' doesn't match filename.")
        st = t.get("status", "")
        if st and st not in VALID_STATUS:
            errors.append(f"{rel}: invalid status '{st}' (use {'/'.join(VALID_STATUS)}).")
        ms = t.get("milestone", "")
        if ms and milestones and ms not in milestones:
            errors.append(f"{rel}: milestone '{ms}' not found in PRD.md.")
        for dep in t.get("blocked_by", []) or []:
            if dep not in seen and dep not in [x.get("id") for x in tickets]:
                errors.append(f"{rel}: blocked_by '{dep}' is not a known ticket.")
    return errors


def render_board(tickets):
    name = project_name()
    open_t = [t for t in tickets if t.get("status") in OPEN_STATUS]
    done_t = [t for t in tickets if t.get("status") == "done"]
    open_t.sort(key=lambda t: (OPEN_STATUS.index(t.get("status", "todo")), t.get("id", "")))
    done_t.sort(key=lambda t: t.get("id", ""))

    def row(t):
        link = f"[{t.get('id','?')}]({t['_path']})"
        return f"| {link} | {t.get('title','')} | {t.get('milestone','')} | {t.get('status','')} | {t.get('assignee','')} |"

    lines = [
        f"# {name} — Backlog Board",
        "",
        "> ⚠️ GENERATED FILE — do not edit by hand.",
        "> Rebuilt from `tickets/*.md` by `scripts/backlog.py`. Edit the ticket",
        "> files; the board regenerates. (A hook rebuilds it after every turn.)",
        "",
        "## How to add a ticket",
        "1. Copy `tickets/_TEMPLATE.md` to `tickets/T-<next-number>-<slug>.md`.",
        "2. Fill in the frontmatter and body.",
        "3. Run `python3 scripts/backlog.py` (or just finish — the hook rebuilds this).",
        "",
        "Status values: `todo` · `doing` · `blocked` · `done`. Milestones live in `../PRD.md`.",
        "",
        "## Active & upcoming",
        "",
        "| ID | Title | Milestone | Status | Assignee |",
        "|----|-------|-----------|--------|----------|",
    ]
    lines += [row(t) for t in open_t] or ["| — | _(nothing open)_ | | | |"]
    lines += [
        "",
        "## Done",
        "",
        "| ID | Title | Milestone | Closed |",
        "|----|-------|-----------|--------|",
    ]
    lines += [
        f"| [{t.get('id','?')}]({t['_path']}) | {t.get('title','')} | {t.get('milestone','')} | {t.get('updated','')} |"
        for t in done_t
    ] or ["| — | _(nothing closed yet)_ | | |"]
    return "\n".join(lines) + "\n"


def regenerate(tickets):
    """Write board.md if it changed. Returns True if a write happened."""
    new = render_board(tickets)
    old = ""
    if os.path.exists(BOARD):
        with open(BOARD, encoding="utf-8") as f:
            old = f.read()
    if new != old:
        with open(BOARD, "w", encoding="utf-8") as f:
            f.write(new)
        return True
    return False


def run_hook():
    """Stop-hook mode: self-heal the board, block only on unfixable problems."""
    try:
        payload = json.load(sys.stdin)
    except Exception:
        payload = {}
    tickets, load_errors = load_tickets()
    errors = load_errors + lint(tickets, load_milestones())
    regenerate(tickets)  # board self-heals every turn

    # Don't block again if we're already inside a stop-hook loop.
    if errors and not payload.get("stop_hook_active"):
        reason = "Backlog has structural problems — fix the ticket files before finishing:\n" + \
                 "\n".join(f"  - {e}" for e in errors)
        print(json.dumps({"decision": "block", "reason": reason}))
    sys.exit(0)


def main():
    if "--hook" in sys.argv:
        run_hook()
    check_only = "--check" in sys.argv
    tickets, load_errors = load_tickets()
    milestones = load_milestones()
    errors = load_errors + lint(tickets, milestones)

    if not check_only:
        if regenerate(tickets):
            print(f"backlog: board.md regenerated ({len(tickets)} tickets).")
        else:
            print(f"backlog: board.md already up to date ({len(tickets)} tickets).")

    if errors:
        print("\nbacklog: structural problems found — fix the ticket files:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
