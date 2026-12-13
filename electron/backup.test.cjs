const { it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { unzipSync } = require("fflate");
const B = require("./backup.cjs");

const put = (root, rel, data) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), data);
};

it("backs up the app's code and each game's work files, without pictures or node_modules", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-bak-"));
  put(root, "electron/agent.cjs", "code");
  put(root, "src/App.jsx", "ui");
  put(root, "node_modules/x/index.js", "dep");
  put(root, "games/g1/game.json", "{}");
  put(root, "games/g1/memory.md", "owner said");
  put(root, "games/g1/scripts/Shop.luau", "return {}");
  put(root, "games/g1/shots/big.png", Buffer.alloc(10));
  put(root, "games/g1/place.rbxl", Buffer.alloc(100));
  const out = path.join(root, "data", "backups");
  const r = await B.backupNow({ root, outDir: out, now: Date.UTC(2026, 11, 7, 10, 0) });
  assert.equal(r.files.length, 2);
  const app = Object.keys(unzipSync(fs.readFileSync(r.files[0])));
  assert.ok(app.includes("electron/agent.cjs") && app.includes("src/App.jsx"));
  assert.ok(!app.some((n) => n.includes("node_modules")));
  const game = Object.keys(unzipSync(fs.readFileSync(r.files[1])));
  assert.deepEqual(game.sort(), ["g1/game.json", "g1/memory.md", "g1/place.rbxl", "g1/scripts/Shop.luau"]);
  assert.equal(B.due(out, Date.UTC(2026, 11, 7, 12, 0)), false);
});

it("keeps the newest backups of each kind", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "rm-bak-p-"));
  for (let d = 1; d <= 12; d++) {
    fs.writeFileSync(path.join(out, `2026-12-${String(d).padStart(2, "0")}-10-00-romaker-app.zip`), "x");
    fs.writeFileSync(path.join(out, `2026-12-${String(d).padStart(2, "0")}-10-00-game-g1.zip`), "x");
  }
  B.prune(out, 10);
  const left = fs.readdirSync(out);
  assert.equal(left.filter((n) => n.endsWith("romaker-app.zip")).length, 10);
  assert.ok(!left.includes("2026-12-01-10-00-game-g1.zip"));
  assert.ok(left.includes("2026-12-12-10-00-game-g1.zip"));
});
