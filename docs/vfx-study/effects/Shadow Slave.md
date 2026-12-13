# Shadow Slave

**What it is**: not a particle effect. It is an R6 character ("riftkuro": dark clothes, cowboy hat, hair, bag) plus a `TemplateR6` rig, each with one baked R6 KeyframeSequence (3.117 s). Probably a "shadow" themed move/pose animation for a Shadow Slave fan game. Element: dark/shadow (theme only). Skill type: technique demo (animation).

Source: `tables/effects/Shadow Slave.md`, `dumps/effects/Shadow Slave.txt`. Classes: 2 Humanoids (RigType 0 = **R6**), 12 Motor6D, 2 KeyframeSequences (188 and 141 keyframes), 2303 Poses, 0 ParticleEmitters, 0 Beams, 0 scripts.

## Layer table

| layer | what it is | start s | dur s | texture / asset | why |
|---|---|---|---|---|---|
| character | riftkuro R6 rig: head mesh 134079402 / tex 133940918, Shirt + Pants, 4 accessories | — | — | 9240642726 (bag), 109907227731310, 116527916540445 (hat), 84907664289055 (hair) | the shadow character look comes from clothing, not VFX |
| animation A | `TemplateR6/Anim`, Loop=true, Priority 2 (Movement), 188 keyframes | 0 | 3.117 | — | the move |
| animation B | `riftkuro/KeyframeSequence`, Loop=true, Priority 2, 141 keyframes | 0 | 3.117 | — | same move, saved on the character (Moon Animator export) |

## Timing (Torso position, from the dump; rotations are not printed in the dump)

| t (s) | Torso pos (x, y, z) | read |
|---|---|---|
| 0.0–0.3 | (0, −0.005, 0.035) | hold idle, 0.3 s |
| 0.4 | (−0.26, **−3.43**, −0.28) | drops very low (crouch / slide) |
| 0.5 | (−0.33, −0.20, −1.44) | snaps up and forward |
| 0.6 | (−0.21, **−3.51**, −2.66) | low again, further forward |
| 0.7–1.2 | y −0.2 … −0.44, z 0.77 → 0.01 | recovers, steps back |
| 1.3 | (0.01, −0.12, −1.02) | starts forward |
| 1.4–1.7 | (−0.63, −1.13, −2.78) **held 0.3 s** | frozen pose (anticipation / pose hit) |
| 1.8–2.2 | z −1.09 → −0.53 | eases back |
| 2.3 | (−0.63, −1.13, **−6.52**) | lunge 6.5 studs forward in one step |
| 2.48–3.08 | settles to (0, 0, 0) | return to loop start |

All poses use EasingStyle 0 / direction 1 at a ~60 fps bake (linear between dense keys).

## Why it is good

- **Holds**: 0.3 s still at the start and a 0.3 s freeze at 1.4–1.7 s before the 6.5-stud lunge → clear anticipation → action.
- **Big body moves**: Torso drops 3.4–3.5 studs (more than half the R6 height) — a "melts into shadow" read even without VFX.
- **R6** and Priority Movement, so it fits the owner's rigs directly.

## Weak or risky

- No VFX at all; the "shadow" look must be added (see `_pattern-dark.md`).
- Torso pos −6.5 studs inside a looped animation teleports the body away from the HumanoidRootPart; in a game the root does not move, so the body snaps back on loop.
- Loop=true with Priority Movement: it will fight the walk animation if played as a skill; set Action priority and Loop false for gameplay.
- Accessory/clothing/mesh ids belong to other creators.

## Reusable rules

- Shadow-step body language: drop Torso y −3.4 for 0.1 s, rise, drop again 0.1 s later and 2.7 studs forward.
- Freeze 0.3 s before a lunge; lunge 6.5 studs in ~0.1 s (one keyed step).
- Pair the low frames (0.4 s and 0.6 s) with dark smoke at the feet and the lunge frame (2.3 s) with a black streak (`_pattern-dark.md`).
- For gameplay: Loop false, Priority Action, move the root instead of the Torso for long lunges.

## Library card

- description: "R6 shadow-themed character with a baked 3.1 s Moon Animator move: two low crouch drops, a 0.3 s frozen pose and a 6.5-stud lunge (animation only, no particles)."
- tags: animation, R6, shadow, character, lunge, crouch, moon-animator, no-vfx
