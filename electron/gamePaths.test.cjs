// Tests for the game path helpers. Run: node --test electron/gamePaths.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { isGameId, gameDir, gameOfRel, resolveAnim, refPath, sheetPath, removedName } = require("./gamePaths.cjs");

const root = path.join("C:", "RM");
const libraryRoot = path.join(root, "library");
const base = { root, libraryRoot };

describe("resolveAnim", () => {
  it("accepts library and game clips", () => {
    assert.equal(resolveAnim({ ...base, rel: "animations/RoMaker/Punch Combo.anim.json" }), path.join(libraryRoot, "animations", "RoMaker", "Punch Combo.anim.json"));
    assert.equal(resolveAnim({ ...base, rel: "games/anime-arena-59760f/animations/Idle.anim.json" }), path.join(root, "games", "anime-arena-59760f", "animations", "Idle.anim.json"));
    assert.equal(resolveAnim({ ...base, rel: "games/a-1/animations/Idle.rbxmx" }), path.join(root, "games", "a-1", "animations", "Idle.rbxmx"));
  });

  it("rejects other shapes", () => {
    for (const rel of [
      "games/x/../../data/a.anim.json",
      "games/Bad Id/animations/a.anim.json",
      "games/x/chats/a.anim.json",
      "games/x/animations/sub/a.anim.json",
      "animations/../skills/a.anim.json",
      "C:/a.anim.json",
      "/animations/a.anim.json",
      "animations\\a.anim.json",
      "animations/a.txt",
      "",
    ]) {
      assert.throws(() => resolveAnim({ ...base, rel }), Error, rel);
    }
  });
});

describe("refPath", () => {
  it("puts game rels under the root and others under the library", () => {
    assert.equal(refPath({ ...base, rel: "games/a/animations/x.anim.json" }), path.join(root, "games", "a", "animations", "x.anim.json"));
    assert.equal(refPath({ ...base, rel: "references/clip-1" }), path.join(libraryRoot, "references", "clip-1"));
    assert.throws(() => refPath({ ...base, rel: "references/../../secrets.json" }));
  });
});

describe("sheetPath", () => {
  it("keeps sheets of two games apart", () => {
    const a = sheetPath({ ...base, rel: "games/a/animations/Idle.anim.json" });
    const b = sheetPath({ ...base, rel: "games/b/animations/Idle.anim.json" });
    assert.notEqual(a, b);
    assert.equal(a, path.join(root, "games", "a", "animations", ".sheets", "Idle.png"));
  });

  it("keeps library clips in the library's sheet folder", () => {
    assert.equal(sheetPath({ ...base, rel: "animations/RoMaker/Punch Combo.anim.json" }), path.join(libraryRoot, ".romaker", "sheets", "Punch Combo.png"));
  });
});

describe("small helpers", () => {
  it("gameOfRel finds the game", () => {
    assert.equal(gameOfRel("games/a-1/animations/x.anim.json"), "a-1");
    assert.equal(gameOfRel("animations/x.anim.json"), null);
  });

  it("isGameId and gameDir check the id", () => {
    assert.equal(isGameId("anime-arena-59760f"), true);
    assert.equal(isGameId("../x"), false);
    assert.equal(gameDir(root, "a-1"), path.join(root, "games", "a-1"));
    assert.throws(() => gameDir(root, "a/b"), /Bad game id/);
  });

  it("removedName stamps the date", () => {
    assert.equal(removedName("x", new Date(2026, 11, 1, 9, 5)), "x-20261201-0905");
  });
});

describe("effects (vfx) paths", () => {
  const { resolveVfx, vfxSheetPath } = require("./gamePaths.cjs");
  it("accepts library and game effects", () => {
    assert.equal(resolveVfx({ ...base, rel: "vfx/RoMaker/Ice Slam.vfx.json" }), path.join(libraryRoot, "vfx", "RoMaker", "Ice Slam.vfx.json"));
    assert.equal(resolveVfx({ ...base, rel: "games/a-1/vfx/Ice Slam.vfx.json" }), path.join(root, "games", "a-1", "vfx", "Ice Slam.vfx.json"));
  });
  it("rejects other shapes", () => {
    for (const rel of ["vfx/../x.vfx.json", "games/a/animations/x.vfx.json", "games/a/vfx/sub/x.vfx.json", "vfx/x.anim.json", "models/x.vfx.json"]) {
      assert.throws(() => resolveVfx({ ...base, rel }), Error, rel);
    }
  });
  it("puts frame sheets next to the effect's space", () => {
    assert.equal(vfxSheetPath({ ...base, rel: "games/a/vfx/Slash.vfx.json" }), path.join(root, "games", "a", "vfx", ".sheets", "Slash.png"));
    assert.equal(vfxSheetPath({ ...base, rel: "vfx/RoMaker/Slash.vfx.json" }), path.join(libraryRoot, ".romaker", "vfx-sheets", "Slash.png"));
  });
});
