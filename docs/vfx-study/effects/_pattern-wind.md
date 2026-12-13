# Pattern: wind (rings, gusts, dust)

From group D (Wind and Smoke, Jaxelos Explosion ShootBurst/Wind + BeamWind, Jaxelos Cosmo, Red Cube slash wind) plus cross-table numbers. Cross-table rows = every ParticleEmitter in `tables/**` whose name matches wind|crescent|blast|gust|swirl: **284 emitters in 21 files** (Artemis Arrow Rain, Blue Slash, Clorinde Skill, Double Fire Slash, Fancy Slash, Flame Spell, Hanami Lotus Swarm, Jaxelos Cosmo, Jaxelos Explosion, Lotus Slash, Phoenix Flames, Raiden Showcase, Red Cube, Shape and Value Practice, Skill Kit Day 2/3/4, Sol Badguy, Star Struck, Water Wheel, Wind and Smoke).

## Cross-table ranges (p10 · median · p90)

| property | wind sprites |
|---|---|
| lifetime max (s) | 0.2 · **0.6** · 1.5 |
| peak size (studs) | 2.1 · **12.8** · 29.4 |
| start size | 0 · 0 · 5.9 (no negative starts) |
| transparency at birth | 0 · **0.5** · 1 |
| LightEmission | 0 · 0.7 · 1 (22 emitters use LE < 0) |
| Brightness | 0.2 · **1** · 10 |
| speed max | 0 · **0** · 20 |
| drag (when > 0) | 2 · 3.3 · 7.6 |
| EmitCount | 1 · 2 · 4 |
| orientation | **VelPerp 218**, VelPar 31 (of 249 oriented) |
| Squash (21 use it) | −0.6 · 0.35 · 2 |

Reading: wind is a **flat, almost static ring** (VelPerp, speed ≈ 0) that grows fast and fades. It is half-transparent from birth (median 0.5) and only mildly lit (Br ≈ 1).

## Recipe

| layer | numbers | from |
|---|---|---|
| pressure ring (big) | 2–3 "Transparenct Blast" textures, VelPerp, size 0 → 35, growth curve 0 → 58 % in the first 10 % of life, transparency 0.8 → 1, life 1–1.5, LE 1 Br 3.75, grey #878787 → #383838, ω ±2 | Wind and Smoke |
| swirl rings (mid) | Wind5/Wind24/Wind44/Drawn Crescent, VelPerp, SpreadAngle 1.5 (or 360 for random tilt), size 0 → 25 (7 → 32 for the tilted set), transparency 0.45/0.55/0.85 → 1.1–1.5, life 0.5–1.5, LE 1 Br 0.5–0.94, ω ±15–20 | Wind and Smoke |
| launch wind (small) | 8 wind/crescent textures #676767, VelPerp, SpreadAngle 3, size 0 → 9.4, transparency 0 → 1 (quadratic), life 0.8–1.25, LE 1 Br 0.31 | Jaxelos ShootBurst/Wind |
| slash wind (dark) | Wind1 ×5, VelPerp, size 5 → 7, LE **−2 / −5**, Br 10, life 0.3–0.9, colour #ff5331 → #4f0909 | Red Cube slash |
| dust | smoke speed 50–120 Drag 8, gravity −10, life 1–1.5; floor ring SpreadAngle (0, 360) VelPerp Squash 0.35; black grains LE 0 Br 0 | Wind and Smoke |
| fog beam (suction) | Beam "Wavey fog" Width 300 → 20, TextureSpeed −2, LE 0.7, Br 0.13, grey #959595 | Jaxelos BeamWind |
| wind mesh | Neon/SmoothPlastic ring mesh 130–210 studs, transparency 0.8 | Jaxelos Wind1/Wind2 |

## Rules

- Wind is **value, not colour**: greys #383838–#878787, Brightness 0.3–3.75. Tint toward the element only slightly.
- **Grow fast, fade slow**: size reaches ~60–70 % in the first 10–20 % of life, transparency goes up roughly quadratically.
- **Stack 3 sizes** of ring (≈9, ≈25, ≈35 studs) with different textures; rotate each with small RotSpeed (±2 to ±20).
- Use VelPerp + SpreadAngle 0–3 for rings that face the direction of the move; SpreadAngle 360 for chaotic tilted rings.
- On fire or bright backgrounds, add one negative-LE wind copy (LE −2 to −5, Br 10) so the gust stays visible.
- Pair a wind burst with dust at the floor when the move touches the ground.

## Gaps

- No file in group D times wind against an animation (all EmitDelay 0 or absent); for a dash, fire the rings at the push-off frame and again on landing.
