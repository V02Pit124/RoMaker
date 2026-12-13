// Studio pass for the VFX study: insert every Roblox library item into the EMPTY place VFXStudyEmpty.rbxlx (second
// Studio), next to an R6 dummy, fire its emitters, capture two stills, then destroy only what was inserted.
// Never saves. Aborts if the target Studio is not the empty file.
// Usage: node docs/vfx-study/tools/studio-pass.mjs [filter]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "..", "..");
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const SNAP = require(path.join(ROOT, "electron", "snapshots.cjs"));
const { parseRoblox } = await import(new URL("file:///" + path.join(ROOT, "src", "lib", "roblox", "index.js").replace(/\\/g, "/")).href);
const binary = await import(new URL("file:///" + path.join(ROOT, "src", "lib", "roblox", "binary.js").replace(/\\/g, "/")).href);
const fzstd = require(path.join(ROOT, "node_modules", "fzstd"));
void parseRoblox;

const LIB = path.join(ROOT, "library");
const OUT = path.join(ROOT, "docs", "vfx-study", "studio");
fs.mkdirSync(OUT, { recursive: true });
const DIRS = ["vfx/Skill Kits", "vfx/Open Source Effects", "animations/Open Source", "models/Open Source Maps"];
const filter = (process.argv[2] || "").toLowerCase();

