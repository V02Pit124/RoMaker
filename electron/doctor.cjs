// The Doctor (roadmap 62): one button checks everything a game run needs and says what to fix.
// The checks are pure functions (tested in doctor.test.cjs): each turns what a probe saw into
// { id, label, status: "pass" | "warn" | "fail" | "skip", detail, fix, owner? }. owner = only the owner can fix it
// (a click in Studio, a game setting), so the Overview lists it under "Waiting for you".
// The live probes below are thin wrappers over the app's own helpers (mcp.cjs StudioLink and StdioClient,
// the Claude CLI that agent.cjs found, settings.secretState). Studio calls are read-only.
const fs = require("node:fs");
const path = require("node:path");
const { execFile } = require("node:child_process");

const ORDER = ["studio", "place", "eclipse", "moon", "avatar", "blender", "claude", "python", "node", "disk", "keys"];
const LABELS = {
  studio: "Roblox Studio MCP",
  place: "The game's place",
  eclipse: "Eclipse Animator plugin",
  moon: "Moon Animator plugin",
  avatar: "R15 avatar setting",
  blender: "Blender add-on",
  claude: "Claude CLI",
  python: "Python",
  node: "Node.js",
  disk: "Free disk space",
  keys: "Keys",
};
const RANK = { pass: 0, skip: 0, warn: 1, fail: 2 };
const PLUGINS_DIR = "%LOCALAPPDATA%\\Roblox\\Plugins";

const short = (v, n = 200) => {
  const s = String(v?.message || v || "").replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};
const result = (id, status, detail, fix = "", extra = {}) => ({ id, label: LABELS[id], status, detail, fix, ...extra });

/* ---------- Roblox Studio ---------- */

function checkStudioMcp({ configured, enabled, studios, error } = {}) {
  if (!configured) return result("studio", "fail", "Studio's MCP server is not set up in Claude Code.", "In Studio, open the Assistant settings and switch MCP on, then run the Doctor again.");
  if (!enabled) return result("studio", "fail", "Roblox Studio is switched off for RoMaker's agents.", "Switch Roblox Studio on in Settings › MCP servers.");
  if (error) return result("studio", "fail", `Studio's MCP server did not answer: ${short(error)}`, "Restart Roblox Studio, open your place, then run the Doctor again.");
  const list = studios || [];
  if (!list.length) return result("studio", "fail", "No Roblox Studio is open.", "Open your game's place in Roblox Studio.");
  const names = list.map(studioName).join(", ");
  return result("studio", "pass", list.length === 1 ? `Connected to ${names}.` : `${list.length} Studios connected: ${names}.`);
}

function studioName(s) {
  return s?.name || (s?.file ? baseName(s.file) : "") || (s?.placeId ? `place ${s.placeId}` : "") || s?.id || "Studio";
}

function baseName(p) {
  return String(p || "")
    .split(/[\\/]/)
    .pop()
    .toLowerCase();
}

/** Does this open Studio hold the game's place? */
function holdsGame(s, game) {
  if (!game) return false;
  if (String(game.placeId || "").trim() && String(s.placeId || "") === String(game.placeId).trim()) return true;
  if (String(game.placeFile || "").trim() && s.file && baseName(s.file) === baseName(game.placeFile)) return true;
  return false;
}

/** The Studio a run would use: the one with the game's place, else one in Edit mode, else the first. */
function pickStudio(studios, game) {
  const list = studios || [];
  return list.find((s) => holdsGame(s, game)) || list.find((s) => /edit/i.test(String(s.mode || ""))) || list[0] || null;
}

function checkStudioPlace({ game, studios } = {}) {
  const list = studios || [];
  if (!game) return result("place", "warn", "No game is picked, so there is no place to compare.", "Pick a game in the menu, then run the Doctor again.");
  if (!list.length) return result("place", "skip", "Needs Roblox Studio.");
  const linked = String(game.placeId || "").trim() || String(game.placeFile || "").trim();
  if (!linked) {
    return result("place", "warn", `${game.name} has no place linked yet. Studio shows ${list.map(studioName).join(", ")}.`, "Add the Place ID or the place file to the game in Games, so the team works in the right Studio.");
  }
  const match = list.find((s) => holdsGame(s, game));
  const want = String(game.placeId || "").trim() ? `place ${game.placeId}` : baseName(game.placeFile);
  if (!match) {
    return result("place", "fail", `Studio has ${list.map(studioName).join(", ")} open, but ${game.name} is ${want}.`, `Open ${game.name}'s place in Studio${list.length > 1 ? " and close the others" : ""}.`);
  }
  if (!/edit/i.test(String(match.mode || "Edit"))) return result("place", "warn", `${studioName(match)} is in a playtest.`, "Stop the playtest in Studio before a run.");
  return result("place", "pass", `${studioName(match)} is ${game.name}'s place.`);
}

