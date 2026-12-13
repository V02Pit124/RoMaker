# Stuff Pack

**What it is**: **not an effects pack.** It is an exported **Moon Animator 2 fight cutscene**: two R6 rigs
(`TemplateR6`, `ilovekeyframes` — same author as Number Pack) and a camera rig `Cam3` (RootPart, CamPart,
FovPart), each with one KeyframeSequence of **8.917 s** (535 keys at 1/60 s, all Linear). No particles, beams or
scripts; one red Highlight on ilovekeyframes' Right Arm (fill #ff0000 at 0.5, white outline). Element: other.
Skill type: technique demo (R6 fight cutscene with camera).

Source: `tables/effects/Stuff Pack.md`, `dumps/effects/Stuff Pack.txt`, KeyframeSequences read with the parser and
converted to RoMaker angles (`src/lib/anim/rbxmx.js`); motion measured per 1/30 s. Rigs: **R6**. There is no Moon
save folder, only the exports.

## Contents

| sequence | keys | joints | notes |
|---|---|---|---|
| TemplateR6 `KeyframeSequence_3` | 536 | all 6, every key | Torso pos travels x −21, z −56 studs (root motion) |
| ilovekeyframes `KeyframeSequence_4` | 463 | Torso/legs 463, arms/head ~170 | one 1.23 s gap with no keys (held pose) |
| Cam3 `KeyframeSequence_5` | 536 | RootPart, CamPart, FovPart | FovPart **y position = −FOV** (Moon's FOV trick) |

All: Priority Action, **Loop = true** (wrong for a cutscene).

## Timeline (seconds)

| time | TemplateR6 | ilovekeyframes | camera |
|---|---|---|---|
| 0.43–0.45 | — | 1-frame pose snap (447° summed) | **cut** (50 studs, 175°) |
| 0.4–1.1 | action, 50–120 °/frame summed | moving | FOV 53 → 39 (push-in, 0.5–1.5 s) |
| 1.2–1.9 | near-still (drift ~5 °/frame) | small moves | hold |
| **2.0 (the hit)** | burst f59–63 (245–250 °/frame) | burst f58–62 | **shake 2.000–2.050 s, 4 frames: 13°, 25°, 18°, 9° (1.7, 3.1, 1.7, 0.4 studs)** + FOV punch 39 → 61 → 33 by 2.5 s |
| 2.1–3.6 | **frozen 1.5 s** | frozen from 2.6 s | FOV 33 hold |
| 3.5–3.8 | 1-frame snap at 3.67 | 1-frame snap at 3.5 | **cut** at 3.767 s (11 studs, 74°) |
| 4.9–5.2 | burst | burst | FOV 30–37 drifting |
| 5.0–7.3 | slow drift 9–12 °/frame for 2.2 s (slow-motion feel) | slow drift 17–18 °/frame | FOV 32 → 43 |
| 6.7–6.9 | — | burst | **cut** at 6.867 s |
| 7.3 | 1-frame snap | — | small shake 7.667–7.700 s (6–9°) |
| 8.1–8.2 | final burst 276 → 141 → 58 → 28 (fast in, decaying out) | — | FOV 43 hold |
| 8.3–8.9 | frozen end | frozen end | hold |

## Measured against RoMaker calibration

- Amplitude (RoMaker axes): TemplateR6 Torso pitch −60…196 (flips), roll to 450 (multiple spins); legs
  pitch −68…52; arms roll to −239. ilovekeyframes Right Arm pitch to −289 (wraps), Right Leg roll to 148 (kick).
  Far beyond "comfortable ranges": acrobatic cutscene, not a game clip.
- Speed: peaks 93–162 ° per 1/30 s (Head 93, Left Arm 103, Right Arm 159, Right Leg 162): smear snaps; check.mjs
  would flag them (limits Torso 60, arms 100, legs 90).
- Rhythm: action bursts of 4–6 frames, then **hard freezes** (0 motion, 1–1.5 s) broken by **1-frame pose
  snaps on camera cuts** — a manga-panel / "impact frame" style, not continuous animation.
- The last burst decays 276 → 141 → 58 → 28 °/frame over 4 frames: textbook fast-in / slow-out.

## Why it is good (as a reference)

- Camera and body agree: the 2.0 s hit has the body burst, a 4-frame rotational shake (13° → 25° → 18° → 9°) and a
  +22° FOV punch at the same time.
- Cuts hide pose teleports: every 1-frame snap sits on (or within 0.1 s of) a camera cut.
- Holds are full freezes after big hits — strong for cinematics.

## Weak or risky

- Mislabelled ("Stuff Pack", tags "pack, misc"): no VFX inside.
- Root motion of 56 studs in the Torso: only works with anchored rigs in a cutscene; as a Humanoid animation the
  body leaves the HumanoidRootPart.
- Loop = true; no markers; Linear only (baked).
- Third-party accessories (Dog Ears, Vkei hair).

## Reusable rules

- Hit camera: 4-frame rotational shake 13° → 25° → 18° → 9° at 60 fps (peak on frame 2) + FOV +22° over ~0.25 s, back below the start FOV
  by 0.5 s.
- Push-in before a hit: FOV −14° over 1 s.
- Impact-frame style: 4–6 frame burst, then freeze 1–1.5 s; change pose only on a camera cut.
- Decay after the last hit: halve the motion every frame (276 → 141 → 58 → 28).
- Moon camera rig: FOV stored as the FovPart's −Y position; read it that way when importing.

## Library card

- description: "Moon Animator 2 R6 fight cutscene export (8.9 s): two fighters and a camera rig with impact-frame freezes, pose snaps hidden on camera cuts, a 4-frame shake and a +22° FOV punch on the main hit; no VFX inside despite the name."
- tags: cutscene, moon animator, r6, fight, camera, fov punch, camera shake, impact frame, animation reference
