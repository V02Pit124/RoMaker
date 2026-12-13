// End-to-end proof of the R15 skill template, in the EMPTY place only (VFXStudyEmpty.rbxlx):
//   1. the element's two effects (make-skill.mjs output) go to Studio through RoMaker's own Send to Studio
//      (electron/vfx.cjs toStudio), then become ReplicatedStorage.Skills.<Element>.Kit / DarkKit;
//   2. skill.anim.json goes in as a KeyframeSequence (rbxmx.js keyframesFor, with its Charge/Hit markers);
//   3. SkillRuntime + CameraFX go in as ModuleScripts, an R15 caster dummy + a target dummy are built,
//      a server Script casts the skill on the caster every 4.5 s, a LocalScript runs the client visuals;
//   4. Play, the camera is pinned, a video is recorded and measured; Stop;
//   5. the two kits are put in the workspace for map-check.mjs (run separately), or everything is deleted.
// Never saves. Usage: node docs/r15-switch/tools/skill-proof.mjs <element> [--keep-for-map-check]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { normalizeClip } from "../../../src/lib/anim/clip.js";
import { keyframesFor } from "../../../src/lib/anim/rbxmx.js";
import { layerInstance } from "../../../src/lib/vfx/effect.js";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const { createVfx } = require(path.join(ROOT, "electron", "vfx.cjs"));
const TPL = path.join(ROOT, "library", "vfx", "RoMaker", "templates", "skill-r15");
const OUT = path.join(ROOT, "docs", "r15-switch", "skill-proof");
fs.mkdirSync(OUT, { recursive: true });

const element = process.argv[2];
const keep = process.argv.includes("--keep-for-map-check");
const template = JSON.parse(fs.readFileSync(path.join(TPL, "template.json"), "utf8"));
const el = template.elements[element];
if (!el) throw new Error("unknown element " + element);
const fxFile = (twin) => path.join(ROOT, "library", "vfx", "RoMaker", `${el.label} Skill${twin ? " (dark twin)" : ""}.vfx.json`);
if (!fs.existsSync(fxFile(false))) execFileSync("node", [path.join(TPL, "make-skill.mjs"), element], { cwd: ROOT });

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) {
  console.error("ABORT: empty place not connected");
  process.exit(1);
}
const SID = target.id;
// RoMaker's Send to Studio, pinned to the empty place (its own studioId() would take the first Edit studio).
const pinned = { studios: async () => [{ ...target, mode: "Edit" }], call: (n, a, t) => link.call(n, { ...a, studio_id: SID }, t) };
const vfx = createVfx({ library: { root: path.join(ROOT, "library"), resolve: (r) => path.join(ROOT, "library", r) }, studio: pinned, root: ROOT });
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

const MINE = ["VFXStudy_Caster", "VFXStudy_Target"];
const CLEAN = `local RS = game:GetService("ReplicatedStorage")
for _, n in { ${MINE.map((m) => `"${m}"`).join(", ")} } do local a = workspace:FindFirstChild(n) if a then a:Destroy() end end
for _, n in { "${el.label} Skill", "${el.label} Skill (dark twin)" } do local a = workspace:FindFirstChild(n) if a then a:Destroy() end end
local pv = workspace:FindFirstChild("RoMaker VFX Preview")
if pv and pv:GetAttribute("VFXStudy") then pv:Destroy() end
for _, n in { "Skills", "SkillRuntime", "CameraFX", "SkillRuntimeEvent" } do local a = RS:FindFirstChild(n) if a and a:GetAttribute("VFXStudy") == true then a:Destroy() end end
local ss = game:GetService("ServerStorage"):FindFirstChild("VFXStudy_Anims") if ss then ss:Destroy() end
local sss = game:GetService("ServerScriptService"):FindFirstChild("VFXStudy_SkillServer") if sss then sss:Destroy() end
local sps = game:GetService("StarterPlayer").StarterPlayerScripts:FindFirstChild("VFXStudy_SkillClient") if sps then sps:Destroy() end
local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end
local r = {} for _, c in RS:GetChildren() do table.insert(r, c.Name) end
return table.concat(t, ",") .. " | RS: " .. table.concat(r, ",")`;

