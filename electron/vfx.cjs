// The VFX page's side in the main process: effect files (.vfx.json) per game or in the library, the
// starter effects that come with the romaker-vfx skill, frame sheets for Claude, and "Send to Studio".
const fs = require("node:fs");
const path = require("node:path");
const gp = require("./gamePaths.cjs");
const flipbook = require("./flipbook.cjs");
// Enum.ParticleFlipbookLayout / ParticleFlipbookMode values (src/lib/roblox/enums.js).
const FLIP_LAYOUT = { Grid2x2: 1, Grid4x4: 2, Grid8x8: 3 };
const FLIP_ONESHOT = 1;

const EFFECT = /\.vfx\.json$/i;
const posix = (p) => p.split(path.sep).join("/");

function createVfx({ library, studio, root: appRoot = path.dirname(library.root) }) {
  const root = library.root;
  const where = (rel) => ({ root: appRoot, libraryRoot: root, rel });

  function filesIn(dir, relOf, kind) {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith(".") && EFFECT.test(e.name))
      .map((e) => {
        const st = fs.statSync(path.join(dir, e.name));
        return { rel: relOf(e.name), name: e.name.replace(EFFECT, ""), kind, size: st.size, mtime: st.mtimeMs };
      });
  }

  /** gameId: that game's effects; null: the library's own (vfx/RoMaker). Starters are always listed. */
  function list(gameId = null) {
    const mine = gameId
      ? filesIn(path.join(gp.gameDir(appRoot, gameId), "vfx"), (n) => `games/${gameId}/vfx/${n}`, "mine")
      : filesIn(path.join(root, "vfx", "RoMaker"), (n) => `vfx/RoMaker/${n}`, "mine");
    const starters = filesIn(path.join(root, "skills", "romaker-vfx", "examples"), (n) => `skills/romaker-vfx/examples/${n}`, "starter").sort((a, b) => a.name.localeCompare(b.name));
    return [...mine.sort((a, b) => b.mtime - a.mtime), ...starters];
  }

  function read(rel) {
    rel = String(rel || "");
    const full = gp.gameOfRel(rel) || rel.startsWith("vfx/") ? gp.resolveVfx(where(rel)) : library.resolve(rel);
    if (!EFFECT.test(full)) throw new Error("Not an effect file");
    if (fs.statSync(full).size > 4 * 1024 * 1024) throw new Error("Effect file is too large");
    return fs.readFileSync(full, "utf8");
  }

  function write(rel, text) {
    rel = posix(String(rel || ""));
    if (typeof text !== "string" || text.length > 4 * 1024 * 1024) throw new Error("Effect file is too large");
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("The effect is not valid JSON");
    }
    if (data?.format !== "romaker-vfx") throw new Error("This is not a RoMaker effect (.vfx.json)");
    const full = gp.resolveVfx(where(rel));
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = `${full}.${process.pid}.${Date.now()}.part`;
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, full);
    return { rel, mtime: fs.statSync(full).mtimeMs };
  }

  function sheetPath(rel) {
    return gp.vfxSheetPath(where(String(rel || "effect")));
  }

  function writeSheet(rel, bytes, report) {
    if (!bytes || bytes.length > 12 * 1024 * 1024) throw new Error("Picture is too large");
    const full = sheetPath(rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const tmp = `${full}.${process.pid}.part`;
    fs.writeFileSync(tmp, Buffer.from(bytes));
    fs.renameSync(tmp, full);
    if (typeof report === "string") fs.writeFileSync(full.replace(/\.png$/, ".check.txt"), report.slice(0, 200000));
    return full;
  }

  /* ---------- Send to Studio ---------- */

  // Studio's local content folder (textures there load as rbxasset://…): the newest installed version.
  function contentFolder() {
    const base = path.join(process.env.LOCALAPPDATA || "", "Roblox", "Versions");
    let best = null;
    try {
      for (const e of fs.readdirSync(base, { withFileTypes: true })) {
        if (!e.isDirectory()) continue;
        const dir = path.join(base, e.name);
        if (!fs.existsSync(path.join(dir, "RobloxStudioBeta.exe")) || !fs.existsSync(path.join(dir, "content"))) continue;
        const m = fs.statSync(path.join(dir, "RobloxStudioBeta.exe")).mtimeMs;
        if (!best || m > best.m) best = { dir: path.join(dir, "content"), m };
      }
    } catch {}
    return best?.dir || null;
  }

  // Textures for Studio: built-ins and library files go into the content folder; Roblox ids stay as they are.
  // A library flipbook in a grid Roblox cannot play (5x5, 6x5, 3x4 …) is repacked to 4x4 / 8x8 first (a new file
  // next to it, see flipbook.cjs) and its layers get the matching FlipbookLayout, so a particle never shows the
  // whole sheet. `flips` collects texture → layout name.
  async function studioTextures(layers, textures, flips = {}) {
    const content = contentFolder();
    const out = {};
    const dir = content ? path.join(content, "romaker") : null;
    if (dir) fs.mkdirSync(dir, { recursive: true });
    for (const l of layers) {
      const tex = String(l.props?.Texture || "");
      if (out[tex] !== undefined) continue;
      const builtin = tex.match(/^builtin:([a-z]+)$/)?.[1];
      if (builtin && dir && textures?.[builtin]) {
        fs.writeFileSync(path.join(dir, `vfx-${builtin}.png`), Buffer.from(textures[builtin], "base64"));
        out[tex] = `rbxasset://romaker/vfx-${builtin}.png`;
      } else if (tex.startsWith("library:") && dir) {
        let src = library.resolve(tex.slice(8));
        const g = flipbook.gridOf(src);
        if (g) {
          if (flipbook.playable(g.cols, g.rows)) flips[tex] = `Grid${g.cols}x${g.rows}`;
          else {
            try {
              const r = await flipbook.repackFile(src);
              src = r.file;
              flips[tex] = r.layout;
            } catch {}
          }
        }
        const name = `lib-${path.basename(src).replace(/[^a-z0-9._-]/gi, "_")}`;
        fs.copyFileSync(src, path.join(dir, name));
        out[tex] = `rbxasset://romaker/${name}`;
      } else out[tex] = /^rbxasset/.test(tex) ? tex : "";
    }
    return out;
  }

  // Property values as tagged JSON the Luau side turns into Roblox types.
  function tag(v) {
    if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
    if (Array.isArray(v) && v.length && "v" in v[0]) return { __t: "nseq", k: v.map((k) => [Number(k.t) || 0, Number(k.v) || 0, Number(k.e) || 0]) };
    if (Array.isArray(v) && v.length && "r" in v[0]) return { __t: "cseq", k: v.map((k) => [Number(k.t) || 0, Number(k.r) || 0, Number(k.g) || 0, Number(k.b) || 0]) };
    if (v && typeof v === "object" && "min" in v) return { __t: "range", min: Number(v.min) || 0, max: Number(v.max) || 0 };
    if (v && typeof v === "object" && "z" in v) return { __t: "v3", x: Number(v.x) || 0, y: Number(v.y) || 0, z: Number(v.z) || 0 };
    if (v && typeof v === "object" && "x" in v && "y" in v) return { __t: "v2", x: Number(v.x) || 0, y: Number(v.y) || 0 };
    return null;
  }

  // A flipbook texture plays as a flipbook: FlipbookLayout from the sheet, OneShot unless the layer says otherwise.
  function flipProps(props = {}, flips) {
    const layout = flips[String(props.Texture ?? "")];
    if (!layout || props.FlipbookLayout !== undefined) return props;
    return { ...props, FlipbookLayout: FLIP_LAYOUT[layout], FlipbookMode: props.FlipbookMode ?? FLIP_ONESHOT };
  }

  async function studioId() {
    const list = await studio.studios();
    const s = list.find((x) => /edit/i.test(String(x.mode))) || list[0];
    if (!s?.id) throw new Error("Open Roblox Studio (with its MCP switched on) to send the effect");
    if (!/edit/i.test(String(s.mode))) throw new Error("Stop the playtest in Studio first, then send again");
    return s.id;
  }

  const ANCHOR_Y = { ground: 0.05, feet: 0.05, hand: 2.17, torso: 3.44, weapon: 2.6 }; // R15 rest pose (rig.js)

  /** payload: { effect, layers: [layer + {className, props}], textures: { builtinName: base64 png } } */
  async function toStudio(payload) {
    const effect = payload?.effect;
    if (!effect?.layers?.length) throw new Error("The effect has no layers yet");
    const layers = payload.layers || [];
    const flips = {};
    const tex = await studioTextures(layers, payload.textures, flips);
    const data = {
      name: String(effect.name || "RoMaker effect").replace(/[\r\n]/g, " ").slice(0, 60),
      length: Number(effect.length) || 1,
      loop: Boolean(effect.loop),
      anchorY: ANCHOR_Y[effect.anchor] ?? 0.05,
      syncAt: syncAt(effect),
      layers: layers
        .filter((l) => !l.hidden)
        .map((l) => ({
          id: l.id,
          follow: l.follow,
          kind: l.kind,
          label: String(l.label || l.kind).slice(0, 40),
          className: l.className,
          offset: l.offset || [0, 0, 0],
          area: l.area || [0, 0, 0],
          at: l.at,
          count: l.count,
          start: l.start,
          stop: l.end,
          from: l.from,
          to: l.to,
          swing: l.swing,
          props: Object.fromEntries(
            Object.entries(flipProps(l.props, flips))
              .filter(([k]) => k !== "Enabled")
              .map(([k, v]) => [k, k === "Texture" ? tex[String(v)] ?? "" : tag(v)])
              .filter(([, v]) => v !== null && v !== undefined),
          ),
        })),
    };
    const json = JSON.stringify(data);
    if (json.includes("]==]")) throw new Error("Unexpected text in the effect");
    const sid = await studioId();
    const res = await studio.call("execute_luau", { studio_id: sid, datamodel_type: "Edit", code: STUDIO_LUAU.replace("__DATA__", json) }, 60000);
    let out = null;
    try {
      out = JSON.parse(String(res.text).trim().split("\n").pop());
    } catch {}
    if (!out?.ok) throw new Error(`Studio could not build the effect: ${String(out?.err || res.text || "no answer").slice(0, 200)}`);
    return out;
  }

  return { list, read, write, sheetPath, writeSheet, toStudio, studioTextures, contentFolder };
}

