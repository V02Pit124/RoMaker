# Mesh Flipbook

**What it is**: a working demo of the **decal mesh flipbook** technique (VFX Forge data, folder `MeshFlipSUCCESS`): a charge sphere (0–1.3 s) that releases into a vertical pillar blast (0.8–2.3 s). Pink/magenta, purple light. Element: dark/shadow + beam (pink energy). Skill type: technique demo (charge → pillar AoE).

Source: `tables/effects/Mesh Flipbook.md`, `dumps/effects/Mesh Flipbook.txt`, attributes read in full with the
parser (the dump truncates them). 15 ParticleEmitters, 6 MeshParts, 8 SpecialMesh+Decal pairs, 1 PointLight,
1 Highlight, 1 camera-shake RayValue. No scripts: the timing lives in VFX Forge attributes.

## The technique, step by step (what RoMaker must reproduce)

1. **Mesh with UVs**: a Part with a `SpecialMesh` (MeshType 5 = FileMesh, e.g. 137603874842453). A Decal on that
   Part (Face 5) is drawn **through the mesh's UVs**, so a 2D image wraps the 3D shape.
2. **Frames as separate images**: the Decal carries attribute `FlipbookTextures` = a byte string of
   little-endian float64 asset ids, one per frame. Decoded here: sphere decal = **24 frames**, pillar decals =
   **16 frames** each (e.g. 122841741715845, 74111115121392, …). `FlipbookEnabled = true`.
3. **Frame rate from duration**: `Flipbook_Change_Duration` = 1.3 s (sphere: 24 / 1.3 = **18.5 fps**) or 1.0 s
   (pillar: **16 fps**). The plugin swaps `Decal.Texture` frame by frame.
4. **Start/End keyframe pair**: each `DecalMesh` Model has Part `Start` and Part `End`; the plugin tweens
   CFrame, Size and SpecialMesh.Scale from Start to End over `EffectDuration` (sphere 1.3 s, pillar 1.0 s).
   Sphere mesh scale 0.067 → 0.113 (**×1.7 growth**); pillar meshes (0.1, 0.1, 0.1) → (0, 0.1, 0) and
   (0.13, 0.2, 0.13) → (0, 0.1, 0): the pillar **collapses to zero width** while keeping its height.
5. **Easing curves**: `Color_Curve` / `Transparency_Curve` decode (float32) to 0, 1, 0.215, 0.39, 0.355, 0, 1 =
   CSS `cubic-bezier(0.215, 0.61, 0.355, 1)` with y stored as 1−y, i.e. **easeOutCubic**. The pillar's
   `Mesh_Scale_Curve` decodes to 0.95, 0.95, 0.795, 0.965 → `cubic-bezier(0.95, 0.05, 0.795, 0.035)` =
   **easeInExpo**: the pillar barely shrinks, then snaps thin at the end. (My reading of the format; it matches
   the standard easing tables exactly.)
6. Plain MeshParts (no decal) use only `Part_Transparency_Start/End` (0.9 → 1, or 0.7 → 1) for faint Neon shells.

## Layer table

| layer | what | start s | dur s | texture / mesh | why |
|---|---|---|---|---|---|
| core (mesh flipbook) | sphere DecalMesh, 24-frame decal, ×1.7 grow | 0 | 1.3 | mesh 137603874842453 | the animated charge ball, the point of the demo |
| light | PointLight #862fff, Brightness **5000**, Range 15 | 0 | (on) | — | floods the ground purple under the ball |
| sparks | 2× Floating Animated Spec, 10 each, life 1–1.5, speed 1–60 drag 5 | 0 | 1.5 | 15441262724 | slow drifting motes around the charge |
| sparks | spinning triangle 2, 10, life 0.3–0.6, speed 1–100, accel −200, LE −10 / Br 500 | 0 | 0.6 | 98762333116575 | dark, solid shards that fall |
| smoke | Grey Galaxy Smoke 10 (size 13.8) + Fog patch 10 (size 10, Br 15) | 0 | 1.5 | 14919880888, 119405796309356 | soft body behind the ball (ZOffset −2) |
| distortion | Erica Water Wave Blur 8x8, 1, size 30, LE −10 / Br 50 | 0 | 1.3 | 123266658426840 | dark wobble disk (negative LE = solid on bright sky) |
| lightning | Dark Lightning + LightningNew2, rate over 0.9 s, life 0.05–0.1, size 0 → 33 | 0 | 0.9 | 16034333422, 86186431822396 | flicker arcs, 1–2 frames each |
| ground/shockwave | Neon ring mesh, Start 61×20×63 at y+11 → End 93×0.9×96 at ground, tr 0.9 → 1, random Y spin | **0.8** | 0.3 emit | mesh 129778117978668 | pre-shock: the ring flattens onto the floor before the blast |
| flash | huge Neon mesh 28×53×27 → 106×84×100 with **Highlight fill #ff0000, outline white**, tr 0.7 → 1 | **0.8** | **0.1** | mesh 102470267627424 | one-frame red silhouette impact flash |
| ground/shockwave | dome mesh 58×63×54 at y+33 → 121×12×125 at ground | **1.3** | — | mesh 71849885439764 | the dome slams down into a wide ground wave |
| core (mesh flipbook) | 2 pillar DecalMeshes, 16 frames, collapse easeInExpo | **1.3** | 1.0 | meshes 106381405601872, 137685697016553 | the beam itself |
| beam particles | Glow (Br 50), Black Smoke 3 (size 0 → 76), Spiked Spec (life 0.03), Flare296New, all **speed 228.6, drag 2, upward** from a 39×39 box, Rate 20 for 0.6 s | **1.3** | 0.6 | 13189667061, 15222191191, 12800351319, 9504165696 | a rising column of streaks |
| lightning | Dark Lightning + LightningNew2 again, size 0 → **72** | 1.3 | 0.9 | as above | bigger arcs on release |
| distortion | Water Wave Blur again, squash 0.5 | 1.3 | 1.3 | 123266658426840 | dark release ripple |
| camera | RayValue CameraShake: Amplitude 1, Frequency 0.1, FadeIn 2, FadeOut 0.3, Sustain 0, Falloff 2 | ? | — | — | shake; the trigger time is not in the data |

