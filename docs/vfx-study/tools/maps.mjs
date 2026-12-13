// Survey the open-source maps: class counts and environment effects (read-only).
import fs from "node:fs";
import path from "node:path";
import { parseRoblox, walk } from "../../../src/lib/roblox/index.js";
const dir = "library/models/Open Source Maps";
const out = {};
for (const f of fs.readdirSync(dir)) {
  if (!/\.(rbxm|rbxl)$/i.test(f)) continue;
  const m = parseRoblox(fs.readFileSync(path.join(dir, f)));
  const c = m.classCounts;
  const fx = [];
  for (const i of walk(m)) if (["ParticleEmitter","Beam","Trail","Atmosphere","Sky","BloomEffect","ColorCorrectionEffect","SunRaysEffect","DepthOfFieldEffect"].includes(i.className)) fx.push(`${i.className}:${i.name}`);
  out[f] = { parts: (c.Part||0)+(c.MeshPart||0)+(c.UnionOperation||0), meshParts: c.MeshPart||0, lights: (c.PointLight||0)+(c.SpotLight||0)+(c.SurfaceLight||0), scripts: (c.Script||0)+(c.LocalScript||0)+(c.ModuleScript||0), fx: [...new Set(fx)].slice(0,25), fxCount: fx.length };
}
fs.writeFileSync("docs/vfx-study/tables/_maps.json", JSON.stringify(out, null, 1));
for (const [k,v] of Object.entries(out)) console.log(k, JSON.stringify(v).slice(0,400));
