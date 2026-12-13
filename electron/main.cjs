// RoMaker desktop window.
// `npm start` builds the UI and opens it from dist/; `npm run dev` opens the
// Vite dev server instead (set by scripts/dev.mjs) so UI changes show at once.
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const { autoName, pickUnnamed } = require("./autoName.cjs");
const { app, BrowserWindow, Menu, Notification, dialog, ipcMain, nativeTheme, net, powerSaveBlocker, protocol, shell } = require("electron");
const { unzipSync } = require("fflate");
const { Library, KINDS } = require("./library.cjs");
const { Settings } = require("./settings.cjs");
const { AgentHub, MODES } = require("./agent.cjs");
const { searchChats } = require("./chatSearch.cjs");
const { StudioLink, discoverServers, KNOWN } = require("./mcp.cjs");
const { Store } = require("./store.cjs");
const { isGameId, gameDir } = require("./gamePaths.cjs");
const { OpenCloud, publicStats, universeForPlace, gameIcon } = require("./opencloud.cjs");

// The app's own files (code, node_modules) and the user's workspace (games, data, library).
// From source they are one folder. Installed, the app folder is replaced by every update, so the
// workspace lives in Documents\RoMaker (ROMAKER_HOME overrides it).
const APP_DIR = path.join(__dirname, "..");
const ROOT = process.env.ROMAKER_HOME || (app.isPackaged ? path.join(app.getPath("documents"), "RoMaker") : APP_DIR);
const DATA = path.join(ROOT, "data");
fs.mkdirSync(DATA, { recursive: true });
// Settings → paths.library (chosen on the welcome screen) moves the asset library; read before Settings exists.
function pathFromSettings(key) {
  try {
    const p = JSON.parse(fs.readFileSync(path.join(DATA, "settings.json"), "utf8"))?.paths?.[key];
    if (typeof p === "string" && p.trim()) return p.trim();
  } catch {}
  return null;
}
const libraryRootFromSettings = () => pathFromSettings("library");
// The RoMaker vault (Obsidian notes the skills read): the "vault" asset pack installs it into <workspace>\vault;
// Settings → paths.vault points at another copy (the author's own vault).
const VAULT_DIR = process.env.ROMAKER_VAULT || pathFromSettings("vault") || path.join(ROOT, "vault");
// Scripts the agents run from the library (skills' tools) find RoMaker's node_modules and folders through these.
process.env.ROMAKER_APP = APP_DIR;
process.env.ROMAKER_VAULT = VAULT_DIR;
if (!process.env.ROMAKER_HOME) process.env.ROMAKER_HOME = ROOT;

const NAME = "RoMaker";
const BG = "#0a0a11";
const DEV_URL = process.env.ROMAKER_DEV_URL;
const ICON = path.join(__dirname, "..", "assets", "icon.png");

// `--shot=<file.png>` saves a picture of the window a few seconds after start and quits.
// `--page=<id>` opens that page first (handy with --shot).
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const shotPath = arg("shot") ? path.resolve(arg("shot")) : null;
const startPage = arg("page") || null;
const shotDelay = Number(arg("delay")) || 4500;
// `--exec=<file.js>` runs a script in the window after it loads (for tests).
const execPath = arg("exec") ? path.resolve(arg("exec")) : null;
// `--frames=<dir>` (with --exec): after the script, saves frame i as <dir>/f0000.png … for as long as the
// page's window.__romakerFrame(i) returns a PNG data URL (null ends it). Used to record videos.
const framesPath = arg("frames") ? path.resolve(arg("frames")) : null;

app.setName(NAME);
if (process.platform === "win32") app.setAppUserModelId("dev.romaker.app");

if (!shotPath && !framesPath && !app.requestSingleInstanceLock()) {
  app.quit();
}

// Files from the library are served to the window as romaker://library/<path>,
// generated thumbnails as romaker://cache/<file>.
protocol.registerSchemesAsPrivileged([
  {
    scheme: "romaker",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
    },
  },
]);

const LIBRARY_DIR = process.env.ROMAKER_LIBRARY || libraryRootFromSettings() || path.join(ROOT, "library");
fs.mkdirSync(LIBRARY_DIR, { recursive: true });
const library = new Library(LIBRARY_DIR);

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".json": "application/json",
  ".md": "text/markdown; charset=utf-8",
  ".lua": "text/plain; charset=utf-8",
  ".luau": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".data": "application/octet-stream",
};

// Voice runs in the window (Whisper to understand speech, Piper to speak). Their
// runtimes come from RoMaker's own node_modules, served as romaker://runtime/<set>/<file>,
// so nothing executable is fetched from a CDN. The models themselves download once
// from Hugging Face and stay in the window's storage.
function moduleDir(...candidates) {
  for (const rel of candidates) {
    const dir = path.join(APP_DIR, "node_modules", rel);
    if (fs.existsSync(dir)) return dir;
  }
  return null;
}
const RUNTIME_DIRS = {
  // transformers.js (Whisper) pins its own onnxruntime-web build.
  "ort-tf": () => (app.isPackaged && fs.existsSync(path.join(process.resourcesPath, "ort-tf")) ? path.join(process.resourcesPath, "ort-tf") : moduleDir("@huggingface/transformers/node_modules/onnxruntime-web/dist", "onnxruntime-web/dist")),
  // Piper imports the top-level onnxruntime-web.
  "ort-piper": () => moduleDir("onnxruntime-web/dist"),
  piper: () => moduleDir("@diffusionstudio/piper-wasm/build"),
};
function runtimeFile(rel) {
  const [set, name, ...rest] = rel.split("/");
  if (rest.length || !name || !/^[\w.-]+\.(mjs|wasm|data)$/.test(name)) return null;
  const dir = RUNTIME_DIRS[set]?.();
  return dir ? path.join(dir, name) : null;
}

function serveLibrary() {
  protocol.handle("romaker", async (request) => {
    try {
      const url = new URL(request.url);
      const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      let full;
      if (url.host === "library") full = library.resolve(rel);
      else if (url.host === "cache") full = path.join(library.thumbDir, path.basename(rel));
      else if (url.host === "runtime") {
        full = runtimeFile(rel);
        if (!full) return new Response("Not found", { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });
      } else if (url.host === "root") {
        // Only RoMaker's own data folder and the games' folders (playtest screenshots and the like).
        full = path.resolve(ROOT, rel);
        if (!full.startsWith(DATA + path.sep) && !full.startsWith(path.join(ROOT, "games") + path.sep)) return new Response("Not found", { status: 404 });
      } else if (url.host === "game") {
        // A game's icon: romaker://game/<id>/icon.png and nothing else.
        const [id, file, ...more] = rel.split("/");
        if (more.length || file !== "icon.png" || !isGameId(id)) return new Response("Not found", { status: 404 });
        full = path.join(gameDir(ROOT, id), "icon.png");
      } else return new Response("Not found", { status: 404 });
      const res = await net.fetch(pathToFileURL(full).toString(), {
        headers: request.headers,
      });
      const headers = new Headers(res.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Cache-Control", url.host === "runtime" ? "max-age=604800" : "no-cache");
      const type = MIME[path.extname(full).toLowerCase()];
      if (type) headers.set("Content-Type", type);
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers,
      });
    } catch {
      return new Response("Not found", {
        status: 404,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }
  });
}

// Tell the window when something in the library folder changes (debounced).
function watchLibrary() {
  let timer = null;
  try {
    const animTimers = new Map();
    fs.watch(library.root, { recursive: true }, (_event, file) => {
      const rel = file ? String(file).replace(/\\/g, "/") : "";
      if (rel.startsWith(".romaker") || /\.part$/.test(rel)) return;
      // The animator's source files change often; only the Animate page needs to hear about them.
      if (/\.vfx\.json$/i.test(rel)) {
        clearTimeout(animTimers.get(rel));
        animTimers.set(
          rel,
          setTimeout(() => {
            animTimers.delete(rel);
            for (const w of BrowserWindow.getAllWindows()) w.webContents.send("vfx:changed", { rel });
          }, 150),
        );
        return;
      }
      if (/\.anim\.json$/i.test(rel)) {
        clearTimeout(animTimers.get(rel));
        animTimers.set(
          rel,
          setTimeout(() => {
            animTimers.delete(rel);
            for (const w of BrowserWindow.getAllWindows()) w.webContents.send("anim:changed", { rel });
          }, 150),
        );
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        for (const w of BrowserWindow.getAllWindows()) w.webContents.send("library:changed");
      }, 450);
    });
  } catch (error) {
    console.error("Cannot watch the library folder:", error.message);
  }
}

