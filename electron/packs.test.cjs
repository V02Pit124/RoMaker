const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const P = require("./packs.cjs");

function lib() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "packs-"));
  const put = (dir, manifest) => {
    fs.mkdirSync(path.join(root, ...dir.split("/")), { recursive: true });
    if (manifest) fs.writeFileSync(path.join(root, ...dir.split("/"), "manifest.json"), JSON.stringify(manifest));
  };
  put("imports/systems/glider", { title: "Glider", category: "movement", what: "Glide down from heights", decision: "rewrite - worth it", import: { slug: "glider", kind: "system", verdict: "clean" } });
  put("imports/systems/xsf-guns", { title: "XSF", blocked: "licence check removed", import: { slug: "xsf-guns", kind: "system", verdict: "review" } });
  put("animations/Boss Fight R15", { title: "Boss Fight R15", category: "boss", import: { slug: "boss-fight-r15", kind: "animations", localOnly: true } });
  put("ui-kits/main-menu", { title: "Old kit without import block" });
  put("maps/backrooms", { title: "Backrooms", import: { slug: "backrooms", kind: "map" } });
  put("icons/_hidden", { title: "x", import: { slug: "x" } });
  put("vfx/Fireball", { title: "Fireball", category: "spell", import: { slug: "fireball", kind: "vfx", verdict: "clean" } });
  return root;
}

test("listPacks finds imported packs in every area and skips hand-made kits and hidden folders", () => {
  const packs = P.listPacks(lib());
  assert.deepStrictEqual(packs.map((p) => [p.area, p.slug]), [
    ["animations", "boss-fight-r15"],
    ["maps", "backrooms"],
    ["systems", "glider"],
    ["systems", "xsf-guns"],
    ["vfx", "fireball"],
  ]);
  assert.strictEqual(packs[0].localOnly, true);
  assert.strictEqual(packs[2].installable, true);
  assert.strictEqual(packs[0].installable, false);
});

test("listPacks filters by area and query", () => {
  const root = lib();
  assert.deepStrictEqual(P.listPacks(root, { area: "maps" }).map((p) => p.slug), ["backrooms"]);
  assert.deepStrictEqual(P.listPacks(root, { query: "glide" }).map((p) => p.slug), ["glider"]);
  assert.deepStrictEqual(P.listPacks(root, { area: "sounds" }), []);
  assert.deepStrictEqual(P.listPacks(root, { area: "vfx" }).map((p) => p.slug), ["fireball"]);
});

test("packsText says how to use each pack and marks blocked ones", () => {
  const text = P.packsText(P.listPacks(lib()));
  assert.match(text, /install_pack \{ area: "systems", pack: "glider" \}/);
  assert.match(text, /xsf-guns[^]*NOT INSTALLABLE \(licence check removed\)/);
  assert.match(text, /Boss Fight R15 \[animations\/boss\] \(local only/);
  assert.match(text, /Animate page/);
  assert.match(P.packsText([]), /No imported pack matches/);
});

test("listPacks marks unsafe, excluded and scan-unsafe packs as blocked, like the installer does", () => {
  const root = lib();
  const put = (slug, m) => {
    fs.mkdirSync(path.join(root, "imports", "systems", slug), { recursive: true });
    fs.writeFileSync(path.join(root, "imports", "systems", slug, "manifest.json"), JSON.stringify({ title: slug, ...m, import: { slug, kind: "system", ...(m.import || {}) } }));
  };
  put("swap", { safety: "unsafe - the server swaps any parts the client names", decision: "rewrite - fun idea" });
  put("lantern", { safety: "review - small", decision: "exclude - fold into flashlight" });
  put("loader", { safety: "review", import: { verdict: "unsafe" } });
  const by = Object.fromEntries(P.listPacks(root, { area: "systems" }).map((p) => [p.slug, p.blocked]));
  assert.match(by.swap, /unsafe/);
  assert.match(by.lantern, /excluded/);
  assert.match(by.loader, /dangerous code/);
  assert.strictEqual(by.glider, null);
});