/* ---------- Studio plugins ---------- */

/** The plugins answer {"ok":true,"result"|"value":…} or {"ok":false,"error":…}, as JSON text or a table. */
function parsePluginReply(raw) {
  if (raw && typeof raw === "object") return raw;
  try {
    const j = JSON.parse(String(raw));
    if (j && typeof j === "object") return j;
  } catch {}
  return { ok: false, error: raw == null ? "no answer" : short(raw, 120) };
}

function pluginBasics(id, name, probe, missingStatus) {
  if (!probe) return result(id, "skip", "Needs Roblox Studio.");
  if (!probe.found) return result(id, missingStatus, `${name} is not loaded in Studio.`, `Copy the ${name} MCP plugin into ${PLUGINS_DIR} and restart Studio.`);
  if (probe.timeout) return result(id, "warn", `${name} did not answer its status call.`, `Close ${name}'s open dialogs in Studio, then run the Doctor again.`);
  const reply = probe.error ? { ok: false, error: probe.error } : parsePluginReply(probe.reply);
  if (!reply.ok) return result(id, "fail", `${name} answered with an error: ${short(reply.error, 160)}`, `Restart Studio; if it stays, reinstall ${name} from ${PLUGINS_DIR}.`);
  return { reply, info: reply.result || reply.value || {} };
}

function checkEclipse(probe) {
  // Optional: animations play and export without it (it only helps the AI pose in Studio).
  const b = pluginBasics("eclipse", "Eclipse Animator", probe, "warn");
  if (!b.reply) return b;
  const v = b.info.release ? ` ${b.info.release}` : "";
  if (b.info.editorReady === false) return result("eclipse", "warn", `Eclipse${v} answers, but its editor is not ready.`, "Open Eclipse Animator once from Studio's Plugins toolbar.");
  return result("eclipse", "pass", `Eclipse${v} answers and is ready.`);
}

function checkMoon(probe) {
  const b = pluginBasics("moon", "Moon Animator", probe, "warn");
  if (!b.reply) return b.status === "warn" && !probe?.timeout ? { ...b, detail: `${b.detail} The Animator uses Eclipse instead.` } : b;
  if (b.info.activated === false) {
    return result("moon", "warn", "Moon Animator is loaded but not activated.", "Click Moon Animator 2 on Studio's Plugins toolbar once (each Studio session).", { owner: true });
  }
  return result("moon", "pass", `Moon Animator${b.info.version ? ` ${b.info.version}` : ""} is activated.`);
}

// Studio's answer when execute_luau asks for the Edit datamodel during a playtest.
const PLAY_MODE_ERROR = /not available in (?:Play|Run) mode|datamodel.*(?:Play|Run) mode/i;
const isPlayMode = (mode) => /play|run|server|client/i.test(String(mode || "")) && !/edit/i.test(String(mode || ""));

/** Studio is in a playtest, so the plugins (Edit datamodel) can't be asked. A click in Studio fixes it. */
function playModeResult(id, name, studio) {
  const where = studio ? `${studioName(studio)} is` : "Studio is";
  return result(id, "warn", `${where} in Play mode, so ${name} can't be checked (it lives in the Edit view).`, "Stop Play in Studio (the Stop button, or Shift+F5), then run the Doctor again.", { owner: true });
}

function checkAvatar(type) {
  if (!type) return result("avatar", "skip", "Could not read the avatar type from Studio.");
  if (String(type) === "R15") return result("avatar", "pass", "Players spawn as R15.");
  return result("avatar", "warn", `Players spawn as ${type}, but RoMaker makes R15 games.`, "In Studio: File › Game Settings › Avatar › Avatar type: R15, then save.", { owner: true });
}

/* ---------- Blender, Claude, Node, disk, keys ---------- */

