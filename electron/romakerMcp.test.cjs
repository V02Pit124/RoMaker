// RoMaker's own MCP server for the Chat: compare with a reference, upload many files in one call.
// Run: node --test electron/romakerMcp.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");
const { sideBySide, resolveReference, assetTypeFor, uploadAll, recordUpload, createServer, BAND, GAP } = require("./romakerMcp.cjs");

const png = (w, h, color = "#3a8") => sharp({ create: { width: w, height: h, channels: 3, background: color } }).png().toBuffer();

let root;
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-mcp-"));
});

describe("side by side", () => {
  it("puts both pictures at 720 px under a caption band, reference left", async () => {
    const out = await sideBySide(await png(100, 50), await png(40, 40, "#c33"));
    const meta = await sharp(out).metadata();
    assert.equal(meta.format, "jpeg");
    assert.equal(meta.height, 720 + BAND);
    assert.equal(meta.width, 1440 + GAP + 720);
  });
});

describe("references", () => {
  it("finds a bare name or a relative path inside references, and says what exists when not found", () => {
    const game = path.join(root, "games", "g1");
    fs.mkdirSync(path.join(game, "references", "v6_owner_screens"), { recursive: true });
    const file = path.join(game, "references", "v6_owner_screens", "ref6_20.png");
    fs.writeFileSync(file, "x");
    assert.equal(resolveReference("ref6_20.png", game), file);
    assert.equal(resolveReference("REF6_20.PNG", game), file);
    assert.equal(resolveReference("v6_owner_screens/ref6_20.png", game), file);
    assert.equal(resolveReference(file, game), file);
    assert.throws(() => resolveReference("nope.png", game), /ref6_20\.png/);
  });
});

describe("asset types", () => {
  it("come from the file extension", () => {
    assert.equal(assetTypeFor("a/b/Lion.glb"), "Model");
    assert.equal(assetTypeFor("x.FBX"), "Model");
    assert.equal(assetTypeFor("icon.png"), "Decal");
    assert.equal(assetTypeFor("hit.wav"), "Audio");
    assert.throws(() => assetTypeFor("tool.exe"), /exe/);
  });
});

// Studio's open_cloud_invoke answers "POST url -> 200 OK\n\n{json}".
const answer = (obj) => ({ text: `X -> 200 OK\n\n${JSON.stringify(obj)}`, json: null, images: [] });

