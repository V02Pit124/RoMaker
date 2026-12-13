// Studio test for the library meshes (.obj/.fbx) and the meshes inside the .blend files, after
// blender-mesh-export.py wrote them as OBJ in docs/vfx-study/studio/meshes/<source>/.
// Each OBJ becomes a Roblox .mesh (version 2.00) in Studio's content/romaker folder and is shown as a SpecialMesh on a row
// of parts in front of the R6 dummy in the EMPTY place: a still in Edit, then a short Play-mode video with the row
// spinning. Everything inserted is destroyed and the copied .mesh files are removed. Never saves.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ROOT = "<romaker>";
const { StudioLink } = require(path.join(ROOT, "electron", "mcp.cjs"));
const MESHES = path.join(ROOT, "docs", "vfx-study", "studio", "meshes");
const base = path.join(process.env.LOCALAPPDATA, "Roblox", "Versions");
const ver = fs.readdirSync(base).map((d) => path.join(base, d)).find((d) => fs.existsSync(path.join(d, "RobloxStudioBeta.exe")) && fs.existsSync(path.join(d, "content")));
const CONTENT = path.join(ver, "content", "romaker");
fs.mkdirSync(CONTENT, { recursive: true });

// OBJ -> Roblox mesh v2.00 (one vertex per face corner, flat normals), scaled to fit `fit` studs.
function objToMesh(text, fit = 6) {
  const v = [], vt = [], tris = [];
  for (const line of text.split("\n")) {
    const p = line.trim().split(/\s+/);
    if (p[0] === "v") v.push([+p[1], +p[2], +p[3]]);
    else if (p[0] === "vt") vt.push([+p[1], +p[2]]);
    else if (p[0] === "f") {
      const c = p.slice(1).map((s) => s.split("/").map((x) => parseInt(x, 10) - 1));
      for (let i = 1; i + 1 < c.length; i++) tris.push([c[0], c[i], c[i + 1]]);
    }
  }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const q of v) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], q[k]); max[k] = Math.max(max[k], q[k]); }
  const ext = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
  const s = fit / ext, mid = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  const nV = tris.length * 3;
  const header = Buffer.from("version 2.00\n", "latin1");
  const head = Buffer.alloc(12);
  head.writeUInt16LE(12, 0); head.writeUInt8(36, 2); head.writeUInt8(12, 3);
  head.writeUInt32LE(nV, 4); head.writeUInt32LE(tris.length, 8);
  const verts = Buffer.alloc(nV * 36), faces = Buffer.alloc(tris.length * 12);
  let o = 0;
  tris.forEach((t, fi) => {
    const P = t.map((c) => v[c[0]].map((x, k) => (x - mid[k]) * s));
    const a = P[1].map((x, k) => x - P[0][k]), b = P[2].map((x, k) => x - P[0][k]);
    let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const len = Math.hypot(...n) || 1; n = n.map((x) => x / len);
    t.forEach((c, j) => {
      const uv = c[1] >= 0 && vt[c[1]] ? vt[c[1]] : [0, 0];
      [...P[j], ...n, uv[0], 1 - uv[1], 0].forEach((x) => { verts.writeFloatLE(x, o); o += 4; });
      faces.writeUInt32LE(fi * 3 + j, fi * 12 + j * 4);
    });
  });
  return { buf: Buffer.concat([header, head, verts, faces]), tris: tris.length, ext, scale: s };
}

const link = new StudioLink();
const target = (await link.studios()).find((s) => s.file === "VFXStudyEmpty.rbxlx" && !s.persistedToCloud);
if (!target) { console.error("ABORT: empty place not connected"); process.exit(1); }
const SID = target.id;
const lua = async (code, dm = "Edit") => (await link.call("execute_luau", { code, datamodel_type: dm, studio_id: SID }, 120000)).text;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (file, cam, look) => {
  const r = await link.call("screen_capture", { capture_id: "VFXStudyMesh", studio_id: SID, camera_position: cam, look_at_position: look }, 60000);
  if (r.images[0]) fs.writeFileSync(file, Buffer.from(r.images[0].data, "base64"));
};