// The sync frame: the effect's "Hit" marker (0 without one). Bursts get EmitDelay = their time after it and
// EmitCount in Studio, the Skill Kit convention SkillRuntime.luau's emit helper reads (templates/skill-r15).
function syncAt(effect) {
  const hit = (effect?.markers || []).find((m) => /^hit$/i.test(String(m?.name || "")));
  return Number(hit?.t) || 0;
}

// Builds the effect in Workspace › RoMaker VFX Preview › <name> (replacing only RoMaker's own earlier preview
// of the same name) and adds a Script that replays the timeline in Play mode.
const STUDIO_LUAU = `
local HS = game:GetService("HttpService")
local data = HS:JSONDecode([==[__DATA__]==])
local function val(v)
  if type(v) ~= "table" then return v end
  if v.__t == "range" then return NumberRange.new(v.min, math.max(v.min, v.max)) end
  if v.__t == "v3" then return Vector3.new(v.x, v.y, v.z) end
  if v.__t == "v2" then return Vector2.new(v.x, v.y) end
  if v.__t == "nseq" then
    local ks = {}
    for i, k in ipairs(v.k) do
      local t = k[1]
      if i == 1 then t = 0 elseif i == #v.k then t = 1 end
      table.insert(ks, NumberSequenceKeypoint.new(math.clamp(t, 0, 1), k[2], k[3] or 0))
    end
    if #ks == 1 then table.insert(ks, NumberSequenceKeypoint.new(1, v.k[1][2])) end
    return NumberSequence.new(ks)
  end
  if v.__t == "cseq" then
    local ks = {}
    for i, k in ipairs(v.k) do
      local t = k[1]
      if i == 1 then t = 0 elseif i == #v.k then t = 1 end
      table.insert(ks, ColorSequenceKeypoint.new(math.clamp(t, 0, 1), Color3.new(k[2], k[3], k[4])))
    end
    if #ks == 1 then table.insert(ks, ColorSequenceKeypoint.new(1, Color3.new(v.k[1][2], v.k[1][3], v.k[1][4]))) end
    return ColorSequence.new(ks)
  end
  return nil
end
local ENUMS = { EmissionDirection = Enum.NormalId, Orientation = Enum.ParticleOrientation, Shape = Enum.ParticleEmitterShape, ShapeStyle = Enum.ParticleEmitterShapeStyle, ShapeInOut = Enum.ParticleEmitterShapeInOut, FlipbookLayout = Enum.ParticleFlipbookLayout, FlipbookMode = Enum.ParticleFlipbookMode, TextureMode = Enum.TextureMode }
local function apply(inst, props)
  for k, v in pairs(props) do
    pcall(function()
      if ENUMS[k] and type(v) == "number" then
        for _, item in ipairs(ENUMS[k]:GetEnumItems()) do
          if item.Value == v then inst[k] = item break end
        end
      elseif k == "Texture" then
        if v ~= "" then inst.Texture = v end
      else
        local x = val(v)
        if x ~= nil then inst[k] = x end
      end
    end)
  end
end
local ok, err = pcall(function()
  local folder = workspace:FindFirstChild("RoMaker VFX Preview")
  if not folder then folder = Instance.new("Folder"); folder.Name = "RoMaker VFX Preview"; folder.Parent = workspace end
  local old = folder:FindFirstChild(data.name)
  if old and old:GetAttribute("RoMakerVFX") then old:Destroy() end
  local model = Instance.new("Model")
  model.Name = data.name
  model:SetAttribute("RoMakerVFX", true)
  model:SetAttribute("Length", data.length)
  model:SetAttribute("Loop", data.loop)
  model:SetAttribute("SyncAt", data.syncAt or 0)
  local cam = workspace.CurrentCamera
  local look = cam.CFrame.LookVector
  local flat = Vector3.new(look.X, 0, look.Z)
  if flat.Magnitude < 0.01 then flat = Vector3.new(0, 0, -1) end
  local spot = cam.CFrame.Position + flat.Unit * 16
  local hit = workspace:Raycast(spot + Vector3.new(0, 50, 0), Vector3.new(0, -500, 0))
  local ground = hit and hit.Position or Vector3.new(spot.X, 0, spot.Z)
  local base = ground + Vector3.new(0, data.anchorY, 0)
  local origin = Instance.new("Part")
  origin.Name = "Origin"
  origin.Anchored = true
  origin.CanCollide = false
  origin.CanQuery = false
  origin.CanTouch = false
  origin.Transparency = 1
  origin.Size = Vector3.new(1, 1, 1)
  origin.CFrame = CFrame.lookAt(base, Vector3.new(cam.CFrame.Position.X, base.Y, cam.CFrame.Position.Z))
  origin.Parent = model
  local trails, followers = {}, {}
  for i, l in ipairs(data.layers) do
    local o = l.offset
    local holder
    if l.className == "ParticleEmitter" and not l.follow and (l.area[1] > 0 or l.area[2] > 0 or l.area[3] > 0) then
      holder = Instance.new("Part")
      holder.Name = l.label
      holder.Anchored = true
      holder.CanCollide = false
      holder.CanQuery = false
      holder.CanTouch = false
      holder.Transparency = 1
      holder.Size = Vector3.new(math.max(l.area[1], 0.05), math.max(l.area[2], 0.05), math.max(l.area[3], 0.05))
      holder.CFrame = origin.CFrame * CFrame.new(o[1], o[2], o[3])
      holder.Parent = model
    elseif l.className == "ParticleEmitter" then
      holder = Instance.new("Attachment")
      holder.Name = l.label
      holder.Position = Vector3.new(o[1], o[2], o[3])
      holder.Parent = origin
      if l.follow then table.insert(followers, { holder = holder, follow = l.follow }) end
    end
    local inst
    if l.className == "ParticleEmitter" then
      inst = Instance.new("ParticleEmitter")
      inst.Parent = holder
    elseif l.className == "Beam" then
      local a0 = Instance.new("Attachment"); a0.Name = l.label .. " A"; a0.Position = Vector3.new(o[1] + l.from[1], o[2] + l.from[2], o[3] + l.from[3]); a0.Parent = origin
      local a1 = Instance.new("Attachment"); a1.Name = l.label .. " B"; a1.Position = Vector3.new(o[1] + l.to[1], o[2] + l.to[2], o[3] + l.to[3]); a1.Parent = origin
      inst = Instance.new("Beam")
      inst.Attachment0 = a0
      inst.Attachment1 = a1
      inst.Parent = origin
    else
      local swing = Instance.new("Part")
      swing.Name = l.label
      swing.Anchored = true
      swing.CanCollide = false
      swing.CanQuery = false
      swing.CanTouch = false
      swing.Transparency = 1
      swing.Size = Vector3.new(0.2, 0.2, 0.2)
      swing.CFrame = origin.CFrame * CFrame.new(o[1], o[2], o[3])
      swing.Parent = model
      local r = (l.swing and l.swing.radius) or 2.5
      local orbit = l.swing and l.swing.path == "orbit"
      -- An orbit trail's part flies along the path itself (the player moves it), so its attachments sit on it.
      local hw = orbit and ((l.swing.width or 0.8) / 2) or 0.4
      local az = orbit and 0 or -r
      local a0 = Instance.new("Attachment"); a0.Position = Vector3.new(0, hw, az); a0.Parent = swing
      local a1 = Instance.new("Attachment"); a1.Position = Vector3.new(0, -hw, az); a1.Parent = swing
      if orbit then swing:SetAttribute("Orbit", HS:JSONEncode(l.swing)) end
      if l.id then trails[l.id] = swing end
      inst = Instance.new("Trail")
      inst.Attachment0 = a0
      inst.Attachment1 = a1
      inst.Parent = swing
      swing:SetAttribute("Degrees", (l.swing and l.swing.degrees) or 160)
    end
    inst.Name = l.label
    apply(inst, l.props)
    inst.Enabled = false
    inst:SetAttribute("RoMakerKind", l.kind)
    if l.kind == "burst" then
      inst:SetAttribute("At", l.at or 0)
      inst:SetAttribute("Count", l.count or 10)
      inst:SetAttribute("EmitDelay", math.max(0, (l.at or 0) - (data.syncAt or 0)))
      inst:SetAttribute("EmitCount", l.count or 10)
    else
      inst:SetAttribute("Start", l.start or 0)
      inst:SetAttribute("Stop", l.stop or data.length)
    end
  end
  -- Layers that follow an orbit trail ride on its moving part.
  for _, fl in ipairs(followers) do
    local part = trails[fl.follow]
    if part and part:GetAttribute("Orbit") then fl.holder.Parent = part end
  end
  local player = Instance.new("Script")
  player.Name = "RoMakerVFXPlayer"
  player.Source = [[-- Replays this RoMaker effect's timeline in Play mode (made by RoMaker's VFX page).
local model = script.Parent
local length = model:GetAttribute("Length") or 1
local loop = model:GetAttribute("Loop")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local HttpService = game:GetService("HttpService")
-- Same path as RoMaker's preview (trailPathAt in src/lib/vfx/effect.js): rise out of the floor, then circle.
local function orbitAt(s, tau, span)
  local rise = math.max(s.rise or 1, 0.01)
  local u = math.clamp(tau / rise, 0, 1)
  local c1 = 1.70158
  local back = 1 + (c1 + 1) * (u - 1) ^ 3 + c1 * (u - 1) ^ 2
  local from, height = s.from or -1.5, s.height or 2.5
  local y = from + (height - from) * back
  local speed = s.speed or 200
  local deg = (s.phase or 0) + speed * (if tau < rise then tau * tau / (2 * rise) else tau - rise / 2)
  local th = math.rad(deg)
  local sr, R = s.startRadius or 1.2, s.radius or 2.5
  local r = sr + (R - sr) * (1 - (1 - u) ^ 2)
  y += (s.wave or 0) * math.sin(th * (s.waves or 2)) * u
  local exit = s.exit or 0
  if exit > 0 and tau > span - exit then
    local k = math.clamp((tau - (span - exit)) / exit, 0, 1) ^ 2
    y += (from - y) * k
    r += (sr - r) * k
  end
  return Vector3.new(r * math.sin(th), y, -r * math.cos(th))
end
local homes = {}
for _, d in ipairs(model:GetDescendants()) do
  if d:IsA("BasePart") then homes[d] = d.CFrame end
end
local function place(part, s, tau, span)
  local p = orbitAt(s, tau, span)
  local dir = orbitAt(s, tau + 0.01, span) - p
  if dir.Magnitude < 1e-4 then dir = Vector3.new(1, 0, 0) end
  local up = if math.abs(dir.Unit.Y) > 0.98 then Vector3.new(0, 0, 1) else Vector3.new(0, 1, 0)
  part.CFrame = homes[part] * CFrame.lookAt(p, p + dir, up)
end
local function run()
  for _, d in ipairs(model:GetDescendants()) do
    local kind = d:GetAttribute("RoMakerKind")
    if kind == "burst" then
      task.delay(d:GetAttribute("At") or 0, function() d:Emit(d:GetAttribute("Count") or 10) end)
    elseif kind then
      local start, stop = d:GetAttribute("Start") or 0, d:GetAttribute("Stop") or length
      task.delay(start, function()
        local orbitJson = kind == "trail" and d.Parent:GetAttribute("Orbit")
        if orbitJson then
          local part, s = d.Parent, HttpService:JSONDecode(orbitJson)
          local span, t0 = math.max(stop - start, 0.01), os.clock()
          place(part, s, 0, span)
          d.Enabled = true
          local conn
          conn = RunService.Heartbeat:Connect(function()
            local tau = os.clock() - t0
            if tau > span then conn:Disconnect() return end
            place(part, s, tau, span)
          end)
        else
          d.Enabled = true
        end
        if kind == "trail" and not orbitJson then
          local swing = d.Parent
          local deg = swing:GetAttribute("Degrees") or 160
          local home = swing.CFrame
          swing.CFrame = home * CFrame.Angles(0, math.rad(-deg / 2), 0)
          TweenService:Create(swing, TweenInfo.new(math.max(stop - start, 0.05), Enum.EasingStyle.Cubic, Enum.EasingDirection.Out), { CFrame = home * CFrame.Angles(0, math.rad(deg / 2), 0) }):Play()
          task.delay(stop - start + 0.05, function() swing.CFrame = home end)
        end
      end)
      task.delay(stop, function() d.Enabled = false end)
    end
  end
end
repeat
  run()
  task.wait(length + (loop and 0 or 1.5))
until false
]]
  player.Parent = model
  model.Parent = folder
  game:GetService("Selection"):Set({ model })
end)
return HS:JSONEncode({ ok = ok, err = (not ok) and tostring(err) or nil, model = data.name })
`;

module.exports = { createVfx };
