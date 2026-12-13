// Plays RoMaker clips on a real R15 rig in the EMPTY Studio place and records each one:
// the clip goes in as a KeyframeSequence (exactly what RoMaker exports: rbxmx.js keyframesFor), an R15 dummy is
// built with Players:CreateHumanoidModelFromDescription(R15), Play starts, a script plays the sequence on the
// dummy's Animator, the camera is pinned on the dummy, and the video is copied to docs/r15-switch/video/<slug>.mp4.
// Afterwards everything inserted is destroyed. Never saves.
// Usage: node docs/r15-switch/tools/studio-anim.mjs <file.anim.json | starter:<id>> [...]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { normalizeClip } from "../../../src/lib/anim/clip.js";
import { keyframesFor } from "../../../src/lib/anim/rbxmx.js";
import { STARTERS } from "../../../src/lib/anim/presets.js";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const OUT = path.join(ROOT, "docs", "r15-switch", "video");
fs.mkdirSync(OUT, { recursive: true });

const clips = process.argv.slice(2).map((a) => {
  if (a.startsWith("starter:")) return STARTERS.find((s) => s.id === a.slice(8)).make();
  return normalizeClip(JSON.parse(fs.readFileSync(a, "utf8")));
});
if (!clips.length) {
  console.error("usage: studio-anim.mjs <file.anim.json | starter:id> ...");
  process.exit(1);
}

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) {
  console.error("ABORT: empty place not connected");
  process.exit(1);
}
const SID = target.id;
const lua = async (code, dm = "Edit") => (await link.call("execute_luau", { code, datamodel_type: dm, studio_id: SID }, 120000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (s) => s.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");

const CLEAN = `for _, n in { "VFXStudy_R15", "VFXStudy_Anims" } do
  local a = workspace:FindFirstChild(n) or game:GetService("ServerStorage"):FindFirstChild(n)
  if a then a:Destroy() end
end
local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`;

const results = [];
for (const clip of clips) {
  const data = JSON.stringify({ name: clip.name, loop: clip.loop, priority: clip.priority, keyframes: keyframesFor(clip) });
  const BUILD = `local HS = game:GetService("HttpService")
local data = HS:JSONDecode([==[${data}]==])
${CLEAN.replace(/return table.concat.*$/, "")}
local folder = Instance.new("Folder") folder.Name = "VFXStudy_Anims" folder.Parent = game:GetService("ServerStorage")
local function enumOf(E, v) for _, e in E:GetEnumItems() do if e.Value == v then return e end end return E:GetEnumItems()[1] end
local ks = Instance.new("KeyframeSequence") ks.Name = "Clip" ks.Loop = true ks.Priority = Enum.AnimationPriority[data.priority]
for _, kf in ipairs(data.keyframes) do
  local k = Instance.new("Keyframe") k.Time = kf.time
  local made = {}
  for _, p in ipairs(kf.poses) do
    local pose = Instance.new("Pose") pose.Name = p.name pose.CFrame = CFrame.new(table.unpack(p.cf)) pose.Weight = p.weight
    pose.EasingStyle = enumOf(Enum.PoseEasingStyle, p.style) pose.EasingDirection = enumOf(Enum.PoseEasingDirection, p.dir)
    pose.Parent = (p.parent and made[p.parent]) or k
    made[p.name] = pose
  end
  k.Parent = ks
end
ks.Parent = folder
local desc = Instance.new("HumanoidDescription")
local grey = Color3.fromRGB(163, 162, 165)
desc.HeadColor = grey desc.TorsoColor = Color3.fromRGB(110, 92, 255) desc.LeftArmColor = grey desc.RightArmColor = grey desc.LeftLegColor = Color3.fromRGB(70, 70, 82) desc.RightLegColor = desc.LeftLegColor
local dummy = game:GetService("Players"):CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)
dummy.Name = "VFXStudy_R15"
dummy.HumanoidRootPart.Anchored = true
local s = Instance.new("Script") s.Name = "Play"
s.Source = [[local ks = game:GetService("ServerStorage"):WaitForChild("VFXStudy_Anims"):WaitForChild("Clip")
local ok, id = pcall(function() return game:GetService("AnimationClipProvider"):RegisterAnimationClip(ks) end)
if not ok then ok, id = pcall(function() return game:GetService("KeyframeSequenceProvider"):RegisterKeyframeSequence(ks) end) end
local a = Instance.new("Animation") a.AnimationId = id
local tr = script.Parent:WaitForChild("Humanoid"):WaitForChild("Animator"):LoadAnimation(a)
tr.Looped = true tr:Play(0)]]
s.Parent = dummy
dummy.Parent = workspace
local base = workspace:FindFirstChild("Baseplate")
local top = base and (base.Position.Y + base.Size.Y / 2) or 0
dummy:PivotTo(CFrame.new(0, top + dummy.Humanoid.HipHeight + dummy.HumanoidRootPart.Size.Y / 2, 0) * CFrame.Angles(0, math.rad(180), 0))
return "built " .. #ks:GetKeyframes() .. " keyframes"`;
  const rec = { name: clip.name, length: clip.length };
  try {
    rec.built = await lua(BUILD);
    await link.call("start_stop_play", { is_start: true, studio_id: SID }, 120000);
    await wait(2500);
    rec.aim = await lua(`local d = workspace:WaitForChild("VFXStudy_R15", 10)
local c = d.HumanoidRootPart.Position
local view = CFrame.lookAt(c + Vector3.new(4.5, 0.8, 6.5), c + Vector3.new(0, -0.6, 0))
local cam = workspace.CurrentCamera
local RS = game:GetService("RunService")
pcall(function() RS:UnbindFromRenderStep("VFXStudyCam") end)
RS:BindToRenderStep("VFXStudyCam", Enum.RenderPriority.Last.Value, function() cam.CameraType = Enum.CameraType.Scriptable cam.CFrame = view end)
local plr = game:GetService("Players").LocalPlayer
if plr and plr.Character then for _, p in plr.Character:GetDescendants() do if p:IsA("BasePart") or p:IsA("Decal") then p.LocalTransparencyModifier = 1 end end end
return "aimed"`, "Client");
    // A recording left over from an earlier run blocks a new one: stop it first (an error here is normal).
    await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 30000).catch(() => {});
    await link.call("video_capture", { is_start: true, datamodel_type: "Client", studio_id: SID }, 60000);
    await wait(Math.min(8000, Math.max(2500, clip.length * 2000 + 600)));
    const stop = JSON.parse((await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 120000)).text);
    rec.server = await lua(`local d = workspace:FindFirstChild("VFXStudy_R15") local an = d and d.Humanoid:FindFirstChildOfClass("Animator")
local n = an and #an:GetPlayingAnimationTracks() or -1 return "playing tracks " .. n`, "Server").catch((e) => "server? " + e.message);
    const file = path.join(OUT, `${slug(clip.name)}.mp4`);
    fs.copyFileSync(stop.artifacts.video, file);
    rec.video = path.relative(path.join(ROOT, "docs", "r15-switch"), file).split(path.sep).join("/");
  } catch (e) {
    rec.error = String(e.message || e).slice(0, 300);
  }
  try {
    await link.call("start_stop_play", { is_start: false, studio_id: SID }, 120000);
  } catch {}
  await wait(1500);
  rec.clean = await lua(CLEAN).catch((e) => "clean failed " + e.message);
  results.push(rec);
  console.log(JSON.stringify(rec));
}
const logFile = path.join(OUT, "anims.json");
const prev = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, "utf8")) : [];
fs.writeFileSync(logFile, JSON.stringify([...prev.filter((p) => !results.some((r) => r.name === p.name)), ...results], null, 1));
link.stop();
