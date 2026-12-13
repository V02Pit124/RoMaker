// What the library scanner keeps from a model's .meta.json (the Modeling page's spec plate reads it).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { Library } = require("./library.cjs");

function libraryWith(name, meta) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-lib-"));
  const dir = path.join(root, "models", "RoMaker");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.glb`), "glTF");
  fs.writeFileSync(path.join(dir, `${name}.meta.json`), JSON.stringify(meta));
  return new Library(root);
}

const itemOf = (lib, title) => lib.scan().items.find((i) => i.title === title);

test("keeps the Modeler's check report from .meta.json", () => {
  const lib = libraryWith("Crate", {
    title: "Crate",
    tags: ["prop"],
    game: "my-game",
    triangles: 1840,
    budget: 4000,
    size: [4, 4, 4],
    texture: 512,
    materials: 2,
    kind: "prop",
    checks: { reimport: true, closed: true, uvs: true, facing: false, budget: true, extra: "x" },
    notes: "Wooden crate.",
  });
  const info = itemOf(lib, "Crate").info;
  assert.equal(info.triangles, 1840);
  assert.equal(info.tris, 1840);
  assert.equal(info.budget, 4000);
  assert.deepEqual(info.size, [4, 4, 4]);
  assert.equal(info.texture, 512);
  assert.equal(info.materials, 2);
  assert.equal(info.kind, "prop");
  assert.equal(info.game, "my-game");
  assert.deepEqual(info.checks, { reimport: true, closed: true, uvs: true, facing: false, budget: true });
  assert.equal(info.notes, "Wooden crate.");
});

test("ignores report fields of the wrong shape", () => {
  const lib = libraryWith("Odd", { triangles: "many", size: [1, "x", 3], checks: "all good", game: 5, budget: -1 });
  const info = itemOf(lib, "Odd").info;
  assert.equal(info.triangles, undefined);
  assert.equal(info.size, undefined);
  assert.equal(info.checks, undefined);
  assert.equal(info.game, undefined);
  assert.equal(info.budget, undefined);
});

// A model folder named like one of its files holds a whole model plus its parts (treadmills, pull-up bars):
// the library shows the whole model once and lists the parts on it.
test("a model folder with a file of its own name shows that whole model and lists the rest as its parts", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-lib-"));
  const dir = path.join(root, "models", "Treadmills", "Angler");
  fs.mkdirSync(dir, { recursive: true });
  for (const f of ["Angler.glb", "AnglerBelt.glb", "AnglerTail.glb", "Angler_Belt.png"]) fs.writeFileSync(path.join(dir, f), "glTF");
  const other = path.join(root, "models", "Trees");
  fs.mkdirSync(other, { recursive: true });
  for (const f of ["Pine.glb", "Oak.glb"]) fs.writeFileSync(path.join(other, f), "glTF");
  const items = new Library(root).scan().items;
  const angler = items.filter((i) => i.category === "Treadmills");
  assert.deepEqual(angler.map((i) => i.title), ["Angler"]);
  assert.deepEqual(angler[0].partFiles, ["models/Treadmills/Angler/AnglerBelt.glb", "models/Treadmills/Angler/AnglerTail.glb"]);
  assert.equal(angler[0].sub, "", "a whole model sits in its category, not in a one-item subfolder");
  assert.equal(items.filter((i) => i.category === "Trees").length, 2);
});

test("a title saved in the library state renames an item without touching its file", () => {
  const lib = libraryWith("Untitled", {});
  const item = itemOf(lib, "Untitled");
  lib.saveState({ overrides: { [item.id]: { title: "Red Car" } } });
  assert.ok(itemOf(lib, "Red Car"), "the item shows the saved title");
  assert.ok(fs.existsSync(path.join(lib.root, "models", "RoMaker", "Untitled.glb")), "the file keeps its name");
});

test("a model hidden in RoMaker is marked hidden and shown again when unhidden", () => {
  const lib = libraryWith("Ugly Fox", {});
  const item = itemOf(lib, "Ugly Fox");
  lib.saveState({ overrides: { [item.id]: { hidden: true } } });
  assert.equal(itemOf(lib, "Ugly Fox").hidden, true);
  lib.saveState({ overrides: { [item.id]: { hidden: false } } });
  assert.ok(!itemOf(lib, "Ugly Fox").hidden);
});

test("sounds are a kind of their own with length and loudness from the pack's sounds.json", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-lib-"));
  const pack = path.join(root, "sounds", "SFX 804");
  fs.mkdirSync(path.join(pack, "Hits"), { recursive: true });
  fs.writeFileSync(path.join(pack, "Hits", "Punch 1.ogg"), "OggS");
  fs.writeFileSync(path.join(pack, "sounds.json"), JSON.stringify([{ file: "Hits/Punch 1.ogg", seconds: 0.42, meanDb: -21.5, peakDb: -0.3, category: "Hits" }]));
  fs.writeFileSync(path.join(pack, "manifest.json"), "{}");
  // An mp3 inside a model pack is part of that model, not a sound asset.
  fs.mkdirSync(path.join(root, "models", "Bow"), { recursive: true });
  fs.writeFileSync(path.join(root, "models", "Bow", "twang.mp3"), "ID3");
  const items = new Library(root).scan().items;
  const s = items.find((i) => i.kind === "sounds");
  assert.deepStrictEqual([s.type, s.category, s.sub, s.title], ["audio", "SFX 804", "Hits", "Punch 1"]);
  assert.deepStrictEqual([s.info.seconds, s.info.meanDb, s.info.peakDb], [0.42, -21.5, -0.3]);
  assert.strictEqual(items.filter((i) => i.kind === "sounds").length, 1);
  assert.ok(!items.some((i) => i.file.endsWith("twang.mp3")));
});

test("a script's .meta.json description wins over its first comment", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-lib-"));
  const dir = path.join(root, "scripts", "Game");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "Paint.luau"), "--!strict\n-- old comment\nreturn {}\n");
  fs.writeFileSync(path.join(dir, "Paint.meta.json"), JSON.stringify({ description: "Recolours variants." }));
  fs.writeFileSync(path.join(dir, "Plain.luau"), "-- Plain module.\nreturn {}\n");
  const items = new Library(root).scan().items;
  const paint = items.find((i) => i.title === "Paint");
  assert.strictEqual(paint.info.description, "Recolours variants.");
  assert.strictEqual(paint.info.lines, 4);
  assert.strictEqual(items.find((i) => i.title === "Plain").info.description, "Plain module.");
});
