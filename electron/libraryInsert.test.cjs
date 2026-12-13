// Putting a library model into Studio (spec 2026-12-04-assets-first-and-live-chat).
// Run: node --test electron/libraryInsert.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const LI = require("./libraryInsert.cjs");

const TREEPACK = path.join(__dirname, "..", "library", "models", "Trees", "TreePack.rbxl");
const parse = async (bytes) => (await import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "roblox", "index.js")).href)).parseRoblox(new Uint8Array(bytes));

describe("a place file as a model file", () => {
  it("its Workspace becomes a Model and Terrain a Folder; everything else stays", { skip: !fs.existsSync(TREEPACK) }, async () => {
    const before = await parse(fs.readFileSync(TREEPACK));
    const after = await parse(await LI.placeToModel(fs.readFileSync(TREEPACK)));
    assert.ok(before.roots.some((r) => r.className === "Workspace"));
    assert.ok(!after.roots.some((r) => r.className === "Workspace"));
    const ws = after.roots.find((r) => r.className === "Model" && r.name === "Workspace");
    assert.ok(ws, "Workspace is a Model now");
    const wsBefore = before.roots.find((r) => r.className === "Workspace");
    assert.equal(ws.children.length, wsBefore.children.length);
    assert.ok(!JSON.stringify(after.classCounts).includes('"Terrain"'));
  });

  it("an XML place file gets the same change", async () => {
    const xml = '<roblox><Item class="Workspace" referent="1"><Item class="Terrain" referent="2"/></Item></roblox>';
    assert.equal((await LI.placeToModel(Buffer.from(xml))).toString(), '<roblox><Item class="Model" referent="1"><Item class="Folder" referent="2"/></Item></roblox>');
  });
});

describe("the way to the model inside its file", () => {
  const node = (className, name, children = []) => {
    const n = { className, name, children, parent: null, ref: `${className}-${name}` };
    for (const c of children) c.parent = n;
    return n;
  };
  it("counts same-named siblings, and a Workspace root is a Model", () => {
    const a = node("Model", "Model");
    const b = node("Model", "Model");
    b.ref = "target";
    const ws = node("Workspace", "Workspace", [node("Part", "Baseplate"), a, b]);
    const model = { roots: [ws, node("Lighting", "Lighting")] };
    assert.deepEqual(LI.pathTo(model, "target"), [
      { className: "Model", name: "Workspace", nth: 0 },
      { className: "Model", name: "Model", nth: 1 },
    ]);
    assert.equal(LI.pathTo(model, "missing"), null);
  });

  it("the Luau walks those steps, places a clone per position and cleans up", () => {
    const code = LI.insertLuau('"t:Workspace"', { steps: [{ className: "Model", name: "Workspace", nth: 0 }, { className: "Model", name: 'Pal"m', nth: 2 }], parent: "Workspace/Map/Trees", positions: [[1, 2, 3], [4, 5, 6]], height: 18, title: "Palm" });
    assert.match(code, /^-- romaker:insert Palm\n/);
    assert.ok(code.includes('{ "Model", "Pal\\"m", 2 }'));
    assert.ok(code.includes('{ "Workspace", "Map", "Trees" }'));
    assert.ok(code.includes("Vector3.new(1, 2, 3), Vector3.new(4, 5, 6)"));
    assert.match(code, /ScaleTo/);
    assert.match(code, /cleanup\(\)/);
  });

  it("a model from a .glb is not put in directly: the error says how", async () => {
    await assert.rejects(LI.insertLibraryModel({ call: async () => "", libraryRoot: ".", item: { type: "model", id: "models/Nature/A.glb" } }), /upload_assets/);
  });
});
