// Write the study's better descriptions and tags into the library items' .meta.json files.
// Usage (from <romaker>): node docs/vfx-study/tools/apply-meta.mjs [--dry]
// Only description, tags and a "study" pointer are changed; every other field is kept.
import fs from "node:fs";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const EFFECTS = "docs/vfx-study/effects";
const ROOTS = [
  "library/vfx/Open Source Effects",
  "library/vfx/Skill Kits",
  "library/vfx/Flipbooks",
  "library/vfx/Reference Videos",
  "library/animations/Open Source",
  "library/models/Open Source Maps",
];
const LICENSE = { "Lotus Slash": "Licence: CC BY-NC 4.0 (Marcidfounddead), non-commercial only, credit required." };

const entries = [];
for (const f of fs.readdirSync(EFFECTS).filter((f) => /^_group-.*\.json$/.test(f))) {
  for (const e of JSON.parse(fs.readFileSync(path.join(EFFECTS, f), "utf8"))) entries.push({ ...e, group: f });
}

const metas = [];
for (const root of ROOTS) {
  for (const f of fs.readdirSync(root)) {
    if (!f.endsWith(".meta.json")) continue;
    const file = path.join(root, f);
    const meta = JSON.parse(fs.readFileSync(file, "utf8"));
    const stem = f.replace(/\.meta\.json$/, "").replace(/_\d+x\d+$/, "");
    metas.push({ file, meta, keys: [stem.toLowerCase(), String(meta.title || "").toLowerCase()] });
  }
}

const norm = (s) => s.toLowerCase().trim();
let done = 0;
const missing = [];
for (const e of entries) {
  const m = metas.find((x) => x.keys.includes(norm(e.name)));
  if (!m) {
    missing.push(`${e.name} (${e.group})`);
    continue;
  }
  const tags = [...new Set([...(m.meta.tags || []).filter((t) => t === "open source"), ...(e.tags || []).map((t) => t.toLowerCase())])];
  const note = fs.existsSync(path.join(EFFECTS, e.name + ".md")) ? `${EFFECTS}/${e.name}.md` : undefined;
  const next = {
    ...m.meta,
    description: [e.description, LICENSE[e.name]].filter(Boolean).join(" "),
    tags,
    ...(note ? { study: note } : {}),
  };
  if (!DRY) fs.writeFileSync(m.file, JSON.stringify(next, null, 2) + "\n");
  done++;
}
console.log(`updated ${done} meta files${DRY ? " (dry run)" : ""}`);
if (missing.length) console.log("no meta file for:\n  " + missing.join("\n  "));
const touched = new Set(entries.map((e) => norm(e.name)));
const untouched = metas.filter((m) => !m.keys.some((k) => touched.has(k))).map((m) => m.file);
if (untouched.length) console.log("meta files not covered by the study:\n  " + untouched.join("\n  "));
