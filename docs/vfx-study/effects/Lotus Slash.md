# Lotus Slash

**What it is:** an R6 katana (Yamato) spin-slash: wind-up swirl, a sword glint, then a 360° slash that
blooms a ring of lotus petals (beams), fire bursts and popping lotus flowers. Element: slash + fire + nature
(red/mint palette). Skill type: AoE spin slash / ultimate. Moon Animator 2 markers call `shared.vfx.emit(...)`.
521 ParticleEmitters, 40 Beams, 6 Trails, ~40 meshes. Licence script: **CC BY-NC 4.0, creator Marcidfounddead**.

## Layer table

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| mesh (startup) | `Startup` 3 Neon meshes 5–8 → 20–27 studs + `SpinModel` 24 emitters, 3 trails | 0.483 | ≤1 | 6351288405, 125349505454888, 7430299023 | wind-up swirl around the body |
| flash (glint) | sword `Shine`: `right2/3/4` flares LE 1 Br 55, `Rainbow2`, `Flare9New` Br 20, LockedToPart, TimeScale 0.95 | 0.617 | 0.18–0.51 | 15933059085, 15601489180, 138111953688137 | classic anime "ting" on the blade before the cut |
| core crescent | HRP `Slash/Attachment` 14 emitters: `Glowing Blurred Slash` #73ffa2 16.5 st life 0.15; `Chromatic Shaded Slash` #101415 LE 0.55; `s3` #ff5d40 LE −2 Br 15; `s4` #4eff54 LE 1; `Shaded Slash 27` #ff6f27; `Stylized Fire Slash` ramp orange→mint life 0.04 | 1.2 | 0.04–0.4 | 87333577017587, 95185012543861, 17085222506, 124528317992705 | stacked crescent sprites, 15–16.5 studs, VelPerp |
| flash | `Spec` #ff5820 11.7→23.4 life 0.05; `Slight Shading Slash` life 0.05 | 1.2 | 0.05 | 17826438728, 121034388528864 | 3-frame pop at the cut |
| shock/wind | `Attachment/Attachment` 8 white/grey crescents 18–37.7 st LE 1 Br 0.01–1; `Stab/Wind` 18 emitters up to 52 st (`gradient` 48.8, `Main?` 47) life 0.1–0.4 | 1.2 | 0.1–1.27 | 10859315454, 131070767868542, 70847205749553 | huge soft air rings around the spin |
| sparks | `Stab/Sparks` 2 emitters: LE −2 Br 50 and LE 0.7 Br 10, Speed 100–233, Drag 4.76, Acc (0,−25…−134,0), life 0.2–0.45 | 1.2 | 0.45 | 16002249604 | fast falling sparks |
| beam (petals) | `Out beam`: 8 attachments on a 12-stud ring, each 5 beams curving up (CurveSize ±2.61–2.88, W 10.8–12.24, 8–1000 segments): mint fog LE 1 Br 3, orange fog Br 10, ramp beam `4` (#ff9a34→#ff2a2a→#ad7f56→#31ff98) LE 0.6, `4d` LE 0, black fog under-layer | 1.2 | 1–1.4 | 18470709110, 100013157062966, 131025768925255 | the lotus: 8 S-curved petals rising around the player |
| fire chain | `spin/Model` 8 parts × 16 emitters (`Fir` ×7, `linesup`, `Spinning Petal`, `Star`) + 3 trails | 1.2 | 0.2–0.6 | 99467489605633, 73632766634333, 13802408466 | fire licks around the ring |
| mesh (lotus) | ~12–14 textured lotus meshes (117547468732069) size ×1.8 (e.g. 4.2→7.57), T 0→1, 2 s; second ring EmitDelay 0.2 | 1.2 / 1.4 | 2 | 108137537040363 | real flower shapes popping up |
| ground pop | per lotus `Pop` + `PopGround` (24 emitters): green `Galaxy Burst Shockwave` 15→24 st LE 1 Br 21, `Wind29` orange→black life 1.5 | 1.2 / 1.4 | 0.2–1.5 | 14953093603, 109474863702604 | a little shockwave under each flower |
| mesh (spin wind) | `Meshes` SpinWind 39.6→47.7, Spinnywind 22.7→49 Neon | 1.2 | ~1 | 113793875136271, 4681227436 | spinning wind dome |
| smoke | `DustRaycast` 16 emitters grey/tan, size to 20, speed to 231 | 1.2 | 0.3–1.9 | 92256100738715, 11855544753 … | dust kicked out by the spin |
| ground | `Slash/Ground` 8 emitters 10–24 st, `Summon` 6 energy AOE rings | 1.2 | 0.2–1.5 | 11895782540, 15268060720 | ground ring and burn |

## Timing (Moon Animator, 60 fps, 243 frames = 4.05 s)

- frame 29 = **0.483 s**: `emit(workspace.Startup)` (wind-up swirl).
- frame 37 = **0.617 s**: `emit(SWORDRIG.SWORD.Shine)` (glint), 0.583 s before the cut: long anticipation.
- frame 72 = **1.2 s**: `emit(workspace["spin "])` + `emit(HumanoidRootPart.Slash)`: everything else. Peak = 1.2–1.25 s.
- Only stagger: 7 lotus models with EmitDelay 0.2 (outer ring blooms 0.2 s after the inner one).
- No camera shake or sound in the file. Bloom: Intensity 2, Size 56, Threshold 2.

## Why it is good

- **Silhouette:** a ring of 8 S-curved beams (attachments at radius ≈ 12, ends 5 studs up) reads as a lotus
  from any angle; real lotus meshes give the close-up detail.
- **Value:** additive mint/orange layers (LE 0.6–1, Br 3–21) sit on a black fog beam (LE 0, Br 10, transparency
  0.51) and dark crescent copies (#101415 LE 0.55, LE −2 sparks), so the glow has a dark backing.
- **Colour:** complementary red-orange (#ff2a2a, #ff6e3e, #ff9a34) vs mint green (#73ffa2, #91ff8b, #31ff98);
  the ramp beam goes orange → red → brown → mint along its length.
- **Timing:** 0.58 s glint-to-cut anticipation, 0.04–0.05 s flashes, 1–2 s bloom fade, second ring +0.2 s.
- **Layering:** about 13 jobs: swirl, glint, crescent, flash, rings, sparks, petals, fire, flowers, pops, dome, dust, ground.

## Weak or risky

- **Licence: CC BY-NC 4.0** (READ ME LICENSE script). Study only; do not ship its assets commercially.
- ~660 particles in one frame (133 slash + 152 fire + 342 lotus + 32 startup), 40 beams with up to 1000
  segments each, ~20 meshes. Too heavy for a common move; fine for a showcase ultimate.
- Wind particles up to 52 studs and Startup meshes to 49 studs; screen fill on low-end devices.
- Requires Moon Animator markers + a `shared.vfx` emitter module not in the file; ~100 hardcoded asset ids.

## Reusable rules

- Petal ring from beams: N = 8 attachments on a radius-12 ring, each beam to a point 5 studs up and inward,
  CurveSize0 −2.6…−2.9 / CurveSize1 +2.6…+2.9, Width 10.8–12.2, transparency 0:1 → 0.5:0.26–0.73 → 1:1, alive 1–1.4 s.
- Under every glowing beam stack put one black copy (LE 0, Br 10, transparency mid 0.51) slightly wider (12.24 vs 10.8).
- Sword glint 0.5–0.6 s before the hit: 3 flare sprites LE 1 Br 55, life 0.35–0.5, LockedToPart.
- Heavy sparks: Speed 100–233, Drag 4.8, Acc Y −25…−134, life 0.2–0.45, one copy LE −2 Br 50, one LE 0.7 Br 10.
- Stagger a second wave by 0.2 s for a "bloom" feel.

## Library card

- description: "R6 katana spin slash: wind-up swirl, blade glint, then a 360° cut that blooms a ring of curved petal beams, fire bursts and popping lotus meshes (red and mint). CC BY-NC."
- tags: slash, spin, lotus, flower, fire, aoe, ultimate, katana, beams, r6
