// Run with: node --test electron/autoName.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { isFallbackTitle, pickUnnamed, parseNames, titlesFor, SHEET } = require("./autoName.cjs");

describe("auto-naming library pieces", () => {
  it("knows the split's fallback titles", () => {
    for (const t of ["Model 1", "Mesh 12", "Part 3", "Union 2"]) assert.equal(isFallbackTitle(t), true, t);
    for (const t of ["Red Pine 2", "Model", "Buggy Car", "Models 3"]) assert.equal(isFallbackTitle(t), false, t);
  });

  it("picks only unnamed split pieces with a picture and no saved title, up to a limit", () => {
    const items = [
      { id: "a.rbxm#1", title: "Model 1", type: "roblox", thumbFile: "k1.png" },
      { id: "a.rbxm#2", title: "Oak", type: "roblox", thumbFile: "k2.png" },
      { id: "a.rbxm#3", title: "Mesh 1", type: "roblox" },
      { id: "a.rbxm#4", title: "Mesh 2", type: "roblox", thumbFile: "k4.png" },
      { id: "b.rbxm", title: "Model 1", type: "roblox", thumbFile: "k5.png" },
      { id: "a.rbxm#6", title: "Part 1", type: "roblox", thumbFile: "k6.png" },
    ];
    const overrides = { "a.rbxm#4": { title: "Rock" } };
    assert.deepEqual(
      pickUnnamed(items, overrides).map((i) => i.id),
      ["a.rbxm#1", "a.rbxm#6"],
    );
    assert.equal(pickUnnamed(items, {}, 1).length, 1);
  });

  it("reads the names Claude returns, even with text around the JSON", () => {
    assert.deepEqual(parseNames('Here you go:\n```json\n{"0": "Buggy Car", "1": " red pine ", "2": ""}\n```', 3), ["Buggy Car", "Red Pine", null]);
    assert.deepEqual(parseNames("no json", 2), [null, null]);
    assert.deepEqual(parseNames('{"0": "A very very very very very very long name for a thing"}', 1), ["A Very Very Very Very Very Very"], "at most 7 words");
  });

  it("numbers repeated names within one file and leaves others alone", () => {
    const items = [{ id: "a#1" }, { id: "a#2" }, { id: "b#1" }, { id: "a#3" }];
    assert.deepEqual(titlesFor(items, ["Rock", "Rock", "Rock", null]), { "a#1": "Rock", "a#2": "Rock 2", "b#1": "Rock" });
  });

  it("fits a sheet of 30 pictures", () => {
    assert.equal(SHEET.cols * SHEET.rows, 30);
  });
});
