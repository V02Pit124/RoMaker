# Shape and Value Practice

**What it is**: a practice sheet (VFX Forge data) with four studies: a **curved (Bezier) projectile** with a
wavy-beam body that ends in an **explosion** ("Explodie", blue core with orange accents), a standalone copy of
that explosion, and a **fire ground eruption** with a 32-stud fire pillar (`ShapeAndValue2`, orange). The lesson
in the name: every element is built twice, once for **shape** (dark/neutral, low Brightness) and once for
**value** (coloured, high Brightness). Element: fire + impact/explosion + beam. Skill type: technique demo
(projectile → impact, ground AoE).

Source: `tables/effects/Shape and Value Practice.md`, `dumps/effects/Shape and Value Practice.txt`, attributes
decoded with the parser. 140 ParticleEmitters, 48 Beams, 5 Trails, 3 PointLights, 12 MeshParts, no scripts.

## The technique, step by step

1. **Shape pass**: add the emitter with a neutral colour and low value: white/grey with Brightness 0–3, or a
   black → colour gradient on beams. It gives the silhouette and the dark mass.
2. **Value pass**: duplicate it exactly (same texture, size, speed, timing) and give the copy the effect colour
   with Brightness 15–50 (or LightEmission 1). Examples in the file:
   - "glowing dark rock": #ffffff Br 0 + #ff5c1c **Br 50**;
   - "Speed lines": #ffffff Br 0 + #ff4b1e Br 15;
   - "Greyscale Cartoon AOE": #ffffff Br 0 + #ff5c1c Br 3;
   - "Tall Realistic Smoke": #ffffff Br 0 + #878787 Br 3;
   - wavy beams: #000000 → #2c6bff, LE 0, Br 2, CurveSize0 −2 (dark) + #2c6bff, **LE 1**, Br 5, CurveSize0 −1 (bright).
3. **Complementary accent**: in the explosion, each layer exists in blue and in orange; the blue copy is the
   bright one (Br 15–50) and the orange copy the dim one (Br 5), e.g. "Multiple Specs 5" blue Br 50 / orange Br 5,
   "small ember specs" blue Br 16 / orange Br 5. Blue dominates, orange flecks add heat.
4. **One dark flash frame**: "Impact46" life 0.05–0.1, size 0 → 40, **LE −1**, Br 15, in orange and in blue.
5. **Easing from Forge curves**: beam widths use `Width_Curve` = cubic-bezier(0.755, 0.05, 0.855, 0.06)
   (**easeInQuint**): the pillar holds its width for most of its 3 s, then snaps to 0.

## Layer table

**A. Bezier projectile** (Attachment `Bezier`: Points 1 (0,0,0) with tangent T0 (−4,0,6), Point 2 (0,0,−15) with
tangent T1 (4,0,−6), End (−71.4, 2.4, 0) — a 71-stud flight that bends ~15 studs sideways; flight time not in
the data)

