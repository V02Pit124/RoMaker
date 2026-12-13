// The animator's side in the main process: list and write animation files in the library, and put an
// animation into the open Roblox Studio (a KeyframeSequence plus an R15 preview dummy).
const fs = require("node:fs");
const path = require("node:path");
const gp = require("./gamePaths.cjs");

const ROBLOX = /\.(rbxm|rbxmx)$/i;
const SOURCE = /\.anim\.json$/i;
const STYLE_NAME = { 0: "Linear", 1: "Constant", 2: "Elastic", 3: "Cubic", 4: "Bounce", 5: "CubicV2" };
const DIR_NAME = { 0: "In", 1: "Out", 2: "InOut" };
const PRIORITIES = ["Idle", "Movement", "Action", "Action2", "Action3", "Action4", "Core"];

function posix(p) {
  return p.split(path.sep).join("/");
}

// root: RoMaker's folder (games/<id>/animations live there); library.root: the library.
function createAnimations({ library, studio, root: appRoot = path.dirname(library.root) }) {
  const root = library.root;
  const where = (rel) => ({ root: appRoot, libraryRoot: root, rel });

  // Folders that hold animations: library/animations and any pack's "animations" section.
  function animationDirs() {
    const dirs = [path.join(root, "animations")];
    const packs = path.join(root, "packs");
    if (fs.existsSync(packs)) {
      for (const e of fs.readdirSync(packs, { withFileTypes: true })) {
        if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
        try {
          const conf = JSON.parse(fs.readFileSync(path.join(packs, e.name, "romaker-pack.json"), "utf8"));
          const sec = conf.sections?.animations;
          const dir = typeof sec === "string" ? sec : sec?.dir;
          if (dir) dirs.push(path.join(packs, e.name, dir));
        } catch {}
      }
    }
    return dirs.filter((d) => fs.existsSync(d));
  }

  // The rig named near the top of an .anim.json ("R6" or "R15"), read from its first bytes so the list can
  // filter by rig without parsing 1 000+ files. Old files without "rig" count as R15.
  function rigOfFile(full) {
    let fd;
    try {
      fd = fs.openSync(full, "r");
      const buf = Buffer.alloc(400);
      const n = fs.readSync(fd, buf, 0, 400, 0);
      return /"rig"\s*:\s*"R6"/.test(buf.toString("utf8", 0, n)) ? "R6" : "R15";
    } catch {
      return "R15";
    } finally {
      if (fd !== undefined) fs.closeSync(fd);
    }
  }

  // A game's own clips: games/<id>/animations/*.anim.json.
  function gameClips(gameId) {
    const dir = path.join(gp.gameDir(appRoot, gameId), "animations");
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith(".") && SOURCE.test(e.name))
      .map((e) => {
        const st = fs.statSync(path.join(dir, e.name));
        return { rel: `games/${gameId}/animations/${e.name}`, name: e.name.replace(SOURCE, ""), kind: "romaker", rig: rigOfFile(path.join(dir, e.name)), size: st.size, mtime: st.mtimeMs };
      });
  }

  /** gameId: that game's clips plus the shared Roblox files and examples; null: the library's own clips (as before). */
  function list(gameId = null) {
    const out = gameId ? gameClips(gameId) : [];
    const walk = (dir, depth) => {
      if (depth > 6) return;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name.startsWith(".") || e.name.startsWith("_")) continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full, depth + 1);
        else if ((SOURCE.test(e.name) && !gameId) || ROBLOX.test(e.name)) {
          const st = fs.statSync(full);
          out.push({
            rel: posix(path.relative(root, full)),
            name: e.name.replace(SOURCE, "").replace(ROBLOX, ""),
            kind: SOURCE.test(e.name) ? "romaker" : "roblox",
            ...(SOURCE.test(e.name) ? { rig: rigOfFile(full) } : {}),
            size: st.size,
            mtime: st.mtimeMs,
          });
        }
      }
    };
    for (const d of animationDirs()) walk(d, 0);
    // Example animations that come with the romaker-animator skill (opened as copies).
    const examples = path.join(root, "skills", "romaker-animator", "examples");
    if (fs.existsSync(examples)) {
      for (const e of fs.readdirSync(examples)) {
        if (!SOURCE.test(e)) continue;
        const full = path.join(examples, e);
        out.push({ rel: posix(path.relative(root, full)), name: e.replace(SOURCE, ""), kind: "example", rig: rigOfFile(full), size: fs.statSync(full).size, mtime: fs.statSync(full).mtimeMs });
      }
    }
    return out.sort((a, b) => b.mtime - a.mtime);
  }

  // Pictures of an animation for Claude (frame sheet): in the game's animations/.sheets for a game
  // clip, else in library/.romaker/sheets. Takes the clip's rel (a bare name means a library clip).
  function sheetPath(rel) {
    return gp.sheetPath(where(String(rel || "animation")));
  }

  // The picture, and next to it the self-check report as text (<name>.check.txt).
  function writeSheet(rel, bytes, report) {
    if (!bytes || bytes.length > 12 * 1024 * 1024) throw new Error("Picture is too large");
    const full = sheetPath(rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = `${full}.${process.pid}.part`;
    fs.writeFileSync(tmp, Buffer.from(bytes));
    fs.renameSync(tmp, full);
    if (typeof report === "string") fs.writeFileSync(full.replace(/.png$/, ".check.txt"), report.slice(0, 200000));
    return full;
  }

  /** A clip's text: game clips from their game folder, anything else through the library. */
  function read(rel) {
    rel = String(rel || "");
    if (gp.gameOfRel(rel)) return fs.readFileSync(gp.resolveAnim(where(rel)), "utf8");
    // Library files (clips, examples, Roblox files): read the way the library:readText IPC does.
    const full = library.resolve(rel);
    if (fs.statSync(full).size > 8 * 1024 * 1024) throw new Error("Animation file is too large");
    return fs.readFileSync(full, "utf8");
  }

  // Where moved or copied clips go: the game's animations folder, or animations/RoMaker for "No game".
  function targetDir(gameId) {
    if (!gameId) return "animations/RoMaker";
    if (!fs.existsSync(path.join(gp.gameDir(appRoot, gameId), "game.json"))) throw new Error("That game does not exist.");
    return `games/${gameId}/animations`;
  }

  function freeRel(dir, name) {
    let rel = `${dir}/${name}.anim.json`;
    for (let i = 2; fs.existsSync(gp.resolveAnim(where(rel))); i++) rel = `${dir}/${name} ${i}.anim.json`;
    return rel;
  }

  function moveFile(from, to) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    try {
      fs.renameSync(from, to);
    } catch (e) {
      if (e.code !== "EXDEV") throw e;
      fs.copyFileSync(from, to);
      fs.rmSync(from, { force: true });
    }
  }

  /** Moves a clip (with its .rbxmx export and frame sheet) to a game, or to "No game" (gameId null). */
  function move(rel, gameId) {
    const from = gp.resolveAnim(where(rel));
    if (!SOURCE.test(rel) || !fs.existsSync(from)) throw new Error("That animation file is gone.");
    const dir = targetDir(gameId);
    const name = rel.split("/").pop().replace(SOURCE, "");
    if (rel === `${dir}/${name}.anim.json`) return { rel };
    const next = freeRel(dir, name);
    const to = gp.resolveAnim(where(next));
    moveFile(from, to);
    const exp = from.replace(SOURCE, ".rbxmx");
    const expTo = to.replace(SOURCE, ".rbxmx");
    if (fs.existsSync(exp) && !fs.existsSync(expTo)) moveFile(exp, expTo);
    const sheet = sheetPath(rel);
    const sheetTo = sheetPath(next);
    for (const [a, b] of [
      [sheet, sheetTo],
      [sheet.replace(/\.png$/, ".check.txt"), sheetTo.replace(/\.png$/, ".check.txt")],
    ]) {
      if (fs.existsSync(a)) moveFile(a, b);
    }
    return { rel: next };
  }

  /** Copies a clip into a game, or to "No game"; the copy gets its own chat and sheet when opened. */
  function copy(rel, gameId) {
    const from = SOURCE.test(rel) && gp.gameOfRel(rel) ? gp.resolveAnim(where(rel)) : null;
    const text = from ? fs.readFileSync(from, "utf8") : read(rel);
    const dir = targetDir(gameId);
    const next = freeRel(dir, rel.split("/").pop().replace(SOURCE, ""));
    write(next, text);
    return { rel: next };
  }

  // Only animation files in library/animations or in a game's animations folder can be written.
  function write(rel, text) {
    rel = posix(String(rel || ""));
    if (typeof text !== "string" || text.length > 8 * 1024 * 1024) throw new Error("Animation file is too large");
    const full = gp.resolveAnim(where(rel));
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = `${full}.${process.pid}.${Date.now()}.part`;
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, full);
    return { rel, mtime: fs.statSync(full).mtimeMs };
  }

  async function studioId(wanted) {
    let list;
    try {
      list = await studio.studios();
    } catch (e) {
      throw new Error(`Roblox Studio cannot be reached: ${String(e?.message || e).slice(0, 160)}`);
    }
    const s = (wanted && list.find((x) => x.id === wanted)) || list.find((x) => /edit/i.test(String(x.mode))) || list[0];
    if (!s?.id) throw new Error("Open Roblox Studio (with its MCP switched on) to insert the animation");
    if (!/edit/i.test(String(s.mode))) throw new Error("Stop the playtest in Studio first, then insert again");
    return s.id;
  }

  /**
   * payload: { name, loop, priority, preview, rig? ("R6" builds an R6 preview dummy), studioId?, keyframes: [{ time, poses: [{ name, parent, cf, weight, style, dir }], markers }] }
   */
  async function toStudio(payload) {
    const rig = payload?.rig === "R6" ? "R6" : "R15";
    const data = {
      rig,
      name: String(payload?.name || "RoMaker animation").replace(/[\r\n]/g, " ").slice(0, 80),
      loop: Boolean(payload?.loop),
      priority: PRIORITIES.includes(payload?.priority) ? payload.priority : "Action",
      preview: payload?.preview !== false,
      dummy: String(payload?.dummy || `RoMaker Preview (${rig})`).replace(/[\r\n]/g, " ").slice(0, 80),
      offset: Array.isArray(payload?.offset) ? payload.offset.slice(0, 3).map((v) => Number(v) || 0) : [0, 0, 0],
      keyframes: (payload?.keyframes || []).map((kf) => ({
        time: Number(kf.time) || 0,
        markers: (kf.markers || []).map(String),
        poses: (kf.poses || []).map((p) => ({
          name: String(p.name),
          parent: p.parent ? String(p.parent) : null,
          cf: p.cf.map(Number),
          weight: Number(p.weight),
          style: STYLE_NAME[p.style] || "Linear",
          dir: DIR_NAME[p.dir] || "In",
        })),
      })),
    };
    if (!data.keyframes.length) throw new Error("The animation has no keyframes yet");
    const json = JSON.stringify(data);
    if (json.includes("]==]")) throw new Error("Unexpected text in the animation");
    const sid = await studioId(payload?.studioId);
    const res = await studio.call("execute_luau", { studio_id: sid, datamodel_type: "Edit", code: luau(json) }, 60000);
    let out = null;
    try {
      out = JSON.parse(String(res.text).trim().split("\n").pop());
    } catch {}
    if (!out?.ok) throw new Error(`Studio could not insert the animation: ${String(out?.err || res.text || "no answer").slice(0, 200)}`);
    return out;
  }

  return { list, read, write, writeSheet, sheetPath, move, copy, toStudio };
}

