// Snapshots of the Studio place on disk (spec docs/superpowers/specs/2026-12-04-playtest-bot-snapshots-cost-design.md).
// Before a big change the place's main containers go to games/<id>/snapshots/<time>-<label>/<Container>.rbxm, and a
// restore puts them back. Studio serializes with SerializationService; the bytes travel as base64 through
// execute_luau, which returns at most 100,000 characters (measured 2026-12-04), so they come back in chunks of 90,000.
// Sending code into Studio takes 2 MB at once, so a restore goes in 1 MB pieces. `call(code)` runs Luau in Edit mode
// and returns its text; romakerMcp.cjs and main.cjs pass one built on StudioLink.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

// StarterPlayerScripts and StarterCharacterScripts cannot be moved out of StarterPlayer, so they are containers of
// their own (their children are saved) and StarterPlayer saves everything else.
const SUB = ["StarterPlayerScripts", "StarterCharacterScripts"];
const DEFAULT_CONTAINERS = ["Workspace", "ReplicatedStorage", "ServerScriptService", "ServerStorage", "StarterGui", "StarterPlayer", ...SUB, "Lighting"];
const CHUNK = 90000;
const PIECE = 1000000;
const KEEP = 20;
const LOCK_STALE_MS = 20 * 60 * 1000;

const pad = (n) => String(n).padStart(2, "0");
const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const slug = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "snapshot";

/** games/<id>/snapshots/<YYYYMMDD-HHMMSS>-<slug> (base is the game folder, or data/ for a chat without a game). */
function snapshotDir({ base, label, now = new Date() }) {
  return path.join(base, "snapshots", `${stamp(now)}-${slug(label)}`);
}

// Only real service names and plain tokens reach the Luau.
function checkName(container) {
  if (!/^[A-Za-z]+$/.test(String(container || ""))) throw new Error(`Not a container name: ${container}`);
  return container;
}
function checkToken(token) {
  if (!/^[a-z0-9]{1,32}$/.test(String(token || ""))) throw new Error(`Not a token: ${token}`);
  return token;
}
const newToken = () => crypto.randomBytes(6).toString("hex");
// Each run keeps its data in _G under "<token>:<Container>", so two runs never mix.
const key = (token, name) => `"${checkToken(token)}:${checkName(name)}"`;

const B64 = `local A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"`;

/** Luau that finds the container and says which of its children belong to it. */
function containerLuau(name) {
  const get = SUB.includes(name) ? `game:GetService("StarterPlayer"):FindFirstChildOfClass("${name}")` : `game:GetService("${name}")`;
  return `local c = ${get}
if not c then error("RoMaker: no ${name} in this place") end
local function own(k)
  return k.Archivable and not k:IsA("Terrain") and not k:IsA("Camera") and not k:IsA("StarterPlayerScripts") and not k:IsA("StarterCharacterScripts")
end`;
}

/** Serializes the container's own children, keeps the base64 in _G, returns its length or EMPTY. */
function encodeLuau(container, token = "t") {
  const name = checkName(container);
  const k = key(token, name);
  return `-- romaker:encode ${name}
${B64}
local map = {}
for i = 1, 64 do map[i - 1] = string.byte(A, i) end
${containerLuau(name)}
local kids = {}
for _, k in c:GetChildren() do
  if own(k) then table.insert(kids, k) end
end
if #kids == 0 then return "EMPTY" end
local b = game:GetService("SerializationService"):SerializeInstancesAsync(kids)
local n = buffer.len(b)
local out = buffer.create(math.ceil(n / 3) * 4)
local o = 0
for i = 0, n - 1, 3 do
  local x = buffer.readu8(b, i)
  local y = i + 1 < n and buffer.readu8(b, i + 1) or 0
  local z = i + 2 < n and buffer.readu8(b, i + 2) or 0
  local v = x * 65536 + y * 256 + z
  buffer.writeu8(out, o, map[bit32.rshift(v, 18)])
  buffer.writeu8(out, o + 1, map[bit32.band(bit32.rshift(v, 12), 63)])
  buffer.writeu8(out, o + 2, i + 1 < n and map[bit32.band(bit32.rshift(v, 6), 63)] or 61)
  buffer.writeu8(out, o + 3, i + 2 < n and map[bit32.band(v, 63)] or 61)
  o += 4
  if i % 600000 == 0 then task.wait() end
end
_G.__romakerSnap = _G.__romakerSnap or {}
_G.__romakerSnap[${k}] = buffer.tostring(out)
return tostring(#_G.__romakerSnap[${k}])`;
}

function chunkLuau(container, start, size, token = "t") {
  const name = checkName(container);
  const k = key(token, name);
  return `-- romaker:chunk ${name} ${Number(start)} ${Number(size)}
local s = _G.__romakerSnap and _G.__romakerSnap[${k}]
if not s then error("RoMaker: no encoded ${name}") end
return "@@B64@@" .. string.sub(s, ${Number(start) + 1}, ${Number(start) + Number(size)}) .. "@@END@@"`;
}

