// Putting a library model into Studio (spec docs/superpowers/specs/2026-12-04-assets-first-and-live-chat-design.md).
// Pack models live inside .rbxm/.rbxl files ("Tree 3" = an instance in TreePack.rbxl). The file goes to Studio in
// base64 pieces (like a snapshot restore), SerializationService deserializes it, and the one model is cloned into the
// place. Studio drops Workspace when it deserializes a place file (it is a service), so a place file is first turned
// into a model file: its Workspace record becomes a plain Model (measured 2026-12-04 with TreePack.rbxl).
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const SNAP = require("./snapshots.cjs");

const ROBLOX_DIR = path.join(__dirname, "..", "src", "lib", "roblox");
let robloxLib = null;
async function roblox() {
  if (!robloxLib) {
    const [index, binary] = await Promise.all([import(pathToFileURL(path.join(ROBLOX_DIR, "index.js")).href), import(pathToFileURL(path.join(ROBLOX_DIR, "binary.js")).href)]);
    const fzstd = await import("fzstd");
    robloxLib = { parseRoblox: index.parseRoblox, lz4: binary.lz4DecompressBlock, zstd: fzstd.decompress, isBinary: binary.isBinaryRoblox };
  }
  return robloxLib;
}

// Studio will not deserialize a Workspace (a service) nor parent a Terrain anywhere but the real Workspace: in the
// copy they become a Model and an empty Folder (their properties are then ignored).
const RENAME = { Workspace: "Model", Terrain: "Folder" };

const u32 = (n) => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(n >>> 0);
  return b;
};

/**
 * A place file's bytes with its Workspace turned into a Model (binary: the INST chunk is rewritten raw; XML: the class
 * name). Model files come back unchanged.
 */
async function placeToModel(bytes, rename = RENAME) {
  const buf = Buffer.from(bytes);
  const R = await roblox();
  if (!R.isBinary(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength))) {
    const names = Object.keys(rename).join("|");
    return Buffer.from(buf.toString("utf8").replace(new RegExp(`class="(${names})"`, "g"), (_m, c) => `class="${rename[c]}"`), "utf8");
  }
  const out = [buf.subarray(0, 32)];
  let pos = 32;
  while (pos + 16 <= buf.length) {
    const name = buf.toString("latin1", pos, pos + 4);
    const compressed = buf.readUInt32LE(pos + 4);
    const size = buf.readUInt32LE(pos + 8);
    const end = pos + 16 + (compressed || size);
    if (name === "INST") {
      const raw = buf.subarray(pos + 16, end);
      const u8 = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
      const zstd = u8[0] === 0x28 && u8[1] === 0xb5 && u8[2] === 0x2f && u8[3] === 0xfd;
      const data = !compressed ? Buffer.from(raw) : Buffer.from(zstd ? R.zstd(u8, new Uint8Array(size)) : R.lz4(u8, size));
      const nameLen = data.readUInt32LE(4);
      const className = data.toString("utf8", 8, 8 + nameLen);
      const to = Object.prototype.hasOwnProperty.call(rename, className) ? rename[className] : undefined;
      if (to) {
        let at = 8 + nameLen;
        const format = data[at];
        const count = data.readUInt32LE(at + 1);
        const refs = data.subarray(at + 5, at + 5 + count * 4);
        const body = Buffer.concat([data.subarray(0, 4), u32(Buffer.byteLength(to)), Buffer.from(to), Buffer.from([0]), u32(count), refs]);
        void format;
        out.push(Buffer.from("INST", "latin1"), u32(0), u32(body.length), u32(0), body);
        pos = end;
        continue;
      }
    }
    out.push(buf.subarray(pos, end));
    if (name === "END\0") break;
    pos = end;
  }
  return Buffer.concat(out);
}

/** The way from a root of the file down to the instance with this referent: [{ className, name, nth }]. */
function pathTo(model, ref) {
  const all = [];
  const walk = (n) => {
    all.push(n);
    n.children.forEach(walk);
  };
  model.roots.forEach(walk);
  let node = ref == null ? null : all.find((n) => String(n.ref) === String(ref));
  if (!node) {
    // A file that is one model: the first root that is not a service.
    node = model.roots.length === 1 ? model.roots[0] : null;
    if (!node) return null;
  }
  const steps = [];
  for (let n = node; n; n = n.parent) {
    const siblings = n.parent ? n.parent.children : model.roots;
    const cls = n.className === "Workspace" ? "Model" : n.className;
    const nth = siblings.filter((s) => (s.className === "Workspace" ? "Model" : s.className) === cls && s.name === n.name).indexOf(n);
    steps.unshift({ className: cls, name: n.name, nth });
  }
  return steps;
}

const luaStr = (s) => JSON.stringify(String(s)); // JSON strings are valid Luau strings for what we send
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/**
 * Luau: deserialize the pieces under key k, walk `steps` to the model, clone it into `parent` once per position,
 * scale it to `height` studs (optional), name it, and report what was placed. Everything else deserialized is destroyed.
 */