const res = { element, at: new Date().toISOString() };
try {
  res.before = await lua(`local pv = workspace:FindFirstChild("RoMaker VFX Preview") return pv and "preview folder exists" or "no preview folder"`);
  // 1. Send both effects with RoMaker's own exporter.
  for (const twin of [false, true]) {
    const effect = JSON.parse(fs.readFileSync(fxFile(twin), "utf8"));
    const out = await vfx.toStudio({ effect, textures: {}, layers: effect.layers.map((l) => ({ ...l, ...layerInstance(l) })) });
    res[twin ? "sentTwin" : "sent"] = out.model;
  }
  const json = (s) => JSON.stringify(s);
  const sources = { runtime: fs.readFileSync(path.join(TPL, "SkillRuntime.luau"), "utf8"), camera: fs.readFileSync(path.join(ROOT, "library", "skills", "romaker-camera", "CameraFX.luau"), "utf8") };
  const clip = normalizeClip(JSON.parse(fs.readFileSync(path.join(TPL, "skill.anim.json"), "utf8")));
  const data = json({ keyframes: keyframesFor(clip), sources, label: el.label, sound: el.sound, colour: el.palette.main, hold: template.anim.hold });
  if (data.includes("]==]")) throw new Error("unexpected text");
  // 2-3. Folder, kits, anim, modules, dummies, scripts.
  res.built = await lua(`local HS = game:GetService("HttpService")
local RS = game:GetService("ReplicatedStorage")
local data = HS:JSONDecode([==[${data}]==])
local pv = workspace:FindFirstChild("RoMaker VFX Preview")
if pv and ${res.before === "no preview folder" ? "true" : "false"} then pv:SetAttribute("VFXStudy", true) end
local skills = Instance.new("Folder") skills.Name = "Skills" skills:SetAttribute("VFXStudy", true) skills.Parent = RS
local f = Instance.new("Folder") f.Name = data.label f.Parent = skills
f:SetAttribute("Hold", data.hold) f:SetAttribute("Cooldown", 3) f:SetAttribute("Damage", 10) f:SetAttribute("Range", 9)
f:SetAttribute("SoundId", data.sound) f:SetAttribute("Colour", Color3.fromHex(data.colour)) f:SetAttribute("Camera", "heavy")
local kit = pv:FindFirstChild(data.label .. " Skill") local twin = pv:FindFirstChild(data.label .. " Skill (dark twin)")
kit:Clone().Parent = f f:FindFirstChild(kit.Name).Name = "Kit"
twin:Clone().Parent = f f:FindFirstChild(twin.Name).Name = "DarkKit"
kit:Destroy() twin:Destroy()
if pv:GetAttribute("VFXStudy") and #pv:GetChildren() == 0 then pv:Destroy() end
local function module(name, src) local m = Instance.new("ModuleScript") m.Name = name m.Source = src m:SetAttribute("VFXStudy", true) m.Parent = RS end
module("SkillRuntime", data.sources.runtime) module("CameraFX", data.sources.camera)
local folder = Instance.new("Folder") folder.Name = "VFXStudy_Anims" folder.Parent = game:GetService("ServerStorage")
local function enumOf(E, v) for _, e in E:GetEnumItems() do if e.Value == v then return e end end return E:GetEnumItems()[1] end
local ks = Instance.new("KeyframeSequence") ks.Name = "Cast" ks.Loop = false ks.Priority = Enum.AnimationPriority.Action
for _, kf in ipairs(data.keyframes) do
  local k = Instance.new("Keyframe") k.Time = kf.time
  local made = {}
  for _, p in ipairs(kf.poses) do
    local pose = Instance.new("Pose") pose.Name = p.name pose.CFrame = CFrame.new(table.unpack(p.cf)) pose.Weight = p.weight
    pose.EasingStyle = enumOf(Enum.PoseEasingStyle, p.style) pose.EasingDirection = enumOf(Enum.PoseEasingDirection, p.dir)
    pose.Parent = (p.parent and made[p.parent]) or k
    made[p.name] = pose
  end
  for _, m in ipairs(kf.markers or {}) do local mk = Instance.new("KeyframeMarker") mk.Name = m mk.Parent = k end
  k.Parent = ks
end
ks.Parent = folder
local base = workspace:FindFirstChild("Baseplate")
local top = base and (base.Position.Y + base.Size.Y / 2) or 0
local function dummy(name, colour, cf)
  local desc = Instance.new("HumanoidDescription")
  local grey = Color3.fromRGB(163, 162, 165)
  desc.HeadColor = grey desc.TorsoColor = colour desc.LeftArmColor = grey desc.RightArmColor = grey desc.LeftLegColor = Color3.fromRGB(70, 70, 82) desc.RightLegColor = desc.LeftLegColor
  local d = game:GetService("Players"):CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)
  d.Name = name d.HumanoidRootPart.Anchored = true d.Parent = workspace
  d:PivotTo(CFrame.new(0, top + d.Humanoid.HipHeight + d.HumanoidRootPart.Size.Y / 2, 0) * cf)
  return d
end
dummy("VFXStudy_Caster", Color3.fromRGB(110, 92, 255), CFrame.Angles(0, math.rad(90), 0))
dummy("VFXStudy_Target", Color3.fromRGB(200, 70, 70), CFrame.new(-6, 0, 0) * CFrame.Angles(0, math.rad(-90), 0))
local s = Instance.new("Script") s.Name = "VFXStudy_SkillServer"
s.Source = [[local RS = game:GetService("ReplicatedStorage")
local Runtime = require(RS:WaitForChild("SkillRuntime"))
Runtime.server()
local folder = RS.Skills:WaitForChild("${el.label}")
local ks = game:GetService("ServerStorage"):WaitForChild("VFXStudy_Anims"):WaitForChild("Cast")
local ok, id = pcall(function() return game:GetService("AnimationClipProvider"):RegisterAnimationClip(ks) end)
if not ok then ok, id = pcall(function() return game:GetService("KeyframeSequenceProvider"):RegisterKeyframeSequence(ks) end) end
local a = Instance.new("Animation") a.Name = "Cast" a.AnimationId = id a.Parent = folder
local caster = workspace:WaitForChild("VFXStudy_Caster")
local target = workspace:WaitForChild("VFXStudy_Target")
local animator = caster.Humanoid:WaitForChild("Animator")
task.wait(3)
while caster.Parent do
  target.Humanoid.Health = target.Humanoid.MaxHealth
  workspace:SetAttribute("VFXStudyCastAt", workspace:GetServerTimeNow())
  Runtime.cast(folder, caster, animator, caster.HumanoidRootPart, folder:GetAttribute("Hold"))
  task.delay(folder:GetAttribute("Hold") + 0.9, function() workspace:SetAttribute("VFXStudyHealthAfterHit", target.Humanoid.Health) end)
  task.wait(4.5)
end]]
s.Parent = game:GetService("ServerScriptService")
local c = Instance.new("LocalScript") c.Name = "VFXStudy_SkillClient"
c.Source = [[require(game:GetService("ReplicatedStorage"):WaitForChild("SkillRuntime")).client()]]
c.Parent = game:GetService("StarterPlayer").StarterPlayerScripts
return "kits " .. #f:GetChildren() .. ", keyframes " .. #ks:GetKeyframes()`);
  // 4. Play, record, stop.
  await link.call("start_stop_play", { is_start: true, studio_id: SID }, 120000);
  await wait(1500);
  res.aim = await lua(`local c = workspace:WaitForChild("VFXStudy_Caster", 10).HumanoidRootPart.Position + Vector3.new(-3, 0, 0)
local view = CFrame.lookAt(c + Vector3.new(-1.5, 2, 10.5), c + Vector3.new(0, -0.2, 0))
local cam = workspace.CurrentCamera
local RS = game:GetService("RunService")
pcall(function() RS:UnbindFromRenderStep("VFXStudyCam") end)
RS:BindToRenderStep("VFXStudyCam", Enum.RenderPriority.Camera.Value, function() cam.CameraType = Enum.CameraType.Scriptable cam.CFrame = view end)
local plr = game:GetService("Players").LocalPlayer
if plr and plr.Character then plr.Character:PivotTo(CFrame.new(0, -400, 0)) for _, p in plr.Character:GetDescendants() do if p:IsA("BasePart") then p.Anchored = true p.LocalTransparencyModifier = 1 end end end
return "aimed"`, "Client");
  await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 30000).catch(() => {});
  await startRecording();
  await wait(8500);
  const stop = JSON.parse((await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 120000)).text);
  res.server = await lua(`local t = workspace:FindFirstChild("VFXStudy_Target") return "target health after the hit " .. tostring(workspace:GetAttribute("VFXStudyHealthAfterHit")) .. " (reset to " .. (t and t.Humanoid.MaxHealth or -1) .. " before each cast)" .. ", casts at " .. tostring(workspace:GetAttribute("VFXStudyCastAt"))`, "Server").catch((e) => "server? " + e.message);
  const file = path.join(OUT, `${element}-skill.mp4`);
  fs.copyFileSync(stop.artifacts.video, file);
  res.video = `skill-proof/${element}-skill.mp4`;
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", file, "-vf", "fps=4,scale=240:-1,tile=8x4", "-frames:v", "1", file.replace(/\.mp4$/, "-strip.png")]);
  res.strip = `skill-proof/${element}-skill-strip.png`;
} catch (e) {
  res.error = String(e.message || e).slice(0, 400);
}
try {
  await link.call("start_stop_play", { is_start: false, studio_id: SID }, 120000);
} catch {}
await wait(1500);
if (keep && !res.error) {
  // Kits into the workspace for map-check.mjs --effect=…, the rest deleted.
  res.mapCheck = await lua(`local f = game:GetService("ReplicatedStorage").Skills["${el.label}"]
local a = f.Kit:Clone() a.Name = "${el.label} Skill" a.Parent = workspace
local b = f.DarkKit:Clone() b.Name = "${el.label} Skill (dark twin)" b.Parent = workspace
for _, m in { a, b } do for _, d in m:GetDescendants() do if d:IsA("Script") then d:Destroy() end end m:PivotTo(CFrame.new(0, 3.5, -8)) end
return "kits in workspace"`);
  res.clean = await lua(CLEAN.replace(/for _, n in \{ "[^"]+ Skill", "[^"]+ Skill \(dark twin\)" \} do[^\n]*\n/, ""));
} else res.clean = await lua(CLEAN);
fs.writeFileSync(path.join(OUT, `${element}.json`), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
link.stop();
