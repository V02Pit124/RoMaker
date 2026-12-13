// R15 calibration from the Skill Kit clips: parses every KeyframeSequence in library/vfx/Skill Kits, reads it the
// same way RoMaker imports a sequence (clipFromSequence), and measures per joint the angle ranges, how many keys,
// the spacing between keyframes and the holds (stretches where a joint barely moves).
// Writes docs/r15-switch/calibration.json and prints a Markdown table.
import fs from "node:fs";
import path from "node:path";
import { parseRoblox, walk } from "../../../src/lib/roblox/index.js";
import { clipFromSequence, sequenceRig } from "../../../src/lib/anim/rbxmx.js";

const ROOT = "<romaker>";
const DIR = path.join(ROOT, "library", "vfx", "Skill Kits");
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;

const clips = [];
for (const f of fs.readdirSync(DIR).filter((f) => /\.rbx[lm]x?$/i.test(f))) {
  const model = parseRoblox(fs.readFileSync(path.join(DIR, f)));
  for (const inst of walk(model)) {
    if (inst.className !== "KeyframeSequence") continue;
    clips.push({ kit: f, rig: sequenceRig(inst), clip: clipFromSequence(inst) });
  }
}

const joints = {};
const spacing = [];
const holds = [];
const summary = [];
for (const { kit, rig, clip } of clips) {
  const times = [...new Set(Object.values(clip.keys).flatMap((ks) => ks.map((k) => k.t)))].sort((a, b) => a - b);
  for (let i = 1; i < times.length; i++) spacing.push(times[i] - times[i - 1]);
  const ease = {};
  for (const [j, ks] of Object.entries(clip.keys)) {
    const s = (joints[j] ||= { keys: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], pos: 0 });
    s.keys += ks.length;
    for (const k of ks) {
      k.rot.forEach((v, a) => {
        s.min[a] = Math.min(s.min[a], v);
        s.max[a] = Math.max(s.max[a], v);
      });
      if (k.pos) s.pos = Math.max(s.pos, Math.hypot(...k.pos));
      ease[k.ease] = (ease[k.ease] || 0) + 1;
    }
    // A hold: two keys in a row less than 3 degrees apart on every axis, at least 0.08 s long.
    for (let i = 1; i < ks.length; i++) {
      const d = Math.max(...ks[i].rot.map((v, a) => Math.abs(v - ks[i - 1].rot[a])));
      const dt = ks[i].t - ks[i - 1].t;
      if (d < 3 && dt >= 0.08) holds.push({ clip: clip.name, joint: j, from: r3(ks[i - 1].t), length: r3(dt) });
    }
  }
  summary.push({ kit, name: clip.name, rig, length: r3(clip.length), keyframes: times.length, joints: Object.keys(clip.keys).length, ease, markers: clip.markers.map((m) => `${m.name}@${r3(m.t)}`) });
}

spacing.sort((a, b) => a - b);
const q = (p) => r3(spacing[Math.min(spacing.length - 1, Math.floor(p * spacing.length))] || 0);
const out = {
  made: "2026-12-04",
  source: "library/vfx/Skill Kits (4 kits), read with clipFromSequence",
  clips: summary,
  keySpacing: { count: spacing.length, min: q(0), p25: q(0.25), median: q(0.5), p75: q(0.75), max: q(0.999) },
  holds: holds.sort((a, b) => b.length - a.length).slice(0, 40),
  joints: Object.fromEntries(
    Object.entries(joints)
      .sort()
      .map(([j, s]) => [j, { keys: s.keys, pitch: [r1(s.min[0]), r1(s.max[0])], yaw: [r1(s.min[1]), r1(s.max[1])], roll: [r1(s.min[2]), r1(s.max[2])], maxPos: r3(s.pos) }]),
  ),
};
fs.writeFileSync(path.join(ROOT, "docs", "r15-switch", "calibration.json"), JSON.stringify(out, null, 1));

console.log("| Clip | Kit | Rig | Length | Keyframes | Joints | Easing |");
console.log("|---|---|---|---|---|---|---|");
for (const c of summary) console.log(`| ${c.name} | ${c.kit.replace(/\.rbx.*$/, "")} | ${c.rig} | ${c.length} s | ${c.keyframes} | ${c.joints} | ${Object.entries(c.ease).map(([k, v]) => k + " " + v).join(", ")} |`);
console.log("\nKey spacing (s):", JSON.stringify(out.keySpacing));
console.log("\n| Joint | Keys | Pitch | Yaw | Roll | Max pos |");
console.log("|---|---|---|---|---|---|");
for (const [j, s] of Object.entries(out.joints)) console.log(`| ${j} | ${s.keys} | ${s.pitch.join(" … ")} | ${s.yaw.join(" … ")} | ${s.roll.join(" … ")} | ${s.maxPos} |`);
console.log("\nLongest holds:");
for (const h of out.holds.slice(0, 15)) console.log(`- ${h.clip} ${h.joint} from ${h.from} s for ${h.length} s`);