// Tell the animator when a game's clip changes (games/<id>/animations/*.anim.json), e.g. after Claude's edit.
function watchGames() {
  const timers = new Map();
  try {
    const dir = path.join(ROOT, "games");
    fs.mkdirSync(dir, { recursive: true });
    fs.watch(dir, { recursive: true }, (_event, file) => {
      const rel = `games/${file ? String(file).replace(/\\/g, "/") : ""}`;
      const channel = /^games\/[a-z0-9-]+\/animations\/[^/]+\.anim\.json$/i.test(rel)
        ? "anim:changed"
        : /^games\/[a-z0-9-]+\/vfx\/[^/]+\.vfx\.json$/i.test(rel)
          ? "vfx:changed"
          : null;
      if (!channel) return;
      clearTimeout(timers.get(rel));
      timers.set(
        rel,
        setTimeout(() => {
          timers.delete(rel);
          for (const w of BrowserWindow.getAllWindows()) w.webContents.send(channel, { rel });
        }, 150),
      );
    });
  } catch (error) {
    console.error("Cannot watch the games folder:", error.message);
  }
}

function uniqueTarget(dir, name) {
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  let target = path.join(dir, name);
  for (let n = 2; fs.existsSync(target); n++) target = path.join(dir, `${stem} (${n})${ext}`);
  return target;
}

// Unpack a zipped skill. A zip holding one top folder is unpacked without that folder.
function unzipSkill(zipPath, skillsDir) {
  const entries = unzipSync(new Uint8Array(fs.readFileSync(zipPath)));
  const names = Object.keys(entries).filter((n) => !n.endsWith("/") && !n.startsWith("__MACOSX/"));
  const tops = new Set(names.map((n) => n.split("/")[0]));
  const strip = tops.size === 1 && names.every((n) => n.includes("/")) ? `${[...tops][0]}/` : "";
  const base = strip ? strip.slice(0, -1) : path.basename(zipPath, path.extname(zipPath));
  const dest = uniqueTarget(skillsDir, base);
  for (const name of names) {
    const rel = name.slice(strip.length);
    const target = path.resolve(dest, rel);
    if (!target.startsWith(dest + path.sep)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, entries[name]);
  }
  return dest;
}

async function importInto(win, { kind, category = "", paths } = {}) {
  const isSkill = kind === "skills";
  if (!isSkill && !KINDS.includes(kind)) throw new Error(`Unknown library section: ${kind}`);
  let sources = Array.isArray(paths) ? paths.filter(Boolean) : [];
  if (sources.length === 0) {
    const folders = isSkill || kind === "materials" || kind === "skies";
    const result = await dialog.showOpenDialog(win, {
      title: isSkill ? "Add skill folders" : `Add to ${kind}`,
      properties: [folders ? "openDirectory" : "openFile", "multiSelections"],
    });
    if (result.canceled) return { added: 0 };
    sources = result.filePaths;
  }
  const destDir = isSkill ? path.join(library.root, "skills") : path.join(library.root, kind, ...String(category).split("/").filter(Boolean));
  library.resolve(path.relative(library.root, destDir) || ".");
  fs.mkdirSync(destDir, { recursive: true });
  let added = 0;
  for (const src of sources) {
    const stat = fs.statSync(src);
    if (isSkill && stat.isFile() && /\.(zip|skill)$/i.test(src)) {
      unzipSkill(src, destDir);
    } else {
      fs.cpSync(src, uniqueTarget(destDir, path.basename(src)), {
        recursive: true,
      });
    }
    added++;
  }
  return { added };
}

function registerIpc() {
  ipcMain.handle("library:scan", async () => {
    const result = await library.scan();
    let thumbs = [];
    try {
      thumbs = fs.readdirSync(library.thumbDir);
    } catch {}
    return { ...result, thumbs };
  });
  ipcMain.handle("library:readText", (_e, rel) => {
    const full = library.resolve(rel);
    if (fs.statSync(full).size > 4 * 1024 * 1024) throw new Error("File is too large to show");
    return fs.readFileSync(full, "utf8");
  });
  ipcMain.handle("library:reveal", (_e, rel) => shell.showItemInFolder(library.resolve(rel)));
  ipcMain.handle("library:openFolder", (_e, rel) => shell.openPath(library.resolve(rel || ".")));
  ipcMain.handle("library:import", (e, options) => importInto(BrowserWindow.fromWebContents(e.sender), options));
  ipcMain.handle("library:saveThumb", (_e, key, bytes) => {
    const name = `${String(key).replace(/[^a-z0-9_-]/gi, "")}.png`;
    fs.mkdirSync(library.thumbDir, { recursive: true });
    fs.writeFileSync(path.join(library.thumbDir, name), Buffer.from(bytes));
    return name;
  });
  ipcMain.handle("library:setSkill", (_e, id, enabled) => library.saveState({ skills: { [id]: { enabled: !!enabled } } }));
  // Names split pieces still called "Model 3" from their thumbnails (autoName.cjs), once per app start at most.
  let naming = null;
  ipcMain.handle("library:autoName", (_e, items) => {
    if (naming) return naming;
    const pick = pickUnnamed(Array.isArray(items) ? items : [], library.state().overrides || {});
    if (!pick.length) return { named: 0, sheets: 0, cost: 0 };
    naming = autoName({
      items: pick,
      library,
      claude: agents?.claude || "claude",
      sharp: require("sharp"),
      onProgress: (p) => broadcast("library:naming", p),
    })
      .then((r) => {
        if (r.named) broadcast("library:changed", { reason: "names" });
        return r;
      })
      .catch((e) => ({ named: 0, error: String(e?.message || e) }));
    return naming;
  });
  ipcMain.handle("library:setOverride", (_e, id, patch) => {
    const current = library.state().overrides[id] || {};
    return library.saveState({ overrides: { [id]: { ...current, ...patch } } });
  });
}

/* ---------- AI, Studio, games, Roblox ---------- */

let settings = null;
let store = null;
let agents = null;