// Builds the KeyframeSequence in ServerStorage › RoMaker Animations (replacing RoMaker's own copy of
// the same name), selects it, and keeps an R15 dummy in the Workspace that plays it in Play mode.
function luau(json) {
  return `local HS = game:GetService("HttpService")
local data = HS:JSONDecode([==[${json}]==])
local seqName, dummyName
local ok, err = pcall(function()
  local SS = game:GetService("ServerStorage")
  local folder = SS:FindFirstChild("RoMaker Animations")
  if not folder then folder = Instance.new("Folder"); folder.Name = "RoMaker Animations"; folder.Parent = SS end
  local old = folder:FindFirstChild(data.name)
  if old and old:IsA("KeyframeSequence") then old:Destroy() end
  local ks = Instance.new("KeyframeSequence")
  ks.Name = data.name
  ks.Loop = data.loop
  ks.Priority = Enum.AnimationPriority[data.priority]
  for _, kf in ipairs(data.keyframes) do
    local k = Instance.new("Keyframe")
    k.Time = kf.time
    local made = {}
    for _, p in ipairs(kf.poses) do
      local pose = Instance.new("Pose")
      pose.Name = p.name
      pose.CFrame = CFrame.new(table.unpack(p.cf))
      pose.Weight = p.weight
      pose.EasingStyle = Enum.PoseEasingStyle[p.style]
      pose.EasingDirection = Enum.PoseEasingDirection[p.dir]
      pose.Parent = (p.parent and made[p.parent]) or k
      made[p.name] = pose
    end
    for _, m in ipairs(kf.markers) do
      local km = Instance.new("KeyframeMarker"); km.Name = m; km.Parent = k
    end
    k.Parent = ks
  end
  ks.Parent = folder
  pcall(function() game:GetService("Selection"):Set({ ks }) end)
  seqName = ks:GetFullName()

  if not data.preview then return end
  local dummy = workspace:FindFirstChild(data.dummy)
  if not dummy then
    -- An R15 (or, for an R6 clip, R6) rig exactly as Roblox builds a default avatar.
    local desc = Instance.new("HumanoidDescription")
    desc.HeadColor = Color3.fromRGB(245, 205, 48); desc.LeftArmColor = desc.HeadColor; desc.RightArmColor = desc.HeadColor
    desc.TorsoColor = Color3.fromRGB(13, 105, 172)
    desc.LeftLegColor = Color3.fromRGB(164, 189, 71); desc.RightLegColor = desc.LeftLegColor
    dummy = game:GetService("Players"):CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType[data.rig])
    dummy.Name = data.dummy
    local hrp = dummy:FindFirstChild("HumanoidRootPart")
    hrp.Anchored = true
    dummy.PrimaryPart = hrp
    -- Next to the first preview dummy when there is one (several characters keep their spacing),
    -- otherwise in front of the camera.
    local main = workspace:FindFirstChild("RoMaker Preview (R15)")
    local base
    if main and main ~= dummy and main:FindFirstChild("HumanoidRootPart") then
      base = main.HumanoidRootPart.CFrame
    else
      local cam = workspace.CurrentCamera
      local at = cam and (cam.CFrame * CFrame.new(0, 0, -14)).Position or Vector3.new(0, 3, 0)
      base = CFrame.new(at.X, at.Y, at.Z)
    end
    local o = data.offset
    dummy:PivotTo(base * CFrame.new(o[1], 0, o[2]) * CFrame.Angles(0, math.rad(o[3]), 0))
    local s = Instance.new("Script")
    s.Name = "PlayRoMakerAnimation"
    s.Source = [[-- Plays the RoMaker animation named in this script's "Animation" attribute during Play (Studio only).
local ks = game:GetService("ServerStorage"):WaitForChild("RoMaker Animations"):WaitForChild(script:GetAttribute("Animation"))
local ok, id = pcall(function() return game:GetService("AnimationClipProvider"):RegisterAnimationClip(ks) end)
if not ok then ok, id = pcall(function() return game:GetService("KeyframeSequenceProvider"):RegisterKeyframeSequence(ks) end) end
if not ok then warn("RoMaker preview: " .. tostring(id)) return end
local anim = Instance.new("Animation")
anim.AnimationId = id
local track = script.Parent:WaitForChild("Humanoid"):WaitForChild("Animator"):LoadAnimation(anim)
track.Looped = true
track:Play()]]
    s.Parent = dummy
    dummy.Parent = workspace
  end
  local s = dummy:FindFirstChild("PlayRoMakerAnimation")
  if s then s:SetAttribute("Animation", data.name) end
  dummyName = dummy:GetFullName()
end)
local out = { ok = ok, err = (not ok) and tostring(err) or nil, sequence = seqName, dummy = dummyName }
return HS:JSONEncode(out)`;
}

module.exports = { createAnimations };