function checkBlender({ configured, enabled, text, error } = {}) {
  if (!configured) return result("blender", "fail", "Blender's MCP server is not set up in Claude Code.", "Add the blender MCP server to Claude Code (uvx blender-mcp), then restart RoMaker.");
  if (!enabled) return result("blender", "warn", "Blender is switched off for RoMaker's agents.", "Switch Blender on in Settings › MCP servers.");
  if (error) return result("blender", "fail", `Blender's MCP server would not start: ${short(error)}`, "Check that uv is installed (uvx), then run the Doctor again.");
  const t = String(text || "");
  if (/could not connect|not connected|connection refused/i.test(t)) {
    return result("blender", "fail", "Blender is closed, or its add-on is not connected.", "Open Blender, then in the 3D Viewport sidebar › MCP for Blender press Connect to MCP server.");
  }
  if (/outdated/i.test(t)) return result("blender", "warn", "Blender answers, but its add-on is outdated.", "Update the MCP for Blender add-on and enable it again in Blender.");
  if (/^\s*error/i.test(t)) return result("blender", "fail", `Blender answered with an error: ${short(t, 160)}`, "Restart Blender and connect the add-on again.");
  const version = t.match(/blender[_\s-]*(?:version)?["':\s]*v?(\d+\.\d+(?:\.\d+)?)/i)?.[1];
  return result("blender", "pass", `The add-on answers${version ? ` (Blender ${version})` : ""}.`);
}

function checkClaude({ version, auth } = {}, now = Date.now()) {
  if (!version) return result("claude", "fail", "The Claude CLI was not found.", "Install Claude Code, then restart RoMaker.");
  const v = String(version).match(/\d+\.\d+\.\d+/)?.[0] || String(version);
  if (!auth) return result("claude", "warn", `Claude CLI ${v} is installed, but did not say whether it is signed in.`, "Run claude auth status in a terminal; sign in with claude auth login if needed.");
  if (!auth.loggedIn) return result("claude", "fail", `Claude CLI ${v} is not signed in.`, "Run claude auth login in a terminal.");
  const ends = auth.expiresAt ? Date.parse(auth.expiresAt) : NaN;
  if (Number.isFinite(ends) && ends - now < 24 * 3600 * 1000) {
    return result("claude", "warn", `Claude CLI ${v} is signed in, but the login ends within a day.`, "Run claude auth login again before a night run.");
  }
  return result("claude", "pass", `Claude CLI ${v}, signed in${auth.authMethod ? ` (${auth.authMethod})` : ""}.`);
}

// The bare "python" command is often the Microsoft Store alias, so agents need the real path (python.cjs).
function checkPython(found) {
  if (found?.path) return result("python", "pass", `Python${found.version ? ` ${found.version}` : ""} at ${found.path}`);
  return result(
    "python",
    "warn",
    'Python wasn’t found. The "python" command may only open the Microsoft Store.',
    'Install Python from python.org (tick "Add python.exe to PATH"), then run the Doctor again.',
  );
}

function checkNode({ version } = {}) {
  if (!version) return result("node", "fail", "Node.js was not found.", "Install Node.js 22 LTS from nodejs.org, then restart RoMaker.");
  const [maj, min] = String(version).replace(/^v/, "").split(".").map(Number);
  const v = String(version).startsWith("v") ? version : `v${version}`;
  if (!(maj >= 18)) return result("node", "fail", `Node.js ${v} is too old.`, "Install Node.js 22 LTS.");
  // Vite 8 wants ^20.19 or 22.12+.
  if (maj >= 23 || (maj === 22 && min >= 12) || (maj === 20 && min >= 19)) return result("node", "pass", `Node.js ${v}.`);
  return result("node", "warn", `Node.js ${v} works, but the build tools want 20.19, or 22.12 and newer.`, "Update to Node.js 22 LTS.");
}

const GB = 1024 ** 3;
function checkDisk({ free, drive } = {}) {
  const gb = Math.floor((Number(free) || 0) / GB);
  const where = drive ? ` on ${drive}` : "";
  const detail = `${gb} GB free${where}.`;
  if (free < 2 * GB) return result("disk", "fail", detail, "Free some space: place backups, renders and videos need several GB a night.");
  if (free < 10 * GB) return result("disk", "warn", detail, "A night run saves checkpoints and videos; free up to 10 GB or more.");
  return result("disk", "pass", detail);
}

function checkKeys({ openCloudKey } = {}) {
  if (openCloudKey === "ok") return result("keys", "pass", "The Roblox Open Cloud key is saved.");
  if (openCloudKey === "unreadable") return result("keys", "fail", "The Open Cloud key is saved but this Windows profile can no longer read it.", "Paste the key again in Settings.");
  return result("keys", "warn", "No Roblox Open Cloud key yet. Uploads and publishing need it.", "Add the key in Settings › Roblox Open Cloud.");
}

/* ---------- The whole run ---------- */

function summarize(results) {
  const out = { status: "pass", pass: 0, warn: 0, fail: 0, skip: 0, ready: true };
  for (const r of results || []) {
    out[r.status] = (out[r.status] || 0) + 1;
    if (RANK[r.status] > RANK[out.status]) out.status = r.status;
  }
  out.ready = out.fail === 0;
  return out;
}

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    Promise.resolve(promise).finally(() => clearTimeout(timer)),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`did not answer in ${Math.round(ms / 1000) || 1} s`)), ms);
    }),
  ]);
}

