# Number Pack

**What it is**: **not a number/damage-number pack.** The file (`os nuimber.rbxm`) is a **Moon Animator 2
cutscene** called `OS7`: two R6 fighters (`ilovekeyframes`, `riftkuro`) and a camera rig (`Cam3` with `CamPart` +
`FovPart`), 650 frames at 60 fps = **10.83 s**, plus 29 exported KeyframeSequences (earlier and final versions).
No particles, beams or VFX at all. Element: other (fight choreography + camera). Skill type: technique demo
(R6 fight cutscene with camera work).

Source: `tables/effects/Number Pack.md`, `dumps/effects/Number Pack.txt` (3.5 MB), the Readme script
("PLACE THE MOONANIMATOR2SAVES FOLDER IN ServerStorage for access to the cutscene file with the fov n stuff!!!"),
and the Moon save and KeyframeSequences read with the parser (per-frame motion measured, angles converted to
RoMaker axes with `src/lib/anim/rbxmx.js`). Rigs: **R6** (Torso/Head/arms/legs Motor6Ds, `_hier` = Torso.Head …).

## Contents

| item | what | length |
|---|---|---|
| `MoonAnimator2Saves/OS7` | Moon 2 save: tracks 1 = ilovekeyframes (6 joints, 651 baked values each), 2 = riftkuro (198–507 values), 3 = Cam3 (CamPart, FovPart), 4 = CurrentCamera (AttachToPart Cam3, FieldOfView track) | 650 f @ 60 fps |
| ilovekeyframes AnimSaves | 7 KeyframeSequences, 1.92 → 10.83 s (iterations); final `KeyframeSequence_6` 651 keys | 10.83 s |
| riftkuro AnimSaves | 5 KeyframeSequences; final `KeyframeSequence_4` 507 keys | 10.83 s |
| Cam3 AnimSaves | 17 KeyframeSequences (CameraNew, Animation, Test, Hi …); final `KeyframeSequence_7` 651 keys | 2.2–13.9 s |

All exports: keys every 1/60 s, all `Linear`, Priority Action, **Loop = true** (wrong for a cutscene).

## Timeline (seconds; frame = 60 fps)

| time | ilovekeyframes (attacker) | riftkuro (target) | camera |
|---|---|---|---|
| 0–0.7 | build-up, motion 80–340 °/10 f | still | FOV 53 hold |
| **0.75 (f45)** | hit 1: one-frame snap, 350° summed in 1 frame | reacts **same frame** (312°), big follow-through f53–55 | — |
| **1.48 (f89–91)** | hit 2: 260 °/frame ×2 | small reaction | **shake**: CamPart jumps 6.3 studs + 19° in 1 frame, then 3 frames of 4–9° |
| 2.2–5.3 | **frozen** (0 motion, 3.2 s) | almost still | slow push-in, FOV 53 → 48.6 over 2.4 s |
| **4.17 (f250)** | — | reacts f251–252 | **FOV punch 48.6 → 88 in 2 frames** + camera cut (25 studs); hold 84–88 for 1.2 s |
| 5.4–6.2 | wind-up resumes (100–230 °/10 f) | small moves | FOV narrows 84 → 31 over 0.75 s |
| 7.75 | — | — | camera cut (10 studs, 55°) |
| **8.38–8.40 (f503–504)** | final hit (163°/frame at f503) | reacts **1 frame later** (f504, 234°) | whip 83° in 1 frame + FOV kick +9 then −4.6, −3.4, −2.7 |
| 8.5–10.83 | hold (≈ 1 °/10 f drift) | hold | FOV 24.3 hold, 2.3 s end hold |

## Measured against RoMaker calibration (`romaker-animator` SKILL.md)

- Amplitude (final exports, RoMaker axes): ilovekeyframes Torso pitch −66…11, yaw ±150 (spins), roll −18…56,
  Torso pos x up to 2.0, y −1.13, z −2.0 studs (root motion in the Torso; outside the ±1.5 / ±2 a game clip may
  use). Arms roll to 177°, legs pitch ±64. Pro calibration says "big"; this is bigger (cutscene).
- Speed: peaks 101–110 ° per 1/30 s on Torso, Head and legs at the hits (check.mjs limit for actions: Torso 60,
  arms 100). They are deliberate 1-frame snaps (smears), so a check would WARN on purpose.
- Contact: the target reacts on the same 60-fps frame or 1 frame later (≤ 0.017 s). Pro rule "torso leads, head
  +1–2 f" holds inside a body; between bodies the reaction is immediate.
- Holds: a 3.2 s freeze of the attacker while the camera pushes in — a cinematic hold, not a game-anim hold
  (calibration says holds should drift 1–3°; this one is fully frozen).
- Limb pos: legs pulled up to 2.2 studs (y) — Moon IK baking feet to the ground; far past the owner's 0.6 "falls
  apart" limit for stylised gaps, so treat these as IK artefacts, not a style to copy.

## Why it is good (as a reference)

- Camera does the impact: FOV +40° in 2 frames, a 1-frame 6-stud shake then 3 frames of decay, and a 1-frame
  whip on the last hit. These are exact numbers RoMaker can reuse in a camera module.
- Rhythm: hit, hit, long frozen tension (3.2 s) with a slow push, FOV punch, re-frame, final hit, 2.3 s hold.

## Weak or risky

- Mislabelled in the library (tags "numbers, damage numbers, ui" are wrong).
- Root motion and limb translations baked in: only usable as a cutscene with anchored rigs.
- Loop = true on all exports; 29 KeyframeSequences are mostly drafts.
- Accessory meshes are third-party ids. No sounds, no VFX.

## Reusable rules

- FOV punch: +35–40° in 2 frames (0.033 s), hold 1 s, settle back over 0.75 s (ease-out).
- Camera hit shake: 1 frame of 6 studs / 19°, then 3 frames of 4–9°, done in 0.07 s.
- Final-hit whip: 80° camera turn in 1 frame + FOV +9° then back in 3 frames (−4.6, −3.4, −2.7).
- Reaction timing: the hit target moves on the contact frame or 1 frame (60 fps) later, never later.
- Cinematic tension: freeze the fighters up to 3 s while the camera pushes in (FOV −4.5° over 2.4 s).
- End on a 2+ s hold so the last pose reads.

## Library card

- description: "Moon Animator 2 R6 fight cutscene (10.8 s, 60 fps): two fighters, three hits, a 3 s frozen tension shot with a slow push-in, a 2-frame FOV punch to 88 and a 1-frame camera whip; no VFX and no numbers despite the name."
- tags: cutscene, moon animator, r6, fight, camera, fov punch, camera shake, choreography, animation reference
