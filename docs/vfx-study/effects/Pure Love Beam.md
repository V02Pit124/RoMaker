# Pure Love Beam

## 1. What it is
Element: **beam** (cursed or "love" energy, magenta on black). Skill type: **ultimate**, a 3 s charge followed by a 3 s
channelled giant beam and a 1 s dissipate. This is a fan recreation of an anime beam (Yuta's "Pure Love" beam). It is
built from VFX Forge style Start/End mesh tweens (`EffectDuration`, `Part_Transparency_*`, `Width0_End`…) and timed with a
Moon Animator 2 marker track.

## 2. Layer table
| layer | what it is | start s | duration s | texture / mesh | why it is there |
|---|---|---|---|---|---|
| charge core ×3 | Charge/Main Disc emitters: 0→6.25 (#ac59ff, LE −2 Br 15), 10-stud flashes life 0.05–0.2 (LE 1 and LE −2), orbiting bits life 0.6–1.2 | 0 | 3 | 77001323190674, 17061859571, 17005486894, 82555475355022 | the gathering ball in the hand |
| charge glow ×3 | Loop flipbooks size 7–9, transparency 1→0.52→1, one LE −4 Br 0 and two LE 1 Br 15 | 0 | 3 (life 0.5) | 86784509554212, 136054551831239, 93643824296215 | a pulsing magenta aura |
| charge sparks ×4 | 0.2–0.3 s pops: black #000000 2.5, #c728d5 LE −5 Br 50, LE −12 Br 50 spinning, LE 0 Br 100 loop | 0 | 3 | 11037482493, 14635196973, 131715477139301, 16511298384 | crackle with extreme saturation |
| ground/shockwave | ChargeFloorAround: 2 neon mesh rings (126799710820004 6→27 studs, 102470267627424 6→13), transparency 0.93→1, 0.6–1.2 s, re-emitted for 3 s; "beams" Model of curved Beams width 3–4, rot 5 | 0 | 3 | 13189665112, 101535472799928, 132896267631926 | a floor ring pulsing under the caster |
| screen | ScreenEffect part 1.5 studs in front of the camera: speed lines (white + #de23ff Br 50), squash 0→3, life 0.05–0.1; flipbook splash 17510992903 at size 0.6 | 3.32 | about 0.3 | 140022812011597, 17510992903 | screen-space burst on fire |
| camera | CameraShake: Amplitude 2, Frequency 0.1, EmitDuration 0.5, FadeOut 0.5, Sustain 0, PositionInfluence 0.5, RotationInfluence 0.1 | 3.32 | 1.0 | — | the kick on release |
| beam outer (dark) | YutaBeam/OutSide neon #111111 cylinder 12.7×12.7×84 → 13.5×13.5×89 | 3.33 | 2.5 | mesh 14903227802 | a **black sleeve** around the beam |
| beam inner | YutaBeam/Inside neon #ff66cc cylinder 10.2×10.2×80 → 10.9×10.9×85 | 3.33 | 2.5 | mesh 14903227801 | the hot pink core |
| beam ribbons ×16 | F1–F4 pairs: width 10→15, curve ±9, 200 segments, TextureSpeed 5, transparency 1→0 (0.2)→0 (0.5)→1. White LE 0 Br 0 under #de23ff Br 50 | 3.33 | 3 | 15939596990, 11938379208 | spiralling energy strands |
| front flare ×2 | Front F1/F2 beams, width 1→50, TextureSpeed 6 | 3.33 | 3 | 14029063178 | a cone opening at the muzzle |
| streaks | OutSide/Start Disc VelPar, speed 200, size 0→4.35→0, squash 0→−3, life 0.1–0.2: LE −3 Br 50 and LE 1 Br 15 | 3.33 | 2.8 | 14004161351 | fast lines racing along the beam |
| chunks | size 0→10 (peak at 0.28), speed 50, accel Y −50, LE 0 Br 50 | 3.33 | 2.5 | 97051019398375 | energy chunks spilling off |
| inner flicker ×2 | Inside cylinder shape, speed 100, size 20, life 0.05–0.1 (LE 1 Br 15 and LE −2 Br 15) | 3.33 | 3 | 126275989641021, 17005486894 | flicker inside the core |
| mesh (outline) | BlackOutline #111111, 12×0.03×11 → 25×79×23, 0.6 s, rot 5, re-emitted for 3 s | 3.33 | 3 | mesh 71849885439764 | a dark swirling hull |
| distortion/wind | Wind1 white 0.27 → 18×87, transparency 0.95→1, 0.6 s | 3.33 | 3 | mesh 87549972372846 | a pale wind tube |
| ground/shockwave | RingWind 0.98 → 29×7×29, 0.3 s, Rate 5/s | 3.33 | 3 | mesh 750305703 | rings pulsing at the source |
| dissipate | YutaBeamDissipate: cylinders shrink to 0.02/0.07 thick, beam widths and curves → 0 | 6.33 | 1 | same meshes | the beam thins out instead of popping off |

## 3. Timing (Moon 2 at 60 fps, 420 frames, looped = 7 s)
- **f0 (0.00 s)**: charge (Main + ChargeFloorAround) for 3.0 s.
- **f199 (3.32 s)**: ScreenEffect + CameraShake (Amplitude 2, 0.5 s with a 0.5 s fade).
- **f200 (3.33 s)**: beam fires. The meshes tween over 2.5 s and the ribbons sustain for 3 s.
- **6.33 s**: dissipate (EmitDelay 3), 1 s. It ends at 7.33 s, which is past the 7.0 s loop length.
- The charge stops emitting at 3.0 s and the beam fires at 3.33 s. That **0.33 s hold** is covered by charge particles
  with 0.6–1.2 s life, so there is a tension pause instead of a hole.
- Peak frame: 3.33–3.45 s (screen lines life 0.05–0.1, shake rising, front flare opening). No sound in the file.

## 4. Why it is good
- **Value**: a black #111111 sleeve and black outline hull wrapped around a #ff66cc core is the strongest possible contrast.
  The beam reads as a solid tube even against a bright sky.
- **Negative LightEmission**: 7 of 23 emitters use LE −2 … −12 with Br 15–50. Magenta stays saturated and dense instead of
  blowing out to white. The positive LE 1 twins add the glow on top.
- **Ribbon layering**: every strand is a pair, a white Br 0 base plus a #de23ff Br 50 copy. That gives a pale edge with a
  coloured glow, and TextureSpeed 5 with curve ±9 makes it spiral.
- **Timing**: 3 s build → 0.33 s hold → instant fire with shake and screen lines → 3 s sustain → 1 s thinning. Classic
  anticipation, release and follow-through.
- **Silhouette**: an 84–89 stud cylinder, a cone (width 1→50) at the muzzle and 29-stud ground rings.

## 5. Weak or risky
- Rate-based load: roughly 500 spawns/s while channelling (rates 5–50 across 23 emitters) for 3–6 s.
- 20 Beams × 200 segments. Front flare width 50. Meshes 84–89 studs long.
- It needs the Forge/Moon runtime (`shared.vfx.emit`, `EffectDuration` mesh tweens). There is no plain-Roblox fallback.
- The dissipate overruns the Moon loop (7.33 s > 7.0 s).
- The name refers to anime IP, so rename it before shipping.
- The mesh ids (14903227801/2, 71849885439764, 87549972372846) may need re-upload.

## 6. Reusable rules
- **Dark sleeve beam**: an inner neon cylinder in the element colour (10 studs wide) inside a slightly wider (12.7) #111111
  neon cylinder. Tween both 5–7 % longer over 2.5 s.
- **Saturated energy**: an LE −2 … −5 copy with Br 15–50 next to an LE 1 Br 15 copy of the same texture.
- **Spiral strands**: Beam width 10→15, CurveSize ±9, Segments 200, TextureSpeed 5, transparency 1→0 at 20 %→0 at 50 %→1.
  Use pairs: a white Br 0 base plus a coloured Br 50 copy.
- **Release beat**: hold 0.3 s after the charge stops, then on the same frame fire camera shake (Amplitude 2, 0.5 s +
  0.5 s fade), screen speed lines (life 0.05–0.1, squash 0→3) and the beam.
- **Dissipate**: tween thickness to 0.02 and beam width and curve to 0 over 1 s, keeping the length.
- **Beam streaks**: VelPar, speed 200, size 0→4.35→0, squash 0→−3, life 0.1–0.2.

## 7. Library card
- description: "Ultimate magenta beam: a 3 s pulsing charge with floor rings, a 0.33 s hold, then an 85-stud pink core inside a black neon sleeve with spiralling ribbon beams, speed streaks, camera shake and a 1 s thinning dissipate."
- tags: beam, ultimate, charge, magenta, black-outline, negative-lightemission, camera-shake, mesh-tween, moon-animator, channel
