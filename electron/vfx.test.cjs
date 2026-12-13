// Tests for effect files per game (no Studio needed). Run: node --test electron/vfx.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createVfx } = require("./vfx.cjs");

let root;
let libraryRoot;
let vfx;
const put = (full, text) => {
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
};
const effect = (name) => JSON.stringify({ format: "romaker-vfx", version: 1, name, length: 1, layers: [] });

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-vfx-"));
  libraryRoot = path.join(root, "library");
  fs.mkdirSync(path.join(root, "games", "shark-1"), { recursive: true });
  fs.writeFileSync(path.join(root, "games", "shark-1", "game.json"), "{}");
  vfx = createVfx({ library: { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r) }, studio: {}, root });
});

describe("effects per game", () => {
  it("writes and reads a game effect", () => {
    vfx.write("games/shark-1/vfx/Slash.vfx.json", effect("Slash"));
    assert.equal(JSON.parse(vfx.read("games/shark-1/vfx/Slash.vfx.json")).name, "Slash");
  });

  it("refuses text that is not an effect", () => {
    assert.throws(() => vfx.write("games/shark-1/vfx/x.vfx.json", "{ broken"), /valid JSON/);
    assert.throws(() => vfx.write("games/shark-1/vfx/x.vfx.json", JSON.stringify({ format: "romaker-anim" })), /not a RoMaker effect/);
  });

  it("lists the game's effects plus starters; No game lists the library's", () => {
    put(path.join(libraryRoot, "vfx", "RoMaker", "Old.vfx.json"), effect("Old"));
    put(path.join(libraryRoot, "skills", "romaker-vfx", "examples", "Slash.vfx.json"), effect("Slash"));
    vfx.write("games/shark-1/vfx/Mine.vfx.json", effect("Mine"));
    const inGame = vfx.list("shark-1");
    assert.deepEqual(inGame.filter((f) => f.kind === "mine").map((f) => f.rel), ["games/shark-1/vfx/Mine.vfx.json"]);
    assert.deepEqual(inGame.filter((f) => f.kind === "starter").map((f) => f.name), ["Slash"]);
    assert.deepEqual(vfx.list(null).filter((f) => f.kind === "mine").map((f) => f.rel), ["vfx/RoMaker/Old.vfx.json"]);
  });

  it("reads a starter from the skill and writes its frame sheet beside the effect", () => {
    put(path.join(libraryRoot, "skills", "romaker-vfx", "examples", "Slash.vfx.json"), effect("Slash"));
    assert.equal(JSON.parse(vfx.read("skills/romaker-vfx/examples/Slash.vfx.json")).name, "Slash");
    const full = vfx.writeSheet("games/shark-1/vfx/Slash.vfx.json", new Uint8Array([1]), "ok");
    assert.equal(full, path.join(root, "games", "shark-1", "vfx", ".sheets", "Slash.png"));
    assert.equal(fs.readFileSync(full.replace(/\.png$/, ".check.txt"), "utf8"), "ok");
  });
});

describe("toStudio", () => {
  it("sends orbit trails and the layers that follow them, and the player moves them", async () => {
    let code = "";
    const studio = {
      studios: async () => [{ id: "s1", mode: "Edit" }],
      call: async (_name, args) => {
        code = args.code;
        return { text: '{"ok":true,"model":"Dragon"}' };
      },
    };
    const v = createVfx({ library: { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r) }, studio, root });
    const swing = { path: "orbit", radius: 2.6, height: 3, from: -1.5, rise: 1, speed: 220, phase: 40, startRadius: 1.2, wave: 0.4, waves: 2, exit: 0.8, width: 1.6 };
    const layers = [
      { id: "body", kind: "trail", label: "Body", className: "Trail", start: 0, end: 5, swing, props: { FaceCamera: true } },
      { id: "head", kind: "stream", label: "Head", className: "ParticleEmitter", start: 0, end: 5, follow: "body", area: [1, 1, 1], props: { Rate: 30 } },
    ];
    await v.toStudio({ effect: { name: "Dragon", length: 6, layers }, layers, textures: {} });
    const data = JSON.parse(code.match(/\[==\[(.*?)\]==\]/s)[1]);
    assert.deepEqual(data.layers[0].swing, swing);
    assert.equal(data.layers[0].id, "body");
    assert.equal(data.layers[1].follow, "body");
    assert.match(code, /Orbit/, "the trail part carries its orbit for the player");
    assert.match(code, /Heartbeat/, "the player moves orbit trails every frame");
    assert.match(code, /follow/, "followers are attached to their trail");
  });

  it("marks bursts with EmitDelay / EmitCount after the Hit marker (the sync frame) for SkillRuntime", async () => {
    let code = "";
    const studio = { studios: async () => [{ id: "s1", mode: "Edit" }], call: async (_n, args) => ((code = args.code), { text: '{"ok":true}' }) };
    const v = createVfx({ library: { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r) }, studio, root });
    const layers = [{ id: "flash", kind: "burst", label: "Flash", className: "ParticleEmitter", at: 1.4, count: 1, props: {} }];
    await v.toStudio({ effect: { name: "Water Skill", length: 2.7, layers, markers: [{ t: 0.2, name: "Charge" }, { t: 1.4, name: "Hit" }] }, layers, textures: {} });
    const data = JSON.parse(code.match(/\[==\[(.*?)\]==\]/s)[1]);
    assert.equal(data.syncAt, 1.4);
    assert.match(code, /SetAttribute\("EmitDelay", math\.max\(0, \(l\.at or 0\) - \(data\.syncAt or 0\)\)\)/);
    assert.match(code, /SetAttribute\("EmitCount"/);
    assert.match(code, /SetAttribute\("SyncAt"/);
    await v.toStudio({ effect: { name: "No hit", length: 1, layers }, layers, textures: {} });
    assert.equal(JSON.parse(code.match(/\[==\[(.*?)\]==\]/s)[1]).syncAt, 0, "no Hit marker: delays count from 0");
  });
});