/** Drops this run's data for the container from _G (after a snapshot, or after a restore that failed). */
function releaseLuau(container, token = "t") {
  const name = checkName(container);
  const k = key(token, name);
  return `-- romaker:release ${name}
if _G.__romakerSnap then _G.__romakerSnap[${k}] = nil end
if _G.__romakerRestore then _G.__romakerRestore[${k}] = nil end
return "ok"`;
}

function restoreBeginLuau(container, token = "t") {
  const name = checkName(container);
  return `-- romaker:rbegin ${name}
_G.__romakerRestore = _G.__romakerRestore or {}
_G.__romakerRestore[${key(token, name)}] = {}
return "ok"`;
}

function restoreAppendLuau(container, piece, token = "t") {
  const name = checkName(container);
  if (!/^[A-Za-z0-9+/=]*$/.test(piece)) throw new Error("Not base64");
  return `-- romaker:rappend ${name}
table.insert(_G.__romakerRestore[${key(token, name)}], "${piece}")
return "ok"`;
}

/**
 * Decodes the pieces and deserializes them first; then takes the container's own children out (Parent = nil, kept)
 * and parents the new items. If that fails, the new items go and the old children come back, and the restore errors.
 * Only after it all worked are the old children destroyed. No pieces = the container was empty: it is cleared.
 */
/**
 * Luau that takes the pieces sent under key k out of _G and deserializes them: defines `items` (the instances, or {}
 * when nothing was sent). Shared by a restore and by putting a library model into Studio (libraryInsert.cjs).
 */
function deserializeLuau(k, what) {
  return `${B64}
local rev = {}
for i = 1, 64 do rev[string.byte(A, i)] = i - 1 end
local parts = _G.__romakerRestore and _G.__romakerRestore[${k}]
if not parts then error("RoMaker: no pieces for ${what}") end
_G.__romakerRestore[${k}] = nil
local src = buffer.fromstring(table.concat(parts))
parts = nil
local n = buffer.len(src)
local items = {}
if n > 0 then
  local padn = 0
  if buffer.readu8(src, n - 1) == 61 then padn += 1 end
  if n > 1 and buffer.readu8(src, n - 2) == 61 then padn += 1 end
  local out = buffer.create(n // 4 * 3 - padn)
  local size = buffer.len(out)
  local o = 0
  for i = 0, n - 1, 4 do
    local v = 0
    for j = 0, 3 do v = v * 64 + (rev[buffer.readu8(src, i + j)] or 0) end
    if o < size then buffer.writeu8(out, o, bit32.rshift(v, 16)) end
    if o + 1 < size then buffer.writeu8(out, o + 1, bit32.band(bit32.rshift(v, 8), 255)) end
    if o + 2 < size then buffer.writeu8(out, o + 2, bit32.band(v, 255)) end
    o += 3
    if i % 800000 == 0 then task.wait() end
  end
  items = game:GetService("SerializationService"):DeserializeInstancesAsync(out)
end`;
}

function restoreApplyLuau(container, token = "t") {
  const name = checkName(container);
  const k = key(token, name);
  return `-- romaker:rapply ${name}
${deserializeLuau(k, name)}
${containerLuau(name)}
local old = {}
for _, k in c:GetChildren() do
  if own(k) then table.insert(old, k) end
end
local ok, err = pcall(function()
  for _, k in old do k.Parent = nil end
  for i, k in items do
    k.Parent = c
    if i % 200 == 0 then task.wait() end
  end
end)
if not ok then
  for _, k in items do pcall(function() k.Parent = nil end) end
  for _, k in old do pcall(function() k.Parent = c end) end
  error("RoMaker: could not restore ${name}, its old content is back: " .. tostring(err))
end
for _, k in old do pcall(function() k:Destroy() end) end
return "RESTORED " .. tostring(#items)`;
}

/** Writes the .rbxm files and meta.json; returns the meta with sizes. */
function writeSnapshot(dir, { files, meta }) {
  fs.mkdirSync(dir, { recursive: true });
  const sizes = {};
  for (const [name, bytes] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, `${checkName(name)}.rbxm`), bytes);
    sizes[name] = bytes.length;
  }
  const full = { ...meta, sizes: { ...(meta.sizes || {}), ...sizes } };
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(full, null, 1));
  return full;
}

/** Every snapshot under <base>/snapshots, newest first: { id, dir, label, at, sizes, empty }. */
function listSnapshots(base) {
  const root = path.join(base, "snapshots");
  let names = [];
  try {
    names = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  } catch {
    return [];
  }
  const out = [];
  for (const id of names) {
    try {
      const meta = JSON.parse(fs.readFileSync(path.join(root, id, "meta.json"), "utf8"));
      out.push({ id, dir: path.join(root, id), label: meta.label || id, at: meta.at || 0, sizes: meta.sizes || {}, empty: meta.empty || [], place: meta.place || "" });
    } catch {}
  }
  return out.sort((a, b) => b.at - a.at || b.id.localeCompare(a.id));
}

/** The snapshots past the newest `keep` (RoMaker lists them; it never deletes on its own). */
function extraSnapshots(list, keep = KEEP) {
  return list.slice(keep);
}

