// Dump every effect-relevant instance of the studied Roblox files into readable text.
// Usage (from <romaker>): node docs/vfx-study/tools/dump.mjs
// Output: docs/vfx-study/dumps/<group>/<name>.txt and <name>.scripts/<path>.lua
import fs from "node:fs";
import path from "node:path";
import { parseRoblox, walk } from "../../../src/lib/roblox/index.js";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "docs", "vfx-study", "dumps");
const GROUPS = [
  ["kits", "library/vfx/Skill Kits"],
  ["effects", "library/vfx/Open Source Effects"],
  ["animations", "library/animations/Open Source"],
  ["projects", "library/vfx/Open Source Effects/_projects"],
];
const ROBLOX = /\.(rbxm|rbxl|rbxmx|rbxlx)$/i;

const r = (n) => (typeof n === "number" ? +n.toFixed(3) : n);
const hex = (c) =>
  "#" + [c.r, c.g, c.b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
function fmt(v) {
  if (v === null || v === undefined) return String(v);
  if (typeof v === "number") return String(r(v));
  if (typeof v === "string") return v.length > 120 ? JSON.stringify(v.slice(0, 120) + "…") : JSON.stringify(v);
  if (typeof v === "boolean") return String(v);
  if (typeof v === "bigint") return String(v);
  if (Array.isArray(v)) {
    if (v.length && "v" in v[0]) return v.map((k) => `${r(k.t)}:${r(k.v)}${k.e ? "±" + r(k.e) : ""}`).join(" ");
    if (v.length && "r" in v[0]) return v.map((k) => `${r(k.t)}:${hex(k)}`).join(" ");
    return JSON.stringify(v).slice(0, 200);
  }
  if ("min" in v && "max" in v) return v.min === v.max ? String(r(v.min)) : `${r(v.min)}..${r(v.max)}`;
  if ("x" in v && "y" in v && "z" in v && !("r00" in v)) return `(${r(v.x)}, ${r(v.y)}, ${r(v.z)})`;
  if ("x" in v && "y" in v && Object.keys(v).length === 2) return `(${r(v.x)}, ${r(v.y)})`;
  if ("r" in v && "g" in v && "b" in v) return hex(v);
  if ("position" in v || "r00" in v || "rotation" in v) return cf(v);
  return JSON.stringify(v, (k, x) => (typeof x === "bigint" ? String(x) : x)).slice(0, 200);
}
function cf(v) {
  const p = v.position || { x: v.x, y: v.y, z: v.z };
  const m = v.rotation || [v.r00, v.r01, v.r02, v.r10, v.r11, v.r12, v.r20, v.r21, v.r22];
  let ang = "";
  if (Array.isArray(m) && m.length === 9 && m.every((n) => typeof n === "number")) {
    // XYZ euler (Roblox ToOrientation-ish), degrees
    const [r00, r01, r02, r10, r11, r12, r20, r21, r22] = m;
    const y = Math.asin(Math.max(-1, Math.min(1, r02)));
    const x = Math.atan2(-r12, r22);
    const z = Math.atan2(-r01, r00);
    const d = (a) => Math.round((a * 180) / Math.PI);
    if (d(x) || d(y) || d(z)) ang = ` rot(${d(x)}, ${d(y)}, ${d(z)})`;
  }
  return `pos(${r(p.x)}, ${r(p.y)}, ${r(p.z)})${ang}`;
}

const NOISE = new Set([
  "Capabilities", "DefinesCapabilities", "SourceAssetId", "Tags", "AttributesSerialize", "Archivable",
  "FlipbookIncompatible", "ScriptGuid", "Source", "LinkedSource", "UniqueId", "HistoryId", "PhysicsData",
  "PhysicalConfigData", "MeshData", "ChildData", "InitialSize", "UnscaledCofm", "UnscaledVolume",
  "UnscaledVolInertiaDiags", "UnscaledVolInertiaOffDiags", "AeroMeshData", "ModelMeshData", "ModelMeshSize",
  "ModelMeshCFrame", "ModelStreamingMode", "NeedsPivotMigration", "SlimHash", "LevelOfDetail", "ScaleFactor",
  "WorldPivotData", "PivotOffset", "RotVelocity", "Velocity", "RootPriority", "CollisionGroupId",
  "CollisionGroup", "CustomPhysicalProperties", "EnableFluidForces", "FluidFidelityInternal", "AudioCanCollide",
  "formFactorRaw", "Locked", "Massless", "MaterialVariantSerialized", "Reflectance", "GuidBinaryString",
  "HasJointOffset", "HasSkinnedMesh", "JointOffset", "InertiaMigrated", "VertexCount", "xmlRead_MaxDistance_3",
  "TexturePack", "TexturePackMetadata", "MetalnessMap", "NormalMap", "RoughnessMap", "CastShadow",
  "CanQuery", "CanTouch", "CanCollide", "DoubleSided", "RenderFidelity", "PhysicsRepRootPart",
]);
const SURF = /^(Back|Bottom|Front|Left|Right|Top)(Param[AB]|Surface|SurfaceInput)$/;
const FX = new Set([
  "ParticleEmitter", "Beam", "Trail", "PointLight", "SpotLight", "SurfaceLight", "Highlight",
  "ColorCorrectionEffect", "BloomEffect", "BlurEffect", "SunRaysEffect", "Sound", "Decal", "Texture",
  "SpecialMesh", "Animation", "Attachment", "Part", "MeshPart", "UnionOperation", "Weld", "WeldConstraint",
  "Motor6D", "Keyframe", "KeyframeSequence", "Pose", "NumberValue", "IntValue", "StringValue", "BoolValue",
  "ObjectValue", "Color3Value", "Vector3Value", "CFrameValue", "Configuration", "Folder", "Model",
  "BillboardGui", "ImageLabel", "SurfaceGui", "Atmosphere", "TweenService", "Humanoid", "AnimationController",
  "Animator", "BodyPosition", "BodyVelocity", "BodyGyro", "AlignPosition", "LinearVelocity",
]);
const SCRIPT = new Set(["Script", "LocalScript", "ModuleScript"]);

function props(inst) {
  const out = [];
  for (const [k, v] of Object.entries(inst.props || {})) {
    if (NOISE.has(k) || SURF.test(k) || k === "Name") continue;
    out.push(`${k}=${fmt(v)}`);
  }
  const attrs = inst.attributes && Object.keys(inst.attributes).length ? inst.attributes : null;
  if (attrs) out.push("@attrs " + JSON.stringify(attrs, (k, x) => (typeof x === "number" ? r(x) : x)).slice(0, 1500));
  return out;
}

function dumpFile(file, group) {
  const model = parseRoblox(fs.readFileSync(file));
  const name = path.basename(file).replace(ROBLOX, "");
  const dir = path.join(OUT, group);
  fs.mkdirSync(dir, { recursive: true });
  const lines = [`# ${name}`, `file: ${path.relative(ROOT, file)}`, `classes: ${JSON.stringify(model.classCounts)}`, ""];
  const scripts = [];
  let poseCount = 0;
  const visit = (inst, depth, trail) => {
    const p = [...trail, inst.name];
    const pad = "  ".repeat(depth);
    if (inst.className === "Pose") {
      poseCount++;
      const c = inst.props?.CFrame;
      const s = c ? cf(c) : "";
      // only non-identity poses
      if (s && s !== "pos(0, 0, 0)") lines.push(`${pad}- Pose ${inst.name} ${s} w=${r(inst.props?.Weight ?? 1)} ease=${inst.props?.EasingStyle ?? ""}/${inst.props?.EasingDirection ?? ""}`);
    } else if (SCRIPT.has(inst.className)) {
      const src = inst.props?.Source ?? "";
      scripts.push([p.join("/"), inst.className, src]);
      lines.push(`${pad}- ${inst.className} "${inst.name}" (${String(src).split("\n").length} lines -> scripts)`);
    } else if (FX.has(inst.className) || depth < 2) {
      lines.push(`${pad}- ${inst.className} "${inst.name}"`);
      if (inst.className !== "Folder" && inst.className !== "Model") for (const l of props(inst)) lines.push(`${pad}    ${l}`);
      else if (inst.attributes && Object.keys(inst.attributes).length) for (const l of props(inst)) if (l.startsWith("@")) lines.push(`${pad}    ${l}`);
    } else {
      lines.push(`${pad}- ${inst.className} "${inst.name}"`);
    }
    for (const ch of inst.children || []) visit(ch, depth + 1, p);
  };
  for (const root of model.roots) visit(root, 0, []);
  if (poseCount) lines.push("", `poses: ${poseCount}`);
  fs.writeFileSync(path.join(dir, name + ".txt"), lines.join("\n") + "\n");
  if (scripts.length) {
    const sdir = path.join(dir, name + ".scripts");
    fs.mkdirSync(sdir, { recursive: true });
    scripts.forEach(([p, cls, src], i) => {
      const safe = p.replace(/[^\w.-]+/g, "_").slice(-120);
      fs.writeFileSync(path.join(sdir, `${String(i).padStart(2, "0")}_${safe}.lua`), `-- ${cls}: ${p}\n` + src);
    });
  }
  return { name, group, classes: model.classCounts, lines: lines.length, scripts: scripts.length };
}

const summary = [];
for (const [group, rel] of GROUPS) {
  const dir = path.join(ROOT, rel);
  for (const f of fs.readdirSync(dir)) {
    if (!ROBLOX.test(f)) continue;
    try {
      summary.push(dumpFile(path.join(dir, f), group));
    } catch (e) {
      summary.push({ name: f, group, error: String(e.message || e) });
    }
  }
}
fs.writeFileSync(path.join(OUT, "_index.json"), JSON.stringify(summary, null, 1));
for (const s of summary) {
  const c = s.classes || {};
  console.log(
    `${s.group}/${s.name}: ${s.error ? "ERROR " + s.error : `${s.lines} lines, scripts ${s.scripts}, PE ${c.ParticleEmitter || 0} Beam ${c.Beam || 0} Trail ${c.Trail || 0} KF ${c.Keyframe || 0}`}`,
  );
}