// Long jobs in the Chat (longJob.cjs): the screen stays on while any job runs, and the owner gets a notification
// when one ends (done, stopped, stuck, the time cap or an error).
function watchLongJobs(hub) {
  // The same news on the owner's phone when Settings → Notifications has an ntfy topic (phone.cjs).
  const phone = require("./phone.cjs").createPhone({ getSettings: () => settings?.get?.() });
  const chatTitle = (id) => {
    try {
      return hub.getChat(id).title || "Chat";
    } catch {
      return "Chat";
    }
  };
  const running = new Set();
  let blocker = null;
  const ENDED = { done: "is done", stopped: "was stopped", stuck: "got stuck and stopped", cap: "reached its time limit", error: "stopped on an error" };
  // The screen also stays on while any chat turn runs: Studio screenshots and play tests come back black
  // once the monitor sleeps.
  const turns = new Set();
  const sync = () => {
    const busy = running.size + turns.size > 0;
    if (busy && blocker === null) blocker = powerSaveBlocker.start("prevent-display-sleep");
    if (!busy && blocker !== null) {
      powerSaveBlocker.stop(blocker);
      blocker = null;
    }
  };
  hub.events.on("event", (ev) => {
    if (ev.kind === "error" && require("./claudeLogin.cjs").isAuthError(ev.message)) phone({ title: "RoMaker: Claude is signed out", body: `${chatTitle(ev.chatId)}: sign in again in RoMaker to go on.`, tags: "warning" });
    if (ev.kind === "cost-warning") phone({ title: "RoMaker: task cost warning", body: `${ev.title || chatTitle(ev.chatId)}: $${Math.round(ev.cost)} so far (your warning: $${ev.warnAt}).`, tags: "moneybag" });
    if (ev.kind === "turn-start") turns.add(ev.chatId);
    if (ev.kind === "done" || ev.kind === "error") turns.delete(ev.chatId);
    if (ev.kind !== "job") return sync();
    if (ev.job) running.add(ev.chatId);
    else running.delete(ev.chatId);
    sync();
    if (ev.ended && ev.ended !== "stopped" && Notification.isSupported()) {
      let title = "Chat";
      try {
        title = hub.getChat(ev.chatId).title || title;
      } catch {}
      new Notification({ title: "RoMaker: long job " + (ENDED[ev.ended] || "ended"), body: title + " (" + (ev.done ?? 0) + "/" + (ev.total ?? 0) + " steps)" }).show();
    }
    if (ev.ended && ev.ended !== "stopped") phone({ title: "RoMaker: long job " + (ENDED[ev.ended] || "ended"), body: `${chatTitle(ev.chatId)} (${ev.done ?? 0}/${ev.total ?? 0} steps)`, tags: ev.ended === "done" ? "white_check_mark" : "warning" });
  });
}
let studio = null;
let cloud = null;
let assetFetcher = null;
let thumbFetcher = null;

function broadcast(channel, payload) {
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send(channel, payload);
}

// Tools RoMaker itself may call in Studio (Claude sessions have their own access).
const STUDIO_TOOLS = new Set(["list_roblox_studios", "get_studio_state", "start_stop_play", "get_console_output", "screen_capture", "save_place", "video_capture"]);

function summarizeConsole(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .filter(Boolean);
  const errors = lines.filter((l) => /error|exception|stack begin|attempt to|is not a valid member/i.test(l) && !/warn/i.test(l.slice(0, 12)));
  const warnings = lines.filter((l) => /warn/i.test(l));
  return {
    lines: lines.length,
    errors: errors.length,
    warnings: warnings.length,
    errorLines: errors.slice(0, 20),
    tail: lines.slice(-80),
  };
}

async function runPlaytest({ studioId, seconds = 8, gameId = null }) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const studios = await studio.studios();
  const target = studios.find((s) => s.id === studioId) || studios[0];
  if (!target) throw new Error("Roblox Studio is not open, or its MCP connection is off.");
  const id = target.id;
  broadcast("playtest:progress", { stage: "starting" });
  await studio.call("start_stop_play", { is_start: true, studio_id: id }, 60000);
  const started = Date.now();
  let shot = null;
  try {
    await sleep(Math.max(2, Math.min(60, seconds)) * 1000 * 0.6);
    broadcast("playtest:progress", { stage: "capturing" });
    try {
      const cap = await studio.call("screen_capture", { capture_id: `RoMaker_${Date.now()}`, studio_id: id }, 30000);
      if (cap.images[0]) {
        const dir = store.playtestDir(gameId);
        fs.mkdirSync(dir, { recursive: true });
        shot = path.join(dir, `${Date.now()}.png`);
        fs.writeFileSync(shot, Buffer.from(cap.images[0].data, "base64"));
      }
    } catch {}
    await sleep(Math.max(0, seconds * 1000 - (Date.now() - started)));
  } finally {
    broadcast("playtest:progress", { stage: "stopping" });
    await studio.call("start_stop_play", { is_start: false, studio_id: id }, 60000).catch(() => {});
  }
  const out = await studio.call("get_console_output", { studio_id: id }, 30000);
  const summary = summarizeConsole(out.text);
  return store.addPlaytest({
    gameId,
    studio: target.name || id,
    seconds,
    errors: summary.errors,
    warnings: summary.warnings,
    errorLines: summary.errorLines,
    tail: summary.tail,
    screenshot: shot ? path.relative(ROOT, shot).split(path.sep).join("/") : null,
  });
}

let pollTimer = null;
async function pollStats() {
  const ids = [
    ...new Set(
      store
        .listGames()
        .map((g) => g.universeId)
        .filter((u) => /^\d+$/.test(String(u))),
    ),
  ];
  for (const u of ids) {
    try {
      const s = await publicStats(u);
      store.addStats(u, {
        playing: s.playing,
        visits: s.visits,
        favorites: s.favorites,
        upVotes: s.upVotes,
        downVotes: s.downVotes,
      });
      broadcast("stats:update", { universeId: u, stats: s });
    } catch {}
  }
}
function schedulePolling() {
  clearInterval(pollTimer);
  const secs = Math.max(30, Number(settings.get().analytics.pollSeconds) || 60);
  pollTimer = setInterval(pollStats, secs * 1000);
  pollStats();
}

