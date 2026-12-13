// Builds the mesh stored in each .zvfx project (project.mesh.geometry + modifiers) as an OBJ, so studio-meshes.mjs can
// show it in the empty Studio place. My reading of ZV Studio's parameters:
// - cylinder: `arc`° of a tube with radius r, height h, side faces only. Modifiers apply along y:
//   taper (radius × (1 − amount·t)) and twist (angle·t).
// - slash: a flat crescent spanning `arc`°. Its blade width is `thickness` × the radius, and it narrows to a point
//   over `taperStart` / `taperEnd` of its length.
// Faces are written both ways (two-sided). Writes docs/vfx-study/studio/meshes/zvfx-<name>/<name>.obj + info.json.
import fs from "node:fs";
import path from "node:path";
const ROOT = "<romaker>";
const SRC = path.join(ROOT, "library", "vfx", "Open Source Effects", "_projects");
const OUT = path.join(ROOT, "docs", "vfx-study", "studio", "meshes");

function build(mesh) {
  const g = mesh.geometry;
  const mods = Object.fromEntries((mesh.modifiers || []).filter((m) => m.enabled).map((m) => [m.type, m.params]));
  const S = g.segments, R = g.rings, arc = (g.arc * Math.PI) / 180;
  const v = [], f = [];
  const ramp = (u) => {
    const a = g.taperStart || 0, b = g.taperEnd || 0;
    if (a > 0 && u < a) return u / a;
    if (b > 0 && u > 1 - b) return (1 - u) / b;
    return 1;
  };
  if (g.shape === "cylinder") {
    for (let j = 0; j <= R; j++) {
      const t = j / R;
      const y = -g.height / 2 + g.height * t;
      const r = g.radius * (1 - (mods.taper?.amount || 0) * t);
      const tw = ((mods.twist?.angle || 0) * Math.PI / 180) * t;
      for (let i = 0; i <= S; i++) {
        const a = -arc / 2 + (arc * i) / S + tw;
        v.push([r * Math.cos(a), y, r * Math.sin(a)]);
      }
    }
  } else {
    // slash: rings run across the blade (outer edge -> inner edge)
    for (let j = 0; j <= R; j++) {
      const t = j / R;
      for (let i = 0; i <= S; i++) {
        const u = i / S;
        const a = -arc / 2 + arc * u;
        const w = g.thickness * g.radius * ramp(u);
        const r = g.radius - w * t;
        v.push([r * Math.cos(a), 0, r * Math.sin(a) * g.depth]);
      }
    }
  }
  for (let j = 0; j < R; j++)
    for (let i = 0; i < S; i++) {
      const a = j * (S + 1) + i + 1, b = a + 1, c = a + S + 1, d = c + 1;
      f.push([a, c, b], [b, c, d], [a, b, c], [b, d, c]);
    }
  return { v, f };
}

for (const file of fs.readdirSync(SRC).filter((n) => n.endsWith(".zvfx"))) {
  const t = fs.readFileSync(path.join(SRC, file), "latin1");
  const project = JSON.parse(t.slice(t.indexOf("{"))).project;
  const name = file.replace(/\.zvfx$/, "").replace(/[^\w]+/g, "-");
  const { v, f } = build(project.mesh);
  const dir = path.join(OUT, `zvfx-${name}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.obj`), v.map((p) => `v ${p.map((x) => x.toFixed(5)).join(" ")}`).join("\n") + "\n" + f.map((q) => `f ${q.join(" ")}`).join("\n") + "\n");
  fs.writeFileSync(path.join(dir, "info.json"), JSON.stringify({ file, mesh: project.mesh, verts: v.length, tris: f.length }, null, 1));
  console.log(name, project.mesh.geometry.shape, v.length, "verts", f.length, "tris");
}
