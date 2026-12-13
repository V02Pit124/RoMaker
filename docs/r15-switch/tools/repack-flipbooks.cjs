// Repacks every sheet named in docs/vfx-study/studio/flipbooks.json whose grid does not play on a ParticleEmitter
// (anything but 2x2, 4x4, 8x8) into a NEW "<name> 4x4.png" / "<name> 8x8.png" next to it. Never overwrites.
const fs = require("node:fs");
const path = require("node:path");
const { gridOf, playable, repackFile } = require("../../../electron/flipbook.cjs");
const ROOT = path.join(__dirname, "..", "..", "..");
const DIR = path.join(ROOT, "library", "vfx", "Flipbooks");
const rows = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "vfx-study", "studio", "flipbooks.json"), "utf8"));
const names = rows.flatMap((r) => r.items.map((i) => i.replace(/ \(.*\)$/, "")));
(async () => {
  const out = [];
  for (const n of names) {
    const g = gridOf(n);
    if (!g || playable(g.cols, g.rows)) continue;
    const r = await repackFile(path.join(DIR, n));
    out.push({ source: n, file: path.basename(r.file), layout: r.layout, frames: r.frames, sourceFrames: r.sourceFrames, ends: r.ends, created: r.created });
    console.log(`${n} → ${path.basename(r.file)} ${r.layout} ${r.frames ?? ""} frames${r.created ? "" : " (already there)"}`);
  }
  fs.writeFileSync(path.join(ROOT, "docs", "r15-switch", "flipbooks-repacked.json"), JSON.stringify(out, null, 1));
  console.log(out.length, "sheets");
})();
