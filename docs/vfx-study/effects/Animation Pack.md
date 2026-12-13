# Animation Pack

**What it is**: a saved Studio place (`Animation Pack.rbxl`) with two R6 characters, **Jim** and **Bob**, and
one **Moon Animator 2 save** called `Animation` (in `ServerStorage/MoonAnimator2Saves`): 319 frames at 60 fps =
**5.3 s**, Jim attacking Bob. Element: other (melee choreography). Skill type: technique demo (two-character
R6 combat animation).

## Why the parse showed 0 Keyframes (checked honestly)

- Grepped the dump for `KeyframeSequence`, `Keyframe`, `Animation` instances, `AnimationId`, `CurveAnimation`,
  `rbxassetid` animation ids and scripts: **none exist**. There is no Script/LocalScript/ModuleScript in the class
  list at all.
- The animation lives only as the Moon save: a StringValue `Animation` with JSON
  `{"Length":319,"Looped":false,"ExportPriority":"Action","Items":[Rig Workspace.Jim, Rig Workspace.Bob]}` and
  child folders `1` (Jim) and `2` (Bob). Each joint folder (`_hier` = `Torso`, `Torso.Head`, `Torso.Right Arm`,
  …) has `_keyframes/0/Values/<frame>` CFrameValues (3,156 in total): **baked per frame** (Jim 302 values per
  joint over 320 frames, Bob 222), no easing folders, plus a `default` CFrame. Both `MarkerTrack` folders are
  empty.
- `ServerStorage/LunarSoundSaves/Scenes/{Untitled, Animation}`: empty folders from a sound plugin; no Sound
  instances and no sound ids in the file.
- So: the work was never exported. To use it, open the place in Studio with Moon Animator 2 and export, or
  convert the CFrameValues (Moon's stored CFrame convention was not verified here; I measured angles **relative to
  frame 0**, which needs no convention).

Rigs: **R6** (Jim and Bob have Torso + Right/Left Shoulder, Right/Left Hip, Neck Motor6Ds and RootJoint).
Lighting has Bloom (intensity 1, size 24, threshold 2), DepthOfField, SunRays.

## Timeline (60 fps frames; seconds = f/60; "energy" = summed joint rotation per 10 frames)

| frames | s | Jim (attacker) | Bob (target) |
|---|---|---|---|
| 0–90 | 0–1.5 | slow build: energy 13–34, joints drift up to 27° from the start pose (wind-up/stance) | still (≤ 3°) |
| 90–140 | 1.5–2.33 | **flurry**: energy 373–735; Torso up to 122° from start, Right Arm 109–114°, peaks 158 °/frame summed at f110–112 and f129–131 | **hit at f111–113** (1 frame after Jim's f110–112 peak): Torso 78° from start; **hit 2 at f131–134** (2 frames after Jim) |
| 140–170 | 2.33–2.83 | short pause (energy 107–158) | settling |
| **170–180** | 2.83–3.0 | **big hit**: energy 818, Right Arm to 173–180° (overhead), peak 46 °/frame on the arm at f174 | reacts f175–178 (**1–2 frames later**), legs 49–51° |
| 180–220 | 3.0–3.67 | slower (energy 57–63) | slides/tumbles, then lies still from f220 (Torso 64° from start, moved **30 studs**) |
| **225–240** | 3.75–4.0 | **finisher**: energy 671, Torso turns to 179° from start (spin), Right Leg 82° (kick), peak 39 °/frame at f232 | (already down) |
| 240–319 | 4.0–5.3 | recovery to a held pose, decaying to 0 by f300 (**1.3 s** end hold) | held |

Jim's Torso moves 3.96 studs in total (a lunge); Bob's 29.96 studs (knocked away).

## Measured against RoMaker calibration (`romaker-animator` SKILL.md)

- **Anticipation**: 1.5 s of slow build before the first hit (pro attacks: 2–6 frames at 30 fps; heavy enemy
  attacks ≥ 10 f). As a cutscene "stand-off" it is fine; as a game move it is far too long.
- **Strikes**: peak Torso 47° and Right Arm 46° per 60-fps frame = **~94° and ~92° per 30-fps frame**. Arms are
  within the 100 °/frame limit; the Torso is past the 60 °/frame action limit (check.mjs would WARN).
- **Contact → reaction**: 1–2 frames at 60 fps (0.017–0.033 s) on all three exchanges. Matches "reach contact at
  full speed"; reaction is immediate.
- **Amplitude**: Torso 122–179° away from the start pose, arm overhead to 180°: much bigger than the pro jog
  (arms ±55) and hit reaction (torso 30°) — appropriate for a fight finisher.
- **Holds**: pauses of 0.5–0.67 s between exchanges (calibration: hold 2–4 f on the hit, recovery 6–15 f): this
  is phrased like a fight scene (exchange, breath, exchange), not an M1 chain.
- **End**: 1.3 s hold, not near idle (calibration: actions should end near idle unless it is a pose to hold).

## Why it is good (as a reference)

- Clear phrasing: build-up → 2-hit flurry → pause → big overhead hit → pause → spinning kick finisher → hold.
- Reaction offsets of 1–2 frames give a hard, physical contact.
- The target's reaction carries the body 30 studs: the hit "sells" through the victim, not only the attacker.

## Weak or risky

- Not exported: no KeyframeSequence, no animation id, nothing a game can play without Moon Animator 2 or a converter.
- Baked per frame (no authored keys or easing to learn from); MarkerTrack empty (no Hit markers).
- Root motion (4 and 30 studs) baked into the Torso: cutscene only.
- Jinx/Arcane accessories are third-party ids.

## Reusable rules

- Fight phrase: hit pair 0.33 s apart (f111 and f131 at 60 fps), pause 0.5 s, big hit, pause 0.67 s, finisher.
- Target reacts 1–2 frames (60 fps) after the attacker's fastest frame.
- Finisher: full-body spin (Torso ~180°) plus a kick (leg 80°) in 15 frames at 60 fps (0.25 s).
- Knock-away: move the victim's root 20–30 studs over ~1.5 s with a tumble, then hold on the ground.
- To reuse Moon saves: export from Moon, or read `_keyframes/0/Values/<frame>` CFrameValues per `_hier` joint.

## Library card

- description: "Moon Animator 2 save (not exported) of an R6 fight, 5.3 s at 60 fps: Jim lands a two-hit flurry, an overhead hit and a spinning-kick finisher on Bob, who reacts 1–2 frames after each hit and is knocked 30 studs; no KeyframeSequence, no ids, no scripts."
- tags: animation, r6, moon animator, fight, combat, two characters, knockback, choreography, unexported
