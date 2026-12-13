# Ink Swing

**What it is:** a calligraphy-brush swing for an R6 rig: brush trails and mesh smears during the wind-up,
then a black ink crescent with ink splashes and ground stains. Element: ink (dark/shadow). Skill type:
melee slash. Moon Animator 2 markers call `shared.vfx.emit(...)`. 171 ParticleEmitters, 5 Trails, ~20 meshes.
It is the Double Fire Slash rig recoloured to black and scaled about ×1.3 (same textures, Acc (0,39,−45.5) vs (0,30,−35)).

## Layer table

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| trail | brush `BigTrail` + `Uncolorable` black trails life 0.3–0.4, `Colorable` #222222 life 0.15 Br 20 | 0 (always on) | 0.15–0.4 | 15398097961, 12251461261, 9035801067 | ink stroke following the brush tip |
| sparks (brush) | `BrushInk` 5 emitters: `Ink`/`Ink2`, `Dots`, `Lines1`, EmitDuration 0.7, speed 24, Acc (0,−40,0) | 0.033 | 0.7 | 137744725663143, 8511527728, 15718952644 | ink droplets dripping from the brush |
| mesh (smear) | 3 `Smears` meshes (14583893021, Plastic #a68262), size ×1.27, Transparency 0→0.8/1 | 0.033 | 0.15 | — | smear frame showing the arc of the swing |
| mesh (aura) | `StartAuraMesh1` 4 Neon black meshes 7–9 → 19–22 studs, T 0→1 | 0.033 | 0.4 | 5922911173, 5922911391, 5922911496 | dark swirl burst at the start pose |
| mesh (crescent) | `SlashMesh` 3 Neon black meshes 6.8→30.4 wide | 0.667 | 0.4–1 | 5922911173, 5922911391 | 3D crescent body that expands |
| core crescent | `Slash`: `Shaded Slash 17` #272727 10 st Br 10 life 0.2, `Chromatic Shaded Slash` black LE 0.55, `s4`/`s5`/`s6` (s5/s6 blue #2d11ff/#2529ff LE 0.4–0.75) | 0.667 | 0.15–0.6 | 74423014151204, 95185012543861, 15637447149 | sprite crescent; blue under-layers stop pure black from looking flat |
| shock | `Impact289`, `n3` ×3 white 16.8–18.8 st LE 0.7–1 | 0.667 | 0.4–1 | 73649245182561, 18527700887 | white air ring for contrast |
| ink burst chain | `SlashDebris` 6 parts × ~17 emitters, half-disc, Speed 32.5–58.5, Drag 5–7, Acc (0,39,−45.5) | 0.667 | 0.2–1.4 | 84849028410631, 16860226897 … | ink tendrils flung along the arc |
| splash | `InkDust` 22 emitters black 12–22.6 st, LE 0.5–1, Br 0–45, life 0.2–1.6 | 0.667 | ≤1.76 | 16865854535, 137085766148973, 304113188 … | big ink splats and soft dark haze |
| smoke | 4 `Plume5`/`Billowing` grey/black, speed 9–56, Acc (0,−18.7,0), WorldUp | 0.667 | 1–2 | 8527116276, 15415212938 | falling ink smoke |
| ground | `GroundEffects` 48 emitters: cracks 8 st life 1–1.5, `Ink` stains 8.3→17.5, `Glitter` #ffa347 8×8 flipbook, `GlowFront` | 0.667 | 1–1.5 | 17137667240, 87844320963654, 16511093402 | stain left on the floor; the orange glitter is the only warm accent |

## Timing (Moon Animator, 60 fps, 66 frames = 1.1 s; keyframes end at 0.883 s)

- frame 2 = **0.033 s**: emit `Smears`, `StartAuraMesh` and a third (the marker text is cut off in the dump).
- frame 40 = **0.667 s**: emit `InkSlash` (crescent, chain, splash, ground). Peak = 0.667–0.7 s.
- All EmitDelay = 0. Mesh EffectDuration 0.15 / 0.4 / 1 s. No camera shake, sound or hit-stop in the file.
- Bloom: Intensity 2, Size 56, Threshold 2.

## Why it is good

- **Silhouette:** ink is defined by its edges: wide flat splats (16–22 studs, VelPerp) give a clear black shape
  against the ground; the expanding Neon black mesh (6.8 → 30.4 studs) gives a 3D crescent.
- **Value:** almost everything is #000000; contrast comes from the white shock ring (`n3`, LE 1) and the blue
  under-layers (`s5`/`s6`). Black with **positive LE 0.6–0.98** renders as a see-through tint (additive black adds
  nothing), so many splash layers are soft greys, not solid; the solid black comes from LE 0 layers.
- **Timing:** smears 0.15 s at the wind-up, slash at 0.667 s, stains linger 1–1.5 s: anticipation, hit, aftermath.
- **Layering:** brush trail → smear → crescent → tendrils → splash → falling smoke → stain: a full "stroke" story.

## Weak or risky

- ~240 particles per swing plus the brush emitters (EmitDuration 0.7) and 5 trails.
- Many black layers with LE ≥ 0.9 and Brightness ≈ 0 are almost invisible; they cost fill-rate for little value.
- 6 chain parts reuse Double Fire's fire flipbooks in black, so detail inside the shapes is lost.
- Needs Moon Animator + the missing `shared.vfx` emitter module. Rig "marcidfounddead" by the same creator as
  Lotus Slash (CC BY-NC there); assume non-commercial until checked.

## Reusable rules

- Dark element on any background: make the main shape LE 0, colour #000000–#272727, and add ONE white ring
  (LE 1, Br 0.3–0.5, 16–19 studs) plus ONE cool blue layer (#2d11ff, LE 0.4–0.75) behind at ZOffset −0.2.
- Brush/ink trail: 2 trails, life 0.3, transparency 0.23 → 0.57 (0.22) → 0.91 (0.54) → 1, TextureMode Wrap length 13.3.
- Ink drops: EmitDuration 0.7 on the weapon tip, Speed 24, Acc (0,−40,0), Drag 5–8, life 0.15.
- Expanding mesh crescent: Neon mesh, size ×4–4.5 over 0.4–1 s, Transparency 0 → 1.
- Ground stain: VelPerp flat sprite 8–17 studs, life 1–1.5 s, LE 0.5–0.8 so it darkens, not paints.

## Library card

- description: "Black calligraphy ink swing for R6: brush trails and smear meshes on the wind-up, then an ink crescent, flung ink tendrils, splats and a floor stain."
- tags: ink, dark, slash, brush, calligraphy, melee, splash, moon-animator, r6, monochrome
