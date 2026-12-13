// Searching the model library (spec 2026-12-04-assets-first-and-live-chat).
// Run: node --test electron/assetSearch.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const A = require("./assetSearch.cjs");

const item = (o) => ({ kind: "models", type: "model", format: "glb", category: "Nature", sub: "", tags: [], info: {}, mtime: 1, thumb: null, ...o });

describe("words", () => {
  it("splits names, folders and camelCase, drops numbers, folds accents", () => {
    assert.deepEqual(A.words("models/Treadmills/Summer/SummerPalmL.glb"), ["models", "treadmills", "summer", "summer", "palm", "l", "glb"].filter((w) => w.length > 1));
    assert.deepEqual(A.words("Kámen_Velký 02"), ["kamen", "velky"]);
  });

  it("a Czech word brings its English names", () => {
    assert.ok(A.expand("palma").includes("palm"));
    assert.ok(A.expand("stromy").includes("tree"));
    assert.ok(A.expand("rocks").includes("rock"));
  });
});

describe("search", () => {
  const items = [
    item({ id: "models/RoMaker/Palm.glb", title: "Palm", category: "RoMaker", info: { notes: "Built from Roblox-shaped primitives" } }),
    item({ id: "models/Treadmills/Summer/SummerPalmL.glb", title: "SummerPalmL", category: "Treadmills", sub: "Summer" }),
    item({ id: "models/Nature/TreeMediumA.glb", title: "Tree Medium A", tags: ["tree", "oak"] }),
    item({ id: "models/Trees/TreePack.rbxl#7", title: "Tree 3", category: "Trees", type: "roblox", format: "rbxl" }),
    item({ id: "models/Nature/RockBoulderA.glb", title: "Rock Boulder A" }),
    item({ id: "models/Cars/Jeep.glb", title: "Jeep", category: "Cars" }),
  ];
  const index = A.buildIndex(items);

  it("finds a palm by its Czech name, the pack's palm before the agent's own block build", () => {
    const hits = A.search(index, "palma");
    assert.equal(hits[0].id, "models/Treadmills/Summer/SummerPalmL.glb");
    assert.ok(hits.some((h) => h.id === "models/RoMaker/Palm.glb"));
    assert.ok(hits.findIndex((h) => h.id === "models/RoMaker/Palm.glb") > 0);
  });

  it("a tree search brings the tree packs, not cars", () => {
    const ids = A.search(index, "strom").map((h) => h.id);
    assert.ok(ids.includes("models/Nature/TreeMediumA.glb"));
    assert.ok(ids.includes("models/Trees/TreePack.rbxl#7"));
    assert.ok(!ids.includes("models/Cars/Jeep.glb"));
  });

  it("finds nothing for words no model has", () => {
    assert.deepEqual(A.search(index, "spaceship"), []);
  });
});

describe("pictures", () => {
  it("uses the preview file, else the Assets screen's cached thumbnail", () => {
    const lib = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lib-"));
    const thumbDir = path.join(lib, ".romaker", "thumbs");
    fs.mkdirSync(thumbDir, { recursive: true });
    const a = item({ id: "models/Nature/A.glb", thumb: "models/Nature/A_preview.png" });
    const b = item({ id: "models/Trees/T.rbxl#5", type: "roblox", mtime: 42 });
    fs.mkdirSync(path.join(lib, "models", "Nature"), { recursive: true });
    fs.writeFileSync(path.join(lib, "models", "Nature", "A_preview.png"), "png");
    fs.writeFileSync(path.join(thumbDir, `${A.hashKey("models/Trees/T.rbxl#5|42|v8p")}.png`), "png");
    assert.equal(A.pictureOf(a, { root: lib, thumbDir }), path.join(lib, "models/Nature/A_preview.png"));
    assert.equal(A.pictureOf(b, { root: lib, thumbDir }), path.join(thumbDir, `${A.hashKey("models/Trees/T.rbxl#5|42|v8p")}.png`));
    assert.equal(A.pictureOf(item({ id: "x" }), { root: lib, thumbDir }), null);
  });

  it("hashKey matches the Assets screen's (src/lib/library.js)", () => {
    assert.equal(A.hashKey("abc"), "7aigaz1otwp29");
  });
});
