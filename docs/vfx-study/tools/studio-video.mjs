// Video for every Roblox library item, in the EMPTY place: insert (studio-pass.mjs keep), Play, aim the camera at the
// emitters, record, fire the emitters, stop, copy the mp4, stop Play, destroy what was inserted. Never saves.
// Usage: node docs/vfx-study/tools/studio-video.mjs [filter]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const OUT = path.join(ROOT, "docs", "vfx-study", "studio", "video");
fs.mkdirSync(OUT, { recursive: true });
const results = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "vfx-study", "studio", "results.json"), "utf8"));
const filter = (process.argv[2] || "").toLowerCase();
const doneFile = path.join(OUT, "videos.json");
const done = fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, "utf8")) : {};

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) { console.error("ABORT: empty place not connected"); process.exit(1); }
const SID = target.id;
const lua = async (code, dm = "Edit") => (await link.call("execute_luau", { code, datamodel_type: dm, studio_id: SID }, 120000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const AIM = `local m = workspace:WaitForChild("VFXStudy_Item", 15)
if not m then return "missing" end
local dummy = workspace:FindFirstChild("VFXStudy_R6")
local cam = workspace.CurrentCamera
cam.CameraType = Enum.CameraType.Scriptable
local sum, n, far = Vector3.zero, 0, {}
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") or d:IsA("Beam") or d:IsA("Trail") then
    local p = d.Parent
    local w = p and (p:IsA("Attachment") and p.WorldPosition or (p:IsA("BasePart") and p.Position))
    if w then sum += w n += 1 table.insert(far, w) end
  end
end
local c, spread
if n > 0 then
  c = sum / n spread = 0
  for _, w in far do spread = math.max(spread, (w - c).Magnitude) end
  spread = math.min(spread, 120)
else
  local cf, size = m:GetBoundingBox()
  c = cf.Position spread = math.min(size.Magnitude / 2, 200)
end
local d = math.max(14, spread * 1.5 + 8)
local view = CFrame.lookAt(c + Vector3.new(d * 0.55, d * 0.35, d * 0.75), c)
cam.CFrame = view
-- the PlayerModule takes the camera back when the character spawns: pin it every frame
local RS = game:GetService("RunService")
pcall(function() RS:UnbindFromRenderStep("VFXStudyCam") end)
RS:BindToRenderStep("VFXStudyCam", Enum.RenderPriority.Last.Value, function()
  cam.CameraType = Enum.CameraType.Scriptable
  cam.CFrame = view
end)
local plr = game:GetService("Players").LocalPlayer
if plr and plr.Character then for _, p in plr.Character:GetDescendants() do if p:IsA("BasePart") or p:IsA("Decal") then p.LocalTransparencyModifier = 1 p.Transparency = 1 end end end
-- a moving carrier so Trails show: every Trail's parts orbit for the recording
_G.__studyMovers = {}
for _, t in m:GetDescendants() do
  if t:IsA("Trail") and t.Attachment0 and t.Attachment0.Parent and t.Attachment0.Parent:IsA("BasePart") then
    table.insert(_G.__studyMovers, t.Attachment0.Parent)
  end
end
return string.format("aim %d", n)`;

const FIRE = `local m = workspace.VFXStudy_Item
local fired = 0
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") then
    local count = tonumber(d:GetAttribute("EmitCount")) or math.clamp(math.floor((d.Rate or 0) * 0.25), 3, 30)
    count = math.min(count, 120)
    local delay = tonumber(d:GetAttribute("EmitDelay")) or 0
    task.delay(math.min(delay, 1.5), function() if d.Parent then d:Emit(count) end end)
    fired += count
  elseif d:IsA("Beam") or d:IsA("Trail") then d.Enabled = true end
end
local movers = _G.__studyMovers or {}
local base = {}
for i, p in movers do base[i] = p.CFrame end
local t0 = os.clock()
while os.clock() - t0 < 2.6 do
  local t = os.clock() - t0
  for i, p in movers do pcall(function() p.CFrame = base[i] * CFrame.new(math.cos(t * 5) * 4, 0, math.sin(t * 5) * 4) end) end
  task.wait()
end
return tostring(fired)`;

const items = Object.keys(results).filter((rel) => (!filter || rel.toLowerCase().includes(filter)) && (filter || !done[rel]?.video));
for (const rel of items) {
  const slug = path.basename(rel).replace(/\.\w+$/, "").replace(/[^\w]+/g, "-");
  const rec = { at: new Date().toISOString() };
  try {
    execFileSync("node", [path.join(ROOT, "docs", "vfx-study", "tools", "studio-pass.mjs"), rel.toLowerCase(), "keep"], { cwd: ROOT, stdio: "pipe", timeout: 400000 });
    await link.call("start_stop_play", { is_start: true, studio_id: SID }, 120000);
    await wait(2500);
    rec.aim = await lua(AIM, "Client");
    await link.call("video_capture", { is_start: true, datamodel_type: "Client", studio_id: SID }, 60000);
    rec.fired = await lua(FIRE, "Client");
    await wait(400);
    const stop = await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 120000);
    const j = JSON.parse(stop.text);
    const file = path.join(OUT, `${slug}.mp4`);
    fs.copyFileSync(j.artifacts.video, file);
    rec.video = path.relative(path.join(ROOT, "docs", "vfx-study", "studio"), file).replace(/\\/g, "/");
    rec.status = j.status;
  } catch (e) {
    rec.error = String(e.message || e).slice(0, 300);
  }
  try { await link.call("start_stop_play", { is_start: false, studio_id: SID }, 120000); } catch {}
  await wait(1500);
  rec.clean = await lua(`local m = workspace:FindFirstChild("VFXStudy_Item") if m then m:Destroy() end local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`).catch((e) => "clean failed " + e.message);
  done[rel] = rec;
  fs.writeFileSync(doneFile, JSON.stringify(done, null, 1));
  console.log(`${rec.video ? "OK " : "ERR"} ${rel} ${rec.fired || ""} ${rec.clean} ${rec.error || ""}`);
}
link.stop();
