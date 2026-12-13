// Tests for RoMaker's own records with games as projects. Run: node --test electron/store.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { Store } = require("./store.cjs");

let root;
let store;
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-store-"));
  store = new Store({ root, dataDir: path.join(root, "data") });
});

describe("game icons", () => {
  it("setIconImage writes icon.png and marks the icon as a picture", () => {
    const g = store.saveGame({ name: "Shark Tycoon" });
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const saved = store.setIconImage(g.id, png);
    assert.equal(saved.icon.kind, "image");
    assert.equal(typeof saved.icon.v, "number");
    assert.deepEqual(fs.readFileSync(path.join(root, "games", g.id, "icon.png")), png);
    assert.equal(store.getGame(g.id).icon.kind, "image");
  });

  it("saveGame keeps a symbol icon", () => {
    const g = store.saveGame({ name: "A", icon: { kind: "symbol", color: "teal", symbol: "fish", emoji: null } });
    assert.equal(store.getGame(g.id).icon.symbol, "fish");
  });
});

describe("removing a game", () => {
  it("moves the whole folder to games/.removed and keeps its chats", () => {
    const g = store.saveGame({ name: "Old" });
    const chats = path.join(root, "games", g.id, "chats");
    fs.mkdirSync(chats, { recursive: true });
    fs.writeFileSync(path.join(chats, "c1.json"), "{}");
    const { movedTo } = store.removeGame(g.id);
    assert.equal(store.listGames().length, 0);
    assert.equal(store.hasGame(g.id), false);
    assert.ok(movedTo.startsWith(path.join(root, "games", ".removed")));
    assert.ok(fs.existsSync(path.join(movedTo, "chats", "c1.json")));
  });
});

describe("playtests per game", () => {
  it("a run with a game lands in that game's log only", () => {
    const g = store.saveGame({ name: "P" });
    store.addPlaytest({ gameId: g.id, errors: 0 });
    store.addPlaytest({ gameId: null, errors: 2 });
    assert.ok(fs.existsSync(path.join(root, "games", g.id, "playtests.jsonl")));
    assert.deepEqual(store.playtests(100, g.id).map((r) => r.errors), [0]);
    assert.deepEqual(store.playtests(100, null).map((r) => r.errors), [2]);
    assert.equal(store.playtestDir(g.id), path.join(root, "games", g.id, "playtests"));
    assert.equal(store.playtestDir(null), path.join(root, "data", "playtests"));
  });
});

describe("active game", () => {
  it("is null when the saved id names no game", () => {
    const g = store.saveGame({ name: "Live" });
    assert.equal(store.activeGame({ get: () => ({ activeGameId: "gone-123" }) }), null);
    assert.equal(store.activeGame({ get: () => ({ activeGameId: g.id }) }), g.id);
    assert.equal(store.activeGame({ get: () => ({}) }), null);
  });
});
