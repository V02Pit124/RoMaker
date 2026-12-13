// Imported packs (docs/imports): every downloaded pack RoMaker took apart, wherever it ended up in the library.
// Each one has manifest.json (with an "import" block) and analysis.md in its home folder:
//   ui-kits/<slug>  imports/systems/<slug>  maps/<slug>  animations/<Title>  icons/<Title>  models/<Title>  sounds/<Title>  vfx/<Title>
// list_packs in the chat reads this; install_pack installs systems and maps (uiKits.cjs does the work).
const fs = require("node:fs");
const path = require("node:path");
const { blockedReason } = require("./uiKits.cjs");

const HOMES = [
  { area: "ui-kits", dir: "ui-kits", installable: true },
  { area: "systems", dir: "imports/systems", installable: true },
  { area: "maps", dir: "maps", installable: true },
  { area: "animations", dir: "animations" },
  { area: "icons", dir: "icons" },
  { area: "models", dir: "models" },
  { area: "sounds", dir: "sounds" },
  { area: "vfx", dir: "vfx" },
];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** Every imported pack: { area, slug, folder, title, kind, category, decision, safety, blocked, use, analysis, localOnly }. */
function listPacks(libraryRoot, { area = "all", query = "" } = {}) {
  const q = String(query || "").toLowerCase();
  const out = [];
  for (const h of HOMES) {
    if (area !== "all" && area !== h.area) continue;
    const root = path.join(libraryRoot, ...h.dir.split("/"));
    if (!fs.existsSync(root)) continue;
    for (const e of fs.readdirSync(root, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
      const m = readJson(path.join(root, e.name, "manifest.json"));
      if (!m || !m.import) continue; // only packs that came through the importer
      const folder = `${h.dir}/${e.name}`;
      const p = {
        area: h.area,
        slug: m.import.slug || m.slug || e.name,
        folder,
        title: m.title || e.name,
        kind: m.import.kind,
        category: m.category || "",
        what: m.what || "",
        decision: m.decision || "",
        safety: m.safety || m.import.verdict || "",
        // the same rule the installer uses: blocked, unsafe (scan or review) or excluded
        blocked: blockedReason(m),
        localOnly: Boolean(m.import.localOnly),
        installable: Boolean(h.installable),
        use: m.use || `use ${m.title || e.name}`,
        analysis: `library/${folder}/analysis.md`,
      };
      if (q && !JSON.stringify([p.slug, p.title, p.category, p.what, p.decision, p.kind]).toLowerCase().includes(q)) continue;
      out.push(p);
    }
  }
  return out.sort((a, b) => a.area.localeCompare(b.area) || a.title.localeCompare(b.title));
}

/** The text list_packs returns to the chat. */
function packsText(packs) {
  if (!packs.length) return "No imported pack matches. Call list_packs without a query for all of them.";
  const lines = packs.map((p) => {
    const how = p.blocked
      ? `NOT INSTALLABLE (${p.blocked}); read the analysis to learn from it`
      : p.area === "ui-kits"
        ? `install_ui_kit { kit: "${p.slug}" }`
        : p.installable
          ? `install_pack { area: "${p.area}", pack: "${p.slug}" }`
          : p.area === "animations"
            ? "clips open on the Animate page (.anim.json, R15 or R6 as made)"
            : p.area === "models"
              ? "find_asset + insert_library_model"
              : p.area === "icons"
                ? "find_asset (kind icons), upload only what the game uses"
                : "pick files from sounds.json, upload only what the game uses";
    return [
      `${p.slug} — ${p.title} [${p.area}${p.category ? `/${p.category}` : ""}]${p.localOnly ? " (local only: paid or no redistribution)" : ""}`,
      p.what ? `    what: ${p.what}` : "",
      p.decision ? `    decision: ${p.decision}` : "",
      p.safety ? `    safety: ${p.safety}` : "",
      `    use: ${how}`,
      `    details: ${p.analysis}`,
    ]
      .filter(Boolean)
      .join("\n");
  });
  return `${packs.length} imported pack(s). Prefer a clean RoMaker system in library/systems when one exists; never install a pack marked NOT INSTALLABLE.\n\n${lines.join("\n\n")}`;
}

module.exports = { listPacks, packsText, HOMES };