function insertLuau(k, { steps, parent = "Workspace", name = "", positions = [], height = 0, title = "" }) {
  const stepList = steps.map((s) => `{ ${luaStr(s.className)}, ${luaStr(s.name)}, ${Number(s.nth) || 0} }`).join(", ");
  const parentNames = String(parent || "Workspace")
    .split(/[./\\]/)
    .filter(Boolean)
    .map(luaStr)
    .join(", ");
  const pos = (positions.length ? positions : [null]).map((p) => (Array.isArray(p) ? `Vector3.new(${num(p[0])}, ${num(p[1])}, ${num(p[2])})` : "false")).join(", ");
  return `-- romaker:insert ${String(title || "model").replace(/[^\w .-]/g, "").slice(0, 60)}
${SNAP.deserializeLuau(k, "the library model")}
local steps = { ${stepList} }
local function pick(list, step)
  local seen = 0
  for _, c in list do
    if c.ClassName == step[1] and c.Name == step[2] then
      if seen == step[3] then return c end
      seen += 1
    end
  end
  return nil
end
local node = pick(items, steps[1])
for i = 2, #steps do
  if not node then break end
  node = pick(node:GetChildren(), steps[i])
end
local function cleanup() for _, r in items do pcall(function() r:Destroy() end) end end
if not node then cleanup() error("RoMaker: the model was not found in its file") end
local parentNames = { ${parentNames} }
local into = game:GetService(parentNames[1] or "Workspace")
for i = 2, #parentNames do
  local f = into:FindFirstChild(parentNames[i])
  if not f then f = Instance.new("Folder") f.Name = parentNames[i] f.Parent = into end
  into = f
end
local placed = {}
for _, at in { ${pos} } do
  local m = node:Clone()
  if ${luaStr(name)} ~= "" then m.Name = ${luaStr(name)} end
  if m:IsA("Model") then
    local _, ext = m:GetBoundingBox()
    if ${num(height)} > 0 and ext.Y > 0 then m:ScaleTo(m:GetScale() * ${num(height)} / ext.Y) end
    m.Parent = into
    if at then
      local cf, size = m:GetBoundingBox()
      m:PivotTo(m:GetPivot() + (at - (cf.Position - Vector3.new(0, size.Y / 2, 0))))
    end
  elseif m:IsA("BasePart") then
    if ${num(height)} > 0 and m.Size.Y > 0 then m.Size = m.Size * (${num(height)} / m.Size.Y) end
    m.Anchored = true
    m.Parent = into
    if at then m.Position = at + Vector3.new(0, m.Size.Y / 2, 0) end
  else
    m.Parent = into
  end
  local size = m:IsA("Model") and select(2, m:GetBoundingBox()) or (m:IsA("BasePart") and m.Size or Vector3.zero)
  table.insert(placed, string.format("%s %.1fx%.1fx%.1f", m:GetFullName(), size.X, size.Y, size.Z))
end
cleanup()
return "PLACED " .. #placed .. "\\n" .. table.concat(placed, "\\n")`;
}

/**
 * Puts the library item (from Library.scan) into Studio. call(code) runs Luau in Edit mode.
 * Returns { placed: [lines], text }.
 */
async function insertLibraryModel({ call, libraryRoot, item, parent, positions = [], height = 0, name = "", pieceSize = SNAP.PIECE }) {
  if (!item || item.type !== "roblox") throw new Error("Only models from .rbxm/.rbxl files go in directly. For .glb/.fbx: upload_assets (type Model), then load the uploaded asset id with InsertService:LoadAsset.");
  const file = path.join(libraryRoot, String(item.id).split("#")[0]);
  const raw = fs.readFileSync(file);
  const R = await roblox();
  const steps = pathTo(R.parseRoblox(new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength)), item.ref ?? (String(item.id).includes("#") ? String(item.id).split("#")[1] : null));
  if (!steps) throw new Error(`Could not find ${item.title} inside ${path.basename(file)}.`);
  const bytes = /\.rbxlx?$/i.test(file) ? await placeToModel(raw) : raw;
  const token = SNAP.newToken();
  const k = SNAP.key(token, "Workspace");
  const b64 = bytes.toString("base64");
  try {
    await call(SNAP.restoreBeginLuau("Workspace", token));
    for (let at = 0; at < b64.length; at += pieceSize) await call(SNAP.restoreAppendLuau("Workspace", b64.slice(at, at + pieceSize), token));
    const text = String(await call(insertLuau(k, { steps, parent, name: name || item.title || "", positions, height, title: item.title }))).trim();
    if (!/^PLACED \d+/.test(text)) throw new Error(`Studio did not place it: ${text.slice(0, 300)}`);
    return { text, placed: text.split("\n").slice(1) };
  } catch (e) {
    await Promise.resolve(call(SNAP.releaseLuau("Workspace", token))).catch(() => {});
    throw e;
  }
}

module.exports = { placeToModel, pathTo, insertLuau, insertLibraryModel };
