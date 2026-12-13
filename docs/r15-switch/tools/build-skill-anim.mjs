// Builds library/vfx/RoMaker/templates/skill-r15/skill.anim.json: the R15 cast animation of the skill template.
// Rules from the Skill Kits (VFX study): the charge pose is HELD by the runtime with track:AdjustSpeed(0) for
// 0.9–1.15 s at the "Charge" marker (Golden Vow / Flame Grant), then the release snaps in 2 frames to the "Hit"
// marker, the one sync frame where burst, light, sound and shake land together (Dragonwound).
// Written fresh on RoMaker's R15 rig; smoothed and checked like every RoMaker clip.
import fs from "node:fs";
import path from "node:path";
import { normalizeClip, clipToText } from "../../../src/lib/anim/clip.js";
import { smoothClip } from "../../../src/lib/anim/smooth.js";
import { checkClip } from "../../../src/lib/anim/check.js";

const OUT = path.join("<romaker>", "library", "vfx", "RoMaker", "templates", "skill-r15");
fs.mkdirSync(OUT, { recursive: true });
const f = (n) => Math.round((n / 30) * 1000) / 1000; // frames at 30 fps → seconds
const k = (frame, rot, ease = "Cubic", dir = "InOut", pos) => ({ t: f(frame), rot, ease, dir, ...(pos ? { pos } : {}) });

// Beat sheet (30 fps): idle f0 · gather f0–6 · CHARGE pose f6 (held by the runtime) · drift f6–9 · release f9–12 (torso leads at f11) ·
// HIT f12 (sync frame) · overshoot f13 · recover f13–28 · settle f30.
const keys = {
  LowerTorso: [k(0, [0, 0, 0], "Cubic", "InOut", [0, 0, 0]), k(6, [-8, 22, 0], "Cubic", "Out", [0, -0.3, 0.15]), k(9, [-9, 24, 0], "Cubic", "In", [0, -0.32, 0.17]), k(11, [-14, -18, 0], "Cubic", "Out", [0, -0.36, -0.45]), k(13, [-16, -22, 0], "Cubic", "InOut", [0, -0.38, -0.5]), k(28, [-3, -4, 0], "Cubic", "InOut", [0, -0.05, -0.1]), k(30, [0, 0, 0], "Cubic", "InOut", [0, 0, 0])],
  UpperTorso: [k(0, [0, 0, 0]), k(6, [6, 26, 0], "Cubic", "Out"), k(9, [7, 28, 0], "Cubic", "In"), k(11, [-10, -24, 0], "Cubic", "Out"), k(13, [-12, -30, 0]), k(28, [-2, -4, 0]), k(30, [0, 0, 0])],
  Head: [k(0, [0, 0, 0]), k(7, [-4, -40, 0], "Cubic", "Out"), k(10, [-4, -42, 0], "Cubic", "In"), k(12, [-6, 36, 0], "Cubic", "Out"), k(14, [-7, 44, 0]), k(29, [0, 6, 0]), k(30, [0, 0, 0])],
  // The casting arm: cocked back on the charge, thrown straight forward on the hit (elbow ≤ 10° at the drive).
  RightUpperArm: [k(0, [4, 0, 6]), k(7, [-35, 20, 35], "Cubic", "Out"), k(10, [-38, 22, 37], "Linear", "In"), k(12, [92, -8, 6], "Cubic", "Out"), k(14, [98, -10, 4]), k(28, [10, 0, 6]), k(30, [4, 0, 6])],
  RightLowerArm: [k(0, [12, 0, 0]), k(8, [100, 0, 0], "Cubic", "Out"), k(10, [104, 0, 0], "Linear", "In"), k(12, [6, 0, 0], "Cubic", "Out"), k(15, [14, 0, 0]), k(29, [16, 0, 0]), k(30, [12, 0, 0])],
  RightHand: [k(0, [0, 0, 0]), k(8, [-30, 0, 0], "Cubic", "Out"), k(11, [-20, 0, 0], "Cubic", "Out"), k(13, [18, 0, 0]), k(30, [0, 0, 0])],
  // The guide hand gathers the energy in front of the chest, then pulls back as the right arm strikes.
  LeftUpperArm: [k(0, [4, 0, -6]), k(7, [62, -30, -10], "Cubic", "Out"), k(10, [64, -32, -10], "Cubic", "In"), k(12, [-28, 10, -22], "Cubic", "Out"), k(14, [-32, 10, -24]), k(29, [6, 0, -6]), k(30, [4, 0, -6])],
  LeftLowerArm: [k(0, [12, 0, 0]), k(7, [70, 0, 0], "Cubic", "Out"), k(10, [72, 0, 0]), k(12, [40, 0, 0]), k(30, [12, 0, 0])],
  // Legs: a lunge on the hit (front knee bends, back leg stretches), crouched through the charge.
  RightUpperLeg: [k(0, [0, 0, 0]), k(6, [22, -22, 4], "Cubic", "Out"), k(9, [23, -24, 4], "Cubic", "In"), k(11, [-18, 18, 4], "Cubic", "Out"), k(13, [-20, 22, 4]), k(28, [-2, 4, 0]), k(30, [0, 0, 0])],
  RightLowerLeg: [k(0, [0, 0, 0]), k(6, [-44, 0, 0], "Cubic", "Out"), k(9, [-46, 0, 0], "Cubic", "In"), k(11, [-10, 0, 0], "Cubic", "Out"), k(13, [-8, 0, 0]), k(28, [-2, 0, 0]), k(30, [0, 0, 0])],
  LeftUpperLeg: [k(0, [0, 0, 0]), k(6, [16, -22, -4], "Cubic", "Out"), k(9, [17, -24, -4], "Cubic", "In"), k(11, [48, 18, -4], "Cubic", "Out"), k(13, [52, 22, -4]), k(28, [6, 4, 0]), k(30, [0, 0, 0])],
  LeftLowerLeg: [k(0, [0, 0, 0]), k(6, [-36, 0, 0], "Cubic", "Out"), k(9, [-38, 0, 0], "Cubic", "In"), k(11, [-58, 0, 0], "Cubic", "Out"), k(13, [-62, 0, 0]), k(28, [-8, 0, 0]), k(30, [0, 0, 0])],
};
const clip = normalizeClip({
  format: "romaker-anim",
  version: 1,
  rig: "R15",
  name: "Skill Cast (template)",
  length: 1,
  loop: false,
  priority: "Action",
  keys,
  markers: [
    { t: f(6), name: "Charge" },
    { t: f(12), name: "Hit" },
  ],
});
const out = smoothClip(clip);
fs.writeFileSync(path.join(OUT, "skill.anim.json"), clipToText(out));
const r = checkClip(out);
console.log("errors", r.errors, "\nwarns", r.warns);
