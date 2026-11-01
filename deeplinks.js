// hephaestos/deeplinks.js
// Deep-link model: every section/rule in a Hephaestos report gets a stable
// `hephaestos://retro/<stamp>#<sec>` id so it can be referenced, opened, or
// driven by another tool. Building the id is a pure function of (stamp, key).

export const SCHEME = "hephaestos";

// Build the report stamp ("2026-11-01-nuvio-webos") from a date + scope.
export function stamp(date = new Date(), scope = "nuvio-webos") {
  return `${date.toISOString().slice(0, 10)}-${scope}`;
}

// Deep-link for a section rule: hephaestos://retro/<stamp>#s<index>-<slug>
export function sectionLink(stampValue, index, slug) {
  return `${SCHEME}://retro/${stampValue}#s${index}-${slug}`;
}

export function ruleLink(stampValue, index, slug, ruleId) {
  return `${SCHEME}://retro/${stampValue}#s${index}-${slug}:${ruleId}`;
}

// Normalize a slug for use in a link (safe chars only).
export function slug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "sec";
}