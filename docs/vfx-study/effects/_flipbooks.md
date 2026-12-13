# Flipbooks and single textures (library/vfx/Flipbooks)

Group G study, 2026-12-04. 35 sheets: 26 flipbooks + 9 single textures. Every sheet was looked at
(previews in `docs/vfx-study/previews/<name>_preview.png`, on a #202020 background). The numbers come
from a sharp scan (`previews/_stats.json`): pixel size, cell size, frames that have content
(alpha > 8), visible % (alpha > 20), mean luminance and saturation of the visible pixels.

## How to read this

- **Grid** is `columns x rows` (the filename suffix `_CxR`), read left-to-right, top-to-bottom.
- **ParticleEmitter can play it** only if the sheet is 1024x1024 **and** 2x2, 4x4 or 8x8
  (`FlipbookLayout` Grid2x2/Grid4x4/Grid8x8). Across the 47 studied files, 4x4 is by far the most used
  layout (1395 of 2751 flipbook emitters, `tables/_stats.md`).
- **OneShot maths**: in `FlipbookMode = OneShot` the emitter spreads *all* cells over the particle's
  Lifetime, empty ones too. So `Lifetime = cells / fps`, and the visible part is
  `used / cells x Lifetime`. Trailing empty cells make the particle vanish early (that is fine and
  sometimes useful); a leading empty cell makes it appear one frame late.
- **Repack**: any sheet with 16 or fewer frames fits a 4x4 1024² sheet at 256 px cells. A sheet with
  17–64 frames fits an 8x8 at 128 px cells (half the resolution), or keep every 2nd frame and go 4x4
  at 256 px (usually the better look for fast effects). When repacking to 8x8, stretch the used frames
  over all 64 cells (duplicate frames) instead of leaving trailing blanks.
- **Grey/white art** is tinted by `Color`. Colour art (Cyan/Violet/Water crescents, Prism, Rainbow
  Spikes) wants `Color = white` so the baked colours survive.
- **Dark pixels**: several sheets contain black or dark grey *opaque* pixels (ink fills, outlines).
  With `LightEmission = 0` they read as black ink; with `LightEmission = 1` black adds nothing, so
  those parts disappear and only the light parts glow. Pick on purpose.
- Fps suggestions are mine, from the frame count and the shape of the motion; the sheets carry no
  timing except Mesh Slash Frames (24 fps) and the Stylized Wind sheets (30 fps) in their meta.

## Quick table

| Sheet | px | grid | frames used | PE as-is | Role |
|---|---|---|---|---|---|
| Blob Outline | 1024x819 | 5x4 | 16/20 | no (repack 4x4 = exact) | impact pop / blob |
| Bubble Pop | 1024² | 5x5 | 25/25 | no | water film / bubble burst residue |
| Crescent Wave | 1024² | 5x5 | 18/25 | no | slash smear (smoke/water) |
| Cyan Crescent Slash | 768x1024 | 3x4 | 12/12 | no (repack 4x4) | colour slash core |
| Fire Blob | 1024² | 4x4 | 10/16 | **yes** | toon fire burst |
| Fire Crown A | 512x1024 | 4x8 | 28/32 | no | fire bowl / ground flame |
| Fire Crown B | 512x1024 | 4x8 | 28/32 | no | near-duplicate of A |
| Fire Puff | 1024² | 4x4 | 13/16 | **yes** | toon fire puff / embers |
| Glitch Fire | 1024x853 | 6x5 | 30/30 (loop) | no | glitch / corrupted fire loop |
| Glitch Ring | 1024² | single | – | yes (static) | glitch shockwave ring |
| Glow Flame Ring | 1024² | single | – | yes (static) | glowing fire ring / nova |
| Ink Dissolve | 1024² | 5x5 | 21/25 (cell 0 empty) | no | ink smoke puff |
| Ink Flame | 732x1024 | 5x7 | 25/35 (row 0, 6 empty) | no | small ink flame burst |
| Ink Shockwave Ring | 1024² | 4x4 | 14/16 | **yes** | dark ring shockwave |
| Ink Splat | 732x1024 | 5x7 | 32/35 | no | ink impact splat |
| Leaf Flame | 1024² | 4x4 | 16/16 | **yes** | single toon flame tongue |
| Lens Streak | 1024² | single | – | yes (static) | flash / lens flare |
| Mesh Slash Frames | 1020² | 5x5 | 23/25 | no (mesh texture) | mesh slash texture |
| Prism Burst A/B/C | 1024² | single | – | yes (static) | chromatic flash rays |
| Rainbow Spikes | 1024² | single | – | yes (static) | chromatic spike glint |
| Ring Wisps | 1024² | 4x4 | 14/16 | **yes** | white ring shockwave |
| Smoke Crescent | 1024² | single | – | yes (static) | ground dust crescent |
| Soft Flame | 732x1024 | 5x7 | 34/35 | no | soft flat flame |
| Spikes | 1024² | single | – | yes (static) | tintable spike glint |
| Splash Curl | 1024² | 4x4 | 14/16 | **yes** | toon water splash |
| Star Burst | 1024² | 4x4 | 12/16 | **yes** | hit star with burn-out hole |
| Stylized Wind (+Var1–3) | 1020x850 | 6x5 | 26–30/30 | no (mesh UV texture) | wind ring mesh texture |
| Toon Flame | 1024² | 4x4 | 11/16 | **yes** | toon flame |
| Violet Crescent Slash | 1024² | 6x6 | 35/36 (5 wind-up frames) | no | colour slash |
| Water Crescent | 768x1024 | 3x4 | 12/12 | no (repack 4x4) | water slash |

8 sheets play on a ParticleEmitter as-is (all 4x4). 3 more repack to 4x4 losslessly (Blob Outline,
Cyan Crescent, Water Crescent). The 5 mesh-UV sheets (Mesh Slash Frames, 4x Stylized Wind) are not
camera-facing art at all.

---

## Blob Outline (5x4)

- **Shows**: a solid white blob that pops in from a dot, swells into a lumpy round shape with a notch,
  then tears into a 4-point star and shrinks to a fleck. Pure white, hard edge, no shading
  (visible 4.6 %, all opaque). 16 frames used, cells 16–19 empty. Cell 204.8 px — the 819 px height
  is not a power of two.
- **PE**: no. Repack to 4x4 1024² — exactly 16 frames, a perfect fit.
- **Use**: impact "pop" or toon hit blob; the star at the end makes it read as a punch. Layer role:
  core/flash for a cartoon hit, or a slime/goo pop with a dark tint and `LightEmission 0`.
- **Timing**: 16 frames at 30 fps → Lifetime 0.53 s (OneShot 4x4). Snappier: 0.4 s (40 fps).

## Bubble Pop (5x5)

- **Shows**: a round semi-transparent grey membrane with a thin black-and-white rim that tears into
  holes and shreds, ending as a few hanging scraps at the bottom-left. 25 frames, all used. Mostly
  half alpha (opaque only 0.3 %), so it is a film, not a solid. The rim has black pixels.
- **PE**: no (5x5). Repack: every 2nd frame → 13 frames 4x4, or 8x8 at 128 px.
- **Use**: water/bubble shield break, slime burst, soap bubble pop, the "residue" layer after a
  water hit. Role: smoke-like dissolve over the core. Keep `LightEmission 0` so the black rim reads.
- **Timing**: 25 frames at 30 fps = 0.83 s; most of the read is in frames 0–9, so 0.6–0.9 s.

## Crescent Wave (5x5)

- **Shows**: a fat white "C" smear (with a hole, frame 0) that thins into a clean crescent arc,
  rotates about 90°, then breaks into zig-zag shards and specks. 18 frames used, 7 empty. Light grey
  (lum 147), very slight blue cast (sat 0.03).
- **Source**: almost certainly rendered from the "strange slash project" in
  `_projects/2 strange slashes.forgelib` — the snapshot in that file is the same zig-zag crescent
  (`previews/_forgelib_2-strange-slashes_snapshots.png`).
- **PE**: no. Repack 18 → 16 (drop 2 tail frames) for 4x4, or 8x8.
- **Use**: secondary slash smear / wind or water slash trail behind a sharper core; ground arc.
  Role: smoke/distortion-wind layer of a slash.
- **Timing**: 18 frames at 30 fps = 0.6 s; as a sharp slash 40 fps = 0.45 s.

## Cyan Crescent Slash (3x4)

- **Shows**: a painted brush-stroke crescent, white core with cyan → deep blue bristle ends and a soft
  cyan glow. It rotates clockwise ~90° while the arc shortens and thins; last frames are a sliver.
  Baked colour (avg RGB 151/227/246, sat 0.40). 12 frames, all used, 256 px cells.
- **PE**: no (3x4 on 768x1024). Repack to 4x4 1024² — 12 frames fit, 4 empty at the end (or hold
  the last frame).
- **Use**: main slash core for a water/ice/wind sword swing. Role: core. `Color` white,
  `LightEmission 0.5–1`, `Brightness 1–2`.
- **Timing**: 12 frames at 30–40 fps → 0.3–0.4 s. Slashes in the study have median life 0.25–0.5 s.

## Fire Blob (4x4)

- **Shows**: toon fire made of grey gradient fill with a crisp white outline, wavy lumps and spiky
  tongues; it bulges, breaks apart, and leaves two fragments. 10 frames used, 6 empty. Same style as
  `_projects/Fire template.zvfx` (fire-shape + wave-warp + white→black gradient + white outline 6.6 px
  + bloom), which is a 4x4 1024² 16 fps template — so this is very likely made with that tool.
- **PE**: **yes**. Because cells 10–15 are empty, the particle is gone at 62.5 % of its life.
- **Use**: toon fire burst, fire hit, flame on a fist. Role: core flame. Tint orange; the grey→white
  gradient gives a free 2-tone flame.
- **Timing**: 16 fps (template) → Lifetime 1.0 s, visible 0.63 s. Faster punchy hit: Lifetime 0.6 s.

## Fire Crown A (4x8) and Fire Crown B (4x8)

- **Shows**: soft realistic flames rising inside a circular "bowl" mask: the bottom edge is a clean
  circle arc, flames lick upward and fade. Pure white luminance, alpha does all the work. 28 of 32
  frames have content; the last row is almost blank. Cells 128 px (low resolution).
- **A vs B**: near duplicates — mean alpha difference 1.44/255 (only some side wisps differ). Keep
  one, or alternate them on two emitters so a loop is less repetitive.
- **PE**: no (4x8, 512x1024). Repack: 8x8 at 128 px with frames stretched over 64 cells.
- **Use**: fire inside a ring/crater, top of a fire orb, burning ground mark seen from the side,
  campfire core. Role: core flame with an additive glow (`LightEmission 1`).
- **Timing**: 28 frames at 30 fps = 0.93 s; as a burst 0.7–1.0 s.

## Fire Puff (4x4)

- **Shows**: toon flame burst: grey fill with white outline, a central body plus spat-out blobs, that
  thins into a single tongue and two dots. 13 frames used.
- **PE**: **yes** (visible 81 % of life).
- **Use**: small fire hit, fireball trail puffs, muzzle fire. Role: core/sparks for toon fire.
- **Timing**: Lifetime 0.6–0.8 s (OneShot 4x4 → 20–27 fps). Emit 3–6 with rotation ±30°.

## Glitch Fire (6x5)

- **Shows**: a wide band of fire that is "pixel-sorted": vertical white and black blocks and
  streaks, ragged flame tips at the top and black blob shapes at the bottom. All 30 frames full
  (visible 46 %, opaque 38 %) → a loop. Contains real black opaque pixels.
- **PE**: no (6x5, 1024x853). Frames touch the cell borders (880 edge pixels) so even on a Decal with
  UV stepping, mip filtering can bleed neighbour frames — inset UVs by 1–2 px.
- **Use**: corrupted/void/glitch fire wall, cursed aura, "data" element. Role: core loop, or a
  ground strip on a Beam/Decal. `LightEmission 0` keeps the black blocks (the point of the look).
- **Timing**: loop at 24–30 fps (1.0–1.25 s cycle).

## Glitch Ring (single)

- **Shows**: a ring made of horizontal glitch streaks (scan-line smears) around a clean empty centre;
  white, soft outer falloff. Visible 18 %.
- **PE**: yes, static texture. Also good on a flat Part Decal for a ground ring.
- **Use**: glitch shockwave, teleport ring, digital impact. Role: ground/shockwave.
- **Timing**: Size 0 → 15–25, Lifetime 0.3–0.5 s, Transparency 0 → 1 with a fast-out curve,
  `LightEmission 1`.

## Glow Flame Ring (single)

- **Shows**: a bright ring of soft flame wisps that spray outward radially from an empty centre,
  strong glow (visible 22 %, no fully opaque pixels).
- **PE**: yes, static.
- **Use**: fire nova, portal rim, eclipse/sun corona, charge-up ring. Role: glow/shockwave.
- **Timing**: expanding nova: Size 2 → 20 in 0.4 s, `LightEmission 1`, Brightness 2–4. As a charge
  ring: slow RotSpeed 30–90 °/s, Lifetime 1–2 s.

## Ink Dissolve (5x5)

- **Shows**: a white cloud puff with black ink strokes inside it that erodes into black-and-white
  cell shreds. **Cell 0 is empty**, frames 1–21 used, 22–24 empty. Strong ink look (both white and
  black opaque areas).
- **PE**: no. Repack 21 → keep every 2nd (11 frames) for 4x4, or 8x8.
- **Use**: ink/sumi-e impact smoke, shadow puff, dissolve after a dark hit. Role: smoke.
  `LightEmission 0`, Color white or a pale tint to keep the black ink.
- **Timing**: 21 frames at 30 fps = 0.7 s (0.6–0.9 s).

## Ink Flame (5x7)

- **Shows**: a small grey ink-brush flame that sprouts from wisps, grows into a jagged flame, then
  breaks into thin vertical strands. Row 0 and row 6 are empty (frames 5–29 used, 25). The art only
  fills ~45 % of each 146 px cell, so the real resolution is ~65 px — crop before repacking.
- **PE**: no (5x7, 732x1024).
- **Use**: small ink/dark flame on hands or weapon, candle-size flame. Role: core flame for an ink
  set; pairs with Ink Splat and Ink Dissolve.
- **Timing**: 25 frames at 30 fps = 0.83 s.

## Ink Shockwave Ring (4x4)

- **Shows**: a toon shockwave ring filled **black** with a thin light rim and light spots, expanding
  from a dot, then splitting into two arcs (left and right) and thinning out. 14 frames used. Mean
  luminance 87 → mostly black.
- **Pair**: Ring Wisps is the same animation filled white (same alpha shape, mean alpha diff 2.8).
  Stack the black ring under a slightly smaller/later white ring for a two-tone ink shockwave.
- **PE**: **yes**.
- **Use**: ink/dark impact ring, ground slam ring seen from the camera. Role: ground/shockwave dark
  layer. `LightEmission 0`.
- **Timing**: Lifetime 0.5–0.6 s (OneShot 4x4 → 27–32 fps).

## Ink Splat (5x7)

- **Shows**: a dark grey ink splat with vein-like lighter edges and holes, growing from thin strands
  into a cell-like blob and fading back. Low alpha, dark (lum 76). 32 of 35 frames used; first 3 nearly
  empty.
- **PE**: no (5x7).
- **Use**: ink/blood/oil impact splat on a surface or in the air; corruption spread. Role: smoke/
  ground decal. `LightEmission 0` (it is dark on purpose), or negative LightEmission to make it denser
  on bright backgrounds.
- **Timing**: 32 frames at 30 fps ≈ 1.07 s; impact 0.8–1.1 s.

## Leaf Flame (4x4)

- **Shows**: a single toon flame/leaf tongue with a white outline and a white → grey diagonal
  gradient, that loses chunks and shrinks to a sliver. All 16 frames used.
- **PE**: **yes** (fills the whole life).
- **Use**: single flame tongue around a body (aura), leaf/nature magic, fire crown spikes. Role: core
  for aura (Rate-based, many small ones), or sparks.
- **Timing**: aura: Lifetime 0.5–0.8 s, Rate 10–20, Speed 2–5 up. Burst: 0.4 s.

## Lens Streak (single)

- **Shows**: a hot white point with a long thin horizontal anamorphic streak and two faint soft cones
  (bow-tie glare). Visible 7.6 %, no opaque pixels — pure glow.
- **PE**: yes, static.
- **Use**: impact flash, sword glint, star twinkle, beam start. Role: flash.
- **Timing**: Lifetime 0.08–0.2 s, Size 6 → 12 → 0, `LightEmission 1`, Brightness 3–10. Keep it
  camera-facing.

## Mesh Slash Frames (5x5)

- **Shows**: a white blade shape with a scalloped top edge and a grey (#474747) shadow band on its
  lower edge; cellular "wipe-cells" erosion eats it from the bottom up. 23 of 25 frames used.
- **Source**: rendered from `_projects/Mesh slash project.zvfx` (1024², 24 fps, 0–1 s work area,
  white solid + 4 wipe-cells + emboss; a second solid filled #474747 gives the shadow band). Meta
  says 23 frames at 24 fps.
- **PE**: no — it is a texture in the UV space of `Mesh Flipbook Slash.obj` (UV preset "vertical").
- **Use**: on the slash mesh (MeshPart/SpecialMesh) via a Decal whose texture is swapped per frame or
  stepped with UVOffset/UVScale (1/5, 1/5). Role: mesh.
- **Timing**: 24 fps → 0.96 s for all 23 frames; for a fast slash play at 40–48 fps (~0.5 s).

## Prism Burst A / B / C (single)

- **Shows**: chromatic radial ray bursts — each ray is a red → green → blue dispersion streak,
  soft, no opaque pixels. A: 8–10 broad rays (sat 0.93); B: thinner, longer, more rays (sat 0.99);
  C: few rays, mostly two big fans (sat 0.70, brightest of the three). Colour is baked and fairly
  dark on its own (lum 68–112).
- **PE**: yes, static.
- **Use**: holy/prism/crystal hit flash, rainbow star, camera-flash flare. Role: flash/glow.
  `Color` white, `LightEmission 1`, `Brightness 3–6` (they need the boost), Lifetime 0.1–0.25 s,
  random Rotation 0–360. Layer A+B rotated against each other for a richer flare.

## Rainbow Spikes (single) and Spikes (single)

- **Shows**: two spiky star bursts (left one larger with long tails, right one with a swooping
  curved tail). Rainbow Spikes is chromatic (sat 0.90); Spikes is the exact same alpha in greyscale
  (mean alpha difference 0.00) — use Spikes when you want to tint.
- **PE**: yes, static. Note the art is two stars on one sheet, not centred — the particle centre is
  empty space between them. Crop one star before using as a centred spark.
- **Use**: impact star glint, crit hit, sparkle. Role: flash/sparks.
- **Timing**: Lifetime 0.1–0.2 s, Size 4 → 8, `LightEmission 1`.

## Ring Wisps (4x4)

- **Shows**: the white-filled version of Ink Shockwave Ring: expanding toon ring with dark-grey dots,
  breaking into two arcs. 14 frames used (lum 237).
- **PE**: **yes**.
- **Use**: toon shockwave, landing ring, dash ring. Role: ground/shockwave. Over the black ink ring
  for a two-tone ring, or alone tinted.
- **Timing**: Lifetime 0.5 s (32 fps). Size 8–20.

## Smoke Crescent (single)

- **Shows**: a fluffy, shaded grey smoke cloud in a U/crescent shape in the lower half of the
  texture; volumetric lumps, darker inner edge.
- **PE**: yes, static; better on a Beam or a flat Part Decal because it is a ground shape.
- **Use**: ground dust swept by a slash or a dash stop, landing dust. Role: smoke/ground. Grow
  Size 4 → 12 over 0.5–0.8 s, Transparency 0.2 → 1, `LightEmission 0`.

## Soft Flame (5x7)

- **Shows**: a flat grey flame with fine jagged tips (no outline), getting shredded from the top into
  thin strands. 34 frames used; looks like it was meant to loop for the first ~10 frames, then burn
  out.
- **PE**: no (5x7, 732x1024). The art fills ~45 % of each 146 px cell — crop.
- **Use**: soft torch flame, flame burning out after a fire hit. Role: core flame.
- **Timing**: 34 frames at 30 fps = 1.13 s.

## Splash Curl (4x4)

- **Shows**: toon water splash: grey fill + white outline, a "V" droplet that rises into a curling
  wave with a hook top, then breaks into blobs and drops. 14 frames used.
- **PE**: **yes**.
- **Use**: water impact splash, footstep splash, water slash tail. Role: core/sparks of a water hit.
  Tint light blue; emit 2–4 mirrored (Rotation 0/180) for a symmetrical splash.
- **Timing**: Lifetime 0.6–0.7 s (OneShot 4x4 → 23–27 fps).

## Star Burst (4x4)

- **Shows**: a 4-point toon star flash (white gradient) whose centre burns out into a black spiky
  hole that grows until only the star tips remain. 12 frames used. The hole is **black opaque**.
- **PE**: **yes**.
- **Use**: hit spark/impact flash in toon style. Role: flash. With `LightEmission 0` the black burn
  reads as ink; with `LightEmission 1` the hole just disappears (clean "burn-out").
- **Timing**: Lifetime 0.3–0.4 s (40–53 fps) — it is a hit flash, keep it fast.

## Stylized Wind, Stylized Wind Var1 / Var2 / Var3 (6x5)

- **Shows**: textures in the UV space of the Stylized Wind meshes: a vertical band of white streak
  noise broken by round black/empty "cells" (Voronoi erosion) that eats the band frame by frame until
  nothing is left. Meta: 30 frames, 30 fps (base sheet: 26 used, last 4 empty). Var1 is the darkest
  and sparsest (lum 107), Var3 the fullest (31 % visible). The band touches the top and bottom of every
  cell on purpose (it wraps around the ring), so these must not be used as sprites.
- **PE**: no — mesh texture.
- **Use**: on the Stylized Wind Mesh (one sheet per mesh variant). The VFX Forge Preview Setup shows
  the intended playback: a Decal on the mesh part with a per-frame texture list (`FlipbookTextures`
  attribute), 1 s duration. Alternative: Decal `UVScale (1/6, 1/5)` + step `UVOffset`.
- **Timing**: 30 fps → 1.0 s (base sheet effectively 0.87 s).

## Toon Flame (4x4)

- **Shows**: toon flame, grey → white vertical gradient fill (no outline), 3 tongues that split and
  shrink into one thin tongue. 11 frames used.
- **PE**: **yes** (visible 69 % of life).
- **Use**: fire aura tongues, torch, fireball body. Role: core flame. Tint orange/yellow, add a second
  emitter of the same texture tinted red, slightly bigger and behind (ZOffset −1).
- **Timing**: Lifetime 0.6–0.8 s; aura Rate 15–30.

## Violet Crescent Slash (6x6)

- **Shows**: a purple/blue glowing crescent slash with white-hot edge highlights and magenta inner
  streaks, plus a faint dark smoky outer arc. Frames 0–3 are almost empty (thin wind-up wisps), the
  arc builds at frames 4–9, sweeps and thickens to frame ~15, then shrinks and fades. 35 of 36 frames.
  Baked colour (avg RGB 78/64/194, sat 0.70).
- **PE**: no (6x6). Repack: drop the 4 wind-up frames and every 2nd frame → 16 frames for 4x4.
- **Use**: dark/void/arcane slash core. Role: core. `Color` white, `LightEmission 0.5–1`.
- **Timing**: 35 frames at 40 fps = 0.9 s; slash read peak ~0.25–0.4 s in.

## Water Crescent (3x4)

- **Shows**: a crisp toon water crescent: white outline around blue/cyan inner bands and highlights,
  with a splashy notched tail. It sweeps clockwise, then the arc thins to a white sliver. 12 frames,
  baked colour (avg 160/210/251).
- **PE**: no (3x4, 768x1024). Repack to 4x4 1024² (12 + 4 empty).
- **Use**: water slash core (toon). Role: core. `Color` white, `LightEmission 0` (keep the
  white outline solid on bright backgrounds).
- **Timing**: 12 frames at 30–40 fps → 0.3–0.4 s.

## Cross-sheet rules

- **Ink set**: Ink Shockwave Ring (black) + Ring Wisps (white, same shape) + Ink Dissolve + Ink Splat
  + Ink Flame form a matching black-and-white ink kit. Stack black under white with the white ring
  ~10 % smaller and 1–2 frames later for a toon two-tone ring.
- **Toon fire set** (outlined grey fill): Fire Blob, Fire Puff, Leaf Flame, Splash Curl, Toon Flame —
  all 4x4 1024², all PE-ready, all same style (likely the ZVFX fire-shape template).
- **Slash cores** (baked colour): Cyan Crescent Slash, Violet Crescent Slash, Water Crescent; grey
  smear: Crescent Wave. None of them plays on a ParticleEmitter without repacking.
- **Flashes** (single): Lens Streak, Prism Burst A/B/C, Spikes/Rainbow Spikes, Star Burst (anim).
- Content that fills less than half the cell (Ink Flame, Soft Flame) wastes resolution — crop to the
  bounding box of all frames before repacking.
