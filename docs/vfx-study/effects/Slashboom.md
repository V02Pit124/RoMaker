# Slashboom

**What it is:** a small projectile slash: a vertical green/gold crescent (two curved beams) flies 75 studs
forward in 0.5 s, then bursts into a ground impact with spikes, sparks, smoke and a light. Element: slash +
energy (green and gold). Skill type: projectile slash. One LocalScript (key E) + EmitModule. 48 ParticleEmitters,
4 Beams, 1 Trail, 1 PointLight.

## Layer table

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| beam (crescent) | `Up` (0,5,2.2) and `Down` (0,−5,2.2) both beam to the centre `1`; each a pair: back W 2.35 transp 0.8 LE 0 **Br 0** (dark), front W 2.25 transp 0 LE 0 Br 10; CurveSize1 +3 / −3, 20 segments, colour #47da4f→#80da44, ZOffset −0.26/−0.25 | 0 | 0.5 + 0.25 | 132896267631926 | two mirrored arcs = a 10-stud "C" crescent; the Br 0 copy is a dark halo |
| trail | ground trail at y −3.6, life 0.5, #5e200b LE 1 Br 10, width 1→0 | 0 | 0.75 | (none) | streak along the floor under the flight |
| smoke (flight) | `Slash/Effects` 4 smoke emitters #d18039, Rate 18, life 0.25–1.35, size 0.56→4 | 0 | 0.75 | 135225004857852, 92487337375861 | warm dust behind the crescent |
| sparks (flight) | `Effects/Specs` 10 emitters, Rate ~15, VelPar, speed 0.5–40, drag 5, green + gold | 0 | 0.75 | 15343221274, 129378836572027, 124005197513236 | flicker sparks while flying |
| flash (start) | `Impact/Start`: `Star33` 18.9 st LE 1 Br 10 life 0.08–0.15, `Slightly glowing` ×3 Br 15, RotSpeed −750 | 0.5 (+0, +0.175, +0.225) | 0.08–0.15 | 17062454806, 14152113700 | spinning star pop on arrival |
| ground | `Impact/Floor`: `Blurred Spec` 0→27 st life 0.1, sparkles 27 st Br 10, `Slightly glowing` 19 st, `Star102` 15 st, `BlackCircles` 12→14 white LE 0 transp 0.76, life 2 | 0.5 + 0.225 | 0.1–2 | 12591789267, 14152113700, 14005262616 | flat ground flash and a lingering mark |
| smoke (impact) | `Floor/Smoke` 4 emitters × 7, speed 5–70, drag 5, spread 180 | 0.5 + 0.225 | 0.25–1.35 | 16867375106, 135225004857852 … | dust ring |
| core impact | `Impact/Impact` 11 emitters: Yellow ×6 / Blue(green) ×2 rings 3→16 st life 0.08–0.15, `Yellow Flare` −2→18 st, `Blurred Spec` 30 st life 1 | 0.5 + 0.27–0.275 | 0.08–1 | 115257157082446, 12385813444, 13736993818 | very short big rings = the hit frame |
| spikes | `Impact/Spikes` 4 emitters (5+8+8+5), VelPar, Squash 0.5, speed 10–80, drag 11, LE 5, Br 2.2–4.4, life 0.1–0.28 | 0.5 + 0.275 | 0.28 | 13997926164, 129378836572027 | radial spikes |
| sparks (impact) | `Impact/Specs` 4 × (5–7), speed 10–110, drag 10, LE 5 Br 12, RotSpeed ±250, life 0.75–1.35 | 0.5 + 0.325 | 1.35 | 13047163430 | lingering spinning bits |
| light | PointLight #347858 Br 7.32 range 9, tweened to 0 over 0.5 s | 0.5 | 0.5 | — | lights the floor at the hit |

## Timing (EmitModule)

- **0 s:** clone at HRP + (0,0.75,0); tween the part 75 studs forward, **0.5 s Linear** (150 studs/s). Rate emitters and the trail run during flight.
- **0.5 s (tween completed):** every emitter gets `task.delay(EmitDelay)` → Emit(EmitCount):
  start flash at +0 / +0.175 / +0.225, floor + smoke at +0.225, impact rings at +0.27–0.275, spikes at +0.275,
  specs at +0.325 s. Peak ≈ **0.775 s**.
- **0.75 s:** all emitters and beams `Enabled = false` (task.delay 0.25 after arrival).
- Light: Brightness 7.32 → 0 over 0.5 s linear. **3 s** after start the clone is destroyed.
- No camera shake, sound or hit-stop. Bloom: Intensity 1, Size 24, Threshold 2.

## Why it is good

- **Silhouette:** a crescent from just 2 beam halves: endpoints ±5 studs, curve ±3, width ~2.3. Cheap (4 beams) and sharp.
- **Value:** the back beam with Brightness 0 renders near-black at 80 % transparency: a free dark outline.
- **Colour:** two-tone green #47da4f + gold #ebb136/#ffb822, warm smoke #d18039; every impact layer exists twice, once per colour.
- **Timing:** impact layers are spread over 0.175–0.325 s after arrival: flash → floor → rings → spikes → specs, a mini sequence.
  Rings live only 0.08–0.15 s; specs linger to 1.35 s.

## Weak or risky

- `EmitCount 0` + `EmitDuration 0.8` on the flight emitters means the module's loop emits 0 particles; they rely on
  `Enabled`/`Rate` instead (works, but the attributes are misleading).
- The light tween uses the outer `info` (0.5 s linear), not its own `Info`; harmless here, a latent bug.
- Particles ≈ 120 burst + ~14 emitters × 15–18/s × 0.75 s ≈ 190 during flight. OK for a skill.
- No hit detection; the crescent always flies 75 studs. Client-only. Uses `workspace.Fx` (must exist).
- LightEmission 5 on spikes and specs is far above the median (0) and will bloom hard.

## Reusable rules

- Beam crescent: two beams from tip attachments (0,±5,2.2) to a centre (0,0,0), CurveSize1 ±3, W 2.25–2.35,
  20 segments; a back copy with Brightness 0, transparency 0.8 for a dark edge.
- Projectile: tween 75 studs in 0.5 s linear, then fire the impact; disable trails 0.25 s after arrival.
- Impact order after arrival: star flash +0 s, ground +0.225 s, rings +0.275 s (life 0.08–0.15), spikes +0.275 s, sparks +0.325 s.
- Radial spikes: VelocityParallel, Squash 0.5, Speed 10–80, Drag 11, life 0.1–0.28, size 4.
- Dual-colour impact: duplicate each ring/spike emitter in both palette colours (here green and gold).

## Library card

- description: "Compact projectile slash: a green-gold beam crescent flies 75 studs in 0.5 s, then a staged ground impact (star flash, rings, spikes, sparks, dust, point light)."
- tags: slash, projectile, crescent, beam, green, gold, impact, cheap, ranged, starter
