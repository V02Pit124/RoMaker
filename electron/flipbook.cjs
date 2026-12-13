// Flipbook repack: a sprite sheet in any grid (5x5, 6x5, 3x4 …) becomes a Roblox-ready 4x4 or 8x8 sheet.
//
// Roblox ParticleEmitters only play flipbooks laid out as 2x2, 4x4 or 8x8 (FlipbookLayout). A 5x5 sheet on a
// particle shows the whole sheet as one sprite. The rule (owner's goal, 2026-12-04):
//   - 16 frames or fewer → 4x4; more → 8x8; more than 64 → frames dropped evenly;
//   - cells after the last frame repeat the last frame, so a OneShot never flashes an empty cell;
//   - empty cells at the end of the source sheet are not frames (Fire Blob uses 10 of its 16 cells);
//   - the result is a NEW file next to the source, "<name> 4x4.png" / "<name> 8x8.png" with a .meta.json;
//     the source is never overwritten.
// planRepack is pure (tested); repackFile does the pixels with sharp (already a dependency).
const fs = require("node:fs");
const path = require("node:path");

/** "Bubble Pop_5x5.png" → { base: "Bubble Pop", cols: 5, rows: 5 }; null when the name has no grid. */
function gridOf(file) {
  const m = path.basename(String(file)).match(/^(.*?)[_ ](\d+)x(\d+)\.png$/i);
  return m ? { base: m[1], cols: Number(m[2]), rows: Number(m[3]) } : null;
}

/** True when a grid already plays on a ParticleEmitter as it is. */
const playable = (cols, rows) => cols === rows && [2, 4, 8].includes(cols);

/** For n frames: the target grid, the kept source frames (keep) and, per target cell, the source frame (map). */
function planRepack(frames) {
  const n = Math.max(1, Math.floor(frames));
  const grid = n <= 16 ? 4 : 8;
  const cells = grid * grid;
  // More frames than cells: keep `cells` frames spread evenly from the first to the last.
  const keep = n > cells ? Array.from({ length: cells }, (_, i) => Math.round((i * (n - 1)) / (cells - 1))) : Array.from({ length: n }, (_, i) => i);
  const map = Array.from({ length: cells }, (_, c) => keep[Math.min(c, keep.length - 1)]);
  return { grid, cells, keep, frames: keep.length, dropped: Math.max(0, n - cells), map, layout: grid === 4 ? "Grid4x4" : "Grid8x8", ends: keep.length / cells };
}

/** Path of the repacked sheet for a source sheet (whether or not it exists yet). */
function repackedPath(src, grid) {
  const g = gridOf(src);
  return path.join(path.dirname(src), `${g ? g.base : path.basename(src, ".png")} ${grid}x${grid}.png`);
}

/** Existing repacked file for a source sheet, or null. */
function findRepacked(src) {
  for (const grid of [4, 8]) {
    const p = repackedPath(src, grid);
    if (fs.existsSync(p)) return { file: p, grid, layout: grid === 4 ? "Grid4x4" : "Grid8x8" };
  }
  return null;
}

/**
 * Repacks one sheet. Returns { file, grid, layout, frames, sourceFrames, ends, created }.
 * Skips the work (created: false) when the repacked file already exists; never overwrites anything.
 */
async function repackFile(src, opts = {}) {
  const sharp = require("sharp");
  const g = gridOf(src);
  if (!g) throw new Error(`No grid in the name: ${path.basename(src)} (expected "<name>_<cols>x<rows>.png")`);
  if (playable(g.cols, g.rows) && !opts.evenIfPlayable) return { file: src, grid: g.cols, layout: `Grid${g.cols}x${g.rows}`, created: false, playable: true };
  const done = findRepacked(src);
  if (done && !opts.force) return { ...done, created: false };
  const img = sharp(src).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const cw = Math.floor(info.width / g.cols);
  const ch = Math.floor(info.height / g.rows);
  // A cell is a frame when any pixel is visible; trailing empty cells are not frames.
  const filled = [];
  for (let r = 0; r < g.rows; r++)
    for (let c = 0; c < g.cols; c++) {
      let any = false;
      for (let y = r * ch; y < (r + 1) * ch && !any; y += 2)
        for (let x = c * cw; x < (c + 1) * cw; x += 2)
          if (data[(y * info.width + x) * 4 + 3] > 8) {
            any = true;
            break;
          }
      filled.push(any);
    }
  let n = filled.length;
  while (n > 1 && !filled[n - 1]) n--;
  const plan = planRepack(n);
  // Cells as large as the source allows, the whole sheet at most 1024 px (Roblox's texture limit).
  const cell = Math.max(16, Math.min(cw, ch, Math.floor(1024 / plan.grid)));
  const tiles = await Promise.all(
    plan.keep.map((f) => {
      const left = (f % g.cols) * cw;
      const top = Math.floor(f / g.cols) * ch;
      return sharp(src).extract({ left, top, width: cw, height: ch }).resize(cell, cell, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    }),
  );
  const composite = plan.map.map((f, c) => ({ input: tiles[Math.min(c, tiles.length - 1)], left: (c % plan.grid) * cell, top: Math.floor(c / plan.grid) * cell }));
  const out = repackedPath(src, plan.grid);
  if (fs.existsSync(out) && !opts.force) return { file: out, grid: plan.grid, layout: plan.layout, created: false };
  await sharp({ create: { width: cell * plan.grid, height: cell * plan.grid, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(composite)
    .png()
    .toFile(out);
  const srcMeta = (() => {
    try {
      return JSON.parse(fs.readFileSync(src.replace(/\.png$/i, ".meta.json"), "utf8"));
    } catch {
      return {};
    }
  })();
  const meta = {
    title: `${srcMeta.title || g.base} ${plan.grid}x${plan.grid}`,
    description: `${srcMeta.description ? srcMeta.description + " " : ""}Repacked by RoMaker from the ${g.cols}x${g.rows} sheet "${path.basename(src)}" to ${plan.grid}x${plan.grid} so it plays on a ParticleEmitter: set FlipbookLayout = ${plan.layout}. ${plan.frames} frames${plan.dropped ? ` (${plan.dropped} dropped evenly)` : ""}; the animation ends at ${Math.round(plan.ends * 100)} % of the particle's life and then holds the last frame (lengthen Lifetime by ${(1 / plan.ends).toFixed(2)}× to keep the source speed).`,
    tags: [...new Set([...(srcMeta.tags || []).filter((t) => !/^\d+x\d+$/.test(t)), "flipbook", `${plan.grid}x${plan.grid}`, "particle-ready", "repacked"])],
    grid: [plan.grid, plan.grid],
    flipbook: { layout: plan.layout, frames: plan.frames, sourceFrames: n, sourceGrid: [g.cols, g.rows], ends: Number(plan.ends.toFixed(4)) },
    source: `Repacked from ${path.basename(src)} (${srcMeta.source || "library"}), 2026-12-04`,
  };
  fs.writeFileSync(out.replace(/\.png$/i, ".meta.json"), JSON.stringify(meta, null, 2));
  return { file: out, grid: plan.grid, layout: plan.layout, frames: plan.frames, sourceFrames: n, ends: plan.ends, created: true };
}

module.exports = { gridOf, playable, planRepack, repackedPath, findRepacked, repackFile };
