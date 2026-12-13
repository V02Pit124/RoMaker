// Layer tables + cross-effect statistics for the studied Roblox files.
// Usage (from <romaker>): node docs/vfx-study/tools/tables.mjs
// Output: docs/vfx-study/tables/<group>/<name>.md and docs/vfx-study/tables/_stats.md
import fs from "node:fs";
import path from "node:path";
import { parseRoblox, walk } from "../../../src/lib/roblox/index.js";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "docs", "vfx-study", "tables");
const GROUPS = [
  ["kits", "library/vfx/Skill Kits"],
  ["effects", "library/vfx/Open Source Effects"],
  ["animations", "library/animations/Open Source"],
];
const ROBLOX = /\.(rbxm|rbxl|rbxmx|rbxlx)$/i;
const r = (n, d = 2) => (typeof n === "number" ? +n.toFixed(d) : n);
const hex = (c) =>
  "#" + [c.r, c.g, c.b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
const rng = (v) => (!v ? "" : v.min === v.max ? `${r(v.min)}` : `${r(v.min)}–${r(v.max)}`);
const seq = (s) => (!Array.isArray(s) ? "" : s.length <= 2 && s.every((k) => k.v === s[0].v) ? `${r(s[0].v)}` : s.map((k) => `${r(k.t)}:${r(k.v)}`).join(" "));
const cseq = (s) => (!Array.isArray(s) ? "" : [...new Set(s.map(hex))].join("→"));
const tex = (t) => (t ? String(t).replace("rbxassetid://", "").replace("http://www.roblox.com/asset/?id=", "") : "");
const LAYOUT = { 0: "", 1: "2x2", 2: "4x4", 3: "8x8", 4: "custom" };
const MODE = { 0: "Loop", 1: "OneShot", 2: "PingPong", 3: "Random" };
const ORIENT = { 0: "", 1: "WorldUp", 2: "VelPar", 3: "VelPerp" };
const SHAPE = { 0: "Box", 1: "Sphere", 2: "Cylinder", 3: "Disc" };

const stats = { pe: [], beam: [], trail: [], tex: new Map(), files: 0, emitDelay: [], emitCount: [] };

function path_(inst) {
  const p = [];
  for (let i = inst; i; i = i.parent) p.unshift(i.name);
  return p.slice(-3).join("/");
}

function table(file, group) {
  const model = parseRoblox(fs.readFileSync(file));
  const name = path.basename(file).replace(ROBLOX, "");
  const rows = { pe: [], beam: [], trail: [], light: [], other: [] };
  for (const i of walk(model)) {
    const P = i.props || {};
    const A = i.attributes || {};
    if (i.className === "ParticleEmitter") {
      const t = tex(P.Texture);
      stats.tex.set(t, (stats.tex.get(t) || 0) + 1);
      const d = {
        file: name, life: P.Lifetime, le: P.LightEmission, br: P.Brightness, z: P.ZOffset, speed: P.Speed, drag: P.Drag,
        size: P.Size, tr: P.Transparency, rate: P.Rate, orient: P.Orientation, flip: P.FlipbookLayout, fps: P.FlipbookFramerate,
        delay: A.EmitDelay, count: A.EmitCount, lockToPart: P.LockedToPart, squash: P.Squash, timeScale: P.TimeScale,
      };
      stats.pe.push(d);
      if (typeof A.EmitDelay === "number") stats.emitDelay.push(A.EmitDelay);
      if (typeof A.EmitCount === "number") stats.emitCount.push(A.EmitCount);
      rows.pe.push(
        `| ${path_(i)} | ${A.EmitDelay ?? ""} | ${A.EmitCount ?? (P.Enabled ? `rate ${P.Rate}` : "")}${A.EmitDuration ? ` dur ${r(A.EmitDuration)}` : ""} | ${rng(P.Lifetime)} | ${seq(P.Size)} | ${seq(P.Transparency)} | ${cseq(P.Color)} | ${r(P.LightEmission)}/${r(P.Brightness)} | ${rng(P.Speed)}${P.Drag ? ` d${r(P.Drag)}` : ""}${P.Acceleration && (P.Acceleration.x || P.Acceleration.y || P.Acceleration.z) ? ` a(${r(P.Acceleration.x)},${r(P.Acceleration.y)},${r(P.Acceleration.z)})` : ""} | ${SHAPE[P.Shape] ?? ""}${P.SpreadAngle && (P.SpreadAngle.x || P.SpreadAngle.y) ? ` s${r(P.SpreadAngle.x)}/${r(P.SpreadAngle.y)}` : ""} ${ORIENT[P.Orientation] ?? ""} | ${LAYOUT[P.FlipbookLayout] ?? ""}${P.FlipbookLayout ? ` ${MODE[P.FlipbookMode]} ${rng(P.FlipbookFramerate)}fps` : ""} | ${r(P.ZOffset)} | ${rng(P.Rotation)}${P.RotSpeed && (P.RotSpeed.min || P.RotSpeed.max) ? ` ω${rng(P.RotSpeed)}` : ""} | ${seq(P.Squash) === "0" ? "" : seq(P.Squash)} | ${P.LockedToPart ? "L" : ""}${P.TimeScale !== undefined && P.TimeScale !== 1 ? ` ts${r(P.TimeScale)}` : ""} | ${t} |`,
      );
    } else if (i.className === "Beam") {
      stats.beam.push({ file: name, w0: P.Width0, w1: P.Width1, c0: P.CurveSize0, c1: P.CurveSize1, seg: P.Segments, le: P.LightEmission, br: P.Brightness, ts: P.TextureSpeed, tl: P.TextureLength, mode: P.TextureMode });
      rows.beam.push(
        `| ${path_(i)} | ${A.EmitDelay ?? ""} ${A.EmitDuration ?? ""} | ${r(P.Width0)}→${r(P.Width1)} | ${r(P.CurveSize0)}/${r(P.CurveSize1)} | ${P.Segments} | ${seq(P.Transparency)} | ${cseq(P.Color)} | ${r(P.LightEmission)}/${r(P.Brightness)} | ${r(P.TextureLength)} m${P.TextureMode} v${r(P.TextureSpeed)} | ${P.FaceCamera ? "F" : ""} ${r(P.ZOffset)} | ${tex(P.Texture)} |`,
      );
    } else if (i.className === "Trail") {
      stats.trail.push({ file: name, life: P.Lifetime, le: P.LightEmission, br: P.Brightness, ws: P.WidthScale });
      rows.trail.push(
        `| ${path_(i)} | ${r(P.Lifetime)} | ${seq(P.WidthScale)} | ${seq(P.Transparency)} | ${cseq(P.Color)} | ${r(P.LightEmission)}/${r(P.Brightness)} | ${r(P.MinLength)}/${r(P.MaxLength)} | ${P.FaceCamera ? "F" : ""} m${P.TextureMode} ${r(P.TextureLength)} | ${tex(P.Texture)} |`,
      );
    } else if (/Light$/.test(i.className)) {
      rows.light.push(`| ${path_(i)} | ${i.className} | ${hex(P.Color || { r: 1, g: 1, b: 1 })} | ${r(P.Brightness)} | ${r(P.Range)} | ${P.Enabled ? "on" : "off"} |`);
    } else if (["Highlight", "ColorCorrectionEffect", "BloomEffect", "Sound", "Animation", "SpecialMesh", "MeshPart", "Decal"].includes(i.className)) {
      const k = i.className;
      const info =
        k === "Sound" ? `id ${tex(P.SoundId)} vol ${r(P.Volume)} speed ${r(P.PlaybackSpeed)}` :
        k === "Animation" ? `id ${tex(P.AnimationId)}` :
        k === "SpecialMesh" ? `mesh ${tex(P.MeshId)} tex ${tex(P.TextureId)} type ${P.MeshType} scale ${P.Scale ? `(${r(P.Scale.x)},${r(P.Scale.y)},${r(P.Scale.z)})` : ""}` :
        k === "MeshPart" ? `mesh ${tex(P.MeshId)} tex ${tex(P.TextureID)} size ${P.size ? `(${r(P.size.x)},${r(P.size.y)},${r(P.size.z)})` : ""} tr ${r(P.Transparency)} mat ${P.Material}` :
        k === "Decal" ? `tex ${tex(P.Texture)} tr ${r(P.Transparency)} face ${P.Face} uv ${P.UVScale ? `${r(P.UVScale.x)}x${r(P.UVScale.y)}` : ""}` :
        k === "Highlight" ? `fill ${hex(P.FillColor || { r: 1, g: 1, b: 1 })} ${r(P.FillTransparency)} out ${hex(P.OutlineColor || { r: 1, g: 1, b: 1 })} ${r(P.OutlineTransparency)}` :
        k === "ColorCorrectionEffect" ? `br ${r(P.Brightness)} con ${r(P.Contrast)} sat ${r(P.Saturation)} tint ${hex(P.TintColor || { r: 1, g: 1, b: 1 })}` :
        `int ${r(P.Intensity)} size ${r(P.Size)} thr ${r(P.Threshold)}`;
      rows.other.push(`| ${path_(i)} | ${k} | ${info} |`);
    }
  }
  const dir = path.join(OUT, group);
  fs.mkdirSync(dir, { recursive: true });
  const md = [`# ${name} — layer tables`, "", `Classes: ${JSON.stringify(model.classCounts)}`, ""];
  md.push("Columns: EmitDelay attr | EmitCount/rate | Lifetime | Size seq | Transparency seq | colours | LightEmission/Brightness | Speed, drag, accel | shape, spread, orientation | flipbook | ZOffset | Rotation, RotSpeed | Squash | LockedToPart, TimeScale | texture", "");
  if (rows.pe.length) md.push(`## ParticleEmitters (${rows.pe.length})`, "", "| path | delay | count | life | size | transp | colour | LE/Br | speed | shape | flip | Z | rot | squash | lock | texture |", "|" + "---|".repeat(16), ...rows.pe.slice(0, 400), rows.pe.length > 400 ? `\n…${rows.pe.length - 400} more` : "", "");
  if (rows.beam.length) md.push(`## Beams (${rows.beam.length})`, "", "| path | delay dur | width | curve | seg | transp | colour | LE/Br | texture len/mode/speed | face Z | texture |", "|" + "---|".repeat(11), ...rows.beam.slice(0, 150), "");
  if (rows.trail.length) md.push(`## Trails (${rows.trail.length})`, "", "| path | life | width | transp | colour | LE/Br | min/max len | face mode len | texture |", "|" + "---|".repeat(9), ...rows.trail, "");
  if (rows.light.length) md.push(`## Lights (${rows.light.length})`, "", "| path | class | colour | brightness | range | enabled |", "|---|---|---|---|---|---|", ...rows.light.slice(0, 80), "");
  if (rows.other.length) md.push(`## Other (${rows.other.length})`, "", "| path | class | info |", "|---|---|---|", ...rows.other.slice(0, 200), rows.other.length > 200 ? `…${rows.other.length - 200} more` : "", "");
  fs.writeFileSync(path.join(dir, name + ".md"), md.join("\n"));
  stats.files++;
  return { name, pe: rows.pe.length, beam: rows.beam.length, trail: rows.trail.length };
}

for (const [group, rel] of GROUPS) {
  for (const f of fs.readdirSync(path.join(ROOT, rel))) {
    if (!ROBLOX.test(f)) continue;
    try {
      table(path.join(ROOT, rel, f), group);
    } catch (e) {
      console.log("ERROR", f, e.message);
    }
  }
}

// ---- statistics across all files
const q = (arr) => {
  const a = arr.filter((n) => typeof n === "number" && isFinite(n)).sort((x, y) => x - y);
  if (!a.length) return "n/a";
  const at = (p) => r(a[Math.min(a.length - 1, Math.floor(p * a.length))]);
  return `n=${a.length} p10 ${at(0.1)} · median ${at(0.5)} · p90 ${at(0.9)} · max ${r(a[a.length - 1])}`;
};
const pe = stats.pe;
const lifeMax = pe.map((d) => d.life?.max);
const peakSize = pe.map((d) => (Array.isArray(d.size) ? Math.max(...d.size.map((k) => k.v)) : undefined));
const startTr = pe.map((d) => (Array.isArray(d.tr) ? d.tr[0].v : undefined));
const minTr = pe.map((d) => (Array.isArray(d.tr) ? Math.min(...d.tr.map((k) => k.v)) : undefined));
const peakAt = pe.map((d) => {
  if (!Array.isArray(d.size) || d.size.length < 2) return undefined;
  let best = d.size[0];
  for (const k of d.size) if (k.v > best.v) best = k;
  return best.t;
});
const count = (arr, f) => arr.filter(f).length;
const pct = (a, n) => `${a} (${Math.round((100 * a) / Math.max(1, n))} %)`;
const lines = [
  "# Cross-effect statistics (all studied files)",
  "",
  `Files: ${stats.files}. ParticleEmitters ${pe.length}, Beams ${stats.beam.length}, Trails ${stats.trail.length}.`,
  "",
  "## ParticleEmitter",
  `- Lifetime max: ${q(lifeMax)}`,
  `- Peak Size (studs): ${q(peakSize)}`,
  `- Where in its life the size peaks (0–1): ${q(peakAt)}`,
  `- Transparency at birth: ${q(startTr)}; lowest transparency reached: ${q(minTr)}`,
  `- LightEmission: ${q(pe.map((d) => d.le))}; LightEmission = 1: ${pct(count(pe, (d) => d.le === 1), pe.length)}; = 0: ${pct(count(pe, (d) => !d.le), pe.length)}`,
  `- Brightness: ${q(pe.map((d) => d.br))}; Brightness > 1: ${pct(count(pe, (d) => d.br > 1), pe.length)}`,
  `- ZOffset: ${q(pe.map((d) => d.z))}; non-zero: ${pct(count(pe, (d) => d.z), pe.length)}`,
  `- Speed max: ${q(pe.map((d) => d.speed?.max))}; Drag: ${q(pe.map((d) => d.drag))}; Drag > 0: ${pct(count(pe, (d) => d.drag > 0), pe.length)}`,
  `- Flipbook used: ${pct(count(pe, (d) => d.flip), pe.length)} (2x2 ${count(pe, (d) => d.flip === 1)}, 4x4 ${count(pe, (d) => d.flip === 2)}, 8x8 ${count(pe, (d) => d.flip === 3)}); fps: ${q(pe.filter((d) => d.flip).map((d) => d.fps?.max))}`,
  `- Orientation: FacingCamera ${count(pe, (d) => !d.orient)}, WorldUp ${count(pe, (d) => d.orient === 1)}, VelocityParallel ${count(pe, (d) => d.orient === 2)}, VelocityPerpendicular ${count(pe, (d) => d.orient === 3)}`,
  `- LockedToPart: ${pct(count(pe, (d) => d.lockToPart), pe.length)}`,
  `- Squash used: ${pct(count(pe, (d) => Array.isArray(d.squash) && d.squash.some((k) => k.v)), pe.length)}`,
  `- TimeScale ≠ 1: ${pct(count(pe, (d) => d.timeScale !== undefined && d.timeScale !== 1), pe.length)}`,
  `- EmitDelay attribute (s): ${q(stats.emitDelay)}`,
  `- EmitCount attribute: ${q(stats.emitCount)}`,
  "",
  "## Beam",
  `- Width0: ${q(stats.beam.map((b) => b.w0))}; Width1: ${q(stats.beam.map((b) => b.w1))}`,
  `- Segments: ${q(stats.beam.map((b) => b.seg))}; TextureSpeed: ${q(stats.beam.map((b) => b.ts))}`,
  `- LightEmission: ${q(stats.beam.map((b) => b.le))}; Brightness: ${q(stats.beam.map((b) => b.br))}`,
  "",
  "## Trail",
  `- Lifetime: ${q(stats.trail.map((t) => t.life))}; LightEmission: ${q(stats.trail.map((t) => t.le))}; Brightness: ${q(stats.trail.map((t) => t.br))}`,
  "",
  "## Most reused particle textures (asset id: emitters)",
  ...[...stats.tex.entries()].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([t, n]) => `- ${t || "(none)"}: ${n}`),
  "",
  "## Per file",
  ...[...new Set(pe.map((d) => d.file))].map((f) => {
    const x = pe.filter((d) => d.file === f);
    return `- ${f}: ${x.length} emitters, LE=1 ${count(x, (d) => d.le === 1)}, flipbook ${count(x, (d) => d.flip)}, median life ${q(x.map((d) => d.life?.max)).split("median ")[1]?.split(" ·")[0]}`;
  }),
];
fs.writeFileSync(path.join(OUT, "_stats.md"), lines.join("\n") + "\n");
console.log(lines.slice(0, 40).join("\n"));