/** probes: { studio, plugins(studioId), blender, claude, node, disk, keys }, each async. */
async function runDoctor(probes, { game = null, now = Date.now(), timeoutMs = 30000 } = {}) {
  const ask = (name, ...args) =>
    withTimeout(Promise.resolve().then(() => probes[name](...args)), timeoutMs).then(
      (value) => ({ value }),
      (error) => ({ error: short(error) }),
    );
  const failed = (id, error) => result(id, "fail", /did not answer/.test(error) ? `The check ${error}.` : `The check failed: ${error}`, "Run the Doctor again; if it stays, restart RoMaker.");

  const studioP = ask("studio");
  const others = Promise.all(["blender", "claude", "python", "node", "disk", "keys"].map((n) => ask(n)));

  const st = await studioP;
  const studios = st.value?.studios || [];
  let plugins = null;
  let pluginError = null;
  const target = !st.error && !st.value?.error ? pickStudio(studios, game) : null;
  // The plugins live in the Edit datamodel, which Studio hides during a playtest: say "stop Play", not "restart".
  let inPlay = Boolean(target && isPlayMode(target.mode));
  if (target && !inPlay) {
    const p = await ask("plugins", target.id);
    if (p.error) {
      if (PLAY_MODE_ERROR.test(p.error)) inPlay = true;
      else pluginError = p.error;
    } else plugins = p.value || {};
  }
  const [blender, claude, python, node, disk, keys] = await others;

  const byId = {
    studio: st.error ? failed("studio", st.error) : checkStudioMcp(st.value),
    place: st.error ? result("place", "skip", "Needs Roblox Studio.") : checkStudioPlace({ game, studios: st.value?.error ? [] : studios }),
    eclipse: inPlay ? playModeResult("eclipse", "Eclipse Animator", target) : pluginError ? failed("eclipse", pluginError) : checkEclipse(plugins ? plugins.eclipse || { found: false } : null),
    moon: inPlay ? playModeResult("moon", "Moon Animator", target) : pluginError ? failed("moon", pluginError) : checkMoon(plugins ? plugins.moon || { found: false } : null),
    avatar: inPlay
      ? result("avatar", "skip", "Studio is in Play mode, so the avatar setting can't be read now.")
      : plugins
        ? checkAvatar(plugins.avatar || null)
        : result("avatar", "skip", "Needs Roblox Studio."),
    blender: blender.error ? failed("blender", blender.error) : checkBlender(blender.value),
    claude: claude.error ? failed("claude", claude.error) : checkClaude(claude.value, now),
    python: python.error ? failed("python", python.error) : checkPython(python.value),
    node: node.error ? failed("node", node.error) : checkNode(node.value),
    disk: disk.error ? failed("disk", disk.error) : checkDisk(disk.value),
    keys: keys.error ? failed("keys", keys.error) : checkKeys(keys.value),
  };
  const results = ORDER.map((id) => byId[id]);
  return { at: now, game: game ? { id: game.id || null, name: game.name || "" } : null, results, summary: summarize(results) };
}

/* ---------- Live probes ---------- */

// Read-only: asks both animator plugins for their status and reads the avatar type. A plugin that hangs is given 4 s.
const PLUGIN_LUAU = String.raw`
local CoreGui = game:GetService("CoreGui")
local HS = game:GetService("HttpService")
local function ask(name)
  local f = CoreGui:FindFirstChild(name)
  if not f or not f:IsA("BindableFunction") then return { found = false } end
  local done, ok, res = false, false, nil
  task.spawn(function()
    ok, res = pcall(function() return f:Invoke("status") end)
    done = true
  end)
  local t0 = os.clock()
  while not done and os.clock() - t0 < 4 do task.wait(0.05) end
  if not done then return { found = true, timeout = true } end
  if not ok then return { found = true, error = tostring(res) } end
  if type(res) == "table" then
    local okE, s = pcall(function() return HS:JSONEncode(res) end)
    res = okE and s or tostring(res)
  end
  return { found = true, reply = tostring(res) }
end
local out = { eclipse = ask("EclipseAnimatorMCP"), moon = ask("MoonAnimatorMCP") }
local okA, av = pcall(function() return game:GetService("StarterPlayer").GameSettingsAvatar.Name end)
if okA then out.avatar = av end
return HS:JSONEncode(out)
`;

