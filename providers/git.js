// hephaestos/providers/git.js
// Evidence provider: current git state (branch, unpushed, clean, commit history).
// Modular provider — one concern per file, pure-ish functions taking a repo root.

import { execSync } from "node:child_process";

export function gitState(root = ".") {
  const run = (cmd) => {
    try { return execSync(cmd, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
    catch (_) { return ""; }
  };
  return {
    branch: run("git rev-parse --abbrev-ref HEAD"),
    head: run("git log --oneline -1"),
    headShort: run("git rev-parse --short HEAD"),
    dirty: run("git status --porcelain"),
    unpushed: run("git log --oneline @{u}..HEAD 2>/dev/null") || run("git log --oneline origin/$(git rev-parse --abbrev-ref HEAD)..HEAD 2>/dev/null"),
    history: run("git log --oneline -12")
  };
}

// Derive a STRUCTURED list of commit-scope lines from history (for the retro).
export function commitLog(root = ".", n = 12) {
  const h = gitState(root).history;
  return h.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, n);
}