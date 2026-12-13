// Backups (owner, 2026-12-07): a lot of RoMaker's work and the games' work lived only on this disk, unsaved anywhere
// else. Once a day (and on "Back up now") RoMaker zips what cannot be made again: the app's own code and texts, and
// each game's work files (plans, memory, jobs, scripts, UI, recipes, animations, effects, chats, place files). Big
// pictures, renders and videos stay out (they are made again or already in the library). The newest KEEP stay.
const fs = require("node:fs");
const path = require("node:path");
// fflate's async zip runs in worker threads, so a daily backup does not freeze the window.
const { zip } = require("fflate");

const KEEP = 10;
const DAY = 24 * 60 * 60 * 1000;
const MAX_FILE = 5 * 1024 * 1024;
const MAX_PLACE = 200 * 1024 * 1024;
const TEXT = /\.(md|json|luau|lua|py|txt|csv|js|mjs|cjs|jsx|css|html|ya?ml|toml)$/i;
const PLACE = /\.(rbxl|rbxlx|rbxm|rbxmx)$/i;
const SKIP_DIR = new Set(["node_modules", "dist", ".git", "shots", "renders", "frames", ".sheets", "chat-media", "attachments", "tmp", "cache"]);

// What the app backup takes, from the RoMaker folder.
const APP_PARTS = ["electron", "src", "scripts", "library/team", "library/agents", "library/skills", "docs/superpowers", "package.json", "vite.config.js", "index.html", "CLAUDE.md", ".gitignore"];

/** Every file under `dir` the backup keeps: [relative path, absolute path]. */
function collect(dir, base = dir, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIR.has(e.name) && !e.name.startsWith(".") && !e.isSymbolicLink()) collect(p, base, out);
      continue;
    }
    if (!e.isFile()) continue;
    const size = fs.statSync(p).size;
    if ((TEXT.test(e.name) && size <= MAX_FILE) || (PLACE.test(e.name) && size <= MAX_PLACE)) out.push([path.relative(base, p).split(path.sep).join("/"), p]);
  }
  return out;
}

function zipFiles(files, prefix = "") {
  const tree = {};
  for (const [rel, abs] of files) {
    try {
      tree[`${prefix}${rel}`] = [fs.readFileSync(abs), { level: PLACE.test(rel) ? 1 : 6 }];
    } catch {}
  }
  return new Promise((resolve, reject) => zip(tree, (err, data) => (err ? reject(err) : resolve(data))));
}

const stamp = (now) => new Date(now).toISOString().slice(0, 16).replace(/[:T]/g, "-");

/** Writes the app backup and one backup per game; removes the oldest beyond KEEP. Returns { files, dir, at }. */
async function backupNow({ root, outDir, now = Date.now(), keep = KEEP }) {
  fs.mkdirSync(outDir, { recursive: true });
  const written = [];
  const app = [];
  for (const part of APP_PARTS) {
    const p = path.join(root, part);
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) app.push(...collect(p, root));
    else app.push([part, p]);
  }
  const appFile = path.join(outDir, `${stamp(now)}-romaker-app.zip`);
  fs.writeFileSync(appFile, await zipFiles(app));
  written.push(appFile);
  const games = path.join(root, "games");
  let ids = [];
  try {
    ids = fs.readdirSync(games, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(games, d.name, "game.json"))).map((d) => d.name);
  } catch {}
  for (const id of ids) {
    const files = collect(path.join(games, id));
    if (!files.length) continue;
    const f = path.join(outDir, `${stamp(now)}-game-${id}.zip`);
    fs.writeFileSync(f, await zipFiles(files, `${id}/`));
    written.push(f);
  }
  prune(outDir, keep);
  return { files: written, dir: outDir, at: now };
}

/** Keeps the newest `keep` backups of each kind (the app, each game). */
function prune(outDir, keep = KEEP) {
  const groups = new Map();
  for (const n of fs.readdirSync(outDir)) {
    const m = n.match(/^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-(.+)\.zip$/);
    if (!m) continue;
    if (!groups.has(m[1])) groups.set(m[1], []);
    groups.get(m[1]).push(n);
  }
  for (const list of groups.values()) {
    list.sort().reverse();
    for (const n of list.slice(keep)) fs.rmSync(path.join(outDir, n), { force: true });
  }
}

/** The newest backup time in the folder (ms), or 0. */
function lastBackup(outDir) {
  let best = 0;
  try {
    for (const n of fs.readdirSync(outDir)) if (n.endsWith("-romaker-app.zip")) best = Math.max(best, fs.statSync(path.join(outDir, n)).mtimeMs);
  } catch {}
  return best;
}

const due = (outDir, now = Date.now()) => now - lastBackup(outDir) > DAY;

module.exports = { KEEP, APP_PARTS, collect, backupNow, prune, lastBackup, due };
