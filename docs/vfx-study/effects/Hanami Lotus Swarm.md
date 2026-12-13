# Hanami Lotus Swarm

**What it is:** a field of 18 small lotus flowers that pop out of the ground in three quick rows, each with a
fire/petal burst, ground ring, white wind crescents and dust. Element: nature/flower + fire accents. Skill type:
AoE (ground eruption). It is the Lotus Slash "lotus pop" unit scaled down to ~0.15× and instanced 18 times.
Moon Animator marker calls `shared.vfx.emit(workspace.LotusSwarm)`. 1260 ParticleEmitters, 36 meshes, no beams.

## Structure (grouped, the 1260 emitters)

`LotusSwarm / RowOfLotus1..3 / Lotus1 ×6` = 3 rows × 6 lotuses = 18 lotus units.
Each unit = 1 lotus mesh pair (Start/End) + **70 emitters / 100 particles**:

| group (per lotus) | emitters | particles | what it is |
|---|---|---|---|
| `Pop` | 16 | 19 | fire/petal burst: 7 `Fir` (#ff2a2a→#33ff55, LE 0 Br 25–40, half-disc, VelPar), 4 base fire `1/2/3/6` (#883319), `linesup` ×2, `Star` (LE 1 Br 12), `Spinning Petal`, `Extra` |
| `PopGround` | 8 | 9 | ground ring: `Galaxy Burst Shockwave` #91ff8b LE 1 Br 21, `Impact318`, `Wind29` ×2 / `Wind44` orange or mint → black, `Flower 1`, `New132` |
| `M1-4` (Wind/Attachment/Summon/Images) | 30 | 40 | white wind crescents (`Crescnet`, `LingerShock`, `Main?`, `gradient`, `Shockwave`), `Sparks` ×2, `glow` ×2, `Impact458`, `Realistic Energy AOE`, `waterflip` |
| `DustRaycast` | 16 | 32 | grey/tan smoke (#9d9d9d→#646464, #9d917d), `Rocks` |

Totals: 18 × 70 = 1260 emitters, 18 × 100 = **1800 particles**, 18 meshes (36 MeshParts).

## Layer table (one lotus; sizes are the scaled-down values)

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| mesh | lotus mesh 4.2×1.2×3.2 → 7.6×2.7×5.8, T 0→1, rises 0.6 studs | row delay | 2 | 117547468732069 / tex 108137537040363 | the flower itself |
| core (fire petals) | `Fir` ×7 size 0→1.19, life 0.2–0.3, speed 1.2–12, LockedToPart | same | 0.3 | 99467489605633, 90941340189047 … | red flame petals that turn green |
| sparks | `Sparks` LE −2 Br 50 / LE 0.7 Br 10, speed 10–24, size 0.17 | same | 0.45 | 16002249604 | tiny bright embers |
| glow | `glow` #9dffa8 / #ffc96c 2.5 st, LE 0–1 Br 3–15 | same | 0.09–0.51 | 1075864321 | soft halo under the flower |
| wind | white crescents 1.3–5.4 st, LE 0–1, Br 0–4, life 0.1–0.4 | same | 0.4 | 83415822432501, 127240797498085 | air puff |
| ground ring | `PopGround` 1–2.5 st, life 0.2–1.5 | same | 1.5 | 14953093603, 109474863702604 | shock under each pop |
| smoke | `DustRaycast` 0.6–2 st, speed 0.2–24, life 0.3–1.9 | same | 1.9 | 92256100738715, 11855544753 … | dust |

## Timing (Moon Animator, 60 fps, 60 frames = 1 s)

- frame 39 = **0.65 s**: `emit(workspace.LotusSwarm)`.
- Row stagger by Model EmitDelay: row 1 = **0 s**, row 2 = **+0.06 s**, row 3 = **+0.12 s** (a 3.6-frame wave).
- Each lotus mesh lives 2 s (EffectDuration). No camera, sound or hit-stop in the file.

## Why it is good

- **Repetition with a wave:** one well-built unit, copied 18×, staggered 0.06 s per row, reads as a sweeping
  eruption without new art.
- **Colour:** the same red-to-mint complement as Lotus Slash (#ff2a2a → #33ff55 inside each `Fir` particle).
- **Value:** small dark base fire (#883319, LE 0) under additive green rings (LE 1, Br 21) keeps each pop readable.
- **Scale trick:** every size and speed is the Lotus Slash value × ~0.15 (dust 5.62 → 0.86, speed 154 → 23.6),
  so proportions stay correct.

## Weak or risky

- **1800 particles + 18 meshes within 0.12 s.** This is the heaviest item in group B. On mobile it will spike.
  Cut it: keep `Pop` + `PopGround` (24 emitters, 28 particles per lotus) and one dust emitter → ~550 total.
- Tiny particles (0.17–2.6 studs) are invisible from normal camera distance; most of the 1260 emitters add
  cost without being seen.
- Licence: same creator as Lotus Slash (CC BY-NC); study only. Needs the missing `shared.vfx` module.

## Reusable rules

- Build one "pop" unit, then instance it; stagger rows by 0.06 s for a wave.
- Scale an effect down by multiplying Size, Speed and Acceleration by the same factor (here 0.15); keep Lifetime and Drag.
- Per-unit budget for a swarm: ≤ 30 particles; 18 units × 100 particles is too much.
- Ground pop: one shockwave sprite LE 1 Br 21 growing ×1.6, plus one wind ring orange → black over 1.5 s.

## Library card

- description: "AoE ground eruption: 18 small lotus flowers pop up in three rows 0.06 s apart, each with red-to-mint flame petals, a ground ring, wind puffs and dust. Very heavy (1800 particles)."
- tags: lotus, flower, aoe, ground, eruption, nature, fire, swarm, wave, heavy
