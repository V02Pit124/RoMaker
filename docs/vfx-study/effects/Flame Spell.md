# Flame Spell

## 1. What it is
Element: **fire** (purple-born flame cooling to orange and ember brown). Skill type: **projectile cast**, with a 1 s
anticipation (ground alchemy circle + inward-spiralling charge orb), an impact pop at 0.9 s, and a 1.1 s release
explosion that throws 4 curving fire streaks 33 studs forward. Built with VFX Forge style attributes (`EmitDelay`,
`EmitDuration`, `Size_End`, Bezier `Duration`, Start/End mesh tweens, DecalMesh flipbooks).

## 2. Layer table
| layer | what it is | start s | duration s | texture / mesh | why it is there |
|---|---|---|---|---|---|
| ground/shockwave | Anticipation/GroundCast: Alchemy Circle size 6.1, Blurred Spec 11 size 6, ramp **#c859ff→#ff702e→#9e310d**, Br 20, VelPerp, rot ±180 | 0 | 1 | 11902406031, 284205403 | a magic circle under the caster |
| smoke (ground) | Basic Blurry #000000 (dur 1, speed 15, ZOffset −2), Corrected Smoke #000000 Br 20 (ZOffset −1) | 0 | 1 | 13975880803, 111630914878968 | dark base so the circle pops |
| sparks | GroundCast/Particles: OffCentered Spec 57 and Spec22 (**LE −1** Br 30), Fire14 (Br 30), speed 15, life 0.3–0.6 | 0 | 1 | 15419161283, 16879797476, 16846802222 | rising embers during the charge |
| core (charge orb) | FlameSpellCharge: Reflective Energy2 and Strange Energy Orb LE (Loop 64 fps, size 2, ramp #c859ff→#ff5f2e→#d34724, Br 25), Unique Halftone #000000, Blurred Spec 11 size 3 (LE 1), Circle25 3→0 | 0 | 1 (life 1) | 17070283452, 96640761731501, 90298116431338, 284205403, 16878096297 | the fireball forming in the hand |
| trail (inward) | InwardsSpinningBezier: Bezier from 33.9 studs out to the hand, Duration 0.483, re-fired for 0.604 s, model spin 596° (SpinSpeed ramps 0→1 over 0.453 s). Trails Beam77 and Beam95: life 0.18, width 1→0, ramp #c859ff→#ff470f→#9e310d, Br 25 | 0 | 0.6 (+0.48 travel) | 102846212358727, 96775955783383 | flame threads spiralling into the orb |
| flash (impact) | Move/Impact at **0.9 s**: Star102 #ff653e (7→0), Impact542 ramp (5→0), 2× Impact131 #000000 **LE −1** (6→0, ZOffset −2), life 0.3 | 0.9 | 0.3 | 17391818367, 13051695094, 13877773941 | a shrinking pop: the spell "clicks" before release |
| core (explosion) ×11 | Move/Explosion at **1.1 s**: Stylized Smoke51, Style Smoke 16, Downward Impact, Upwards impact 5, Fire9, Fire16, Upwards flame pillar, Smoke9, Vertical Smoke Fire 4x4, LightningNew3. Each is 1 particle, size → 10 (Size_End), speed 55, drag 2, VelPar, rotation 90, squash ramp 0 → 1–2, life 0.3, Br 25 | 1.1 | 0.3 | various | a directional flame blast shaped by squash |
| glow | Blurred Spec 11 size 20, transparency 0.75→1, LE 1 Br 10, ZOffset 10; a second one size 9 at ZOffset 5 | 1.1 | 0.3–0.45 | 284205403 | a hot bloom on top |
| smoke (scorch) | Scorch: Fancy Dissapearing Smoke ×3, Stylized Dark Fire Dispersing ×3 (#000000, size 10–13, ZOffset −4), Shaded Slash 4 ×6 (speed 65–100) | 1.1 | 0.28–0.7 | 81370745056400 … | black scorch wisps behind the flame |
| distortion/wind | Wind43 ×4 (speed 100–150, size 10), Wind30 ×4 (size 15), white | 1.11 | 0.3–0.8 | 92824085650493, 122484551759506 | air pushed out |
| sparks | Part: Fire9 ×10 ×2 (speed 50–150, WorldUp, ramp #cca0ff→#e1a235→#ff6b2b→#63250f), glowing fireflies ×5 (speed 100–200) | 1.1 | 0.2–0.5 | 131186744812965 | flame shards thrown forward |
| embers / smoke | Particles ×2 parts: Small Dot 1 ×15 ×3, Spec22 ×15 ×3, OffCentered Spec 57 ×15 ×3 (**LE −1** Br 40, speed 25–200, drag 15, accel Y −50); Realistic Smoke 8 #34150e and Corrected Smoke #0c0b0b ×15 (speed 100–200, drag 15, accel Y +50, life 1–2, ZOffset −5) | 1.1 | 0.4–2 | 71174473329086, 16879797476, 15419161283, 70600769252278 | an ember shower that falls and smoke that rises |
| projectile ×4 | Beizers: Duration 0.28 to (0,0,−33) via T0 (−4,−15.7,−18.6) and T1 (4,13.2,−15.1), so each curves up and down, EmissionDirection Front. Each part has 2 trails (Beam79/Beam89: life 0.2, ramp #ff370f→#ff5219→#4f1707, Br 20) | 1.1 | 0.28 | 83108983635987, 128022764849916 | 4 fire streaks whipping forward (about 118 studs/s) |
| mesh ×7 | MeshPartMesh (0.25–1 s; e.g. 4316118084 9.9×18 → 62×6.3 flattening, 5518998253 11 → 36, 89770980224583 2 → 18). DecalMesh ×4 (mesh 81705790953891 + flipbook decals, 0.3 s) | 1.1 | 0.25–1 | 87044130250256, 116781492691892, 136102343445907, 93103128851951, 112737586671011 … | ground blast ring and a flipbook fire bulb |

## 3. Timing
- **0.00–1.00 s**: anticipation. Ground circle (life 1), charge orb, inward spiral (0.6 s, 596° spin, easing in over
  0.45 s), embers.
- **0.90 s**: impact pop. Four cards shrink 5–7 → 0 over 0.3 s, including black LE −1 cards. This is the "lock-in" beat.
- **1.10 s**: release. 11-card explosion (0.3 s), meshes (0.25–1 s), 4 Bezier streaks (0.28 s, landing at 1.38 s), scorch,
  wind at 1.11, embers and smoke.
- Peak frame: **1.10–1.2 s**. Tail: smoke to about 3.1 s.
- No camera shake, sound or hit-stop in the file. The 0.2 s gap from 0.9 to 1.1 is the anticipation hold.

## 4. Why it is good
- **Colour ramp**: purple birth #c859ff → orange #ff702e → ember brown #9e310d. The cool-violet start reads as "magic fire"
  and keeps the hot middle orange from looking like a plain campfire. The variants are deliberate: a red-heavy one
  (#a041ff→#ff1717) for the smoke-fire and a gold one (#cca0ff→#e1a235) for the shards.
- **Value**: black layers everywhere under the fire (ground blur, Unique Halftone, Impact131 LE −1, Scorch, smoke
  #0c0b0b). 13 emitters with LE −1 keep sparks dense. The fire layers themselves are LE 0, Br 20–25.
- **Shape via squash**: the explosion cards use VelPar + rotation 90 + squash 0 → 1–2, so a round card grows into a
  directional flame tongue.
- **Timing**: 1 s anticipation → 0.2 s hold with a shrinking pop → explosive release with 0.28 s streaks → 2 s smoke tail.
  Fast in, slow out.
- **Inward spiral**: the Bezier from 34 studs into the hand with a 596° spin is a clear charge-up read.

## 5. Weak or risky
- 48 emitters with a burst sum of about 234 at release (6 emitters × 15 + 3 × 15 …), plus 10 trails and 7 meshes. That is
  moderate.
- The explosion cards all share speed 55 and drag 2, so the 11 cards move as one blob. Some speed variety would help.
- It needs the Forge runtime (Bezier, Spin, `Size_End`, DecalMesh flipbook encoded in `FlipbookTextures`).
- The DecalMesh flipbook textures are the **same ids** as the Water Wheel beam flipbook (87044130250256,
  116781492691892…). Good reuse, but they are probably private uploads.
- No sound or shake, so it needs both for a real game.

## 6. Reusable rules
- **Cast timeline**: charge 0–1.0 s, lock-in pop at 0.9 s (cards 5–7 → 0 over 0.3 s), release at 1.1 s.
- **Magic-fire ramp**: #c859ff → #ff702e → #9e310d (3 keys), LE 0, Br 20–25.
- **Directional flame card**: 1 particle, size → 10, speed 55, drag 2, VelPar, Rotation 90, squash 0 → 1–2 over life,
  life 0.3.
- **Ember shower**: ×15 per emitter, speed 25–200 (3 speed bands), drag 15, accel Y −50, LE −1, Br 40, life 0.4–1.5.
- **Rising soot**: #0c0b0b / #34150e, ×15, speed 100–200, drag 15, accel Y +50, life 1–2, ZOffset −5.
- **Charge spiral**: a Bezier from 34 studs to the hand over 0.48 s, re-fired for 0.6 s, with the parent spinning 596° and
  easing in over 0.45 s.
- **Fire streaks**: Bezier 33 studs in 0.28 s with ±4 lateral and ±15 vertical handles, 2 trails each, life 0.2, ending
  dark #4f1707.

## 7. Library card
- description: "Fire projectile cast: a 1 s alchemy-circle charge with flame threads spiralling into the hand, a shrinking lock-in pop at 0.9 s, then a purple-to-orange flame blast at 1.1 s that whips 4 curving fire streaks 33 studs forward over ember showers and rising soot."
- tags: fire, flame, spell, projectile, charge, anticipation, bezier, magic-circle, embers, purple-fire
