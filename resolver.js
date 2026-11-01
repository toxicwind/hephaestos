// hephaestos/resolver.js — resolve hephaestos:// deep-links to a report path + section.
// Enables another tool (e.g. an agent) to "open" a retrospective section from its id.

export function resolveLink(href, baseDir = process.cwd()) {
  if (typeof href !== "string" || !href.startsWith("hephaestos://")) {
    return { error: `not-a-hephaestos-link: ${href}` };
  }
  const rest = href.slice("hephaestos://".length); // retro/<stamp>#s<i>-<slug>[:rule]
  const [pathPart, fragPart] = rest.split("#");
  const stamp = pathPart.split("/").pop();
  const frag = fragPart || "";
  const m = /^s(\d+)-(.+)$/.exec(frag);
  const section = m ? { index: Number(m[1]), slug: m[2] } : null;
  const rule = frag.includes(":") ? frag.split(":").pop() : null;
  return { stamp, section, rule, label: section ? `s${section.index}-${section.slug}` : frag };
}

// Default report filename convention for a stamp.
export function reportPathFor(stampValue, baseDir = process.cwd()) {
  return `${baseDir}/HEPHAESTOS-${stampValue}.md`;
}