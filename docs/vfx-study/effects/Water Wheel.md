# Water Wheel

**What it is:** a looping water "wheel" slash showcase (a Breath-of-Water style vertical wheel): stacked water
slash sprites at the wheel centre, a curved water stream beam from top to bottom, splashes, wind rings and
smoke, all emitting by Rate for 3 s. Element: water. Skill type: technique demo (vertical wheel slash).
54 ParticleEmitters, 4 Beams (each with a 10-frame Decal flipbook folder), no script.

## Layer table

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| core (wheel) | `Wheel` attachment: 6 slash sprites (`Shaded Slash 24/26/2`, `New175`, `Wavy Water Circle`, `Wide Dark Slash`), size 5→7…9, life 0.3, Rate 4 each, VelPerp, LE 0–1, Br 15 | 0 | 3 | 104528372666221, 94861951141388, 125635154866742, 104673447334638 | the turning wheel shape |
| beam (stream) | 4 beams `Beam0` (0,8.1,−0.1) → `Beam1` (0.4,−6.2,−3.9), CurveSize0 10 / CurveSize1 −4, 20 segments, TextureSpeed 4: `Stylized Water` W 4 Br 2, `beamd` #508dff W 6 Br 10, `Low Res Water` W 2 Br 15, `Full water` **black** W 2 transparency 0.5 | 0 | 3.3 | 10302438478, 94971612927662, 102335728934763, 121895513135656 | the 14-stud water arc of the wheel; the black beam gives a dark core line |
| beam flipbook | each beam has a `BeamFlipbooks` folder of 10 Decals | — | — | e.g. 87044130250256, 93103128851951 | frames for a texture-swap player (not included) |
| wind | `Wind Impact` 3 rings 0→8 st life 0.1–0.3 Rate 35; `Wind` 2 rings 0→13 st (one black #000000, Z −2) | 0 | 3 | 107577948223334, 12318427672, 18838828771 | air rings around the wheel; the black copy backs the white one |
| impact | `Impact` 14 emitters, Rate 25–65: `OffCentered Spec 52` speed 45–85, `Impact65`/`Upwards impact 4` VelPar speed 25–120 with Squash 0→2, `Dusty Impact`, `Full short impact` #091e44, `Unique Halftone` black | 0 | 3 | 81313628452707, 105419993483062, 10198439352, 90298116431338 | splash and hit spray at the base |
| sparks/droplets | `BeamStartParticles` 7 + `Part` ×2 (16): drops speed 35–85, Drag 10–15, Acc (0,−30…−80,0), VelPar, life 0.1–0.4, Rate 10–45 | 0 | 3 | 107077136569646, 17226835952, 13047163430, 87906081372358 | water droplets falling off the stream |
| smoke | `Smoke` 4 emitters: `Dark Grey Smoke 2` #081532 64 fps flipbook, `Smoke Debris` speed 45–85 | 0 | 3 | 11627083142, 86109448692591, 111491287754180 | mist |
| ground | `white outline shard` 6 st + `Dark Ground Crack` 3 st, life 5, colour #ffbfa9→#ff7c54→#081232 | 0 | 5 | 96899304974965, 13784241004 | lingering ground mark |

## Timing

- No script. Every emitter has `EmitDuration 3` and a Rate (4–65 /s); beams have `EffectDuration 3.3`. It is a
  3-second looping showcase, built with a curve-editor plugin (`Size_Curve`, `Transparency_Curve` attributes).
- No impact frame, camera, sound or hit-stop. The beam flipbook needs a player that is not in the file.

## Why it is good

- **Colour ramp (used on most layers):** 0 #ffffff → 0.1 #6ba4ff → 0.218 #558bff → 0.358 #3a6aee → 1 #081232.
  White birth, saturated blue for the middle, deep navy death: perfect hot-to-dark water.
- **Value:** black/navy layers (`Full water` beam #000000 at 0.5 transparency, `Wind Crescent` #000000,
  `Unique Halftone` #000000, `Full short impact` #091e44) sit next to white Br 15 layers.
- **Silhouette:** a single strongly curved beam (CurveSize 10 / −4 over 14 studs) draws the whole wheel arc cheaply.
- **Motion:** TextureSpeed 4 on the beams makes the stream flow; Squash 0→2 on VelPar sprites stretches the splash.

## Weak or risky

- Total Rate ≈ 1490 particles/s for 3 s (≈ 4500 spawned, ≈ 370 alive). As a looped idle this is heavy.
- The Brightness 15 + LE 0 combination on many layers relies on Bloom; without it they look flat.
- Two 10-frame beam flipbooks (40 decals in total) need a custom player and preloading.
- No trigger script: to use it as a skill you must convert Rate to EmitCount bursts and add timing.

## Reusable rules

- Water ramp: #ffffff (0) → #6ba4ff (0.1) → #558bff (0.22) → #3a6aee (0.36) → #081232 (1), Brightness 10–15.
- Wheel arc beam: CurveSize0 10, CurveSize1 −4 between points 14 studs apart, 20 segments, TextureSpeed 4; add a
  black copy W 2 transparency 0.5 for the core line.
- Wheel body: 4–6 slash sprites at one point, VelPerp, size 5→8, life 0.3, mixed LE 0 / 0.5 / 1.
- Water drops: VelPar, Speed 35–85, Drag 10, Acc (0,−30…−80,0), life 0.2–0.4, size ≤ 1.
- For every white ring add a black ring of the same size at ZOffset −2.

## Library card

- description: "Looping water wheel showcase: stacked water slash sprites, a curved flowing beam arc with a black core line, splashes, droplets and mist, all with a white-to-navy ramp."
- tags: water, wheel, slash, beam, loop, showcase, breathing-style, blue, splash, technique