const between = (text) => {
  const m = String(text || "").match(/@@B64@@([A-Za-z0-9+/=]*)@@END@@/);
  return m ? m[1] : null;
};

/** Takes the containers out of Studio and writes the snapshot. Nothing is written if a container fails. */
async function takeSnapshot({ call, dir, label, containers = DEFAULT_CONTAINERS, chunkSize = CHUNK, meta = {} }) {
  const token = newToken();
  const files = {};
  const empty = [];
  for (const name of containers.map(checkName)) {
    let total = 0;
    const parts = [];
    try {
      const head = String(await call(encodeLuau(name, token))).trim();
      if (/EMPTY/.test(head)) {
        empty.push(name);
        continue;
      }
      total = Number((head.match(/\d+/) || [])[0]);
      if (!total) throw new Error(`Studio did not serialize ${name}: ${head.slice(0, 200)}`);
      for (let at = 0; at < total; at += chunkSize) {
        const part = between(await call(chunkLuau(name, at, chunkSize, token)));
        if (part == null) throw new Error(`${name}: a chunk came back without its markers`);
        parts.push(part);
      }
    } finally {
      await Promise.resolve(call(releaseLuau(name, token))).catch(() => {});
    }
    const b64 = parts.join("");
    if (b64.length !== total) throw new Error(`${name}: got ${b64.length} base64 characters, expected ${total}`);
    files[name] = Buffer.from(b64, "base64");
  }
  return { ...writeSnapshot(dir, { files, meta: { ...meta, label: label || "snapshot", at: meta.at || Date.now(), containers, empty } }), dir };
}

/**
 * Puts the saved containers back. A container that was empty in the snapshot is cleared; one the snapshot did not
 * cover (no file, not listed as empty) is left as it is and reported.
 */
async function restoreSnapshot({ call, dir, containers = null, pieceSize = PIECE }) {
  let meta = {};
  try {
    meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
  } catch {}
  const token = newToken();
  const want = (containers || meta.containers || DEFAULT_CONTAINERS).map(checkName);
  const empty = new Set(meta.empty || []);
  const restored = [];
  const skipped = [];
  const results = {};
  for (const name of want) {
    const file = path.join(dir, `${name}.rbxm`);
    const has = fs.existsSync(file);
    if (!has && !empty.has(name)) {
      skipped.push(name);
      continue;
    }
    const b64 = has ? fs.readFileSync(file).toString("base64") : "";
    try {
      await call(restoreBeginLuau(name, token));
      for (let at = 0; at < b64.length; at += pieceSize) await call(restoreAppendLuau(name, b64.slice(at, at + pieceSize), token));
      results[name] = String(await call(restoreApplyLuau(name, token))).trim();
    } catch (e) {
      await Promise.resolve(call(releaseLuau(name, token))).catch(() => {});
      throw new Error(`Restoring ${name} failed${restored.length ? ` (already restored: ${restored.join(", ")})` : ""}: ${e.message}`);
    }
    if (!/^RESTORED \d+/.test(results[name])) throw new Error(`Studio did not restore ${name}: ${results[name].slice(0, 200)}`);
    restored.push(name);
  }
  return { restored, skipped, results, label: meta.label || path.basename(dir) };
}

// One restore at a time per game folder, across RoMaker and the agent's tool server (a file lock).
async function withLock(base, fn) {
  const root = path.join(base, "snapshots");
  fs.mkdirSync(root, { recursive: true });
  const lock = path.join(root, ".busy");
  for (;;) {
    try {
      fs.writeFileSync(lock, String(Date.now()), { flag: "wx" });
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let age = 0;
      try {
        age = Date.now() - fs.statSync(lock).mtimeMs;
      } catch {
        continue;
      }
      if (age > LOCK_STALE_MS) {
        fs.rmSync(lock, { force: true });
        continue;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  try {
    return await fn();
  } finally {
    fs.rmSync(lock, { force: true });
  }
}

/**
 * A restore the owner (or the agent, after the owner's yes) asked for: first a "before restore" snapshot of the same
 * containers, then the restore. base = the game folder (or data/). Returns { restored, skipped, before, label }.
 */
async function restoreWithBackup({ call, base, id, containers = null, place = "" }) {
  return withLock(base, async () => {
    const found = listSnapshots(base).find((x) => x.id === String(id || ""));
    if (!found) throw new Error(`No snapshot ${id}. Call list_snapshots for the ids.`);
    const label = `before restore ${found.label}`;
    const before = await takeSnapshot({ call, dir: snapshotDir({ base, label }), label, containers: containers || DEFAULT_CONTAINERS, meta: { place } });
    const res = await restoreSnapshot({ call, dir: found.dir, containers });
    return { ...res, before: path.basename(before.dir), id: found.id };
  });
}

module.exports = { deserializeLuau, key, newToken, restoreWithBackup, withLock, DEFAULT_CONTAINERS, CHUNK, PIECE, KEEP, snapshotDir, encodeLuau, chunkLuau, releaseLuau, restoreBeginLuau, restoreAppendLuau, restoreApplyLuau, writeSnapshot, listSnapshots, extraSnapshots, takeSnapshot, restoreSnapshot };
