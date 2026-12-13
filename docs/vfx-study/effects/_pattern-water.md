# Pattern: water

Shared water recipe from Group C (Water Pack, Water Trails, Water Practice) plus the water rows in other tables
(Water Wheel, Clorinde Skill, Ink Swing, Hanami/Lotus "waterflip", Mesh Flipbook, Kit Day 4, Blue Slash, Red Cube).

Stats over 64 emitters whose name contains water, splash, bubble, droplet, fluid or ripple:
- life p10 0.3 · median 0.6 · p90 1.0
- peak size p10 1.9 · median 10 · p90 28.8
- LE: 48 of 64 at 0, 7 at ≥ 1, 4 negative
- Br median 5, p75 10
- flipbook used on 51 of 64 (median 16 fps)

The all-effect medians (`_stats.md`) are life 0.45, size 3.3, Br 6. Water is longer-lived and much larger than average,
because big splash sheets carry the read.

## 1. The core rule: water is a body, not a glow
- **LightEmission 0** for the water body (75 % of water emitters). Glow comes only from a twin copy or a white layer.
  - Water Pack: all sheets and droplets are LE 0 with Br 10 at #277aff.
  - Water Practice: every glow layer has a LE 0 twin.
- Brightness 5–15 (Water Pack 10, Water Practice 5/15, Water Wheel 15). Above 20 it starts to look like energy.
- If a negative LE is used, it is on droplets or ink (Water Pack image(2)(6) LE −1; Mesh Flipbook wave LE −10 Br 50 for
  a solid saturated pink "water"; Ink Swing uses water textures in black as ink).

## 2. Colour
| use | values | source |
|---|---|---|
| flat stylized blue | #277aff / #2667ff / #337aff / #397eff (single colour) | Water Pack, Water Practice |
| foam → deep ramp (best) | #ffffff → #6ba4ff → #558bff → #3a6aee → #081232 | Water Wheel |
| foam → water over life (trail) | #ffffff → #3ff0ff | Water Trails |
| dark twin / depth | #173378 (LE 0), black #000000 under-beam (Br 1, ZOffset 1) | Water Practice, Water Wheel |
| mist | #8b8b8b (LE 1 Br 1) / #545454, transparency ≥ 0.8 | Water Pack |
| light | PointLight #2a6aff, Br 1, Range 20 | Water Practice |

Rule: start white (foam) and end dark navy (#081232) when you can. A flat colour works but reads flatter.

## 3. Layer recipe (splash / impact)
| layer | count | life s | size studs | speed / physics | other |
|---|---|---|---|---|---|
| flash | 1–2 | 0.1–0.2 | 9–13 → 33–48 | 0 | second copy LE 1 |
| splash sheet (4x4/8x8 flipbook) | 1 each × 2–4 textures | 0.4–0.7 | 15 → 43–55 (or 3 → 15 for small) | 0–32 | transparency 0 until 0.5–0.8, then → 1 |
| droplets | 5 × 3–4 textures | 0.3–0.6 | 0 → 4–11 (peak at 0.2) → 0 | speed 50–235, drag 5–10, accel Y −150 … −390, spread 45–90° | TimeScale 0.86 |
| ring | 1–3 | 0.4–0.7 | 0 → 15–40, VelPerp | 0 | white #ffffff, Br 5 |
| specs / tiny splashes | rate 45 or ×10 | 0.2–0.4 | 1 | speed 35–65, drag 10, accel Y −30 … −80 | Water Wheel spec values |
| mist | 3–9 | 0.6–1.5 | 2–4.5 → 5–15 | speed 33–120, drag 7–8 | grey, transparency 0.8–1 |
| heavy chunks (physics) | 5–15 | 0.6–3 | — | gravity −170 … −400, bounce 0.3–0.5, friction 0.2–0.3 | Part-Icles only |

## 4. Layer recipe (stream / whip / beam)
- **Trail stream**: a trail between attachments 6–9 studs apart, life 0.3–1.0, width 0 → 1 at 0.12–0.47 → 0.
  - Glint brightness 0 → 3.9 at 12 % → 0.1 (Water Trails).
  - LE 1 Br 5 + LE 0 Br 15 pair (Water Practice).
- **Water whip path**: a Bezier with 15 studs reach and ±4 studs S-offset, Duration 0.6; or 25 studs in 0.2 s for a
  projectile.
- **Water beam (Water Wheel)**: 4 stacked Beams, width 2–6, CurveSize 10/−4, Segments 20, TextureSpeed 4, transparency
  1 → 0.2 (0.2) → 0.2 (0.8) → 1. Layers:
  - white base Br 2 (ZOffset −0.5)
  - blue #508dff Br 10
  - black underlay Br 1 at transparency 0.5 (ZOffset 1)
  - white low-res texture Br 15 (ZOffset 0.6)
- **Wheel / vortex**: slash cards with RotSpeed ±1000, Rate 4, life 0.3, size 7–9, VelPerp, the foam ramp, alternating
  LE 0/0.5/1. Or spin the whole model 360° every 3 s.

## 5. Shapes and textures
- Water reads through **flipbook sheets** (16–64 fps or 4x4/8x8 OneShot): Water7/11/22/27/33/39/44 (16865854535,
  16865902191, 16866055035 …), waterflipbook 17510992903, Breaking Splash 13795304468, Erica Water Wave Blur 8x8
  123266658426840, Water Blob 8x8 95270010685394.
- **Mesh flipbooks**: Part-Icles meshes with a 16-Decal flipbook (Water Pack, Water Trails). Water Wheel's beam flipbook
  frames (87044130250256, 116781492691892, 136102343445907, 93103128851951, 112737586671011, 82378936026654) are the same
  textures that Flame Spell uses for fire. Greyscale flipbooks are element-neutral: the colour makes it water or fire.
- Floor: VelPerp discs (Water27 0→20, ripple01 3→8.9, Kit Day 4 Ripple 11.7) with ZOffset −3 so the vertical layers sit on
  top.

## 6. Timing
- Impact: flash 0.1 → sheets and droplets 0.3–0.6 → ring 0.4–0.7 → mist 0.7–1.5 → chunks up to 3 s.
- Droplets: size curve 0 → peak at 20 % → 0. Splash sheets: hold opacity to 50–80 % of life, then fade.
- Channel / aura: Rate 20 for 2 s with life 0.3–0.6 and a triangle pulse in transparency (1 → 0 at 0.5 → 1).

## 7. Do / don't
- Do: LE 0 water body, a white foam start, gravity on droplets, one big sheet for the silhouette, a dark twin or black
  underlay for depth.
- Don't: LE 1 everywhere (it turns into "blue energy"). Don't use droplets without gravity, sheets over 55 studs, or
  self-re-emitting event loops (Water Pack BALLVFX).
- Cost guide: a splash is 100–140 burst particles (Water Pack); a 2 s channel is about 800 spawns (Water Practice), so
  cut it to 8–10 emitters for gameplay.
