// Flipbook proof row, in the EMPTY place only: six repacked sheets on ParticleEmitters with FlipbookLayout set,
// one particle each, captured at three moments of its life. Different frames in the three stills = it animates.
// Textures go into Studio's content folder (like RoMaker's Send to Studio). The model is destroyed; nothing saved.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const OUT = path.join(ROOT, "docs", "r15-switch", "flipbook-proof");
fs.mkdirSync(OUT, { recursive: true });
const SHEETS = ["Bubble Pop 8x8", "Water Crescent 4x4", "Glitch Fire 8x8", "Ink Splat 8x8", "Fire Crown A 8x8", "Cyan Crescent Slash 4x4"];

function contentFolder() {
  const base = path.join(process.env.LOCALAPPDATA || "", "Roblox", "Versions");
  let best = null;
  for (const v of fs.readdirSync(base)) {
    const exe = path.join(base, v, "RobloxStudioBeta.exe");
    if (fs.existsSync(exe) && fs.existsSync(path.join(base, v, "content"))) {
      const m = fs.statSync(exe).mtimeMs;
      if (!best || m > best.m) best = { dir: path.join(base, v, "content"), m };
    }
  }
  return best.dir;
}
const dir = path.join(contentFolder(), "romaker");
fs.mkdirSync(dir, { recursive: true });
const rows = SHEETS.map((s, i) => {
  const name = `flip-${s.replace(/[^\w]+/g, "_")}.png`;
  fs.copyFileSync(path.join(ROOT, "library", "vfx", "Flipbooks", `${s}.png`), path.join(dir, name));
  return { s, i, tex: `rbxasset://romaker/${name}`, layout: s.endsWith("4x4") ? "Grid4x4" : "Grid8x8" };
});

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) {
  console.error("ABORT: empty place not connected");
  process.exit(1);
}
const SID = target.id;
const lua = async (code) => (await link.call("execute_luau", { code, datamodel_type: "Edit", studio_id: SID }, 120000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const BUILD = `local old = workspace:FindFirstChild("VFXStudy_Flip") if old then old:Destroy() end
local m = Instance.new("Model") m.Name = "VFXStudy_Flip"
local list = game:GetService("HttpService"):JSONDecode([==[${JSON.stringify(rows)}]==])
for _, r in list do
  local p = Instance.new("Part") p.Anchored = true p.Transparency = 1 p.CanCollide = false p.Size = Vector3.one
  p.Position = Vector3.new(-18 + r.i * 7.2, 5, -10) p.Name = r.s p.Parent = m
  local e = Instance.new("ParticleEmitter")
  e.Texture = r.tex e.Rate = 0 e.Lifetime = NumberRange.new(2) e.Speed = NumberRange.new(0) e.Size = NumberSequence.new(6)
  e.LightEmission = 0 e.LockedToPart = true e.Rotation = NumberRange.new(0) e.RotSpeed = NumberRange.new(0)
  e.FlipbookLayout = Enum.ParticleFlipbookLayout[r.layout] e.FlipbookMode = Enum.ParticleFlipbookMode.OneShot
  e.Parent = p
end
m.Parent = workspace
return "built " .. #list`;
const EMIT = `for _, p in workspace.VFXStudy_Flip:GetChildren() do local e = p:FindFirstChildOfClass("ParticleEmitter") e:Clear() e:Emit(1) end return "emitted"`;
const cam = [0, 6, 22];
const look = [0, 5, -10];
const res = { built: await lua(BUILD) };
const shots = [];
try {
  await lua(EMIT);
  const t0 = Date.now();
  for (const at of [150, 650, 1250]) {
    await wait(Math.max(0, at - (Date.now() - t0)));
    const r = await link.call("screen_capture", { capture_id: "FlipProof", studio_id: SID, camera_position: cam, look_at_position: look }, 60000);
    const file = path.join(OUT, `proof-${at}ms.png`);
    fs.writeFileSync(file, Buffer.from(r.images[0].data, "base64"));
    shots.push({ at: (Date.now() - t0) / 1000, file });
  }
} finally {
  res.clean = await lua(`local m = workspace:FindFirstChild("VFXStudy_Flip") if m then m:Destroy() end local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`);
}
// Three stills stacked = the proof row.
const W = 960, H = 300;
const parts = await Promise.all(shots.map(async (s, i) => ({ input: await sharp(s.file).resize(W, H, { fit: "cover" }).toBuffer(), left: 0, top: i * H })));
await sharp({ create: { width: W, height: H * shots.length, channels: 3, background: "#000" } }).composite(parts).png().toFile(path.join(OUT, "proof-row.png"));
res.shots = shots.map((s) => ({ at: +s.at.toFixed(2), file: path.basename(s.file) }));
fs.writeFileSync(path.join(OUT, "proof.json"), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
link.stop();