describe("uploads", () => {
  it("posts every file, polls each operation until done, and returns the asset ids", async () => {
    const calls = [];
    let inFlight = 0;
    let most = 0;
    const polls = {};
    const invoke = async (args) => {
      calls.push(args);
      if (args.method === "POST") {
        inFlight++;
        most = Math.max(most, inFlight);
        await new Promise((r) => setTimeout(r, 5));
        inFlight--;
        const name = JSON.parse(args.body).request.displayName;
        if (name === "Broken") throw new Error("Roblox answered 400: bad file");
        return answer({ path: `operations/op-${name}`, operationId: `op-${name}`, done: false });
      }
      const op = args.endpoint.split("/").pop();
      polls[op] = (polls[op] || 0) + 1;
      return answer(polls[op] < 3 ? { path: `operations/${op}`, done: false } : { path: `operations/${op}`, done: true, response: { assetId: `id-${op}` } });
    };
    const files = ["A", "B", "Broken", "C", "D", "E"].map((n) => ({ path: `C:\\m\\${n}.glb`, name: n }));
    const res = await uploadAll({ files, invoke, creator: { userId: "42" }, sleep: async () => {} });
    assert.equal(res.length, 6);
    assert.equal(res.find((r) => r.name === "A").assetId, "id-op-A");
    assert.match(res.find((r) => r.name === "Broken").error, /bad file/);
    assert.equal(res.filter((r) => r.assetId).length, 5);
    assert.ok(most <= 4, `at most 4 uploads at once, saw ${most}`);
    const post = calls.find((c) => c.method === "POST");
    assert.equal(post.endpoint, "/assets/v1/assets");
    assert.deepEqual(post.files, [{ name: "fileContent", path: "C:\\m\\A.glb" }]);
    const req = JSON.parse(post.body).request;
    assert.equal(req.assetType, "Model");
    assert.deepEqual(req.creationContext, { creator: { userId: "42" } });
  });

  it("gives up on an operation that never finishes", async () => {
    let t = 0;
    const invoke = async (args) => (args.method === "POST" ? answer({ path: "operations/slow", done: false }) : answer({ path: "operations/slow", done: false }));
    const res = await uploadAll({ files: [{ path: "x.png" }], invoke, creator: { userId: "1" }, sleep: async (ms) => (t += ms), now: () => t, timeoutMs: 20000 });
    assert.match(res[0].error, /did not finish/);
  });

  it("records each finished upload at once, so a batch cut short keeps the ids it already made", async () => {
    let release;
    const slow = new Promise((r) => (release = r));
    const invoke = async (args) => {
      if (args.method === "POST" && /Slow/.test(args.files[0].path)) {
        await slow;
        return answer({ path: "operations/op-Slow", done: true, response: { assetId: "id-Slow" } });
      }
      const name = args.method === "POST" ? args.files[0].path.match(/(\w+)\.png$/)[1] : "x";
      return answer({ path: `operations/op-${name}`, done: true, response: { assetId: `id-${name}` } });
    };
    const seen = [];
    const run = uploadAll({ files: [{ path: "Fast.png" }, { path: "Slow.png" }], invoke, creator: { userId: "1" }, sleep: async () => {}, onResult: (r) => seen.push(r.assetId) });
    for (let i = 0; i < 20 && !seen.length; i++) await new Promise((r) => setImmediate(r));
    assert.deepEqual(seen, ["id-Fast"], "Fast is recorded while Slow still runs");
    release();
    await run;
    assert.deepEqual(seen, ["id-Fast", "id-Slow"]);
  });

  it("adds to the manifest without losing what is already there", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-up-"));
    const manifest = path.join(dir, "uploaded.json");
    recordUpload(manifest, { name: "A", type: "Model", path: "A.glb", assetId: "1" });
    recordUpload(manifest, { name: "B", type: "Decal", path: "B.png", assetId: "2" });
    recordUpload(manifest, { name: "C", type: "Decal", path: "C.png", assetId: null, error: "bad" });
    assert.deepEqual(JSON.parse(fs.readFileSync(manifest, "utf8")).map((r) => r.assetId), ["1", "2"]);
  });

  it("an answer without an operation id is an error, not 180 s of polling", async () => {
    const invoke = async () => answer({ done: false });
    const res = await uploadAll({ files: [{ path: "x.png" }], invoke, creator: { userId: "1" }, sleep: async () => {} });
    assert.match(res[0].error, /no operation id/i);
  });
});

