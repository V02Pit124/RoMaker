// Bright and dark map check, in the EMPTY place only (VFXStudyEmpty.rbxlx).
// Films one effect twice: a bright daylight map (grey baseplate, ClockTime 14, Brightness 3) and a dark stage
// (ClockTime 0, Brightness 0, black floor). Per map: a still before and right after the emitters fire. Writes a
// side-by-side sheet and a score:
//   blown   = share of the effect's pixels that are blown to white on the bright map (the effect washes out);
//   colour  = how much of the effect's colour (saturation) survives on the bright map, compared with the dark one;
//   twin    = "needs a dark twin" when blown > 0.25 or colour < 0.6 (rule in romaker-vfx).
// The Lighting and Baseplate values are put back, the item is destroyed, nothing is saved.
// Usage: node docs/r15-switch/tools/map-check.mjs <library item filter | --effect=<name already in workspace>> ...
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const OUT = path.join(ROOT, "docs", "r15-switch", "map-check");
fs.mkdirSync(OUT, { recursive: true });

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) {
  console.error("ABORT: empty place not connected");
  process.exit(1);
}
const SID = target.id;
const lua = async (code) => (await link.call("execute_luau", { code, datamodel_type: "Edit", studio_id: SID }, 180000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const MAPS = {
  bright: { ClockTime: 14, Brightness: 3, floor: [163, 162, 165] },
  dark: { ClockTime: 0, Brightness: 0, floor: [0, 0, 0] },
};

const SAVE = `local L = game:GetService("Lighting") local b = workspace:FindFirstChild("Baseplate")
_G.__mapSaved = { ClockTime = L.ClockTime, Brightness = L.Brightness, Ambient = L.Ambient, OutdoorAmbient = L.OutdoorAmbient, ExposureCompensation = L.ExposureCompensation,
  floor = b and b.Color, mat = b and b.Material, tex = {} }
if b then for _, t in b:GetChildren() do if t:IsA("Texture") then _G.__mapSaved.tex[t] = t.Transparency end end end
return "saved"`;
const SET = (m) => `local L = game:GetService("Lighting") local b = workspace:FindFirstChild("Baseplate")
L.ClockTime = ${m.ClockTime} L.Brightness = ${m.Brightness}
if b then b.Color = Color3.fromRGB(${m.floor.join(",")}) b.Material = Enum.Material.SmoothPlastic for t in _G.__mapSaved.tex do t.Transparency = ${m.floor[0] === 0 ? 1 : 0} end end
return "set"`;
const RESTORE = `local L = game:GetService("Lighting") local b = workspace:FindFirstChild("Baseplate") local s = _G.__mapSaved
if s then
  for _, k in { "ClockTime", "Brightness", "Ambient", "OutdoorAmbient", "ExposureCompensation" } do L[k] = s[k] end
  if b and s.floor then b.Color = s.floor b.Material = s.mat end
  for t, v in s.tex do if t.Parent then t.Transparency = v end end
end
_G.__mapSaved = nil
return "restored"`;
// Where the emitters are (camera target) and how far apart.
const AIM = (name) => `local m = workspace:FindFirstChild("${name}") if not m then return "" end
local sum, n, pts = Vector3.zero, 0, {}
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") or d:IsA("Beam") then
    local p = d.Parent local w = p and (p:IsA("Attachment") and p.WorldPosition or (p:IsA("BasePart") and p.Position))
    if w then sum += w n += 1 table.insert(pts, w) end
  end
end
local c, spread
if n > 0 then c = sum / n spread = 0 for _, w in pts do spread = math.max(spread, (w - c).Magnitude) end
else local cf, size = m:GetBoundingBox() c = cf.Position spread = size.Magnitude / 2 end
return game:GetService("HttpService"):JSONEncode({ c.X, c.Y, c.Z, math.min(spread, 120) })`;
const EMIT = (name) => `local m = workspace:FindFirstChild("${name}") local fired = 0
for _, d in m:GetDescendants() do
  if d:IsA("ParticleEmitter") then
    local count = tonumber(d:GetAttribute("EmitCount")) or math.clamp(math.floor((d.Rate or 0) * 0.25), 3, 30)
    count = math.min(count, 120) d:Emit(count) fired += count
  elseif d:IsA("Beam") or d:IsA("Trail") then d.Enabled = true end
end
-- Freeze at the peak (0.12 s after the emit): the capture takes longer than a flash lives.
task.wait(0.12)
for _, d in m:GetDescendants() do if d:IsA("ParticleEmitter") then d.TimeScale = 0 end end
return tostring(fired)`;
const CLEAR = (name) => `local m = workspace:FindFirstChild("${name}") if m then for _, d in m:GetDescendants() do if d:IsA("ParticleEmitter") then d:Clear() d.TimeScale = 1 end end end return "cleared"`;

async function shot(file, cam, look) {
  const r = await link.call("screen_capture", { capture_id: "MapCheck", studio_id: SID, camera_position: cam, look_at_position: look }, 60000);
  if (!r.images?.[0]) throw new Error("no capture");
  fs.writeFileSync(file, Buffer.from(r.images[0].data, "base64"));
}

// Pixels that changed between the still without the effect and with it = the effect's pixels.
async function score(base, fx) {
  const a = await sharp(base).resize(320, 180, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const b = await sharp(fx).resize(320, 180, { fit: "fill" }).removeAlpha().raw().toBuffer();
  let n = 0, blown = 0, sat = 0, con = 0;
  for (let i = 0; i < a.length; i += 3) {
    const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    if (d < 45) continue;
    n++;
    const mx = Math.max(b[i], b[i + 1], b[i + 2]);
    const mn = Math.min(b[i], b[i + 1], b[i + 2]);
    if (mn > 240) blown++;
    sat += mx ? (mx - mn) / mx : 0;
    const la = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2];
    const lb = 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2];
    con += Math.abs(lb - la) / 255;
  }
  return { pixels: n, blown: n ? blown / n : 0, saturation: n ? sat / n : 0, contrast: n ? con / n : 0 };
}

async function check(label, name) {
  const slug = label.replace(/[^\w]+/g, "-").replace(/-$/, "");
  const aim = JSON.parse((await lua(AIM(name))) || "null");
  if (!aim) throw new Error("item missing");
  const look = aim.slice(0, 3);
  const d = Math.max(14, aim[3] * 1.5 + 8);
  const cam = [look[0] + d * 0.55, look[1] + d * 0.35, look[2] + d * 0.75];
  await lua(SAVE);
  await lua(CLEAR(name));
  const res = {};
  try {
    for (const [map, m] of Object.entries(MAPS)) {
      await lua(SET(m));
      await lua(CLEAR(name));
      await wait(400);
      const base = path.join(OUT, `${slug}-${map}-0.png`);
      const fx = path.join(OUT, `${slug}-${map}-1.png`);
      await shot(base, cam, look);
      await lua(EMIT(name));
      await wait(250);
      await shot(fx, cam, look);
      res[map] = await score(base, fx);
      res[map].file = fx;
    }
  } finally {
    await lua(RESTORE);
    await lua(CLEAR(name)).catch(() => {});
  }
  const blown = res.bright.blown;
  const colour = res.dark.saturation ? Math.min(1, res.bright.saturation / res.dark.saturation) : 1;
  const out = { label, blown: +blown.toFixed(3), colour: +colour.toFixed(3), visible: { bright: res.bright.pixels, dark: res.dark.pixels }, contrast: { bright: +res.bright.contrast.toFixed(3), dark: +res.dark.contrast.toFixed(3) }, saturation: { bright: +res.bright.saturation.toFixed(3), dark: +res.dark.saturation.toFixed(3) }, twin: blown > 0.25 || colour < 0.6 };
  // Side-by-side sheet: bright | dark, with the score burned into a caption band.
  const W = 640, H = 360;
  const cap = Buffer.from(`<svg width="${W * 2}" height="40"><rect width="100%" height="100%" fill="#16181d"/><text x="12" y="27" font-family="Segoe UI, Arial" font-size="20" fill="#fff">${label.replace(/[<&>]/g, "")} · bright map | dark map · blown ${Math.round(blown * 100)}% · colour kept ${Math.round(colour * 100)}% · ${out.twin ? "NEEDS A DARK TWIN" : "reads on both"}</text></svg>`);
  await sharp({ create: { width: W * 2, height: H + 40, channels: 3, background: "#16181d" } })
    .composite([
      { input: await sharp(res.bright.file).resize(W, H, { fit: "cover" }).toBuffer(), left: 0, top: 0 },
      { input: await sharp(res.dark.file).resize(W, H, { fit: "cover" }).toBuffer(), left: W, top: 0 },
      { input: cap, left: 0, top: H },
    ])
    .png()
    .toFile(path.join(OUT, `${slug}.png`));
  out.sheet = `map-check/${slug}.png`;
  return out;
}

const args = process.argv.slice(2);
const results = fs.existsSync(path.join(OUT, "scores.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "scores.json"), "utf8")) : {};
for (const a of args) {
  let rec;
  try {
    if (a.startsWith("--effect=")) rec = await check(a.slice(9), a.slice(9));
    else {
      execFileSync("node", [path.join(ROOT, "docs", "vfx-study", "tools", "studio-pass.mjs"), a.toLowerCase(), "keep"], { cwd: ROOT, stdio: "pipe", timeout: 400000 });
      rec = await check(a, "VFXStudy_Item");
    }
  } catch (e) {
    rec = { label: a, error: String(e.message || e).slice(0, 300) };
  }
  if (!a.startsWith("--effect=")) rec.clean = await lua(`local m = workspace:FindFirstChild("VFXStudy_Item") if m then m:Destroy() end local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`).catch((e) => "clean failed " + e.message);
  results[a] = rec;
  fs.writeFileSync(path.join(OUT, "scores.json"), JSON.stringify(results, null, 1));
  console.log(JSON.stringify(rec));
}
link.stop();
