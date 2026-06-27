#!/usr/bin/env node
/**
 * create-ticket-driven-dev — scaffold a new Ticket-Driven Development project.
 *
 *   npx create-ticket-driven-dev my-project
 *   npm create ticket-driven-dev@latest my-project
 *
 * Zero dependencies. Copies the bundled template/ into a target directory,
 * stamps the project name, and prints next steps.
 *
 * Ticket-Driven Dev — created by Teo Dagher. MIT License.
 */

const fs = require("fs");
const path = require("path");

const TEMPLATE_DIR = path.join(__dirname, "..", "template");

// ---- tiny arg parsing -------------------------------------------------------
const args = process.argv.slice(2).filter((a) => a !== "--");
let target = args.find((a) => !a.startsWith("-"));
const force = args.includes("--force") || args.includes("-f");

if (args.includes("--help") || args.includes("-h")) {
  console.log(`
create-ticket-driven-dev — scaffold a Ticket-Driven Development project

Usage:
  npx create-ticket-driven-dev <project-directory> [--force]

Options:
  --force, -f   Allow scaffolding into a non-empty directory
  --help, -h    Show this help

Example:
  npx create-ticket-driven-dev my-app
`);
  process.exit(0);
}

if (!target) target = "ticket-driven-dev-project";

const dest = path.resolve(process.cwd(), target);
const projectName = path
  .basename(dest)
  .replace(/[-_]+/g, " ")
  .replace(/\b\w/g, (c) => c.toUpperCase());

// ---- safety checks ----------------------------------------------------------
if (fs.existsSync(dest)) {
  const entries = fs.readdirSync(dest).filter((e) => e !== ".git");
  if (entries.length && !force) {
    console.error(
      `\n✖ Directory "${target}" already exists and is not empty.\n` +
        `  Use --force to scaffold into it anyway.\n`
    );
    process.exit(1);
  }
}

// ---- recursive copy ---------------------------------------------------------
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function stampProjectName(file) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8").replace(/<PROJECT>/g, projectName);
  fs.writeFileSync(file, text);
}

console.log(`\n🎟️  Creating a Ticket-Driven Dev project in ${dest}\n`);

copyDir(TEMPLATE_DIR, dest);

// Stamp the project name into the docs the agent reads first.
["CLAUDE.md", "PRD.md", "README.md"].forEach((f) =>
  stampProjectName(path.join(dest, f))
);

// Ensure a .gitignore exists even when published via npm (npm strips files
// literally named .gitignore from the package tarball).
const gitignore = path.join(dest, ".gitignore");
if (!fs.existsSync(gitignore)) {
  fs.writeFileSync(
    gitignore,
    "# OS / editor\n.DS_Store\n*.swp\n\n# Python\n__pycache__/\n*.pyc\n\n# Node\nnode_modules/\n.env\n.env.local\n"
  );
}

// Regenerate the board so it shows the new project's name.
try {
  require("child_process").execFileSync(
    "python3",
    [path.join(dest, "scripts", "backlog.py")],
    { cwd: dest, stdio: "ignore" }
  );
} catch (_) {
  /* python3 not on PATH — the Stop hook will rebuild the board later */
}

console.log(`✓ Done. Next steps:

  cd ${target}
  git init && git add -A && git commit -m "Initial Ticket-Driven Dev scaffold"

Then open the project in Claude Code and say:
  "Read CLAUDE.md and help me fill in the PRD."

The agent reads PRD.md → backlog/board.md → wiki/index.md and always knows
what to work on next.

Docs: https://github.com/Teodagher/ticket-driven-dev
`);
