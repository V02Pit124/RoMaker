// Tests for a game's memory file (games/<id>/memory.md).
// Run: node --test electron/memory.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { memoryPath, readMemory, addMemory, saveMemory, parseRemember, memoryPrompt, MEMORY_RULES } = require("./memory.cjs");

let root;
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-memory-"));
  fs.mkdirSync(path.join(root, "games", "g1"), { recursive: true });
  fs.writeFileSync(path.join(root, "games", "g1", "game.json"), JSON.stringify({ id: "g1", name: "Game One" }));
});

describe("game memory", () => {
  it("parseRemember reads owner and call lines", () => {
    const t = "Done.\n```remember\nowner: No signs anywhere\ncall: Kept the leaderboards\nPlain line\n```";
    assert.deepEqual(parseRemember(t), [
      { kind: "owner", text: "No signs anywhere" },
      { kind: "call", text: "Kept the leaderboards" },
      { kind: "owner", text: "Plain line" },
    ]);
  });

  it("addMemory creates the file with both sections", () => {
    const r = addMemory(root, "g1", [{ kind: "owner", text: "R6 only" }], new Date("2026-12-03T10:00:00Z"));
    const md = fs.readFileSync(memoryPath(root, "g1"), "utf8");
    assert.match(md, /## Owner said\n- 2026-12-03: R6 only/);
    assert.match(md, /## Agent's calls \(check these\)/);
    assert.match(md, /^# Memory: Game One/);
    assert.equal(r.added.length, 1);
    assert.ok(r.version > 0);
  });

  it("addMemory skips duplicates", () => {
    addMemory(root, "g1", [{ kind: "owner", text: "No egg" }]);
    const r = addMemory(root, "g1", [{ kind: "owner", text: "  no EGG " }]);
    assert.equal(r.added.length, 0);
    assert.equal(readMemory(root, "g1").owner.length, 1);
  });

  it("keeps Czech text", () => {
    addMemory(root, "g1", [{ kind: "owner", text: 'Žádné vajíčko ("to vajicko nepridavej")' }]);
    assert.equal(readMemory(root, "g1").owner[0].text, 'Žádné vajíčko ("to vajicko nepridavej")');
  });

  it("saveMemory rewrites from lists and readMemory reads them back", () => {
    saveMemory(root, "g1", { owner: [{ date: "2026-12-01", text: "A" }], calls: [{ date: "2026-12-02", text: "B" }] });
    const m = readMemory(root, "g1");
    assert.deepEqual([m.owner, m.calls], [[{ date: "2026-12-01", text: "A" }], [{ date: "2026-12-02", text: "B" }]]);
  });

  it("readMemory of a missing file is empty with version 0", () => {
    assert.deepEqual(readMemory(root, "g1"), { owner: [], calls: [], version: 0 });
  });

  it("memoryPrompt without a file", () => {
    const p = memoryPrompt(root, "g1");
    assert.ok(p.includes(MEMORY_RULES));
    assert.match(p, /empty/i);
  });

  it("memoryPrompt over the cap keeps the newest lines and names the file", () => {
    const items = Array.from({ length: 400 }, (_, i) => ({ kind: "owner", text: `Rule number ${i} with some words` }));
    addMemory(root, "g1", items);
    const p = memoryPrompt(root, "g1", 2000);
    assert.ok(p.includes("Rule number 399"));
    assert.ok(!p.includes("Rule number 0 "));
    assert.ok(p.includes(memoryPath(root, "g1")));
  });
});
