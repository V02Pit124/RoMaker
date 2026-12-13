# Pattern: dark / shadow

From group D (Orb, Jaxelos Cosmo, Milio Impact, Red Cube, Color Orb, QP2V40, Jaxelos Explosion, Shadow Slave) plus cross-table numbers. Two ways to make a particle dark in Roblox show up across the study:

1. **Black colour with LightEmission 0** (Brightness then barely matters): 297 emitters in 22 files; their Brightness is still p10 1 · median 12 · p90 30 (authors leave it high).
2. **Negative LightEmission** (the particle subtracts light, darker and more solid on bright backgrounds): **396 emitters in 21 files**, LE p10 −2 · median −1 · p90 −0.5, with Brightness p10 4 · **median 20** · p90 50. Lifetime 0.2 · 0.6 · 1, size 0.9 · 2 · 10. Orientation: VelPar 164, VelPerp 48 → mostly streaks. Most common names: Fire (78), Spec, GroundBurn, Rocks, Smoke, SmokeWind, Sparks, Impact.

Group D extras:

3. **White × Brightness 0** reads black (Milio BlackCircles: #ffffff, LE 0, Br 0, transparency 0.76–0.91, life 2).
4. **Highlight fill black**: fill #000000 transparency 0 + bright outline (QP2V40 silhouettes) or fill black 0.95 + coloured outline (Color Orb shell).
5. **Screen**: ColorCorrection Brightness −1 for an inverted frame (Jaxelos Explosion "Inverted").
6. **Colour going to black at end of life** (QP2V40 lightning #81a5ff → #000000; Red Cube slash #ff4e22 → #410000 → #000000).

## Value ranges by job

| job | numbers | from |
|---|---|---|
| vortex hole | black 8x8 flipbook, LE 0, Br 10, size 6–9.6, ZOffset −1.1, rate × life = 2 | Orb inner circle fill, spirals |
| dark halo | black blur LE 0.5, Br 10, size 19.5 (1.25× the bright halo), Z −1.1 | Orb Basic Blurry Spec |
| dark core dot | black Basic Blurry Spec LE 0 Br 0, size 0 → 2.5, Z 2, life 0.1 (repeated 1.45 s) | Cosmo MiddleFX |
| black twin of a burst | same impact flipbook, #000000, LE 0, Br 0, Z +0.25 behind, same sizes/lifetimes | Cosmo "Black" ×5 |
| dark streaks | LE −1 to −5, Br 10–20, VelPar, life 0.2–0.9 | Red Cube Wind1 (−2/−5), impac (−5); cross-table median −1 / 20 |
| dark smoke | navy/black #0d2038–#122c4c, LE 0, Br 1.5–2.5, VelPerp, life 0.7–2.5 | Cosmo galaxy smoke |
| dark trail | Trail #000000, LE 0, width 1 → 0, transparency 0.27 → 1, life 0.5 | Cosmo |
| burn mark | white, LE 0, Br 0, transparency 0.75–0.9, life 2, VelPerp size 9–16 | Milio BlackCircles |
| dark grains | black, LE 0, Br 0, size 6, speed 50–120 d8, gravity −8 | Wind and Smoke |
| dark rim ring | black Beam width 70, TextureSpeed −12.5, transparency hard step at 0.16 | Jaxelos Beam97 |
| silhouette | Highlight fill #000000 0, outline #ff0004 / #87bdff 0 | QP2V40 |
| shadow body move | R6 Torso drops 3.4 studs twice in 0.2 s, 0.3 s freeze, 6.5-stud lunge | Shadow Slave (animation only) |

## Rules

- **Dark goes behind, light goes in front**: dark layers at ZOffset −1…−1.1 (or +0.25 behind the bright twin); hot cores at Z +1…+15.
- **Size the dark bigger** than the bright partner (1.2–1.3×) so it frames it like a shadow.
- **Mix ratio**: in Orb 6 of 17 layers are black; in Cosmo every bright impact has a black copy. Aim for 30–50 % dark layers in a dark-element effect, 1 black twin per main burst in other elements.
- Use **negative LE** (−1, Br 20 as a start) for fast streaks and sparks that must stay solid on bright skies; use **black + LE 0** for big soft shapes (holes, halos, smoke).
- **End on black**: colour sequences that end at #000000 / #410000 make the tail die cleanly instead of glowing.
- One purple/blue accent (#6a6cff, #9673ff, #866eff) is the usual partner colour for black in this study.

## Gaps

- Shadow Slave has no particles; it only gives body timing.
- No file here measures how negative LE looks on dark maps; check in Studio before shipping a "dark" effect for night scenes.
