// RoMaker's own records, as plain files the user (and Claude) can read:
//   games/<id>/game.json        one folder per game (and its icon.png, chats/,
//                               animations/, playtests.jsonl, playtests/)
//   games/.removed/<id>-<time>/ a removed game, kept whole
//   data/activity.jsonl         what happened, newest last
//   data/playtests.jsonl        playtest runs
//   data/analytics/<universe>.jsonl   public stats over time
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { isGameId, gameDir, removedName } = require("./gamePaths.cjs");

function readJsonl(file, limit = 500) {
  try {
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
    return lines.slice(-limit).map((l) => JSON.parse(l));
  } catch {
    return [];
  }
}

function appendJsonl(file, entry) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(entry) + "\n");
}

class Store {
  constructor({ root, dataDir }) {
    this.root = root;
    this.gamesDir = path.join(root, "games");
    this.dataDir = dataDir;
    fs.mkdirSync(this.gamesDir, { recursive: true });
    fs.mkdirSync(dataDir, { recursive: true });
  }

  /* ---------- Games ---------- */

  gameFile(id) {
    if (!/^[a-z0-9-]+$/i.test(id)) throw new Error("Bad game id");
    return path.join(this.gamesDir, id, "game.json");
  }

  listGames() {
    const out = [];
    for (const e of fs.readdirSync(this.gamesDir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".")) continue;
      try {
        out.push(JSON.parse(fs.readFileSync(path.join(this.gamesDir, e.name, "game.json"), "utf8")));
      } catch {}
    }
    return out.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  getGame(id) {
    return JSON.parse(fs.readFileSync(this.gameFile(id), "utf8"));
  }

  saveGame(input) {
    const now = Date.now();
    const slug = String(input.name || "game")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    const id = input.id || `${slug || "game"}-${crypto.randomBytes(3).toString("hex")}`;
    let prev = {};
    try {
      prev = this.getGame(id);
    } catch {}
    const game = {
      status: "idea",
      genre: "",
      pitch: "",
      brief: "",
      placeFile: "",
      universeId: "",
      placeId: "",
      createdAt: now,
      ...prev,
      ...input,
      id,
      updatedAt: now,
    };
    fs.mkdirSync(path.dirname(this.gameFile(id)), { recursive: true });
    fs.writeFileSync(this.gameFile(id), JSON.stringify(game, null, 2));
    if (!prev.id) this.log({ type: "game", text: `Created game ${game.name}`, gameId: id });
    return game;
  }

  hasGame(id) {
    return isGameId(id) && fs.existsSync(this.gameFile(id));
  }

  /** Saves a picture (PNG bytes, already square) as the game's icon. */
  setIconImage(id, png) {
    const game = this.getGame(id);
    const file = path.join(gameDir(this.root, id), "icon.png");
    const tmp = `${file}.${process.pid}.part`;
    fs.writeFileSync(tmp, png);
    fs.renameSync(tmp, file);
    return this.saveGame({ ...game, icon: { kind: "image", v: Date.now() } });
  }

  /** Removes a game from RoMaker by moving its whole folder (chats, animations, playtests) to games/.removed. */
  removeGame(id) {
    const game = this.getGame(id);
    const from = gameDir(this.root, id);
    const bin = path.join(this.gamesDir, ".removed");
    fs.mkdirSync(bin, { recursive: true });
    let movedTo = path.join(bin, removedName(id, new Date()));
    for (let i = 2; fs.existsSync(movedTo); i++) movedTo = path.join(bin, `${removedName(id, new Date())}-${i}`);
    fs.renameSync(from, movedTo);
    this.log({ type: "game", text: `Removed game ${game.name} (kept in games/.removed)` });
    return { movedTo };
  }

  deleteGame(id) {
    return this.removeGame(id);
  }

  /** The active game from settings, or null when it names no game. */
  activeGame(settings) {
    const id = settings.get()?.activeGameId;
    return id && this.hasGame(id) ? id : null;
  }

  /* ---------- Activity ---------- */

  log(entry) {
    const e = { at: Date.now(), ...entry };
    appendJsonl(path.join(this.dataDir, "activity.jsonl"), e);
    return e;
  }

  activity(limit = 50) {
    return readJsonl(path.join(this.dataDir, "activity.jsonl"), limit).reverse();
  }

  /* ---------- Playtests ---------- */

  // A game's playtests live in its folder; runs without a game in data/.
  playtestLog(gameId) {
    return gameId && this.hasGame(gameId) ? path.join(gameDir(this.root, gameId), "playtests.jsonl") : path.join(this.dataDir, "playtests.jsonl");
  }

  playtestDir(gameId) {
    return gameId && this.hasGame(gameId) ? path.join(gameDir(this.root, gameId), "playtests") : path.join(this.dataDir, "playtests");
  }

  addPlaytest(run) {
    const r = { id: crypto.randomUUID(), at: Date.now(), ...run };
    appendJsonl(this.playtestLog(r.gameId), r);
    this.log({ type: "playtest", text: `Playtest ${r.errors ? `found ${r.errors} error${r.errors === 1 ? "" : "s"}` : "passed"}${r.studio ? ` in ${r.studio}` : ""}`, gameId: r.gameId || null });
    return r;
  }

  playtests(limit = 100, gameId = null) {
    return readJsonl(this.playtestLog(gameId), limit).reverse();
  }

  /* ---------- Analytics history ---------- */

  addStats(universeId, stats) {
    appendJsonl(path.join(this.dataDir, "analytics", `${universeId}.jsonl`), { at: Date.now(), ...stats });
  }

  stats(universeId, limit = 2000) {
    if (!/^\d+$/.test(String(universeId))) return [];
    return readJsonl(path.join(this.dataDir, "analytics", `${universeId}.jsonl`), limit);
  }
}

module.exports = { Store };
