#!/usr/bin/env bun
// hephaestos — modular, deep-linked retrospective plugin.
// Assembles a repo+live-state retrospective from modular providers and writes a
// deep-linkable report (.md). Each section/rule carries a stable hephaestos:// id
// so any part can be referenced or driven programmatically.
//
// Usage:
//   bun hephaestos.mjs                       # report for the CWD repo (git+audit only)
//   bun hephaestos.mjs --live                # + live TV player snapshot (via CDP)
//   bun hephaestos.mjs --output out.md       # write to a path (default ./HEPHAESTOS.md)
//   bun hephaestos.mjs --scope nuvio-webos   # custom scope in the stamp/deep-links

import { gitState, commitLog } from "./providers/git.js";
import { auditRules } from "./providers/audit.js";
import { liveSnapshot } from "./providers/live.js";
import { sectionLink, ruleLink, stamp, slug } from "./deeplinks.js";
import { writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function arg(name, dflt = null) { const i = process.argv.indexOf(name); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt; }
function has(name) { return process.argv.includes(name); }

const ROOT = process.cwd();
const SCOPE = arg("--scope", "repo");
const OUT = resolve(arg("--output", "./HEPHAESTOS.md"));
const STAMP = stamp(new Date(), SCOPE);

// ---- gather evidence from modular providers ----
const git = gitState(ROOT);
const history = commitLog(ROOT);
const audit = auditRules(ROOT);
const live = has("--live") ? await liveSnapshot() : { ok: false, note: "skipped (no --live)" };

// ---- build the deep-linked report ----
const L = { stamp: STAMP };
// section index -> (slug, {heading, bodyLines, rules?})
const sections = [];
const sec = (slugName, heading, body, rules = []) => {
  sections.push({ slugName, heading, body, rules, index: sections.length });
};

sec("summary", "TL;DR", [
  `Hephaestos ${STAMP}`,
  `Working tree: ${git.dirty ? "DIRTY" : "clean"} · HEAD: ${git.headShort} (${git.branch})`,
]);
sec("git-state", "Evidence — git", [
  `Branch: ${git.branch}`,
  `HEAD:   ${git.head}`,
  `Unpushed: ${git.unpushed ? `\n${git.unpushed}` : "none (all pushed)"}`,
  `History:\n${history.map((c) => "  " + c).join("\n")}`,
]);
sec("audit-rules", "Contract audit", audit.rules .map((r) => `* [${r.pass ? "PASS" : "FAIL"}] ${r.name} — ${r.detail}`));
sec("live-state", "Live snapshot", [
  live.ok
    ? `playing:${live.playing} muted:${live.muted} time:${live.time}s/${live.dur}s`
    : `no probe (${live.error || live.note})`,
  (live.body || "").slice(0, 80),
]);

// rules get their own deep-links per section
const lines = [];
lines.push(`# Hephaestos — ModulDeep-Linked Retrospective\n`);
for (const s of sections) {
  lines.push(`\n## ${s.heading}`);
  lines.push(`Link: \`${sectionLink(STAMP, s.index, s.slugName)}\``);
  lines.push("");
  lines.push(s.body.map((b) => Array.isArray(b) ? b.join("\n") : b).join("\n"));
  // rules deep-links (from audit section)
  if (s.slugName === "audit-rules") {
    audit.rules.forEach((r, i) => {
      lines.push(`- \`${ruleLink(STAMP, s.index, s.slugName, r.id)}\` ${r.pass ? "PASS" : "FAIL"} ${r.name}`);
    });
  }
  lines.push("");
}

writeFileSync(OUT, lines.join("\n"));
console.log(`[hephaestos] wrote ${OUT}\n[hephaestos] all-pass(core): ${audit.allPass}\n[hephaestos] links: ${sectionLink(STAMP, 0, "summary")}`);