function referenceList() {
  const dir = path.join(library.root, "references");
  const out = [];
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {}
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    try {
      const b = JSON.parse(fs.readFileSync(path.join(dir, e.name, "breakdown.json"), "utf8"));
      out.push({
        id: e.name,
        dir: `references/${e.name}`,
        video: b.video,
        createdAt: b.createdAt || 0,
        sheet: b.sheet,
        phases: (b.phases || []).length,
        events: (b.events || []).length,
      });
    } catch {}
  }
  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function registerCore() {
  settings = new Settings({
    dataDir: DATA,
    secretsPath: path.join(app.getPath("userData"), "secrets.json"),
  });
  store = new Store({ root: ROOT, dataDir: DATA });
  studio = new StudioLink();
  cloud = new OpenCloud({ getKey: () => settings.getSecret("openCloudKey") });
  agents = new AgentHub({
    root: ROOT,
    libraryRoot: library.root,
    vaultDir: VAULT_DIR,
    dataDir: DATA,
    settings,
    library,
    send: broadcast,
    // Big pictures attached to a chat are scaled down before Claude sees them.
    shrinkImage: require("./attachments.cjs").makeShrinker(require("electron").nativeImage),
  });
  // An agent recorded something in a game's memory: the Memory panel reloads.
  agents.onMemory = (id) => broadcast("memory:changed", { id });
  watchLongJobs(agents);
  // Backups once a day and the Claude login a day before it ends (backup.cjs, watchers.cjs).
  const BACKUP = require("./backup.cjs");
  const backupDir = () => settings.get()?.backup?.dir || path.join(DATA, "backups");
  const phoneNews = require("./phone.cjs").createPhone({ getSettings: () => settings.get() });
  require("./watchers.cjs").startWatchers({
    claudePath: agents.claude,
    tell: ({ title, body }) => {
      if (Notification.isSupported()) new Notification({ title, body }).show();
      phoneNews({ title, body, tags: "warning" });
      broadcast("app:notice", { title, body });
    },
    backup: () => {
      if (settings.get()?.backup?.auto === false || !BACKUP.due(backupDir())) return;
      BACKUP.backupNow({ root: ROOT, outDir: backupDir() }).catch((e) => console.error("Backup failed:", e.message));
    },
  });
  require("./studioWatch.cjs").startStudioWatch({
    listStudios: () => studio.studios(),
    isBusy: () => [...agents.procs.values()].some((e) => e.busy),
    noteRunning: (text) => agents.noteRunning(text),
    tell: ({ title, body }) => {
      if (Notification.isSupported()) new Notification({ title, body }).show();
      phoneNews({ title, body, tags: "warning" });
    },
  });
  ipcMain.handle("backup:now", () => BACKUP.backupNow({ root: ROOT, outDir: backupDir() }));
  ipcMain.handle("backup:last", () => ({ at: BACKUP.lastBackup(backupDir()), dir: backupDir() }));
  ipcMain.handle("settings:testPhone", () => phoneNews({ title: "RoMaker test", body: "Phone notifications work.", tags: "tada" }));
  // Chats saved in data/chats that already name a game move into that game's folder.
  try {
    agents.migrate();
  } catch (error) {
    console.error("Could not sort chats into games:", error.message);
  }

  ipcMain.handle("app:info", async () => ({
    claude: await agents.version(),
    claudePath: agents.claude,
    root: ROOT,
    library: library.root,
    modes: Object.fromEntries(Object.entries(MODES).map(([k, m]) => [k, m.label])),
  }));

  const keyFields = () => ({
    hasOpenCloudKey: settings.hasSecret("openCloudKey"),
    openCloudKeyState: settings.secretState("openCloudKey"),
  });
  ipcMain.handle("settings:get", () => ({ ...settings.get(), ...keyFields() }));
  ipcMain.handle("settings:set", (_e, patch) => {
    const next = settings.set(patch || {});
    if (patch?.analytics) schedulePolling();
    // The Critic's rules live in the system prompt: idle chats start anew on their next message (a busy one after its turn).
    if (patch?.ai?.critic || patch?.ai?.helperModel || patch?.ai?.autoSavePlace !== undefined || patch?.ai?.maxHelpers !== undefined || patch?.ui?.language !== undefined) agents.restartAll();
    return { ...next, ...keyFields() };
  });

  // Downloadable asset packs (welcome screen and Settings): list, install, cancel.
  const assetStore = require("./assetStore.cjs").createAssetStore({
    libraryRoot: library.root,
    vaultRoot: VAULT_DIR,
    dataDir: DATA,
    fetchFn: (url) => net.fetch(url),
    ...(process.env.ROMAKER_ASSETS_MANIFEST ? { manifestUrl: process.env.ROMAKER_ASSETS_MANIFEST } : {}),
    send: broadcast,
  });
  ipcMain.handle("assets:list", () => assetStore.list());
  ipcMain.handle("assets:install", async (_e, ids) => {
    const out = await assetStore.install(Array.isArray(ids) ? ids.map(String) : []);
    library.invalidate?.();
    for (const w of BrowserWindow.getAllWindows()) w.webContents.send("library:changed");
    return out;
  });
  ipcMain.handle("assets:cancel", () => assetStore.cancel());
  ipcMain.handle("app:pickFolder", async (e, { title, defaultPath } = {}) => {
    const res = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), {
      title: String(title || "Choose a folder"),
      defaultPath: defaultPath ? String(defaultPath) : undefined,
      properties: ["openDirectory", "createDirectory"],
    });
    return res.canceled ? null : res.filePaths[0];
  });
  ipcMain.handle("app:pickFile", async (e, { title, filters } = {}) => {
    const res = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), { title: String(title || "Choose a file"), properties: ["openFile"], filters: Array.isArray(filters) ? filters : undefined });
    return res.canceled ? null : res.filePaths[0];
  });
  require("./updater.cjs").createUpdater({ app, ipcMain, send: broadcast });
  ipcMain.handle("app:relaunch", () => {
    app.relaunch();
    app.exit(0);
  });
  ipcMain.handle("settings:setSecret", (_e, name, value) => {
    if (name !== "openCloudKey") throw new Error("Unknown secret");
    settings.setSecret(name, String(value || "").trim());
    store.log({
      type: "settings",
      text: value ? "Saved the Roblox Open Cloud key" : "Removed the Roblox Open Cloud key",
    });
    return settings.hasSecret(name);
  });

  ipcMain.handle("mcp:servers", () => {
    const enabled = settings.get().mcp.enabled;
    return discoverServers().map((s) => ({
      name: s.name,
      label: s.label,
      note: s.note,
      scope: s.scope,
      type: s.type,
      command: s.command,
      enabled: Boolean(enabled[s.name]),
      known: Boolean(KNOWN[s.name]),
    }));
  });

  ipcMain.handle("agent:list", (_e, mode, scope) => agents.listChats(mode, scope && typeof scope === "object" ? scope : undefined));
  ipcMain.handle("agent:move", (_e, id, gameId) => agents.moveChat(id, gameId || null));
  ipcMain.handle("agent:search", (_e, query) => searchChats({ root: agents.root, dataDir: agents.dataDir, query: String(query || ""), limit: 50 }));
  ipcMain.handle("agent:get", (_e, id) => agents.getChat(id));
  ipcMain.handle("agent:create", (_e, opts) => {
    const chat = agents.createChat(opts || {});
    store.log({
      type: "chat",
      text: `Started a ${MODES[chat.mode].label} chat`,
      gameId: chat.gameId,
    });
    return chat;
  });
  // While the agent works, a message waits for the end of its turn (agents.queueMessage); otherwise it goes now.
  ipcMain.handle("agent:send", (_e, id, text, images, opts) => agents.queueMessage(id, String(text || ""), Array.isArray(images) ? images : [], { voice: Boolean(opts?.voice) }));
  ipcMain.handle("agent:stop", (_e, id) => agents.stop(id));
  // The CLI's login ran out: a console with `claude auth login` (the owner signs in), and fresh processes afterwards.
  ipcMain.handle("agent:signIn", () => {
    require("./claudeLogin.cjs").openLogin(agents.claude);
    agents.restartAll();
    return true;
  });
  ipcMain.handle("agent:fresh", (_e, id) => agents.startFresh(id));
  ipcMain.handle("agent:rename", (_e, id, title) => agents.renameChat(id, title));
  ipcMain.handle("agent:options", (_e, id, opts) => agents.setChatOptions(id, { model: opts?.model ?? undefined, effort: opts?.effort ?? undefined }));
  ipcMain.handle("agent:delete", (_e, id) => agents.deleteChat(id));
  // A file or skill the agent used, for the chat's preview (only inside RoMaker's folders).
  ipcMain.handle("agent:peek", (_e, what) => agents.peekFile(what && typeof what === "object" ? { path: what.path ? String(what.path) : undefined, skill: what.skill ? String(what.skill) : undefined } : {}));

  ipcMain.handle("studio:list", () => studio.studios());
  ipcMain.handle("studio:call", async (_e, tool, args) => {
    if (!STUDIO_TOOLS.has(tool)) throw new Error(`RoMaker does not call ${tool} directly`);
    const r = await studio.call(tool, args || {}, 60000);
    return {
      text: r.text,
      json: r.json,
      images: r.images.map((i) => `data:${i.mimeType};base64,${i.data}`),
    };
  });

  // The animator: animation files in the library, and "Insert into Studio".
  const { createAnimations } = require("./animations.cjs");
  const animations = createAnimations({ library, studio, root: ROOT });
  ipcMain.handle("anim:list", (_e, gameId) => animations.list(gameId && store.hasGame(gameId) ? gameId : null));
  ipcMain.handle("anim:read", (_e, rel) => animations.read(rel));
  ipcMain.handle("anim:move", (_e, rel, gameId) => {
    const out = animations.move(rel, gameId || null);
    if (out.rel !== rel) agents.retargetReference(rel, out.rel, gameId || null);
    return out;
  });
  ipcMain.handle("anim:copy", (_e, rel, gameId) => animations.copy(rel, gameId || null));
  ipcMain.handle("anim:write", (_e, rel, text) => animations.write(rel, text));
  ipcMain.handle("anim:toStudio", (_e, payload) => animations.toStudio(payload));
  ipcMain.handle("anim:writeSheet", (_e, rel, bytes, report) => animations.writeSheet(rel, bytes, report));
  // The VFX page: effect files per game, starters, frame sheets for Claude, Send to Studio.
  const { createVfx } = require("./vfx.cjs");
  const vfx = createVfx({ library, studio, root: ROOT });
  ipcMain.handle("vfx:list", (_e, gameId) => vfx.list(gameId && store.hasGame(gameId) ? gameId : null));
  ipcMain.handle("vfx:read", (_e, rel) => vfx.read(rel));
  ipcMain.handle("vfx:write", (_e, rel, text) => vfx.write(rel, text));
  ipcMain.handle("vfx:writeSheet", (_e, rel, bytes, report) => vfx.writeSheet(rel, bytes, report));
  ipcMain.handle("vfx:toStudio", (_e, payload) => vfx.toStudio(payload));
  // The agent team (library/team/<id>.md): pages and the owner's reviews, written back as lessons.
  const { createTeam } = require("./team.cjs");
  const team = createTeam({ libraryRoot: library.root });
  ipcMain.handle("team:list", () => team.list());
  ipcMain.handle("team:read", (_e, id) => team.read(String(id || "")));
  ipcMain.handle("team:review", (_e, id, review) => team.addReview(String(id || ""), review || {}));
  ipcMain.handle("team:lessons", (_e, id) => team.lessons(String(id || "")));
  ipcMain.handle("team:setLesson", (_e, id, index, on) => team.setLesson(String(id || ""), Number(index), Boolean(on)));
  ipcMain.handle("windows:openAnimator", () => openAnimatorWindow());
  ipcMain.handle("windows:animatorOpen", () => Boolean(animWin && !animWin.isDestroyed()));

  // Games as projects: the active game (settings.activeGameId) decides what every page shows
  // and where new chats, animations and playtests are saved.
  const gamesChanged = () => broadcast("games:changed", {});

  // The one-prompt run (Director page): phases run by the agent team, each scored by the Critic.
  const { createRunner } = require("./pipelineRunner.cjs");
  // Overnight runs: Studio over MCP (console, screenshots, saving RoMaker's own place when allowed), the
  // Studio window restored without focus for visual phases, and notifications when a run ends or waits.
  const { createStudioWindow } = require("./studioWindow.cjs");
  const { createNotifier } = require("./notify.cjs");
  const runner = createRunner({ hub: agents, store, root: ROOT, send: broadcast, onGame: gamesChanged, studio, window: createStudioWindow(), notify: createNotifier() });
  // The owner's optional cost warning (Settings › Claude): one notification per task, the work goes on.
  const costNotify = createNotifier();
  agents.events.on("event", (e) => {
    if (e.kind === "cost-warning") costNotify({ title: `A task passed $${e.warnAt}`, body: `${e.title || "A chat"} has cost $${Number(e.cost).toFixed(2)} so far. It keeps working; stop it in the chat if you want.` });
  });
  const gameArg = (id) => {
    if (!store.hasGame(id)) throw new Error("Pick a game first.");
    return id;
  };
  ipcMain.handle("pipeline:get", (_e, gameId) => (store.hasGame(gameId) ? runner.get(gameId) : null));
  ipcMain.handle("pipeline:start", (_e, gameId, opts) => runner.start(gameArg(gameId), { prompt: opts?.prompt ? String(opts.prompt) : undefined, stopAt: opts?.stopAt }));
  ipcMain.handle("pipeline:approve", (_e, gameId) => runner.approve(gameArg(gameId)));
  ipcMain.handle("pipeline:stop", (_e, gameId) => runner.stop(gameArg(gameId)));
  ipcMain.handle("pipeline:rerun", (_e, gameId, phaseId) => runner.rerun(gameArg(gameId), String(phaseId || "")));
  ipcMain.handle("pipeline:busy", (_e, gameId) => runner.busy(gameId));
  // Bake overnight (roadmap 80): autopilot + budget + resume + notifications + morning report.
  ipcMain.handle("pipeline:bake", (_e, gameId, opts) => runner.start(gameArg(gameId), { prompt: opts?.prompt ? String(opts.prompt) : undefined, bake: opts?.bake || {} }));
  ipcMain.handle("pipeline:setBake", (_e, gameId, bake) => runner.setBake(gameArg(gameId), bake || {}));
  ipcMain.handle("pipeline:report", (_e, gameId) => (store.hasGame(gameId) ? runner.report(gameId) : null));
  ipcMain.handle("pipeline:options", (_e, gameId) => runner.options(gameArg(gameId)));
  ipcMain.handle("pipeline:setOptions", (_e, gameId, patch) => runner.setOptions(gameArg(gameId), { savePlace: patch?.savePlace === true }));
  // Runs cut off by a crash with resume on go on by themselves shortly after start.
  setTimeout(() => {
    try {
      runner.resumeAll(store.listGames().map((g) => g.id));
    } catch {}
  }, 8000);

  // The Doctor (roadmap 62) checks what a run needs; the Overview reads the run, the report and what waits for the owner.
  const doctor = require("./doctor.cjs").register({ ipcMain, send: broadcast, store, dataDir: DATA, studio, settings, discoverServers, StdioClient: require("./mcp.cjs").StdioClient, claudePath: agents.claude, root: ROOT });
  require("./overview.cjs").register({ ipcMain, gamesDir: store.gamesDir, doctorLast: doctor.last });
  ipcMain.handle("games:list", () => store.listGames());
  ipcMain.handle("games:save", (_e, game) => {
    const g = store.saveGame(game || {});
    gamesChanged();
    return g;
  });
  ipcMain.handle("games:delete", (_e, id) => {
    agents.forgetGame(id);
    const out = store.removeGame(id);
    if (settings.get().activeGameId === id) {
      settings.set({ activeGameId: null });
      broadcast("games:active", { id: null });
    }
    gamesChanged();
    return out;
  });
  // Game icons: the window decodes the picture (PNG, JPEG, WebP, GIF, BMP) and squares it
  // (src/lib/iconImage.js); main only reads the chosen file and saves the finished PNG.
  ipcMain.handle("games:readPicture", (_e, filePath) => {
    const file = String(filePath || "");
    if (!/\.(png|jpe?g|webp|gif|bmp)$/i.test(file)) throw new Error("Pick a PNG, JPEG, WebP, GIF or BMP picture.");
    if (fs.statSync(file).size > 25 * 1024 * 1024) throw new Error("That picture is too large (over 25 MB).");
    return fs.readFileSync(file);
  });
  ipcMain.handle("games:setIconPng", (_e, id, bytes) => {
    if (!store.hasGame(id)) throw new Error("That game does not exist.");
    const png = Buffer.from(bytes || []);
    if (png.length > 5 * 1024 * 1024 || png.toString("hex", 0, 8) !== "89504e470d0a1a0a") throw new Error("The icon must be a PNG picture.");
    const g = store.setIconImage(id, png);
    gamesChanged();
    return g;
  });
  ipcMain.handle("games:getActive", () => store.activeGame(settings));
  ipcMain.handle("games:setActive", (_e, id) => {
    const next = id && store.hasGame(id) ? id : null;
    settings.set({ activeGameId: next });
    broadcast("games:active", { id: next });
    return next;
  });
  // The Knowledge page: the atlas, the skills, the vault and which skills agents really opened.
  const knowledge = require("./knowledge.cjs");
  ipcMain.handle("knowledge:map", () => knowledge.knowledgeMap({ root: ROOT, libraryRoot: library.root || path.join(ROOT, "library"), vaultDir: agents?.vaultDir, dataDir: DATA }));
  // Opens a vault workshop folder (or the vault) in Explorer; only folders inside the vault.
  ipcMain.handle("knowledge:openVault", (_e, rel) => {
    const base = agents?.vaultDir;
    if (!base) return false;
    const target = path.resolve(base, String(rel || "."));
    if (target !== path.resolve(base) && !target.startsWith(path.resolve(base) + path.sep)) return false;
    return shell.openPath(target);
  });
  // A game's memory (redesign piece 2): what the owner told us about this game, shown and edited in Games.
  const memory = require("./memory.cjs");
  ipcMain.handle("memory:get", (_e, id) => (isGameId(id) && store.hasGame(id) ? memory.readMemory(ROOT, id) : { owner: [], calls: [], version: 0 }));
  ipcMain.handle("memory:save", (_e, id, lists) => {
    if (!isGameId(id) || !store.hasGame(id)) throw new Error("That game does not exist.");
    const out = memory.saveMemory(ROOT, id, lists || {});
    broadcast("memory:changed", { id });
    return out;
  });
  ipcMain.handle("activity:list", (_e, limit) => store.activity(limit));
  ipcMain.handle("activity:log", (_e, entry) => store.log({ type: "note", ...(entry || {}) }));

  ipcMain.handle("playtest:list", (_e, gameId) => store.playtests(100, gameId || null));
  ipcMain.handle("playtest:run", (_e, opts) => runPlaytest(opts || {}));
  // Snapshots of the place on disk (snapshots.cjs): the Games page lists them and restores one on the owner's click.
  const SNAP = require("./snapshots.cjs");
  const snapBase = (gameId) => (gameId && store.hasGame(gameId) ? gameDir(ROOT, gameId) : DATA);
  ipcMain.handle("snapshots:list", (_e, gameId) => {
    const all = SNAP.listSnapshots(snapBase(gameId));
    return all.map((x, i) => ({ id: x.id, label: x.label, at: x.at, sizes: x.sizes, place: x.place, extra: i >= SNAP.KEEP }));
  });
  ipcMain.handle("snapshots:restore", async (_e, { gameId, id, studioId } = {}) => {
    const studios = await studio.studios();
    const s = studioId ? studios.find((x) => x.id === studioId) : studios.length === 1 ? studios[0] : null;
    if (!s) throw new Error(studios.length ? "Several Studios are open. Close the others or pick one." : "Roblox Studio is not open, or its MCP connection is off.");
    const call = async (code) => String((await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Edit", code }, 120000))?.text || "");
    return SNAP.restoreWithBackup({ call, base: snapBase(gameId), id, place: s.name || s.id });
  });

  // UI kits (uiKits.cjs): the UI page's gallery, and "Use" installs a kit into the open Studio.
  const UK = require("./uiKits.cjs");
  const kitLib = () => library.root || path.join(ROOT, "library");
  // Never guess between several open places: with more than one in Edit mode the page must name the Studio.
  const editStudios = async () => (await studio.studios().catch(() => [])).filter((x) => x.mode === "Edit");
  const editStudio = async (studioId) => {
    const list = await editStudios();
    if (studioId) {
      const s = list.find((x) => x.id === studioId);
      if (!s) throw new Error("That Studio is not open in Edit mode any more. Pick it again.");
      return s;
    }
    if (list.length === 1) return list[0];
    throw new Error(list.length ? "Several places are open in Studio: pick the one to change." : "Open your place in Roblox Studio first (Edit mode, MCP plugin on).");
  };
  ipcMain.handle("uiKits:studios", async () => (await editStudios()).map((s) => ({ id: s.id, name: s.name || s.file || s.id })));
  const luauEdit = (s) => async (code) => String((await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Edit", code }, 120000))?.text || "");
  // area: "ui-kits" (default), "systems" (library/imports/systems) or "maps" (library/maps): same gallery and installer.
  ipcMain.handle("uiKits:list", (_e, area = "ui-kits") =>
    UK.listKits(kitLib(), area).map((k) => {
      const dir = path.join(kitLib(), ...k.base.split("/"), k.slug);
      const read = (f) => {
        try {
          return fs.readFileSync(path.join(dir, f), "utf8");
        } catch {
          return "";
        }
      };
      return { ...k, analysis: read("analysis.md"), verify: read(path.join("shots", "verify.txt")) };
    })
  );
  ipcMain.handle("uiKits:install", async (_e, { slug, texts, colors, renames, studioId, area = "ui-kits" } = {}) => {
    const s = await editStudio(studioId);
    const res = await UK.installKit({ call: luauEdit(s), libraryRoot: kitLib(), slug, contentDir: UK.contentFolder(), area });
    let custom = "";
    const has = (o) => o && Object.keys(o).length > 0;
    if (has(texts) || has(colors) || has(renames)) custom = (await luauEdit(s)(UK.customizeLuau(slug, { texts: texts || {}, colors: colors || {}, renames: renames || {} }))).trim();
    return { studio: s.name || s.id, head: res.head, placed: res.placed, fixed: res.fixed, missing: res.missing, custom };
  });
  ipcMain.handle("uiKits:uninstall", async (_e, slug, studioId) => {
    const s = await editStudio(studioId);
    return (await luauEdit(s)(UK.uninstallLuau(String(slug)))).trim();
  });

  // The upload queue (uploadQueue.cjs): straight to Open Cloud with the key, or through Studio without one.
  const { UploadQueue, keyInvoke } = require("./uploadQueue.cjs");
  const uploads = new UploadQueue({ file: path.join(DATA, "upload-queue.json") });
  const oneStudio = async () => {
    const list = await studio.studios().catch(() => []);
    return list.length === 1 ? list[0] : list.find((s) => s.mode === "Edit") || null;
  };
  // Who owns the new assets: settings.roblox.creatorUserId, else the user signed in to Studio (then remembered).
  const creatorFor = async () => {
    const saved = settings.get().roblox?.creatorUserId;
    if (saved) return { userId: String(saved) };
    const s = await oneStudio();
    if (!s) throw new Error("RoMaker needs your Roblox user id once: open Roblox Studio (signed in) and press Upload all again.");
    const r = await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Edit", code: 'return game:GetService("StudioService"):GetUserId()' }, 30000);
    const id = (String(r?.text || "").match(/\d{3,}/) || [])[0];
    if (!id) throw new Error("Could not read your Roblox user id from Studio.");
    settings.set({ roblox: { creatorUserId: id } });
    return { userId: id };
  };
  let uploading = null;
  const runUploads = () => {
    if (uploading) return uploading;
    uploading = (async () => {
      const creator = await creatorFor();
      let invoke;
      if (settings.secretState("openCloudKey") === "ok") invoke = keyInvoke(() => settings.getSecret("openCloudKey"));
      else {
        const s = await oneStudio();
        if (!s) throw new Error("No readable Open Cloud key and no Roblox Studio open: paste the key in Settings, or open Studio.");
        invoke = (a) => studio.call("open_cloud_invoke", { studio_id: s.id, ...a }, 120000);
      }
      return uploads.run({ invoke, creator, onChange: (items) => broadcast("uploads:changed", items) });
    })().finally(() => {
      uploading = null;
    });
    return uploading;
  };
  ipcMain.handle("uploads:list", () => ({ items: uploads.list(), running: !!uploading, key: settings.secretState("openCloudKey") }));
  ipcMain.handle("uploads:add", (_e, files) => {
    const r = uploads.add(files);
    broadcast("uploads:changed", r.items);
    return r;
  });
  ipcMain.handle("uploads:remove", (_e, id) => {
    const items = uploads.remove(id);
    broadcast("uploads:changed", items);
    return items;
  });
  ipcMain.handle("uploads:clearDone", () => {
    const items = uploads.clearDone();
    broadcast("uploads:changed", items);
    return items;
  });
  ipcMain.handle("uploads:run", () => runUploads());
  // At start: what waits goes up by itself once the key works and the owner is known (no Studio needed).
  setTimeout(() => {
    if (settings.secretState("openCloudKey") !== "ok" || !settings.get().roblox?.creatorUserId) return;
    if (!uploads.list().some((i) => i.status === "waiting")) return;
    runUploads().catch(() => {});
  }, 15000);

  ipcMain.handle("cloud:verify", async (_e, universeId) => {
    const u = await cloud.universe(universeId);
    return {
      name: u.displayName || u.name || null,
      visibility: u.visibility || null,
    };
  });
  ipcMain.handle("cloud:publish", async (_e, { gameId, versionType = "Published" }) => {
    const game = store.getGame(gameId);
    if (!game.universeId || !game.placeId) throw new Error("Set the game's Universe ID and Place ID first.");
    if (!game.placeFile) throw new Error("Choose the game's place file (.rbxl) first.");
    const file = path.isAbsolute(game.placeFile) ? game.placeFile : path.join(ROOT, game.placeFile);
    const res = await cloud.publish({
      universeId: game.universeId,
      placeId: game.placeId,
      file,
      versionType,
    });
    store.log({
      type: "publish",
      text: `${versionType === "Published" ? "Published" : "Saved"} ${game.name} as version ${res.versionNumber ?? "?"}`,
      gameId,
    });
    store.saveGame({
      id: gameId,
      lastPublish: {
        at: Date.now(),
        version: res.versionNumber,
        type: versionType,
      },
    });
    return res;
  });
  ipcMain.handle("stats:public", async (_e, universeId) => publicStats(universeId));
  ipcMain.handle("stats:history", (_e, universeId) => store.stats(universeId));
  ipcMain.handle("stats:universeForPlace", (_e, placeId) => universeForPlace(placeId));
  ipcMain.handle("stats:icon", (_e, universeId) => gameIcon(universeId));

  ipcMain.handle("dialog:open", async (e, { title, filters, folder } = {}) => {
    const res = await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender), {
      title,
      filters,
      properties: [folder ? "openDirectory" : "openFile"],
    });
    return res.canceled ? null : res.filePaths[0];
  });
  ipcMain.handle("shell:reveal", (_e, rel) => shell.showItemInFolder(path.isAbsolute(rel) ? rel : path.join(ROOT, rel)));

  ipcMain.handle("reference:list", () => referenceList());
  ipcMain.handle("reference:analyze", async (_e, videoPath) => {
    let analyze;
    try {
      ({ analyzeVideo: analyze } = require("./breakdown/analyze.cjs"));
    } catch {
      throw new Error("The video breakdown tool is not installed yet.");
    }
    if (!fs.existsSync(videoPath)) throw new Error("That video file does not exist.");
    const slug = path
      .basename(videoPath, path.extname(videoPath))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    let id = slug || "video";
    for (let n = 2; fs.existsSync(path.join(library.root, "references", id)); n++) id = `${slug}-${n}`;
    const outDir = path.join(library.root, "references", id);
    const result = await analyze(videoPath, {
      outDir,
      onProgress: (p) => broadcast("reference:progress", { id, ...p }),
    });
    store.log({
      type: "reference",
      text: `Broke down ${path.basename(videoPath)}`,
    });
    return { id, dir: `references/${id}`, breakdown: result };
  });
  // The reference picture library (library/ref-images): every picture from chats, games and packs.
  const refPics = () => new (require("./refImages.cjs").RefLibrary)(path.join(library.root, "ref-images"));
  const picOut = (e) => ({ ...e, rel: `ref-images/${e.file}` });
  ipcMain.handle("refimages:find", (_e, q = {}) => refPics().find({ query: q.query || "", tags: q.tags || [], limit: Math.min(600, q.limit || 300), includeHidden: Boolean(q.includeHidden) }).map(picOut));
  ipcMain.handle("refimages:tags", () => refPics().tagCounts().slice(0, 60));
  ipcMain.handle("refimages:update", (_e, id, patch = {}) => picOut(refPics().update(String(id), { tags: patch.tags, note: patch.note, hidden: patch.hidden })));
  ipcMain.handle("refimages:add", (_e, files = [], tags = []) => {
    const lib = refPics();
    const out = [];
    for (const f of [].concat(files).filter(Boolean)) {
      try {
        out.push(picOut(lib.add(String(f), { tags, source: "owner" })));
      } catch {}
    }
    return out;
  });

  ipcMain.handle("reference:get", (_e, id) => {
    if (!/^[a-z0-9-]+$/i.test(id)) throw new Error("Bad reference id");
    return JSON.parse(fs.readFileSync(path.join(library.root, "references", id, "breakdown.json"), "utf8"));
  });

  // Meshes and textures stored on Roblox, for the 3D preview; every download is kept in
  // library/.romaker/assets. Meshes come through an open Roblox Studio, which may load
  // any mesh (studioMeshes.cjs), else through the Open Cloud key, which only reads its
  // owner's own assets. Textures only through the key; without it the window uses
  // Roblox's public picture of the image (roblox:fetchThumb) instead.
  let studioMeshes = null;
  const assetSources = () => {
    if (!assetFetcher) {
      const { createAssetFetcher, AssetError } = require("./robloxAssets.cjs");
      const { createStudioCache } = require("./studioCache.cjs");
      const { createStudioMeshSource } = require("./studioMeshes.cjs");
      const getApiKey = () => {
        const key = settings.getSecret("openCloudKey");
        if (!key && settings.hasSecret("openCloudKey"))
          throw new AssetError("NO_KEY", "The saved Open Cloud key can no longer be read on this computer; paste it again in Settings");
        return key;
      };
      const assetsDir = path.join(library.root, ".romaker", "assets");
      assetFetcher = createAssetFetcher({ getApiKey, cacheDir: assetsDir });
      const cache = createStudioCache({
        indexFile: path.join(library.root, ".romaker", "studio-mesh-index.json"),
      });
      studioMeshes = createStudioMeshSource({
        studio,
        cache,
        saveDir: assetsDir,
      });
    }
    return { assetFetcher, studioMeshes };
  };
  const fetchRobloxAsset = async (assetId, kind) => {
    const sources = assetSources();
    const file = sources.assetFetcher.cachePath(assetId);
    if (kind !== "mesh" || (file && fs.existsSync(file))) return sources.assetFetcher.fetchAsset(assetId);
    try {
      return await sources.studioMeshes.fetchMesh(assetId);
    } catch (error) {
      // The key can still fetch the owner's own private meshes.
      if (settings.secretState("openCloudKey") !== "ok") throw error;
      try {
        return await sources.assetFetcher.fetchAsset(assetId);
      } catch {
        throw error;
      }
    }
  };
  ipcMain.handle("roblox:fetchAsset", async (_e, assetId, kind) => {
    try {
      return new Uint8Array(await fetchRobloxAsset(String(assetId), kind === "mesh" ? "mesh" : "image"));
    } catch (e) {
      // Returned, not thrown: a thrown error is printed to the log for every mesh (hundreds of "NO_KEY" lines when no
      // Open Cloud key is set). preload.cjs turns it back into an error for the viewer.
      return { error: `${e.code || "NETWORK"}: ${e.message}` };
    }
  });
  // Where meshes can come from now: {studio: a Studio is open, key: "none" | "ok" | "unreadable"}.
  ipcMain.handle("roblox:meshSource", async () => ({
    studio: await assetSources().studioMeshes.ready(),
    key: settings.secretState("openCloudKey"),
  }));

  // Roblox's public preview pictures (no key needed): meshes as flat pictures while they
  // cannot be loaded, and textures (an image asset's picture is the image, at most 700 px).
  ipcMain.handle("roblox:fetchThumb", async (_e, assetId, size) => {
    if (!thumbFetcher) {
      const { createThumbFetcher } = require("./robloxThumbs.cjs");
      thumbFetcher = createThumbFetcher({
        cacheDir: path.join(library.root, ".romaker", "previews"),
      });
    }
    try {
      return new Uint8Array(await thumbFetcher.fetchThumb(String(assetId), size === 700 ? 700 : 420));
    } catch (e) {
      return { error: `${e.code || "NETWORK"}: ${e.message}` };
    }
  });

  // The library loading screen (src/lib/preload.js): which meshes are not on disk yet,
  // and loading them through Studio behind every mesh a card on screen asks for.
  const meshIdList = (ids) => [...new Set((Array.isArray(ids) ? ids : []).map(String).filter((id) => /^\d{1,20}$/.test(id)))];
  ipcMain.handle("roblox:meshesToLoad", (_e, ids) => {
    const { assetFetcher: fetcher } = assetSources();
    return meshIdList(ids).filter((id) => !fs.existsSync(fetcher.cachePath(id)));
  });
  ipcMain.handle("roblox:prefetchMeshes", async (_e, ids) => {
    const sources = assetSources();
    const out = { loaded: 0, failed: 0, codes: {} };
    await Promise.all(
      meshIdList(ids).map((id) =>
        fs.existsSync(sources.assetFetcher.cachePath(id))
          ? out.loaded++
          : sources.studioMeshes.fetchMesh(id, { background: true }).then(
              () => out.loaded++,
              (e) => {
                out.failed++;
                out.codes[e?.code || "NETWORK"] = (out.codes[e?.code || "NETWORK"] || 0) + 1;
              },
            ),
      ),
    );
    return out;
  });

  schedulePolling();
}

let win = null;

// The animator in a window of its own (big, maximised, can go to a second screen).
let animWin = null;
function openAnimatorWindow() {
  if (animWin && !animWin.isDestroyed()) {
    if (animWin.isMinimized()) animWin.restore();
    animWin.focus();
    return true;
  }
  animWin = new BrowserWindow({
    title: `${NAME} · Animate`,
    width: 1600,
    height: 1000,
    minWidth: 900,
    minHeight: 600,
    show: false,
    backgroundColor: BG,
    icon: fs.existsSync(ICON) ? ICON : undefined,
    titleBarStyle: "hidden",
    titleBarOverlay: { color: "rgba(0, 0, 0, 0)", symbolColor: "#b3b9c3", height: 44 },
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  animWin.once("ready-to-show", () => {
    animWin.maximize();
    animWin.show();
  });
  animWin.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  animWin.webContents.on("will-navigate", (event, url) => {
    const allowed = DEV_URL ? url.startsWith(DEV_URL) : url.startsWith("file://");
    if (!allowed) event.preventDefault();
  });
  if (DEV_URL) animWin.loadURL(`${DEV_URL}?solo=animate#animate`);
  else animWin.loadFile(path.join(__dirname, "..", "dist", "index.html"), { query: { solo: "animate" }, hash: "animate" });
  const tell = (open) => {
    for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send("windows:animator", { open });
  };
  animWin.on("closed", () => {
    animWin = null;
    tell(false);
  });
  tell(true);
  return true;
}

function createWindow() {
  nativeTheme.themeSource = "dark";
  Menu.setApplicationMenu(null);

  win = new BrowserWindow({
    title: NAME,
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: BG,
    icon: fs.existsSync(ICON) ? ICON : undefined,
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: "rgba(0, 0, 0, 0)",
      symbolColor: "#b3b9c3",
      height: 44,
    },
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Shots and frames: animations must run although the window is not in front.
      ...(shotPath || framesPath ? { backgroundThrottling: false } : {}),
    },
  });

  win.once("ready-to-show", () => {
    if (!shotPath && !framesPath) return win.show();
    // A window never shown draws nothing (blank shots, "VizSentEmptyBitmap", animations stuck at their start):
    // show it off screen without focus, so the owner sees nothing and the page renders for real.
    win.setPosition(-20000, -20000);
    win.showInactive();
  });

  // Links to the web open in the normal browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    const allowed = DEV_URL ? url.startsWith(DEV_URL) : url.startsWith("file://");
    if (!allowed) event.preventDefault();
  });

  const hash = startPage ? `#${startPage}` : "";
  if (DEV_URL) {
    win.loadURL(DEV_URL + hash);
  } else {
    const index = path.join(__dirname, "..", "dist", "index.html");
    if (!fs.existsSync(index)) {
      console.error("dist/index.html is missing. Run `npm run build` first.");
      app.quit();
      return;
    }
    win.loadFile(index, startPage ? { hash: startPage } : undefined);
  }

  if (execPath) {
    win.webContents.once("did-finish-load", () => {
      setTimeout(() => {
        win.webContents
          .executeJavaScript(fs.readFileSync(execPath, "utf8"))
          .then((result) => result !== undefined && console.log("exec:", JSON.stringify(result)))
          .catch((error) => console.error("exec failed:", error.message))
          .then(async () => {
            if (!framesPath || !win) return;
            fs.mkdirSync(framesPath, { recursive: true });
            let i = 0;
            for (; win; i++) {
              const url = await win.webContents.executeJavaScript(`window.__romakerFrame ? window.__romakerFrame(${i}) : null`).catch(() => null);
              if (typeof url !== "string" || !url.startsWith("data:image/png;base64,")) break;
              fs.writeFileSync(path.join(framesPath, `f${String(i).padStart(4, "0")}.png`), Buffer.from(url.slice(22), "base64"));
            }
            console.log(`Saved ${i} frames to ${framesPath}`);
          })
          .finally(async () => {
            // --exec-quit: take the shot (if asked) and quit as soon as the script is done.
            if (!process.argv.includes("--exec-quit") || !win) return;
            if (shotPath) {
              const image = await win.webContents.capturePage();
              fs.mkdirSync(path.dirname(shotPath), { recursive: true });
              fs.writeFileSync(shotPath, image.toPNG());
              console.log(`Saved ${shotPath}`);
            }
            app.quit();
          });
      }, 1500);
    });
  }

  // With --exec the shot is taken after the script (above); a second timer here quit the app mid-script.
  if (shotPath && !execPath) {
    win.webContents.once("did-finish-load", () => {
      setTimeout(async () => {
        const image = await win.webContents.capturePage();
        fs.mkdirSync(path.dirname(shotPath), { recursive: true });
        fs.writeFileSync(shotPath, image.toPNG());
        console.log(`Saved ${shotPath}`);
        app.quit();
      }, shotDelay);
    });
  }

  win.on("closed", () => {
    win = null;
  });
}

app.on("second-instance", () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  library.ensure();
  serveLibrary();
  registerIpc();
  registerCore();
  watchLibrary();
  watchGames();
  createWindow();
});

app.on("before-quit", () => {
  agents?.stopAll();
  studio?.stop();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
