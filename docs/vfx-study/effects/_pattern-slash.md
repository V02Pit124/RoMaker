# Pattern: the slash (from group B)

Sources: Double Fire Slash, Lotus Slash, Ink Swing, Blue Slash, Acid Crescent, Slashboom, Water Wheel,
Hanami Lotus Swarm. Values are the ranges actually found in these files.

## 1. How the crescent is built (5 methods)

| method | used in | how | cost | pick it when |
|---|---|---|---|---|
| A. flipbook sprite particles | Double Fire, Lotus, Ink, Blue, Water Wheel | 3–8 ParticleEmitters at one Attachment, VelocityPerpendicular, Speed 0, EmitCount 1–2, Lifetime 0.15–0.4, Size 10–22.5 constant, 4×4 OneShot flipbook (or a custom 16 fps sheet) | low (5–15 particles) | almost always; the default melee crescent |
| B. curved beams | Slashboom, Water Wheel, Lotus (petals) | 2 beams from tip attachments to a centre, CurveSize ±3 (Slashboom) or 10/−4 (Water Wheel), Width 2.25–12, 8–20 segments (Lotus uses 500–1000) | very low | thin, sharp crescent; projectile slashes; arcs that must bend in 3D |
| C. tapered "cut line" beam | Double Fire | 1 beam Width0 20–24 → Width1 0, 360 segments, TextureSpeed 10, LE 0.4–0.5, Br 10, alive 0.15 s | very low | to make the slash read as a blade edge, on top of A |
| D. expanding mesh | Ink Swing, Lotus | Start→End MeshPart pair, Neon, size ×1.3 (smear, 0.15 s) to ×4.5 (crescent, 0.4–1 s), Transparency 0→0.8–1 | low-medium | 3D smear behind the weapon; crescents that must have depth |
| E. decal flipbook | Acid Crescent | 60 Decals swapped on a 15×15 plane at 30 fps | high (60 uploads) | pre-rendered hero shot; avoid for gameplay |

Best results combine **A + C** (sprite crescent + tapered beam) or **A + D** (sprite + mesh smear).

## 2. The crescent stack (method A), layer by layer

| layer | count | Size | Lifetime | LE / Brightness | ZOffset | example |
|---|---|---|---|---|---|---|
| dark under-layer | 1–2 | same as core or +10 % | 0.2–0.6 | LE 0–0.55, colour #000000–#28007d | −0.2 … −2 | `Chromatic Shaded Slash` (black, LE 0.55), `Slash18` #1f3f55 Z −2 |
| core crescent | 2–3 | 10–16.5 (melee), 13.5–22.5 (big) | 0.15–0.3 | LE 0–1, Br 10–30 | 0 | `Shaded Slash 17` Br 30, `Glowing Blurred Slash` Br 10–20 |
| solid edge | 1 | 7–15 | 0.15–0.3 | **LE −1 … −2**, Br 10–15 | 0–0.1 | `s3` LE −2 Br 10–15 |
| cool/complement tint | 1 | 10–11 | 0.4–0.6 | LE 0.4–0.75, Br 0 | −0.2 | `s5`/`s6` #2d11ff behind red or black |
| one-frame flash | 1 | same | **0.04–0.05** | LE 0.85–1, Br 10 | 0–5 | `slash glow` #ff33d3, `Stylized Fire Slash`, `Spec` |
| air/shock ring | 2–4 | 0 → 17–37 (to 52 for ultimates) | 0.1–1 | LE 0.7–1, Br 0.01–1, transparency 0.4–0.92 | 0 | `Impact289`, `n3`, `Crecents` |

## 3. Colour ramps found

- **Hot → saturated → dark (water):** #ffffff 0 → #6ba4ff 0.1 → #558bff 0.22 → #3a6aee 0.36 → #081232 1.
- **Fire with blue core:** #1e29ff 0 → #441eb8 0.11 → #ff3b21 0.2 → #ff3122 1 (`Fir`).
- **Fire burn-out:** #ff2f14 0 → #ff3c2a 0.36 → #661111 0.62 → #000000 1.
- **Slash sprite to black:** #ff4e2f 0 → #ff4423 0.3 → #ff2f2f 0.55 → #000000 1 (`Shaded Slash 17`).
- **Acid beam:** #f3ff6b → #a2ff4f → #49931e → #0a3400 → #001e1a.
- **Two-colour palettes:** green #47da4f + gold #ebb136 (Slashboom); red #ff2a2a + mint #73ffa2 (Lotus);
  blue #0051ff / violet #5500ff + pink #ff33d3 (Blue Slash). Rule: one hue family + one complement accent.

## 4. Sparks