| layer | what | start s | dur s | texture | why |
|---|---|---|---|---|---|
| core | Wiggly Ball (16-fps sheet), size 0 → 0.66 → 0, Rate over 0.8 s, life 0.3–0.6, orange and blue | 0 | 0.8 | (see table) | the projectile head |
| trail | Line Spec 16, size 0 → 4 → 0, speed 15, VelPar, LockedToPart, orange + blue | 0 | 0.8 | 87904104613018 | streaks behind the head |
| sparks | Multiple Specs 26, size 1.5, spread 30 | 0 | 0.8 | — | sparkle around the head |
| beam | 32 "BeamFilled wavey": 16 dark (#000000 → #2c6bff, LE 0, Br 2) + 16 bright (#2c6bff, LE 1, Br 5); width 0.1/1 → 3, Segments 50, TextureSpeed 3, curve −1/−2; attachments on a ring of radius 2 (45° steps) to a tail point 6.15 studs back | 0 | — | 18925205019 | a twisting cone body (shape + value pair) |
| trail | BeamSideways Trail 2 (#2b80ff) + BeamStretched Wave (#ff6b15), life 0.3, LE 1 Br 5 | 0 | 0.3 | 6203493685, 14543379496 | ribbon tail in both colours |
| on finish | `EmitOnFinish` folder: a full Explodie copy + "2" (fire → black puff: #ff8c27 → #cf3313 → #000000, size 0 → 6, life 0.3, 4x4 at 32 fps) | arrival | 1.2 | — | impact on arrival |

**B. Explodie** (explosion)

| layer | what | start s | dur s | texture | why |
|---|---|---|---|---|---|
| flash | Impact46 × 2 (orange, blue), life 0.05–0.1, size 0 → 40, LE −1, Br 15 | 0 | 0.1 | — | 1-frame dark-edged burst |
| ground/shockwave | StylizedImpat1, StylizedWind1, OdinOs_8, Blurred Spec 35: 1 each, size 1.6 → 16.3, life 0.36–0.55, each as Br 0 + Br 15 pair | 0 | 0.55 | — | expanding rings |
| ground/shockwave | Detailed, New20, Dissapearing Crescent (8.8-fps sheet): 3 each, size 2.3 → 19.3, VelPerp | 0 | 0.55 | — | flat ground rings |
| light | PointLight #2b7cff Br 50 Range 20, switched on by RayValue `Enabled` for **0.4 s** | 0 | 0.4 | — | blue light pop |
| debris | glowing abstract matrix spec, Blurred Spec 19, glowing embers, small ember specs, Stylizedenergy1 (#ffffff → #2a2a2a): 3 each, speed 37, Drag 4, accel −25 (embers −62), spread 45–50°, life 0.6–1.2 | 0.05 | 1.2 | — | flying bits that arc down |
| sparks | Multiple Specs 5 + Speed lines: 2 each, speed 62, Drag 4, life 0.05–0.1, squash 0 → −3 | 0.05 | 0.1 | — | fast streaks |
| smoke | Stylized Smoke37 (#3f3f3f, size 20, speed 0.01) + Stylized Smoke51 fading (size 10, speed 37), squash 0 → 0.41 → 0.23 → 0.04 | 0.05 | 1.2 | — | dark smoke body |
| mesh | Start/End Neon meshes, Part transparency 0.6 → 1, decal 0.8 → 1 | 0 | — | — | shell |
| sub-projectiles | 2 `Bezier` attachments: EmitCount 4, Duration 0.3–0.6 s, SpreadAngle 90/90, DestroyDelay 1 | 0 | 0.6 | — | 8 curved sparks shoot out |

**C. Fire ground eruption** (`ShapeAndValue2`; EmitDelay **1** for the main burst)

| layer | what | start s | dur s | why |
|---|---|---|---|---|
| flash | Flare141New × 2: EmitCount 20, life 0.05–0.1, size 1 → 10, **LE −3**, Br 50, squash −3 / 1 | **0.95** | 0.1 | pre-flash 0.05 s (3 frames at 60 fps) before the burst |
| beam | pillar: 8 beams between T (y +16) and B (y −16) = 32 studs, width 30–50, Segments 50, TextureLength 0.2, TextureSpeed −1/−2, LE 0–1, Br 2–15, width → 0 with easeInQuint | 1 | 3 | fire column |
| light | PointLight #ff6811 Br 1 Range 30, Shadows on, RayValue Duration 3 | 1 | 3 | warm ground light |
| core | Fire6, Fire55, Dark Shadow Fire: Rate over 2 s, speed −10 (down), size 1 → 10, Br 1/6 pairs | 1 | 2 | fire body |
| ground | Line Slash 1 (size 22 → 0), Ground21 (Br **156**) / Ground30 (Br 1), size 20, VelPerp, life 1–2 | 1 | 2 | burning ground decal-sprites |
| debris | glowing dark rock, Rock6, Glowing Spec 9, Sideways Spec 4: EmitCount 5 / Rate, speed −100…−1, Drag 5, accel −65…−130 | 1 | 1 | rocks and embers |
| smoke | Shaded Smoke 2, Tall Realistic Smoke (size 5 → 29), Seamless Fog (#3a3a3a), Greyscale Cartoon AOE | 1 | 2.6 | smoke mass |
| mesh | Model Start/End + wind6 (decal mesh wind ring), EffectDuration 0.6 | 1 | 0.6 | wind burst |
| impact (2nd part, delay 0) | Low Res Burst + Fire46 (4, speed 30), Roblox Rock, 1_Appear (Br 100, size 10, 4x4 at 32 fps) / 1_Disappear (#545454), 10 speed lines | 0 | 1 | the landing/impact before the eruption |

## Timing

- Projectile: emits for 0.8 s along the Bezier path; on arrival the Explodie copy fires.
- Explodie: 0 s dark flash (0.05–0.1 s) + rings (0.55 s) + blue light (0.4 s); 0.05 s debris, smoke, streaks
  (to 1.2 s); 8 curved sub-sparks over 0.3–0.6 s.
- Fire study: 0 s ground impact; **0.95 s pre-flash**; 1.0 s eruption (peak frame), pillar 1.0–4.0 s collapsing
  with easeInQuint; light on 1–4 s.
- No camera shake or sound in the file.

## Why it is good

- **Value and contrast**: the shape/value pairs give every element a dark body and a bright edge without a
  second texture. Negative LE (−1, −3) on the flash frames keeps them solid on a bright sky.
- **Colour ramp**: blue core + dim orange flecks (complementary) in the explosion; fire → black puff ramp
  (#ff8c27 → #cf3313 → #000000) on arrival.
- **Timing**: 3-frame pre-flash before the eruption; streaks live 0.05–0.1 s while smoke lives 0.6–1.2 s (fast in,
  slow out); the pillar holds then collapses (easeInQuint).
- **Layering**: rings (0–0.55 s), debris with drag 4 + gravity, smoke, light: every role covered once.

## Weak or risky

- Particle count: the explosion is ~40 emitters × 1–3 = ~70 particles plus 8 sub-projectiles, and it exists 3 times
  (standalone, in EmitOnFinish, and in the practice part). Fine once; heavy if every projectile spawns it.
- 32 wavy beams with 50 segments on one projectile = 1,600 beam segments; cut to 8.
- Ground21 / Blinking Spec Brightness 156 and Flare Br 50 with 20 particles — bloom blowout risk.
- Needs VFX Forge (Bezier paths, EmitOnFinish, RayValue switches); no runtime code in the file.
- Bezier flight duration and the projectile's own speed are not in the data.

## Reusable rules

- **Shape + value pair**: duplicate each emitter; copy A white/grey Br 0–3 (shape), copy B effect colour Br 15–50
  (value). Same texture, size, speed and timing.
- Beams in pairs: dark copy #000000 → colour LE 0 Br 2 with a bigger curve; bright copy colour LE 1 Br 5.
- Dark flash frame: size 0 → 40, life 0.05–0.1, LE −1…−3, Br 15–50.
- Pre-flash 0.05 s before the main burst (EmitDelay 0.95 vs 1.0).
- Debris: speed 37, Drag 4, Acceleration −25…−62, spread 45–50°, life 0.6–1.2.
- Fire pillar: two attachments 32 studs apart, beams width 30–50, TextureLength 0.2, TextureSpeed −1…−2, width →
  0 with easeInQuint over 3 s.
- Curved projectile: cubic Bezier with tangents ±6 studs and a 15-stud sideways control point over 71 studs; on
  arrival emit the impact (EmitOnFinish).

## Library card

- description: "VFX practice sheet showing the shape-and-value method: a curved projectile with a wavy-beam body that explodes in blue with orange flecks, and a fire ground eruption with a 3-frame pre-flash and a 32-stud collapsing fire pillar; every layer is a dark copy plus a bright copy."
- tags: technique, shape and value, explosion, projectile, bezier, fire, pillar, impact, blue, orange