describe("the server", () => {
  const fakeStudio = (studios = [{ id: "s1", name: "Place1" }]) => ({
    calls: [],
    async studios() {
      return studios;
    },
    async call(tool, args) {
      this.calls.push({ tool, args });
      if (tool === "screen_capture") return { text: "", json: null, images: [{ data: (await png(64, 36)).toString("base64"), mimeType: "image/png" }] };
      throw new Error(`unexpected ${tool}`);
    },
  });
  const rpc = async (server, method, params) => (await server.handle({ jsonrpc: "2.0", id: 1, method, params })).result;

  it("lists both tools", async () => {
    const server = createServer({ gameDir: null, dataDir: root, studio: fakeStudio() });
    const init = await rpc(server, "initialize", {});
    assert.equal(init.serverInfo.name, "romaker");
    const names = (await rpc(server, "tools/list", {})).tools.map((t) => t.name);
    assert.deepEqual(names.sort(), ["audit_blocky_models", "compare_with_reference", "find_asset", "find_references", "insert_library_model", "install_pack", "install_ui_kit", "list_packs", "list_snapshots", "list_ui_kits", "queue_uploads", "restore_snapshot", "run_playtest_bot", "save_reference", "snapshot_place", "uninstall_ui_kit", "upload_assets"]);
  });

  // A Studio whose execute_luau understands RoMaker's snapshot builders (their first line names the step).
  const luauStudio = (places) => {
    const st = fakeStudio();
    const cache = {};
    const restore = {};
    st.call = async function (tool, args) {
      this.calls.push({ tool, args });
      if (tool !== "execute_luau") throw new Error(`unexpected ${tool}`);
      const [op, name, a, b] = args.code.split("\n")[0].replace("-- romaker:", "").split(" ");
      const text = (t) => ({ text: t, json: null, images: [] });
      if (op === "encode") return text(places[name] ? String((cache[name] = places[name].toString("base64")).length) : "EMPTY");
      if (op === "chunk") return text(`@@B64@@${cache[name].slice(Number(a), Number(a) + Number(b))}@@END@@`);
      if (op === "release" || op === "rbegin") return (restore[name] = []), text("ok");
      if (op === "rappend") return restore[name].push(args.code.match(/, "([A-Za-z0-9+/=]*)"\)/)[1]), text("ok");
      if (op === "rapply") return (places[name] = Buffer.from(restore[name].join(""), "base64")), text("RESTORED 1");
      throw new Error(`unexpected luau ${op}`);
    };
    return st;
  };

  it("snapshot_place saves the containers in the game's snapshots folder", async () => {
    const game = path.join(root, "games", "g2");
    fs.mkdirSync(game, { recursive: true });
    const places = { Workspace: Buffer.from("world-1"), Lighting: Buffer.from("sun") };
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio: luauStudio(places) });
    const res = await rpc(server, "tools/call", { name: "snapshot_place", arguments: { label: "before lobby" } });
    assert.ok(!res.isError, res.content?.[0]?.text);
    const dirs = fs.readdirSync(path.join(game, "snapshots"));
    assert.equal(dirs.length, 1);
    assert.match(dirs[0], /before-lobby$/);
    assert.equal(fs.readFileSync(path.join(game, "snapshots", dirs[0], "Workspace.rbxm"), "utf8"), "world-1");
    assert.match(res.content[0].text, new RegExp(dirs[0]));
  });

  it("restore_snapshot takes a 'before restore' snapshot first, then puts the old containers back", async () => {
    const game = path.join(root, "games", "g3");
    fs.mkdirSync(game, { recursive: true });
    const places = { Workspace: Buffer.from("old world") };
    const studio = luauStudio(places);
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio });
    const first = await rpc(server, "tools/call", { name: "snapshot_place", arguments: { label: "good" } });
    assert.ok(!first.isError);
    places.Workspace = Buffer.from("broken world");
    const id = fs.readdirSync(path.join(game, "snapshots"))[0];
    await new Promise((r) => setTimeout(r, 1100)); // a new second for the next folder name
    const res = await rpc(server, "tools/call", { name: "restore_snapshot", arguments: { id } });
    assert.ok(!res.isError, res.content?.[0]?.text);
    assert.equal(places.Workspace.toString(), "old world");
    const all = fs.readdirSync(path.join(game, "snapshots"));
    assert.equal(all.length, 2);
    const before = all.find((d) => d !== id);
    assert.match(before, /before-restore/);
    assert.equal(fs.readFileSync(path.join(game, "snapshots", before, "Workspace.rbxm"), "utf8"), "broken world");
    const list = await rpc(server, "tools/call", { name: "list_snapshots", arguments: {} });
    assert.match(list.content[0].text, /good/);
  });

  it("restore_snapshot refuses an id that is not a snapshot folder", async () => {
    const server = createServer({ gameDir: path.join(root, "games", "g4"), dataDir: path.join(root, "data"), studio: luauStudio({}) });
    const res = await rpc(server, "tools/call", { name: "restore_snapshot", arguments: { id: "../../etc" } });
    assert.ok(res.isError);
    assert.match(res.content[0].text, /No snapshot/);
  });

  it("compare takes the Studio picture itself and saves the pair in the game's shots/compare", async () => {
    const game = path.join(root, "games", "g1");
    fs.mkdirSync(path.join(game, "references"), { recursive: true });
    fs.writeFileSync(path.join(game, "references", "lobby.png"), await png(80, 45));
    const studio = fakeStudio();
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio });
    const res = await rpc(server, "tools/call", { name: "compare_with_reference", arguments: { reference: "lobby.png", label: "Lobby pens" } });
    assert.ok(!res.isError, res.content?.[0]?.text);
    const img = res.content.find((c) => c.type === "image");
    assert.equal(img.mimeType, "image/jpeg");
    const saved = fs.readdirSync(path.join(game, "shots", "compare"));
    assert.equal(saved.length, 1);
    assert.match(saved[0], /lobby-pens\.jpg$/);
    assert.ok(res.content[0].text.includes(path.join(game, "shots", "compare", saved[0])));
    assert.equal(studio.calls[0].args.studio_id, "s1");
  });

  it("compare without a game saves under data/compare; a given screenshot needs no Studio", async () => {
    const ref = path.join(root, "ref.png");
    const now = path.join(root, "now.png");
    fs.writeFileSync(ref, await png(30, 30));
    fs.writeFileSync(now, await png(30, 30));
    const studio = fakeStudio([]);
    const server = createServer({ gameDir: null, dataDir: path.join(root, "data"), studio });
    const res = await rpc(server, "tools/call", { name: "compare_with_reference", arguments: { reference: ref, screenshot: now } });
    assert.ok(!res.isError);
    assert.equal(fs.readdirSync(path.join(root, "data", "compare")).length, 1);
    assert.equal(studio.calls.length, 0);
  });

  it("with two Studios open and no studio_id, compare says which ones exist instead of guessing", async () => {
    const ref = path.join(root, "ref.png");
    fs.writeFileSync(ref, await png(30, 30));
    const server = createServer({ gameDir: null, dataDir: root, studio: fakeStudio([{ id: "a", name: "One" }, { id: "b", name: "Two" }]) });
    const res = await rpc(server, "tools/call", { name: "compare_with_reference", arguments: { reference: ref } });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /One \(a\).*Two \(b\)/s);
  });

  it("with Studio closed, compare says so", async () => {
    const ref = path.join(root, "ref.png");
    fs.writeFileSync(ref, await png(30, 30));
    const server = createServer({ gameDir: null, dataDir: root, studio: fakeStudio([]) });
    const res = await rpc(server, "tools/call", { name: "compare_with_reference", arguments: { reference: ref } });
    assert.equal(res.isError, true);
    assert.match(res.content[0].text, /Studio/);
  });

  describe("library models", () => {
    const lib = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lib-"));
    let game;
    beforeEach(async () => {
      game = path.join(root, "games", "lib-1");
      fs.mkdirSync(path.join(lib, "models", "Nature"), { recursive: true });
      fs.writeFileSync(path.join(lib, "models", "Nature", "PalmTree.glb"), "glTF");
      fs.writeFileSync(path.join(lib, "models", "Nature", "PalmTree_preview.png"), await png(40, 40));
      fs.writeFileSync(path.join(lib, "models", "Nature", "RockBig.glb"), "glTF");
      fs.mkdirSync(game, { recursive: true });
    });

    it("find_asset finds a palm by its Czech name and shows one numbered picture", async () => {
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio: fakeStudio() });
      const res = await rpc(server, "tools/call", { name: "find_asset", arguments: { query: "palma" } });
      assert.ok(!res.isError, res.content[0].text);
      assert.match(res.content[0].text, /1\. Palm Tree — id "models\/Nature\/PalmTree\.glb"/);
      assert.match(res.content[0].text, /upload_assets/);
      assert.ok(!/RockBig/.test(res.content[0].text));
      assert.equal(res.content[1].type, "image");
    });

    it("find_asset leaves out models the owner hid from the agent, right away", async () => {
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio: fakeStudio() });
      const first = await rpc(server, "tools/call", { name: "find_asset", arguments: { query: "palm" } });
      assert.match(first.content[0].text, /Palm Tree/);
      const { Library } = require("./library.cjs");
      new Library(lib).saveState({ overrides: { "models/Nature/PalmTree.glb": { hidden: true } } });
      const res = await rpc(server, "tools/call", { name: "find_asset", arguments: { query: "palm" } });
      assert.ok(!/Palm Tree/.test(res.content[0].text), res.content[0].text);
      new Library(lib).saveState({ overrides: { "models/Nature/PalmTree.glb": { hidden: false } } });
    });

    it("save_reference keeps a picture for every chat and find_references finds it by its tags", async () => {
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio: fakeStudio() });
      const pic = path.join(root, "my_cow_render.png");
      fs.writeFileSync(pic, await png(30, 30));
      const saved = await rpc(server, "tools/call", { name: "save_reference", arguments: { file: pic, tags: ["stud"], note: "owner liked the outline" } });
      assert.ok(!saved.isError, saved.content[0].text);
      const id = saved.content[0].text.match(/Saved (\w+)/)[1];
      assert.ok(fs.existsSync(path.join(lib, "ref-images", "index.json")));
      const found = await rpc(server, "tools/call", { name: "find_references", arguments: { query: "stud cow" } });
      assert.ok(!found.isError, found.content[0].text);
      assert.match(found.content[0].text, new RegExp(`id ${id}`));
      assert.match(found.content[0].text, /lib-1/);
      assert.equal(found.content[1].type, "image");
      const tagged = await rpc(server, "tools/call", { name: "save_reference", arguments: { id, tags: ["good outline"] } });
      assert.match(tagged.content[0].text, /good outline/);
      const none = await rpc(server, "tools/call", { name: "find_references", arguments: { query: "spaceship" } });
      assert.match(none.content[0].text, /No reference picture/);
    });

    it("list_ui_kits shows kits with credit and test notes; uninstall_ui_kit removes only that kit", async () => {
      const dir = path.join(lib, "ui-kits", "demo-shop");
      fs.mkdirSync(path.join(dir, "shots"), { recursive: true });
      fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ title: "Demo Shop", author: "Someone", category: "shop", credit: "Demo Shop by Someone", contains: ["shop window"], verdict: "good" }));
      fs.writeFileSync(path.join(dir, "shots", "verify.txt"), "pc: buy works\n");
      const studio = fakeStudio();
      studio.call = async function (tool, args) {
        this.calls.push({ tool, args });
        if (tool === "execute_luau" && args.code.startsWith("-- romaker:uninstall-ui-kit")) return { text: "REMOVED 3", json: null, images: [] };
        throw new Error("unexpected " + tool);
      };
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio });
      const res = await rpc(server, "tools/call", { name: "list_ui_kits", arguments: { query: "shop" } });
      assert.match(res.content[0].text, /demo-shop — Demo Shop by Someone \[shop\]/);
      assert.match(res.content[0].text, /credit: Demo Shop by Someone/);
      assert.match(res.content[0].text, /tested: pc: buy works/);
      const none = await rpc(server, "tools/call", { name: "list_ui_kits", arguments: { query: "rocket" } });
      assert.match(none.content[0].text, /No UI kit matches/);
      const un = await rpc(server, "tools/call", { name: "uninstall_ui_kit", arguments: { kit: "demo-shop" } });
      assert.equal(un.content[0].text, "REMOVED 3");
      assert.match(studio.calls[0].args.code, /removeKit\("demo-shop"\)/);
      const bad = await rpc(server, "tools/call", { name: "install_ui_kit", arguments: { kit: "../x" } });
      assert.equal(bad.isError, true);
    });

    it("list_packs lists imported packs; install_pack refuses UI kits and excluded packs", async () => {
      const dir = path.join(lib, "imports", "systems", "demo-glider");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ title: "Demo Glider", category: "movement", what: "glide", decision: "rewrite - nice", import: { slug: "demo-glider", kind: "system", verdict: "clean" } }));
      const bad = path.join(lib, "imports", "systems", "demo-cracked");
      fs.mkdirSync(bad, { recursive: true });
      fs.writeFileSync(path.join(bad, "manifest.json"), JSON.stringify({ title: "Cracked", decision: "exclude - licence removed", import: { slug: "demo-cracked", kind: "system" } }));
      fs.writeFileSync(path.join(bad, "original.rbxm"), "x");
      const studio = fakeStudio();
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio });
      const res = await rpc(server, "tools/call", { name: "list_packs", arguments: { area: "systems", query: "glider" } });
      assert.ok(res.content[0].text.includes("demo-glider — Demo Glider [systems/movement]"));
      assert.ok(res.content[0].text.includes('install_pack { area: "systems", pack: "demo-glider" }'));
      const kit = await rpc(server, "tools/call", { name: "install_pack", arguments: { area: "ui-kits", pack: "demo-glider" } });
      assert.equal(kit.isError, true);
      const no = await rpc(server, "tools/call", { name: "install_pack", arguments: { area: "systems", pack: "demo-cracked" } });
      assert.equal(no.isError, true);
      assert.match(no.content[0].text, /not installed: excluded: licence removed/);
      assert.ok(!studio.calls.some((c) => c.tool === "execute_luau"));
    });

    it("find_asset says what to do when nothing matches", async () => {
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio: fakeStudio() });
      const res = await rpc(server, "tools/call", { name: "find_asset", arguments: { query: "spaceship" } });
      assert.match(res.content[0].text, /No library model matches/);
    });

    it("audit_blocky_models lists block-built models with a library model for each", async () => {
      const studio = fakeStudio();
      studio.call = async (tool, args) => {
        if (tool === "execute_luau" && args.code.startsWith("-- romaker:audit Workspace")) return { text: ["AUDIT 1", ["Workspace.Beach.Palm", "Palm", "14", "6.0,18.0,6.0", "10.0,0.0,5.0"].join("\t")].join("\n"), json: null, images: [] };
        throw new Error("unexpected " + tool);
      };
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio });
      const res = await rpc(server, "tools/call", { name: "audit_blocky_models", arguments: {} });
      assert.ok(!res.isError, res.content[0].text);
      assert.match(res.content[0].text, /Workspace\.Beach\.Palm — 14 parts/);
      assert.match(res.content[0].text, /PalmTree/);
      assert.match(res.content[0].text, /\[WAIT\]/);
    });

    it("insert_library_model refuses an id the library does not have", async () => {
      const server = createServer({ gameDir: game, dataDir: root, libraryRoot: lib, studio: fakeStudio() });
      const res = await rpc(server, "tools/call", { name: "insert_library_model", arguments: { id: "models/Nope.rbxm#1" } });
      assert.equal(res.isError, true);
      assert.match(res.content[0].text, /find_asset/);
    });
  });
});
