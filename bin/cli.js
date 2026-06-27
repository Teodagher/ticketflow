#!/usr/bin/env node
/**
 * create-ticket-driven-dev — scaffold a Ticket-Driven Development project.
 *
 *   npx create-ticket-driven-dev my-project   # new project in a fresh folder
 *   npm create ticket-driven-dev@latest my-app
 *   cd existing-project && npx create-ticket-driven-dev .   # add to existing code
 *
 * Zero dependencies. Copies the bundled template/ into a target directory,
 * stamps the project name, and prints next steps.
 *
 * NON-DESTRUCTIVE: when the target already contains files (an existing project),
 * nothing you already have is overwritten. Files that don't exist are added,
 * .gitignore lines are appended, and if you already have a CLAUDE.md the
 * Ticket-Driven Dev operating manual is saved next to it as
 * CLAUDE.ticket-driven-dev.md for the onboarding step to merge. Use --force to
 * overwrite conflicts instead of skipping them.
 *
 * Ticket-Driven Dev — created by Teo Dagher. MIT License.
 */

const fs = require("fs");
const path = require("path");

const TEMPLATE_DIR = path.join(__dirname, "..", "template");
const SIDECAR_CLAUDE = "CLAUDE.ticket-driven-dev.md";

// ---- tiny arg parsing -------------------------------------------------------
const args = process.argv.slice(2).filter((a) => a !== "--");
let target = args.find((a) => !a.startsWith("-"));
const force = args.includes("--force") || args.includes("-f");

if (args.includes("--help") || args.includes("-h")) {
  console.log(`
create-ticket-driven-dev — scaffold a Ticket-Driven Development project

Usage:
  npx create-ticket-driven-dev <project-directory> [--force]

  <project-directory>  Folder to create or add to. Use "." for the current
                       folder (e.g. to add Ticket-Driven Dev to an existing
                       project: cd my-app && npx create-ticket-driven-dev .).

Options:
  --force, -f   Overwrite files that already exist (default: keep yours, add
                only what's missing — safe to run inside an existing project)
  --help, -h    Show this help

Examples:
  npx create-ticket-driven-dev my-app          # brand-new project
  cd my-app && npx create-ticket-driven-dev .   # add to an existing codebase
`);
  process.exit(0);
}

if (!target) target = "ticket-driven-dev-project";

const dest = path.resolve(process.cwd(), target);
const projectName = path
  .basename(dest)
  .replace(/[-_]+/g, " ")
  .replace(/\b\w/g, (c) => c.toUpperCase());

// Is this an existing project (non-empty target, ignoring .git)?
const isExisting =
  fs.existsSync(dest) &&
  fs.readdirSync(dest).filter((e) => e !== ".git").length > 0;

// ---- recursive, non-destructive copy ---------------------------------------
// Returns a summary so we can tailor the closing message.
const summary = { added: [], skipped: [], sidecar: false, gitignore: "created" };

function copyFile(src, dst, relName) {
  if (!fs.existsSync(dst) || force) {
    fs.copyFileSync(src, dst);
    summary.added.push(relName);
    return;
  }
  // Destination exists and we're not forcing — keep the user's file.
  // The operating manual is essential, so when a CLAUDE.md already exists we
  // drop ours alongside it for the onboarding step to merge, rather than lose it.
  if (relName === "CLAUDE.md") {
    const sidecar = path.join(path.dirname(dst), SIDECAR_CLAUDE);
    if (!fs.existsSync(sidecar)) {
      fs.copyFileSync(src, sidecar);
      summary.sidecar = true;
    }
    return;
  }
  summary.skipped.push(relName);
}

function copyDir(src, dst, rel = "") {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    const r = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) copyDir(s, d, r);
    else copyFile(s, d, r);
  }
}

function stampProjectName(file) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8").replace(/<PROJECT>/g, projectName);
  fs.writeFileSync(file, text);
}

console.log(
  isExisting
    ? `\n🎟️  Adding Ticket-Driven Dev to your project in ${dest}\n`
    : `\n🎟️  Creating a Ticket-Driven Dev project in ${dest}\n`
);

copyDir(TEMPLATE_DIR, dest);

// Stamp the project name into whichever docs we actually wrote (absent ones
// only — never rewrite a file the user already had).
["CLAUDE.md", "PRD.md", "README.md", SIDECAR_CLAUDE].forEach((f) => {
  if (summary.added.includes(f) || (f === SIDECAR_CLAUDE && summary.sidecar)) {
    stampProjectName(path.join(dest, f));
  }
});

// .gitignore: npm strips files literally named .gitignore from the published
// tarball, so the template copy may not arrive. Ensure ours is present, and on
// an existing project append only the lines that are missing (never clobber).
const gitignore = path.join(dest, ".gitignore");
const OURS = [
  "# OS / editor",
  ".DS_Store",
  "*.swp",
  "",
  "# Python",
  "__pycache__/",
  "*.pyc",
  "",
  "# Node",
  "node_modules/",
  ".env",
  ".env.local",
];
if (!fs.existsSync(gitignore)) {
  fs.writeFileSync(gitignore, OURS.join("\n") + "\n");
  summary.gitignore = "created";
} else {
  const existing = fs.readFileSync(gitignore, "utf8");
  const have = new Set(existing.split(/\r?\n/).map((l) => l.trim()));
  const missing = OURS.filter((l) => l.trim() && !have.has(l.trim()));
  if (missing.length) {
    const sep = existing.endsWith("\n") ? "" : "\n";
    fs.appendFileSync(
      gitignore,
      `${sep}\n# Ticket-Driven Dev\n${missing.join("\n")}\n`
    );
    summary.gitignore = "appended";
  } else {
    summary.gitignore = "unchanged";
  }
}

// Regenerate the board so it reflects the project.
try {
  require("child_process").execFileSync(
    "python3",
    [path.join(dest, "scripts", "backlog.py")],
    { cwd: dest, stdio: "ignore" }
  );
} catch (_) {
  /* python3 not on PATH — the Stop hook will rebuild the board later */
}

// ---- closing message --------------------------------------------------------
const cdLine = target === "." ? "" : `  cd ${target}\n`;

if (isExisting) {
  console.log(`✓ Done. Ticket-Driven Dev was added alongside your project — nothing you
  already had was overwritten.${
    summary.sidecar
      ? `\n\n  ⚠ You already had a CLAUDE.md, so the operating manual was saved as\n    ${SIDECAR_CLAUDE}. Onboarding will merge it into yours.`
      : ""
  }

Next steps:

${cdLine}  Open the project in Claude Code and say:
    "Onboard my existing project onto Ticket-Driven Dev."

  The agent reads your codebase and drafts PRD.md, the backlog board, and the
  wiki *with you* — capturing what already exists and what's next. It won't
  touch your code.

⚠ First time in Claude Code: it shows a one-time trust prompt before running the
  board-rebuild hook. Approve it once and the board stays up to date automatically.

Docs: https://github.com/Teodagher/ticket-driven-dev
`);
} else {
  console.log(`✓ Done. Next steps:

${cdLine}  git init && git add -A && git commit -m "Initial Ticket-Driven Dev scaffold"

Then open the project in Claude Code and say:
  "Onboard me onto Ticket-Driven Dev."

The agent asks a few questions and fills in CLAUDE.md, PRD.md, and your first
tickets for you — then every session it reads PRD.md → backlog/board.md →
wiki/index.md and always knows what to work on next.

⚠ First time in Claude Code: it shows a one-time trust prompt before running the
  board-rebuild hook. Approve it once and the board stays up to date automatically.

Docs: https://github.com/Teodagher/ticket-driven-dev
`);
}
