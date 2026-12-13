const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { gridOf, playable, planRepack, repackFile, findRepacked } = require("./flipbook.cjs");

test("gridOf reads cols x rows from the file name", () => {
  assert.deepEqual(gridOf("Bubble Pop_5x5.png"), { base: "Bubble Pop", cols: 5, rows: 5 });
  assert.deepEqual(gridOf("C:/x/Fire Crown A_4x8.png"), { base: "Fire Crown A", cols: 4, rows: 8 });
  assert.equal(gridOf("Lens Streak.png"), null);
  assert.ok(playable(4, 4) && playable(8, 8) && !playable(5, 5) && !playable(4, 8));
});

test("planRepack: 16 or fewer → 4x4 with the last frame repeated", () => {
  const p = planRepack(10);
  assert.equal(p.grid, 4);
  assert.equal(p.layout, "Grid4x4");
  assert.equal(p.map.length, 16);
  assert.deepEqual(p.map.slice(0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(p.map.slice(10).every((f) => f === 9), "empty cells repeat the last frame");
  assert.equal(p.ends, 10 / 16);
  assert.equal(planRepack(16).grid, 4);
});

test("planRepack: more than 16 → 8x8; more than 64 → frames dropped evenly", () => {
  const a = planRepack(25);
  assert.equal(a.grid, 8);
  assert.equal(a.frames, 25);
  assert.equal(a.map[63], 24);
  const b = planRepack(100);
  assert.equal(b.grid, 8);
  assert.equal(b.frames, 64);
  assert.equal(b.dropped, 36);
  assert.equal(b.keep[0], 0);
  assert.equal(b.keep[63], 99);
  for (let i = 1; i < 64; i++) assert.ok(b.keep[i] > b.keep[i - 1], "kept frames stay in order");
});

test("repackFile makes a new 8x8 sheet next to a 5x5 one and never overwrites", async () => {
  const sharp = require("sharp");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-flip-"));
  const src = path.join(dir, "Test Sheet_5x5.png");
  // 5x5 cells of 20 px; cells 0..21 filled with a grey that encodes the frame, the last 3 cells empty.
  const W = 100;
  const raw = Buffer.alloc(W * W * 4);
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const cell = Math.floor(y / 20) * 5 + Math.floor(x / 20);
      if (cell > 21) continue;
      const i = (y * W + x) * 4;
      raw[i] = raw[i + 1] = raw[i + 2] = cell * 10;
      raw[i + 3] = 255;
    }
  await sharp(raw, { raw: { width: W, height: W, channels: 4 } }).png().toFile(src);
  const before = fs.readFileSync(src);
  const r = await repackFile(src);
  assert.equal(r.created, true);
  assert.equal(r.grid, 8);
  assert.equal(r.sourceFrames, 22, "trailing empty cells are not frames");
  assert.equal(path.basename(r.file), "Test Sheet 8x8.png");
  assert.deepEqual(fs.readFileSync(src), before, "the source is untouched");
  const meta = JSON.parse(fs.readFileSync(r.file.replace(/\.png$/, ".meta.json"), "utf8"));
  assert.equal(meta.flipbook.layout, "Grid8x8");
  const { data, info } = await sharp(r.file).raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, 160);
  const px = (cell) => data[((Math.floor(cell / 8) * 20 + 10) * info.width + (cell % 8) * 20 + 10) * info.channels];
  assert.equal(px(0), 0);
  assert.equal(px(21), 210);
  assert.equal(px(63), 210, "the last cell repeats the last frame");
  const again = await repackFile(src);
  assert.equal(again.created, false);
  assert.ok(findRepacked(src));
  fs.rmSync(dir, { recursive: true, force: true });
});