| kind | Orientation | Speed | Drag | Lifetime | Size | LE / Br | count |
|---|---|---|---|---|---|---|---|
| fast streaks | VelocityParallel, Squash 0.5 or 0→2 | 10–80 (impact), 100–233 (heavy) | 4.8–11 | 0.1–0.45 | 0.17–4 | LE −2…5, Br 2–50 | 5–30 per emitter |
| fire licks (half-disc) | VelocityParallel, Disc ShapePartial 0.5 | 25–60 | 5–7 | 0.2–0.7 | 0→2–10 peak at 0.1 | LE 0, Br 25–55 | 1 per emitter × 6–8 parts |
| floating specs | FacingCamera, RotSpeed ±250 | 10–250 | 5–10 | 0.5–2 | 0.4–7 | LE 1–5, Br 5–12 | 5–50 |

Gravity on sparks: Acceleration Y −25 … −134 (Lotus), −30 … −80 (water drops).
Fire bend: Acceleration (0, 30, −35) pushes flames up and back from the swing.

## 5. Smoke and dust

- Grey #9d9d9d → #646464 (or warm #d18039 / tan #9d917d), Speed 1.5–154, Drag 2–8, Lifetime 0.4–1.9,
  Size 0 → 4–20, LE −1 … 0.4, Br 0–4.85, TimeScale 0.6–0.7 (slows the flipbook), Spread 0/180 (ground hemisphere).
- Typical count: 7 per emitter × 4 emitters (Slashboom) or 16 emitters × 2 (DustRaycast set).
- Smoke always outlives the crescent by 3–10× (0.2 s crescent vs 0.6–1.9 s smoke).

## 6. Ground

- Flat VelocityPerpendicular sprites 8–27 studs at the floor: bright ring life 0.1–0.4, dark mark/crack life 1–2 (up to 5 s).
- Dark ground layers: black `Slash` / `Glass Shatter` (LE 0–0.6), `BlackCircles` white LE 0 transparency 0.76.

## 7. Timing

| beat | value |
|---|---|
| anticipation glint before the cut | 0.58 s (Lotus: glint 0.617 s, cut 1.2 s) |
| crescent life | 0.15–0.3 s (core), 0.04–0.05 s (flash) |
| cut-line beam | 0.15 s |
| combo spacing | 0.167 s = 10 frames at 60 fps (Double Fire Up → Down) |
| projectile flight | 75 studs in 0.5 s linear (Slashboom); 50 studs in 1 s Cubic Out (Blue Slash) |
| impact staging after arrival | +0, +0.175, +0.225, +0.275, +0.325 s (Slashboom) |
| delayed AoE | pre-flash 0.5 s, explosion 0.8 s (Blue Slash) |
| wave stagger | 0.06 s per row (Hanami), 0.2 s per ring (Lotus) |
| linger | smoke 0.6–1.9 s, ground 1–2 s, meshes 0.4–2 s |

## 8. Camera and screen (only Blue Slash had any)

- Cast punch: FOV 70 → 60 in 0.1 s linear, back in 0.5 s Quad Out; Blur 0 → 7; ColorCorrection Brightness 0.1,
  Contrast 0.1, tint (247,231,255).
- Big beat: FOV → 65, Blur 10, Contrast 0.5, Brightness 0.2 over 0.3 s, then 1.2 s Circular Out.
- No hit-stop in any group-B file. Sound only in Blue Slash (slash + charge at 0 s, explosion at 0.8 s).

## 9. Scene settings

- Every scene has Bloom Threshold 2, Intensity 1–2, Size 24–56. Brightness > 2 is what glows; Br 10–55 is common.
- Animation sync: 4 of 8 use Moon Animator 2 markers (`shared.vfx.emit(model)`) on a 60 fps timeline; the
  others use a LocalScript + TweenService.

## 10. Recipe: a standard melee slash (copy this)

1. Attachment at the swing centre, oriented to the swing plane.
2. Crescent: 2 sprites Size 12, life 0.2, VelPerp (LE 0 Br 25 + LE 1 Br 10) + 1 black copy LE 0.55 at Z −0.2 +
   1 LE −2 edge Br 12 + 1 flash life 0.05.
3. Cut line: beam W 20 → 0, 360 segments, 0.15 s.
4. Sparks: 1 emitter × 8, VelPar Squash 0.5, Speed 30–80, Drag 8, life 0.2–0.35.
5. Air ring: 1 emitter × 2, 0 → 18 studs, LE 1 Br 0.4, transparency 0.6 → 1, life 0.5.
6. Dust: 2 emitters × 4, grey, Speed 15–60, Drag 4, life 0.5–1.2.
7. Total ≈ 25–30 particles. Second hit of a combo 0.167 s later. Optional FOV punch −5…−10 for 0.1 s on big hits.