const reportFile = path.join(MESHES, "meshes.json");
const report = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, "utf8")) : {};
const copied = [];
const only = process.argv[2] || "";
for (const src of fs.readdirSync(MESHES, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.startsWith(only)).map((d) => d.name)) {
  const dir = path.join(MESHES, src);
  const objs = fs.readdirSync(dir).filter((f) => f.endsWith(".obj"));
  const entries = [];
  objs.forEach((f, i) => {
    const m = objToMesh(fs.readFileSync(path.join(dir, f), "utf8"));
    const name = `study-${src}-${f.replace(/\.obj$/, "")}.mesh`.replace(/[^\w.-]/g, "_");
    fs.writeFileSync(path.join(CONTENT, name), m.buf);
    copied.push(path.join(CONTENT, name));
    entries.push({ obj: f, id: `rbxasset://romaker/${name}`, tris: m.tris, x: (i - (objs.length - 1) / 2) * 8 });
  });
  const list = entries.map((e) => `{ ${JSON.stringify(e.id)}, ${e.x} }`).join(", ");
  const BUILD = `local old = workspace:FindFirstChild("VFXStudy_Item") if old then old:Destroy() end
local m = Instance.new("Model") m.Name = "VFXStudy_Item"
for _, it in { ${list} } do
  local p = Instance.new("Part") p.Anchored = true p.CanCollide = false p.Size = Vector3.new(1, 1, 1)
  p.Color = Color3.fromRGB(200, 220, 255) p.Material = Enum.Material.SmoothPlastic
  p.CFrame = CFrame.new(it[2], 5, -14) p.Parent = m
  local sm = Instance.new("SpecialMesh") sm.MeshType = Enum.MeshType.FileMesh sm.MeshId = it[1] sm.Parent = p
end
m.Parent = workspace
return "built " .. #m:GetChildren()`;
  const width = Math.max(16, entries.length * 8);
  const look = [0, 5, -14], cam = [width * 0.35, 9, -14 + width * 0.75];
  const rec = { meshes: entries.map((e) => `${e.obj} (${e.tris} tris)`) };
  try {
    rec.built = await lua(BUILD);
    await wait(800);
    await shot(path.join(MESHES, `${src}-still.png`), cam, look);
    await link.call("start_stop_play", { is_start: true, studio_id: SID }, 120000);
    await wait(2500);
    await lua(`local cam = workspace.CurrentCamera local view = CFrame.lookAt(Vector3.new(${cam.join(",")}), Vector3.new(${look.join(",")}))
local RS = game:GetService("RunService") pcall(function() RS:UnbindFromRenderStep("VFXStudyCam") end)
RS:BindToRenderStep("VFXStudyCam", Enum.RenderPriority.Last.Value, function() cam.CameraType = Enum.CameraType.Scriptable cam.CFrame = view end)
return "ok"`, "Client");
    await link.call("video_capture", { is_start: true, datamodel_type: "Client", studio_id: SID }, 60000);
    await lua(`local m = workspace:WaitForChild("VFXStudy_Item", 10) local base = {} for i, p in m:GetChildren() do base[i] = p.CFrame end
local t0 = os.clock() while os.clock() - t0 < 2.5 do local t = os.clock() - t0 for i, p in m:GetChildren() do p.CFrame = base[i] * CFrame.Angles(0, t * 2.5, 0) end task.wait() end return "spun"`, "Client");
    const stop = JSON.parse((await link.call("video_capture", { is_start: false, datamodel_type: "Client", studio_id: SID }, 120000)).text);
    fs.copyFileSync(stop.artifacts.video, path.join(MESHES, `${src}.mp4`));
    rec.video = `meshes/${src}.mp4`;
  } catch (e) {
    rec.error = String(e.message || e).slice(0, 300);
  }
  try { await link.call("start_stop_play", { is_start: false, studio_id: SID }, 120000); } catch {}
  await wait(1500);
  rec.clean = await lua(`local m = workspace:FindFirstChild("VFXStudy_Item") if m then m:Destroy() end local t = {} for _, c in workspace:GetChildren() do table.insert(t, c.Name) end return table.concat(t, ",")`).catch((e) => "clean failed " + e.message);
  report[src] = rec;
  console.log(`${rec.video ? "OK " : "ERR"} ${src} ${rec.built || ""} ${rec.clean} ${rec.error || ""}`);
}
for (const c of copied) fs.rmSync(c, { force: true });
fs.writeFileSync(path.join(MESHES, "meshes.json"), JSON.stringify(report, null, 1));
link.stop();