## Timing

- 0.0 s charge: sphere flipbook (18.5 fps) grows ×1.7 with easeOutCubic, motes, smoke, flickering arcs, purple light.
- 0.8 s pre-shock: ring mesh drops and flattens to the ground (0.3 s emit window) + **0.1 s red Highlight flash**.
- 1.3 s release (peak frame): dome slams down, two 16-frame pillar flipbooks, 228-stud/s upward streaks, ×2 lightning.
- 2.3 s pillar gone (collapsed with easeInExpo); streak particles out by ~1.9 s.
- Camera-shake timing unknown (FadeIn 2 s looks like a long build; unclear).

## Why it is good

- **Silhouette**: round ball → flat ring → tall pillar. Three clear shapes in sequence.
- **Value**: dark layers (LE −10 on the blur and triangles) under Br 50 glows; a one-frame red/white Highlight
  silhouette is the highest-contrast frame of the effect.
- **Colour ramp**: one hue family (#ff92f6 charge, #ff5cdc release, #862fff light) — reads as one effect.
- **Timing**: 1.3 s charge, 0.5 s warning (ring at 0.8 s), then a burst; the pillar holds its height and dies by
  snapping thin (easeInExpo) instead of fading.
- **Layering**: animated texture on a 3D mesh gives a hand-drawn look no particle can, while particles add depth.

## Weak or risky

- Needs the VFX Forge plugin/runtime: the file holds data only (no script plays it).
- 24 + 16 + 16 frame ids = 56 separate decal uploads; all hardcoded.
- PointLight Brightness 5000 (p90 of all lights is far lower) — blows out bright scenes.
- Huge meshes (121×12×125, 106×84×100); beam emitters at 228 studs/s spread far.
- Camera shake with FadeIn 2 s is slow to arrive; check in Studio.

## Reusable rules

- **Decal mesh flipbook**: SpecialMesh FileMesh + Decal Face 5; 16–24 frames at 12–18 fps; swap `Decal.Texture` per frame.
- Charge ball: grow ×1.7 over 1.3 s with easeOutCubic; then release.
- Collapse a beam/pillar with **easeInExpo** on X/Z scale to 0 (keep Y): it holds, then snaps thin.
- Pre-shock 0.5 s before the release: a Neon ring tr 0.9 → 1 flattening from 20 to 0.9 studs tall.
- Impact flash: big mesh + Highlight (fill red FillTransparency 0, outline white) for **0.1 s**.
- Column streaks: speed 228, Drag 2, Rate 20 for 0.6 s, life 0.3–0.6, from a box the size of the pillar.
- Flicker arcs: life 0.05–0.1, Rate-based over 0.9 s, Rotation 90, Box spread −360/360.

## Library card

- description: "Demo of the decal mesh-flipbook trick (VFX Forge): a 24-frame animated charge sphere grows for 1.3 s, a red Highlight flash and ground ring warn at 0.8 s, then two 16-frame pillar flipbooks and 228-stud/s streaks erupt at 1.3 s."
- tags: mesh flipbook, decal flipbook, vfx forge, charge, pillar, beam, pink, technique, highlight flash, shockwave
