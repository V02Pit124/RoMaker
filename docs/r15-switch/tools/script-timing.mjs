// Script-on timing for the script-driven study items, in the EMPTY place only (VFXStudyEmpty.rbxlx).
// For each item: insert it (studio-pass.mjs keep: scripts arrive disabled), add an R15 dummy, read every script's
// Source as text and SKIP the item when any script uses a risky API (list below). Otherwise enable its scripts,
// start Play, run its LocalScripts from the player, record 7 s, stop, and measure the real peak and end from the
// video (frame difference against the first frame). Everything inserted is destroyed; nothing is saved.
// Usage: node docs/r15-switch/tools/script-timing.mjs [filter]
import fs from "node:fs";
import { measure } from "./measure-video.mjs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const OUT = path.join(ROOT, "docs", "r15-switch", "script-timing");
fs.mkdirSync(OUT, { recursive: true });
const ITEMS = [
  "vfx/open source effects/domain expansion pop",
  "vfx/open source effects/mesh flip.",
  "vfx/skill kits/skill kit day 3",
  "vfx/open source effects/jaxelos cosmo",
  "vfx/open source effects/flame spell",
  "windy sakura",
];
const filter = (process.argv[2] || "").toLowerCase();

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) {
  console.error("ABORT: empty place not connected");
  process.exit(1);
}
const SID = target.id;
const lua = async (code, dm = "Edit") => (await link.call("execute_luau", { code, datamodel_type: dm, studio_id: SID }, 120000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Studio's video_capture start sometimes never answers (seen in Phase 2 and 4): stop and try again, 3 times.
async function startRecording() {
  for (let i = 1; ; i++) {
    try {
      return await link.call("video_capture", { is_start: true, datamodel_type: "Client", studio_id: SID }, 45000);
    } catch (e) {
      if (i >= 3) throw e;
      await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 30000).catch(() => {});
      await wait(2000);
    }
  }
}

// Risky APIs: an item whose scripts use any of these is not run (downloaded scripts are untrusted).
const SCAN = `local m = workspace:FindFirstChild("VFXStudy_Item")
if not m then return "{\\"missing\\":true}" end
local RISK = { "require%s*%(%s*%d", "loadstring", "getfenv", "setfenv", "HttpService", "TeleportService", "MarketplaceService", "DataStoreService", "GetObjects", "InsertService" }
local out = { scripts = 0, server = 0, client = 0, modules = 0, risky = {}, waits = {} }
for _, d in m:GetDescendants() do
  if d:IsA("LuaSourceContainer") then
    out.scripts += 1
    if d:IsA("ModuleScript") then out.modules += 1 elseif d:IsA("LocalScript") or (d:IsA("Script") and d.RunContext == Enum.RunContext.Client) then out.client += 1 else out.server += 1 end
    local ok, src = pcall(function() return d.Source end)
    src = ok and src or ""
    for _, pat in RISK do
      if string.find(src, pat) then table.insert(out.risky, d:GetFullName() .. ": " .. pat) end
    end
    for w in string.gmatch(src, "task%.wait%(%s*([%d%.]+)") do table.insert(out.waits, tonumber(w)) end
  end
end
return game:GetService("HttpService"):JSONEncode(out)`;

const DUMMY = `local old = workspace:FindFirstChild("VFXStudy_R15") if old then old:Destroy() end
local d = game:GetService("Players"):CreateHumanoidModelFromDescription(Instance.new("HumanoidDescription"), Enum.HumanoidRigType.R15)
d.Name = "VFXStudy_R15" d.HumanoidRootPart.Anchored = true
d.Parent = workspace
local base = workspace:FindFirstChild("Baseplate")
local top = base and (base.Position.Y + base.Size.Y / 2) or 0
d:PivotTo(CFrame.new(0, top + d.Humanoid.HipHeight + d.HumanoidRootPart.Size.Y / 2, 0))
return "dummy"`;

const ENABLE = `local m = workspace.VFXStudy_Item local n = 0
for _, d in m:GetDescendants() do
  if d:IsA("Script") and not d:IsA("LocalScript") and d.RunContext ~= Enum.RunContext.Client then d.Enabled = true n += 1 end
  if d:IsA("Sound") then d.Volume = 0 end
end
return "server scripts " .. n`;

// In Play (client): LocalScripts do not run inside workspace models, so copies run from PlayerScripts.
const CLIENT = `local m = workspace:WaitForChild("VFXStudy_Item", 15)
if not m then return "missing" end
local plr = game:GetService("Players").LocalPlayer
local n = 0
for _, d in m:GetDescendants() do
  if d:IsA("LocalScript") or (d:IsA("Script") and d.RunContext == Enum.RunContext.Client) then
    local c = d:Clone() c.Enabled = true c.Parent = plr:WaitForChild("PlayerScripts") n += 1
  end
end
local cf, size = m:GetBoundingBox()
local c = cf.Position
local dist = math.clamp(size.Magnitude * 0.9, 16, 120)
local view = CFrame.lookAt(c + Vector3.new(dist * 0.55, dist * 0.35, dist * 0.75), c)
local cam = workspace.CurrentCamera
local RS = game:GetService("RunService")
pcall(function() RS:UnbindFromRenderStep("VFXStudyCam") end)
RS:BindToRenderStep("VFXStudyCam", Enum.RenderPriority.Last.Value, function() cam.CameraType = Enum.CameraType.Scriptable cam.CFrame = view end)
if plr.Character then for _, p in plr.Character:GetDescendants() do if p:IsA("BasePart") or p:IsA("Decal") then p.LocalTransparencyModifier = 1 end end end
return "local copies " .. n`;

const CLEAN = `for _, n in { "VFXStudy_Item", "VFXStudy_R15" } do local x = workspace:FindFirstChild(n) if x then x:Destroy() end end
local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`;

// Start, peak and end from the video: tools/measure-video.mjs (skips black lead-in frames and the camera cut).

const results = fs.existsSync(path.join(OUT, "timing.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "timing.json"), "utf8")) : {};
for (const item of ITEMS.filter((i) => !filter || i.includes(filter))) {
  const rec = { at: new Date().toISOString() };
  try {
    execFileSync("node", [path.join(ROOT, "docs", "vfx-study", "tools", "studio-pass.mjs"), item, "keep"], { cwd: ROOT, stdio: "pipe", timeout: 400000 });
    rec.dummy = await lua(DUMMY);
    const scan = JSON.parse(await lua(SCAN));
    rec.scan = { scripts: scan.scripts, server: scan.server, client: scan.client, modules: scan.modules, waits: scan.waits?.slice(0, 30) };
    if (scan.missing) rec.error = "item not inserted";
    else if (scan.risky?.length) rec.skipped = "risky script APIs: " + scan.risky.join("; ");
    else if (!scan.scripts) rec.skipped = "no scripts in the item";
    else {
      rec.enable = await lua(ENABLE);
      rec.step = "play";
      await link.call("start_stop_play", { is_start: true, studio_id: SID }, 120000);
      await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 30000).catch(() => {});
      rec.step = "record";
      await startRecording();
      rec.step = "client";
      rec.client = await lua(CLIENT, "Client");
      await wait(7000);
      rec.step = "stop-record";
      const stop = JSON.parse((await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 120000)).text);
      const slug = item.split("/").pop().replace(/[^\w]+/g, "-").replace(/-$/, "");
      const file = path.join(OUT, `${slug}.mp4`);
      fs.copyFileSync(stop.artifacts.video, file);
      rec.video = `script-timing/${slug}.mp4`;
      rec.step = "measure";
      rec.timing = measure(file);
      delete rec.step;
      execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", file, "-vf", "fps=2,scale=200:-1,tile=8x2", "-frames:v", "1", file.replace(/\.mp4$/, "-strip.png")]);
    }
  } catch (e) {
    rec.error = String(e.message || e).slice(0, 300);
  }
  try {
    await link.call("start_stop_play", { is_start: false, studio_id: SID }, 120000);
  } catch {}
  await wait(1500);
  rec.clean = await lua(CLEAN).catch((e) => "clean failed " + e.message);
  results[item] = rec;
  fs.writeFileSync(path.join(OUT, "timing.json"), JSON.stringify(results, null, 1));
  console.log(item, JSON.stringify({ skipped: rec.skipped, error: rec.error, step: rec.step, scan: rec.scan && { s: rec.scan.scripts, c: rec.scan.client }, t: rec.timing && { start: rec.timing.start, peak: rec.timing.peak, end: rec.timing.end, d: rec.timing.peakDiff }, clean: rec.clean }));
}
link.stop();
