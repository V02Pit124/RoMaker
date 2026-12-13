# Artemis Arrow Rain

## 1. What it is
Element: **other: nature/arcane light** (emerald green with orange sparks). The fire textures are recoloured green, so it
also counts toward the fire study. Skill type: **ultimate (projectile + AoE)**, a bow skill in four beats:
1. **Windup**: a ground charge and swirling trails.
2. **ShootCharge**: arrow energy is pulled inward along a Bezier into the bow.
3. **Shoot**: a shockwave plus 4 curved arrows (Bezier, 0.23 s) that each burst on landing.
4. **Rain**: a 1.4–1.5 s storm of falling arrow streaks over a magic circle, with ground hits.

It includes an R6 rig (`marcidfounddead`, Left/Right Arm, Torso…) holding a bow mesh, with trails on the arm and bow.
Timing comes from Moon Animator 2 markers.

## 2. Layer table
| layer | what it is | start s | duration s | texture / mesh | why it is there |
|---|---|---|---|---|---|
| ground/charge mesh ×6 | Windup/GroundMeshes/Chargeup: SpecialMesh rings tweened Start→End, 0.45–1 s each, re-emitted for 1.4 s (transparency 0.6–0.8 → 1) | 0 | 1.4 | SpecialMeshes | swirling ground charge |
| trail ×8 | StartSwirlTrail: Beam Slash trails. Green ramp #31b0ff→#2fd055→#28b557→#208d39→#184b21 (Br 15, life 0.1) plus an orange #ff7729 Br 60 core (life 0.05) | 0 | 0.4 | 118758348149908, 132592993711073 | coiling green streaks with a hot centre line |
| sparks (bow) | bow1 Effects: Flare Twinkles #ff9040 Br 30, Fading Glow #3aff8c, specs #5cff53 **LE −2** Br 10 speed 10–70 rot ±500, Spec1/Spec2 squash 0→1.39, Snowfall 8x8 Br 25, Flare247New ×4 | 0.57 | 0.1–0.3 | 96013523226630, 107821950776778, 11448304274, 16878181512/3760, 16511071584, 13161986324 | sparkle burst at the bow when the shot is drawn |
| core (inward bezier) | ArrowChargeBezier: Bezier Duration 0.1 inward, trails, an Effects set ×4 attachments (dur 0.15) | 0.57 | 0.15 | as above | energy sucked into the arrow |
| mesh | ShockwaveWind: flipbook decal mesh, 0.4 s, decal transparency 0→1 Cubic Out, mesh 0.98→1 Sine Out | 1.27 | 0.4 | SpecialMesh + flipbook decals | muzzle shockwave |
| mesh ×2 | ImpactMeshNW / ImpactMeshBlue, 0.2 s flipbook | 1.27 | 0.2 | — | release flash shapes |
| projectile ×4 | CurvedArrows/SharedEndBezier: EmitCount 4, Duration 0.23, all to one shared end point, each with trails (Br 15 green + Br 60 orange) and a fİRE set (green fire, 2 per emitter) | 1.27 | 0.23 | 125606840536264, 16860219678 … | 4 arrows arcing to one spot |
| impact (EmitOnFinish) | Arrowhit: about 36 emitters of 1 each, sizes 3–25 studs (WindRings 25, Ring 14.3, DustFlat 13.1); Lines/Blast/Dots LE −1 Br 50 speed 18–106; Rocks #000000; Flower Shockwave ramp #41ff6d→#23ff3d→#187f20→#000000 | 1.5 | 0.1–2 | 14569425079, 13795445083, 16125661955, 8511527728, 79338909305152 | the arrow landing burst |
| impact (big ArrowHit) | ArrowHit/Burst, about 50 emitters: Rocks ×33 + Rocks2 ×22 (#38ff45), DustFlatOut ×15 #000000, Sparks3 ×15 LE −1 Br 25, lines ×25, Dots ×16, crack decals life 2.5, GroundBurn and Fire11/32/33/125 in a green ramp; Line/tp1–8 speed −191…159 squash up to 3 (streak lines) | on hit | 0.04–2.5 | 15506651773, 6730730442, 13235750188, 14364640501, 17013333656 … | the main arrow-impact template |
| ground/magic circle | RainGroundVFX: magic_02-Hexagon 16 studs, MagicCircle4 23, Crystal Circle #ffc052 13, Circle8 22 LE −2 Br 20; MagicCircles 20 and 10 (LE −1 Br 40, rot ±50) | Rain | 1.4 | 105293844623669, 127687210481707, 16511298384, 16877883455, 16511904372 | a glyph circle on the ground under the storm |
| rain streaks | RainMainPart: MainSpeedline + SpeedlineContrast speed 300, squash −0.49→3, life 0.15, size 11.5; StarStart charging swirl 19.6, Spark Vortex 27.6 | Rain | 1.4 | 92756777074741, 14197070443, 135336871909366 | arrows of light falling |
| mesh (storm) | TopMesh RainMeshes ×8 (0.45 s, Rate 6, MaxInitRot X 360) + BottomMesh ×9 (0.2–0.5 s, Rate 10) | Rain | 1.4 | SpecialMeshes | volumetric arrow streaks top and bottom |
| impact (ground hits) | GroundHits: Emit ×15 speed 50–100 squash 1→−1, Flash 13 studs 0.09 s, Glaze ×3 rot ±593, Hit Br 40 0.06 s, Sparks ×10, Spec, star specs, vfxtuff #ff9c46, yaversu #ff9c46 LE −1 Br 29 | Rain | 1.4 | 17265977573, 130893832871890, 16002249604 … | many small hits across the circle |
| debris | SpinnySpecs: 13 parts, Disc, speed −74, accel (0,127,−84) | Rain | 1.5 | 138004702320351 | sparks spiralling up |

## 3. Timing (Moon 2 markers; 60 fps assumed, which is the Moon default)
- **f0 (0.00 s)** Start: GroundMeshes.Chargeup + StartSwirlTrail.
- **f34 (0.57 s)** ShootCharge: bow effects + the inward ArrowChargeBezier.
- **f76 (1.27 s)** ShootMesh (shockwave, 0.4 s) + CurvedArrow (4 arrows, 0.23 s, so they land at about 1.5 s).
- **Rain**: the marker appears in the same frame-76 block. The exact frame is **unclear** from the dump (it is at or after
  1.27 s). The rain runs EmitDuration 1.4–1.5 s.
- Pose keys exist on the rig track at frames 6–102 (about 0.1–1.7 s), so the body animation lines up with the markers.
- Peak frames: arrow landing at about 1.5 s (Hit 0.06 s, Flash 0.1 s, Ring 0.1 s), then repeating small hits for 1.4 s.
- No camera shake or sound in the file.

## 4. Why it is good
- **Readable four-beat structure**: charge 0.57 s → draw 0.7 s → release → rain. Each beat has its own silhouette (ground
  rings → inward suck → shockwave cone → circle + vertical streaks).
- **Colour**: one green family with orange as the only accent (#ff7729 Br 60 trail cores, #ff9040 twinkles, #ff9c46 hits).
  The trail ramp goes from cyan-green #31b0ff to dark forest #184b21, so it cools as it fades.
- **Value**: 43 emitters with negative LE (−1 / −2 with Br 25–50) keep the green dense instead of neon-white. Black rock and
  dust layers (#000000) ground the impacts.
- **Recolour reuse**: the full fire set (Fire11/11b/32/33/125, GroundBurn, L4) is reused with a green 4-key ramp and becomes
  "magic flame".
- **Streak language**: speed 300 + squash −0.49 → 3 gives falling arrow-light. Impact lines squash up to 3 with speed up
  to ±190.

## 5. Weak or risky
- 287 emitters, 698 burst particles plus rate-driven rain (rates up to 250/s on some emitters while active), 15 trails and
  about 17 rain meshes. That is heavy for an ability.
- The arrow-impact set exists twice (ArrowHit/Burst with counts of 15–33 and EmitOnFinish/Arrowhit with counts of 1).
- Impact333 has **Br 500**, an extreme outlier (p90 is 35).
- It depends on the Forge/Moon runtime (Bezier, mesh tweens, EmitOnFinish).
- The rig is R6 (good for the owner), but bow and arm trails are welded to `marcidfounddead` parts by name.
- Many ids are custom uploads (Erica-style packs), so expect a re-upload.

## 6. Reusable rules
- **Bow skill beats**: charge 0.0 → draw at 0.57 → release at 1.27 → land at 1.5 (Bezier 0.23 s) → rain for 1.4 s.
- **Two-tone trail**: a wide trail in a 5-key ramp (Br 15, life 0.1–0.25) with a thin orange core trail on top (Br 60,
  life 0.05–0.12).
- **Light-arrow rain**: speed 300, VelPar, squash −0.5 → 3, life 0.15, size 11.5, Rate 10–30 for 1.4 s, over a 20–23 stud
  magic circle (VelPerp, life 1, rot ±50).
- **Impact debris template**: rocks 22–33 at speed 13–22, drag 8; dark dust ×15 #000000 at speed 8–20; sparks ×15 LE −1
  Br 25 at speed 10–34; a crack decal particle with life 2.5.
- **Recolour fire to magic**: keep the fire flipbooks and drag 5 and change only the colour to a 4-key ramp
  (#3aff5b → #25ff5c → #18cc45 → #1ec12b).

## 7. Library card
- description: "Bow ultimate in four beats: ground charge, inward arrow charge, shockwave release with 4 curved green arrows that burst on landing, then a 1.4 s light-arrow rain over a magic circle with repeating ground hits."
- tags: bow, arrow, projectile, aoe, rain, magic-circle, green, recolored-fire, ultimate, r6-rig
