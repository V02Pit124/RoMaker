// Studio pass for library/vfx/Flipbooks: each PNG goes into Studio's content folder (content/romaker/study-*.png,
// the same folder RoMaker's Send to Studio uses), becomes a ParticleEmitter texture on a row of test parts in the
// EMPTY place, is emitted once and captured. Grids Roblox supports (2x2, 4x4, 8x8) play as flipbooks (OneShot);
// others are shown as a plain texture. Everything inserted is destroyed and the copied PNGs are removed afterwards.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const SRC = path.join(ROOT, "library", "vfx", "Flipbooks");
const OUT = path.join(ROOT, "docs", "vfx-study", "studio");
const base = path.join(process.env.LOCALAPPDATA, "Roblox", "Versions");
const ver = fs.readdirSync(base).map((d) => path.join(base, d)).find((d) => fs.existsSync(path.join(d, "RobloxStudioBeta.exe")) && fs.existsSync(path.join(d, "content")));
const CONTENT = path.join(ver, "content", "romaker");
fs.mkdirSync(CONTENT, { recursive: true });

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) { console.error("ABORT: empty place not connected"); process.exit(1); }
const SID = target.id;
const lua = async (code) => (await link.call("execute_luau", { code, datamodel_type: "Edit", studio_id: SID }, 120000)).text;
const shot = async (file, cam, look) => {
  const r = await link.call("screen_capture", { capture_id: "VFXStudyFlip", studio_id: SID, camera_position: cam, look_at_position: look }, 60000);
  if (r.images[0]) fs.writeFileSync(file, Buffer.from(r.images[0].data, "base64"));
};

const pngs = fs.readdirSync(SRC).filter((f) => f.endsWith(".png")).sort();
const copied = [];
const items = pngs.map((f, i) => {
  const name = "study-" + f.replace(/[^a-z0-9._-]/gi, "_");
  fs.copyFileSync(path.join(SRC, f), path.join(CONTENT, name));
  copied.push(path.join(CONTENT, name));
  const g = f.match(/_(\d+)x(\d+)\.png$/);
  const grid = g ? `${g[1]}x${g[2]}` : "";
  const layout = { "2x2": "Grid2x2", "4x4": "Grid4x4", "8x8": "Grid8x8" }[grid] || "None";
  return { f, tex: `rbxasset://romaker/${name}`, layout, grid, i };
});

const ROW = 9;
const results = [];
for (let r = 0; r * ROW < items.length; r++) {
  const row = items.slice(r * ROW, r * ROW + ROW);
  const list = row.map((it, j) => `{ ${JSON.stringify(it.tex)}, ${JSON.stringify(it.layout)}, ${(j - (row.length - 1) / 2) * 9} }`).join(",\n");
  const out = await lua(`local old = workspace:FindFirstChild("VFXStudy_Item") if old then old:Destroy() end
local m = Instance.new("Model") m.Name = "VFXStudy_Item"
for _, it in { ${list} } do
  local p = Instance.new("Part") p.Anchored = true p.Transparency = 1 p.CanCollide = false p.Size = Vector3.new(1, 1, 1)
  p.Position = Vector3.new(it[3], 5, -12) p.Parent = m
  local e = Instance.new("ParticleEmitter") e.Texture = it[1] e.Rate = 0 e.Speed = NumberRange.new(0) e.LightEmission = 0
  e.Lifetime = NumberRange.new(1.2) e.Size = NumberSequence.new(4) e.Rotation = NumberRange.new(0) e.RotSpeed = NumberRange.new(0)
  e.Orientation = Enum.ParticleOrientation.FacingCamera
  e.FlipbookLayout = Enum.ParticleFlipbookLayout[it[2]]
  if it[2] ~= "None" then e.FlipbookMode = Enum.ParticleFlipbookMode.OneShot end
  e.Parent = p
end
m.Parent = workspace
task.wait(0.4) -- let the textures load
for _, e in m:GetDescendants() do if e:IsA("ParticleEmitter") then e:Emit(1) end end
return "ok"`);
  const look = [0, 5, -12];
  const cam = [0, 7, 30];
  await shot(path.join(OUT, `flipbooks-row${r + 1}-a.png`), cam, look);
  await new Promise((res) => setTimeout(res, 450));
  await shot(path.join(OUT, `flipbooks-row${r + 1}-b.png`), cam, look);
  const clean = await lua(`local m = workspace:FindFirstChild("VFXStudy_Item") if m then m:Destroy() end return "clean"`);
  results.push({ row: r + 1, items: row.map((x) => `${x.f} (${x.layout})`), out, clean });
  console.log(`row ${r + 1}: ${row.map((x) => x.f).join(", ")} -> ${out} ${clean}`);
}
for (const c of copied) fs.rmSync(c, { force: true });
fs.writeFileSync(path.join(OUT, "flipbooks.json"), JSON.stringify(results, null, 1));
link.stop();
