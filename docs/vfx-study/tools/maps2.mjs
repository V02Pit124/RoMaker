import fs from "node:fs";
import path from "node:path";
import { parseRoblox, walk } from "../../../src/lib/roblox/index.js";
const dir = "library/models/Open Source Maps";
const hex = (c) => c && "#" + [c.r, c.g, c.b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
const r = (n) => (typeof n === "number" ? +n.toFixed(2) : n);
const pick = (P, keys) => keys.filter((k) => P[k] !== undefined).map((k) => `${k}=${typeof P[k] === "object" ? (P[k].r !== undefined ? hex(P[k]) : JSON.stringify(P[k]).slice(0, 60)) : r(P[k])}`).join(" ");
for (const f of fs.readdirSync(dir)) {
  if (!/\.rbxl$/i.test(f)) continue;
  const m = parseRoblox(fs.readFileSync(path.join(dir, f)));
  console.log("==", f);
  const seen = new Set();
  for (const i of walk(m)) {
    const P = i.props || {};
    const k = i.className;
    if (k === "Lighting") console.log(" Lighting", pick(P, ["Technology", "ClockTime", "Brightness", "Ambient", "OutdoorAmbient", "EnvironmentDiffuseScale", "EnvironmentSpecularScale", "ExposureCompensation", "FogColor", "FogEnd", "ShadowSoftness", "GlobalShadows"]));
    if (k === "Atmosphere") console.log(" Atmosphere", pick(P, ["Density", "Offset", "Color", "Decay", "Glare", "Haze"]));
    if (k === "BloomEffect") console.log(" Bloom", pick(P, ["Intensity", "Size", "Threshold"]));
    if (k === "ColorCorrectionEffect") console.log(" CC", pick(P, ["Brightness", "Contrast", "Saturation", "TintColor"]));
    if (k === "DepthOfFieldEffect") console.log(" DoF", pick(P, ["FarIntensity", "FocusDistance", "InFocusRadius", "NearIntensity"]));
    if (k === "SunRaysEffect") console.log(" SunRays", pick(P, ["Intensity", "Spread"]));
    if ((k === "ParticleEmitter" || k === "Beam") && !seen.has(i.name)) { seen.add(i.name); console.log(" ", k, i.name, pick(P, ["Rate", "Lifetime", "Speed", "Size", "Transparency", "Color", "LightEmission", "Brightness", "Texture", "Acceleration", "Drag", "Width0"]).slice(0, 300)); }
  }
}