// Services Studio will not deserialize become Models/Folders so their content (effect templates) comes along.
const RENAME = {
  Workspace: "Model", Terrain: "Model", ReplicatedStorage: "Folder", ServerStorage: "Folder", Lighting: "Folder",
  StarterPack: "Folder", StarterGui: "Folder", ServerScriptService: "Folder", ReplicatedFirst: "Folder",
  StarterPlayer: "Folder", SoundService: "Folder", Teams: "Folder", Chat: "Folder", TextChatService: "Folder",
  MaterialService: "Folder", Players: "Folder",
};
const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
function toModel(buf) {
  const u8 = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  if (!binary.isBinaryRoblox(u8)) {
    return Buffer.from(buf.toString("utf8").replace(/class="(\w+)"/g, (m, c) => (RENAME[c] ? `class="${RENAME[c]}"` : m)), "utf8");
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
      const r8 = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
      const zstd = r8[0] === 0x28 && r8[1] === 0xb5 && r8[2] === 0x2f && r8[3] === 0xfd;
      const data = !compressed ? Buffer.from(raw) : Buffer.from(zstd ? fzstd.decompress(r8, new Uint8Array(size)) : binary.lz4DecompressBlock(r8, size));
      const nameLen = data.readUInt32LE(4);
      const cls = data.toString("utf8", 8, 8 + nameLen);
      if (RENAME[cls]) {
        const at = 8 + nameLen;
        const count = data.readUInt32LE(at + 1);
        const refs = data.subarray(at + 5, at + 5 + count * 4);
        const to = RENAME[cls];
        const body = Buffer.concat([data.subarray(0, 4), u32(Buffer.byteLength(to)), Buffer.from(to), Buffer.from([0]), u32(count), refs]);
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

const PLACE_LUAU = (k) => `${SNAP.deserializeLuau(k, "study item")}
if _G.__vfxDebug then local t = {} for _, r in items do table.insert(t, r.ClassName .. ":" .. r.Name .. ":" .. #r:GetDescendants()) end for _, r in items do pcall(function() r:Destroy() end) end return game:GetService("HttpService"):JSONEncode({debug = t}) end
local old = workspace:FindFirstChild("VFXStudy_Item") if old then old:Destroy() end
local m = Instance.new("Model") m.Name = "VFXStudy_Item"
-- Only plain containers and parts come along; big roots (a 151k-instance ServerStorage dump) are taken child by
-- child up to a budget, so Studio never parents one huge subtree at once.
local budget, skipped = 25000, 0
for _, r in items do
  if r:IsA("Folder") or r:IsA("Model") or r:IsA("BasePart") or r:IsA("Configuration") then
    local size = #r:GetDescendants()
    if size <= budget then
      budget -= size
      pcall(function() r.Parent = m end)
    else
      local f = Instance.new(r.ClassName == "Model" and "Model" or "Folder") f.Name = r.Name f.Parent = m
      for _, c in r:GetChildren() do
        local cs = #c:GetDescendants() + 1
        if cs <= budget then budget -= cs pcall(function() c.Parent = f end) task.wait() else skipped += cs end
      end
    end
  end
end
for _, r in items do if r.Parent ~= m then pcall(function() r:Destroy() end) end end
local st = { skipped = skipped, pe = 0, beam = 0, trail = 0, parts = 0, scripts = 0, sounds = 0, highlight = 0, cc = 0, n = #m:GetDescendants() }
for _, d in m:GetDescendants() do
  if d:IsA("BaseScript") then pcall(function() d.Enabled = false end) st.scripts += 1
  elseif d:IsA("Sound") then pcall(function() d.Playing = false d.Volume = 0 end) st.sounds += 1
  elseif d:IsA("BasePart") then d.Anchored = true st.parts += 1
  elseif d:IsA("ParticleEmitter") then st.pe += 1
  elseif d:IsA("Beam") then st.beam += 1
  elseif d:IsA("Trail") then st.trail += 1
  elseif d:IsA("Highlight") then st.highlight += 1
  elseif d:IsA("ColorCorrectionEffect") then st.cc += 1 end
end
m.Parent = workspace
local ok, cf, size = pcall(function() return m:GetBoundingBox() end)
if ok and st.parts > 0 then
  if size.Magnitude < 300 then
    m:PivotTo(m:GetPivot() + (Vector3.new(0, size.Y / 2, -9) - cf.Position))
    cf, size = m:GetBoundingBox()
  end
  st.center = { cf.Position.X, cf.Position.Y, cf.Position.Z }
  st.size = { size.X, size.Y, size.Z }
end
-- where the emitters are: the camera aims there
local sum, cnt, far = Vector3.zero, 0, {}
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") or d:IsA("Beam") then
    local p = d.Parent
    local w = p and (p:IsA("Attachment") and p.WorldPosition or (p:IsA("BasePart") and p.Position))
    if w then sum += w cnt += 1 table.insert(far, w) end
  end
end
if cnt > 0 then
  local c = sum / cnt
  local spread = 0
  for _, w in far do spread = math.max(spread, (w - c).Magnitude) end
  st.fx = { c.X, c.Y, c.Z, math.min(spread, 150) }
end
return game:GetService("HttpService"):JSONEncode(st)`;

const EMIT_LUAU = `local m = workspace:FindFirstChild("VFXStudy_Item")
if not m then return "none" end
local n = 0
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") then
    local count = d:GetAttribute("EmitCount")
    count = tonumber(count) or math.clamp(math.floor((d.Rate or 0) * 0.25), 3, 30)
    local delay = tonumber(d:GetAttribute("EmitDelay")) or 0
    count = math.min(count, 120)
    n += count
    if delay > 0 then task.delay(math.min(delay, 1), function() if d.Parent then d:Emit(count) end end) else d:Emit(count) end
  elseif d:IsA("Beam") or d:IsA("Trail") then
    d.Enabled = true
  end
end
return tostring(n)`;

const CLEAN_LUAU = `local m = workspace:FindFirstChild("VFXStudy_Item") if m then m:Destroy() end
local left = 0 for _, c in workspace:GetChildren() do if c.Name ~= "Baseplate" and c.Name ~= "VFXStudy_R6" and not c:IsA("Terrain") and not c:IsA("Camera") then left += 1 end end
return "clean " .. left`;

const link = new StudioLink();
const studios = await link.studios();
const target = studios.find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) { console.error("ABORT: empty place VFXStudyEmpty.rbxlx is not connected"); process.exit(1); }
const SID = target.id;
const lua = async (code, t = 180000) => (await link.call("execute_luau", { code, datamodel_type: "Edit", studio_id: SID }, t)).text;
const shot = async (file, cam, look) => {
  const r = await link.call("screen_capture", { capture_id: "VFXStudy", studio_id: SID, camera_position: cam, look_at_position: look }, 60000);
  if (r.images[0]) fs.writeFileSync(file, Buffer.from(r.images[0].data, "base64"));
  return !!r.images[0];
};

const files = [];
for (const d of DIRS) {
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(rbxm|rbxmx|rbxl|rbxlx)$/i.test(e.name)) files.push(p);
    }
  };
  walk(path.join(LIB, d));
}
const resultsFile = path.join(OUT, "results.json");
const results = fs.existsSync(resultsFile) ? JSON.parse(fs.readFileSync(resultsFile, "utf8")) : {};
for (const file of files) {
  const rel = path.relative(LIB, file).replace(/\\/g, "/");
  if (filter && !rel.toLowerCase().includes(filter)) continue;
  if (!filter && results[rel]?.ok) continue;
  const slug = path.basename(file).replace(/\.\w+$/, "").replace(/[^\w]+/g, "-");
  const t0 = Date.now();
  const res = { file: rel, at: new Date().toISOString() };
  let phase = "upload";
  const token = SNAP.newToken();
  const k = SNAP.key(token, "Workspace");
  try {
    const b64 = toModel(fs.readFileSync(file)).toString("base64");
    await lua(SNAP.restoreBeginLuau("Workspace", token));
    for (let at = 0; at < b64.length; at += 90000) await lua(SNAP.restoreAppendLuau("Workspace", b64.slice(at, at + 90000), token));
    phase = "place";
    const st = JSON.parse(await lua(PLACE_LUAU(k), 300000));
    phase = "capture";
    res.stats = st;
    let look, dist;
    if (st.fx) { look = st.fx.slice(0, 3); dist = Math.max(14, st.fx[3] * 1.6 + 8); }
    else if (st.center) { look = st.center; dist = Math.max(14, Math.max(...st.size) * 0.9); }
    else { look = [0, 3, -6]; dist = 16; }
    dist = Math.min(dist, 260);
    const cam = [look[0] + dist * 0.55, look[1] + dist * 0.35, look[2] + dist * 0.75];
    await shot(path.join(OUT, `${slug}-0-placed.png`), cam, look);
    res.emitted = await lua(EMIT_LUAU);
    await shot(path.join(OUT, `${slug}-1-burst.png`), cam, look);
    await new Promise((r) => setTimeout(r, 600));
    await shot(path.join(OUT, `${slug}-2-tail.png`), cam, look);
    res.ok = true;
  } catch (e) {
    res.ok = false;
    res.error = "[" + phase + "] " + String(e.message || e).slice(0, 400);
    await lua(SNAP.releaseLuau("Workspace", token)).catch(() => {});
  }
  res.clean = process.argv[3] === "keep" ? "kept for video" : await lua(CLEAN_LUAU).catch((e) => "clean failed " + e.message);
  res.seconds = Math.round((Date.now() - t0) / 100) / 10;
  results[rel] = res;
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1));
  console.log(`${res.ok ? "OK " : "ERR"} ${rel} ${res.seconds}s ${res.clean} ${res.error || JSON.stringify(res.stats || {})}`);
}
link.stop();
