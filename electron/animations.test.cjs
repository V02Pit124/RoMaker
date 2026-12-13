// Tests for animation files per game (no Studio needed). Run: node --test electron/animations.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createAnimations } = require("./animations.cjs");

let root;
let libraryRoot;
let anim;
const put = (full, text = "{}") => {
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
};

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-anim-"));
  libraryRoot = path.join(root, "library");
  fs.mkdirSync(path.join(libraryRoot, "animations"), { recursive: true });
  fs.mkdirSync(path.join(root, "games", "shark-1"), { recursive: true });
  fs.writeFileSync(path.join(root, "games", "shark-1", "game.json"), "{}");
  // Like the real Library in electron/library.cjs: root and resolve only (no readText).
  const library = { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r) };
  anim = createAnimations({ library, studio: {}, root });
});

describe("animations per game", () => {
  it("writes and reads a game clip", () => {
    anim.write("games/shark-1/animations/Idle.anim.json", '{"a":1}');
    assert.ok(fs.existsSync(path.join(root, "games", "shark-1", "animations", "Idle.anim.json")));
    assert.equal(anim.read("games/shark-1/animations/Idle.anim.json"), '{"a":1}');
  });

  it("list(gameId) shows the game's clips, not the library's own clips", () => {
    put(path.join(libraryRoot, "animations", "RoMaker", "Punch Combo.anim.json"));
    put(path.join(libraryRoot, "animations", "Pack", "Run.rbxm"));
    anim.write("games/shark-1/animations/Idle.anim.json", "{}");
    const inGame = anim.list("shark-1");
    assert.deepEqual(inGame.filter((f) => f.kind === "romaker").map((f) => f.rel), ["games/shark-1/animations/Idle.anim.json"]);
    assert.ok(inGame.some((f) => f.kind === "roblox" && f.rel === "animations/Pack/Run.rbxm"));
    const none = anim.list(null);
    assert.deepEqual(none.filter((f) => f.kind === "romaker").map((f) => f.rel), ["animations/RoMaker/Punch Combo.anim.json"]);
  });

  it("move into a game with the same name adds ' 2' and takes the sheet and export along", () => {
    put(path.join(libraryRoot, "animations", "RoMaker", "Punch Combo.anim.json"), "src");
    put(path.join(libraryRoot, "animations", "RoMaker", "Punch Combo.rbxmx"), "x");
    put(path.join(libraryRoot, ".romaker", "sheets", "Punch Combo.png"), "png");
    put(path.join(libraryRoot, ".romaker", "sheets", "Punch Combo.check.txt"), "ok");
    anim.write("games/shark-1/animations/Punch Combo.anim.json", "other");
    const { rel } = anim.move("animations/RoMaker/Punch Combo.anim.json", "shark-1");
    assert.equal(rel, "games/shark-1/animations/Punch Combo 2.anim.json");
    assert.equal(anim.read(rel), "src");
    assert.ok(!fs.existsSync(path.join(libraryRoot, "animations", "RoMaker", "Punch Combo.anim.json")));
    assert.ok(fs.existsSync(path.join(root, "games", "shark-1", "animations", "Punch Combo 2.rbxmx")));
    assert.ok(!fs.existsSync(path.join(libraryRoot, ".romaker", "sheets", "Punch Combo.png")));
    assert.equal(fs.readFileSync(path.join(root, "games", "shark-1", "animations", ".sheets", "Punch Combo 2.png"), "utf8"), "png");
    assert.ok(fs.existsSync(path.join(root, "games", "shark-1", "animations", ".sheets", "Punch Combo 2.check.txt")));
  });

  it("move back to No game lands in animations/RoMaker", () => {
    anim.write("games/shark-1/animations/Wave.anim.json", "w");
    const { rel } = anim.move("games/shark-1/animations/Wave.anim.json", null);
    assert.equal(rel, "animations/RoMaker/Wave.anim.json");
  });

  it("reads a library clip and an example with the real library object", () => {
    put(path.join(libraryRoot, "animations", "RoMaker", "Walk Fresh.anim.json"), "walk");
    put(path.join(libraryRoot, "skills", "romaker-animator", "examples", "Wave.anim.json"), "wave");
    assert.equal(anim.read("animations/RoMaker/Walk Fresh.anim.json"), "walk");
    assert.equal(anim.read("skills/romaker-animator/examples/Wave.anim.json"), "wave");
  });

  it("copy keeps the source", () => {
    put(path.join(libraryRoot, "animations", "RoMaker", "Idle.anim.json"), "i");
    const { rel } = anim.copy("animations/RoMaker/Idle.anim.json", "shark-1");
    assert.equal(rel, "games/shark-1/animations/Idle.anim.json");
    assert.ok(fs.existsSync(path.join(libraryRoot, "animations", "RoMaker", "Idle.anim.json")));
    assert.equal(anim.read(rel), "i");
  });

  it("refuses to move into a game that does not exist", () => {
    put(path.join(libraryRoot, "animations", "RoMaker", "Idle.anim.json"), "i");
    assert.throws(() => anim.move("animations/RoMaker/Idle.anim.json", "nope-1"));
  });

  it("writeSheet for a game clip lands in the game's .sheets", () => {
    const full = anim.writeSheet("games/shark-1/animations/Idle.anim.json", new Uint8Array([1, 2]), "report");
    assert.equal(full, path.join(root, "games", "shark-1", "animations", ".sheets", "Idle.png"));
    assert.equal(fs.readFileSync(full.replace(/\.png$/, ".check.txt"), "utf8"), "report");
  });
});

describe("toStudio rig", () => {
  const send = async (payload) => {
    let code = "";
    const studio = { studios: async () => [{ id: "s1", mode: "Edit" }], call: async (_n, args) => ((code = args.code), { text: '{"ok":true}' }) };
    const a = createAnimations({ library: { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r) }, studio, root });
    const kf = [{ time: 0, poses: [{ name: "HumanoidRootPart", parent: null, cf: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], weight: 0, style: 0, dir: 0 }] }];
    await a.toStudio({ name: "Wave", keyframes: kf, ...payload });
    return { code, data: JSON.parse(code.match(/\[==\[(.*?)\]==\]/s)[1]) };
  };
  it("an R6 clip gets an R6 preview dummy of its own", async () => {
    const { code, data } = await send({ rig: "R6" });
    assert.equal(data.rig, "R6");
    assert.equal(data.dummy, "RoMaker Preview (R6)");
    assert.match(code, /Enum\.HumanoidRigType\[data\.rig\]/);
  });
  it("without a rig it stays R15", async () => {
    const { data } = await send({});
    assert.equal(data.rig, "R15");
    assert.equal(data.dummy, "RoMaker Preview (R15)");
  });
});

describe("list rig", () => {
  it("tells R6 and R15 clips apart without the caller opening them", () => {
    put(path.join(libraryRoot, "animations", "Pack", "Old.anim.json"), JSON.stringify({ format: "romaker-anim", version: 1, rig: "R6", name: "Old", keys: {} }, null, 1));
    put(path.join(libraryRoot, "animations", "Pack", "New.anim.json"), JSON.stringify({ format: "romaker-anim", version: 1, rig: "R15", name: "New", keys: {} }, null, 1));
    put(path.join(root, "games", "shark-1", "animations", "Run.anim.json"), '{"rig":"R6","keys":{}}');
    const lib = anim.list(null);
    assert.equal(lib.find((f) => f.name === "Old").rig, "R6");
    assert.equal(lib.find((f) => f.name === "New").rig, "R15");
    assert.equal(anim.list("shark-1").find((f) => f.name === "Run").rig, "R6");
  });
});