function run(file, args, timeout = 15000) {
  return new Promise((resolve) => {
    execFile(file, args, { windowsHide: true, timeout }, (err, out) => resolve(err ? null : String(out).trim()));
  });
}

/** The JSON a command printed: the whole output (pretty-printed), else the last line that is JSON. */
function jsonFromOutput(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  try {
    const j = JSON.parse(t);
    if (j && typeof j === "object") return j;
  } catch {}
  for (const l of t.split(/\r?\n/).reverse()) {
    try {
      const j = JSON.parse(l.trim());
      if (j && typeof j === "object") return j;
    } catch {}
  }
  return null;
}

function createProbes({ studio, settings, discoverServers, StdioClient, claudePath, root }) {
  const enabled = (name) => Boolean(settings.get().mcp?.enabled?.[name]);
  const server = (name) => discoverServers().find((s) => s.name === name);
  return {
    async studio() {
      const configured = Boolean(server("Roblox_Studio"));
      const on = enabled("Roblox_Studio");
      if (!configured || !on) return { configured, enabled: on, studios: [] };
      try {
        return { configured, enabled: on, studios: await studio.studios() };
      } catch (e) {
        return { configured, enabled: on, error: short(e) };
      }
    },
    async plugins(studioId) {
      const r = await studio.call("execute_luau", { studio_id: studioId, datamodel_type: "Edit", code: PLUGIN_LUAU }, 20000);
      return (r.json && typeof r.json === "object" ? r.json : jsonFromOutput(r.text)) || {};
    },
    async blender() {
      const s = server("blender");
      const on = enabled("blender");
      if (!s || !on) return { configured: Boolean(s), enabled: on };
      const client = new StdioClient(s.def, "Blender");
      try {
        const r = await client.call("get_addon_status", {}, 20000);
        return { configured: true, enabled: on, text: r.text };
      } catch (e) {
        const m = short(e);
        // A tool error still means the server ran; its words say what is wrong with Blender.
        return /ENOENT|not running|stopped/i.test(m) ? { configured: true, enabled: on, error: m } : { configured: true, enabled: on, text: `Error: ${m}` };
      } finally {
        client.stop();
      }
    },
    async claude() {
      const version = await run(claudePath || "claude", ["--version"]);
      if (!version) return { version: null };
      const j = jsonFromOutput(await run(claudePath || "claude", ["auth", "status", "--json"]));
      // Only these fields leave the probe: never the account's e-mail or organisation.
      const auth = j && typeof j.loggedIn === "boolean" ? { loggedIn: j.loggedIn, authMethod: j.authMethod || "", expiresAt: j.loginExpiresAt || null } : null;
      return { version, auth };
    },
    async python() {
      return require("./python.cjs").findPythonSync();
    },
    async node() {
      return { version: await run(process.platform === "win32" ? "node.exe" : "node", ["--version"]) };
    },
    async disk() {
      const st = fs.statfsSync(root);
      return { free: Number(st.bavail) * Number(st.bsize), total: Number(st.blocks) * Number(st.bsize), drive: path.parse(path.resolve(root)).root.replace(/[\\/]$/, "") };
    },
    async keys() {
      return { openCloudKey: settings.secretState("openCloudKey") };
    },
  };
}

/** IPC: doctor:run (gameId) runs every check; doctor:last returns the last result (data/doctor.json). */
function register({ ipcMain, send, store, dataDir, ...deps }) {
  const file = path.join(dataDir, "doctor.json");
  const probes = createProbes(deps);
  let running = null;
  const last = () => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      return null;
    }
  };
  ipcMain.handle("doctor:last", () => last());
  ipcMain.handle("doctor:run", (_e, gameId) => {
    if (running) return running;
    running = (async () => {
      let game = null;
      try {
        if (gameId && store.hasGame(gameId)) game = store.getGame(gameId);
      } catch {}
      send?.("doctor:changed", { running: true });
      const out = await runDoctor(probes, { game });
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(out, null, 2));
      } catch {}
      send?.("doctor:changed", out);
      return out;
    })().finally(() => {
      running = null;
    });
    return running;
  });
  return { last };
}

module.exports = {
  ORDER,
  LABELS,
  checkStudioMcp,
  checkStudioPlace,
  pickStudio,
  parsePluginReply,
  checkEclipse,
  checkMoon,
  checkAvatar,
  checkBlender,
  checkClaude,
  checkPython,
  checkNode,
  checkDisk,
  checkKeys,
  summarize,
  runDoctor,
  createProbes,
  jsonFromOutput,
  register,
  PLUGIN_LUAU,
};
