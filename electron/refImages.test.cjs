const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { RefLibrary, tagsFromName } = require("./refImages.cjs");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "refimg-"));
const png = (dir, name, seed) => {
  const p = path.join(dir, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, Buffer.from(`\x89PNG fake ${seed}`));
  return p;
};

test("tagsFromName keeps words, drops numbers and filler", () => {
  assert.deepStrictEqual(tagsFromName("01-07_Cow_Rare (2).png"), ["cow", "rare"]);
  assert.deepStrictEqual(tagsFromName("WitchCat_final.jpg"), ["witch", "cat"]);
});

test("add stores a picture once and merges tags", () => {
  const src = tmp(), lib = new RefLibrary(path.join(tmp(), "ref-images"));
  const a = png(src, "chick.png", 1);
  const e1 = lib.add(a, { tags: ["stud"], source: "chat" });
  const e2 = lib.add(a, { tags: ["bird"], note: "yellow" });
  assert.strictEqual(e1.id, e2.id);
  assert.strictEqual(lib.load().length, 1);
  assert.deepStrictEqual(e2.tags.sort(), ["bird", "chick", "stud"]);
  assert.strictEqual(e2.note, "yellow");
  assert.ok(fs.existsSync(lib.abs(e2)));
  // survives a reload
  const again = new RefLibrary(lib.root);
  assert.strictEqual(again.load()[0].source, "chat");
});

test("add refuses files that are not pictures", () => {
  const src = tmp(), lib = new RefLibrary(path.join(tmp(), "ref-images"));
  const t = path.join(src, "notes.txt");
  fs.writeFileSync(t, "x");
  assert.throws(() => lib.add(t), /Not a picture/);
});

test("importDir walks folders and tags by folder name", () => {
  const src = tmp(), lib = new RefLibrary(path.join(tmp(), "ref-images"));
  png(src, "forest/01-02_Frog_Common.png", 1);
  png(src, "forest/01-03_Bunny_Common.png", 2);
  png(src, "ocean/05-03_Shark_Legendary.png", 3);
  assert.strictEqual(lib.importDir(src, { tags: ["stud-animals"], source: "pack" }), 3);
  const frog = lib.find({ query: "frog" });
  assert.strictEqual(frog.length, 1);
  assert.ok(frog[0].tags.includes("forest") && frog[0].tags.includes("stud-animals"));
  assert.strictEqual(lib.find({ tags: ["ocean"] }).length, 1);
});

test("find ranks tag hits first, filters by game, hides hidden", () => {
  const src = tmp(), lib = new RefLibrary(path.join(tmp(), "ref-images"));
  const a = lib.add(png(src, "shop_ui.png", 1), { tags: ["ui"], game: "snap" });
  lib.add(png(src, "other.png", 2), { note: "a shop sign", game: "tsa" });
  lib.add(png(src, "general_shop.png", 3), {});
  const hits = lib.find({ query: "shop ui" });
  assert.strictEqual(hits[0].id, a.id);
  assert.strictEqual(lib.find({ query: "shop", game: "snap" }).length, 2); // snap's + the general one
  lib.update(a.id, { hidden: true });
  assert.ok(!lib.find({ query: "shop" }).some((h) => h.id === a.id));
  assert.ok(lib.tagCounts().find((t) => t.tag === "shop"));
});
