# Blue Slash

**What it is:** a ranged blue/violet slash: a crescent at the player, a "slice" wave that flies 50 studs, an
impact 15 studs ahead, then a flower-shaped explosion 60 studs away 0.8 s later. Element: slash + energy
(blue/purple/pink, chromatic). Skill type: projectile slash with delayed AoE. Uses a full Forge VFX
`EmitModule` (beam, bezier, camera_shake, mesh, particle, screen, shockwave modules). Played from a LocalScript on key E.
The script uses only `HumanoidRootPart`, so it works on R6 (the demo rig is R15).

## Layer table (ReplicatedStorage `VFX`, what the script clones)

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| core crescent | `slash`: `Shaded Slash 43` black→#28007d→#5500ff 15 st LE 0; `Slash18` dark #1f3f55 Z −2; `Slash28` #1a3088→#9335ff LE 1; `Slash9` #2530ff; `Slash31` #b879ff Br 10; `Smokey Slash 1` 22.5 st Br 10; `Water Slash 31`; all VelPerp, life 0.2–0.4 | 0 | 0.4 | 136470222168949, 17069553571, 99925185052573, 115519129367487 | 6–8 crescent sprites 13.5–22.5 studs; dark ones at negative ZOffset behind bright ones |
| flash | `slash glow` #ff33d3 13.5 st LE 1 Br 10, **life 0.05** | 0 | 0.05 | 135532382482100 | 3-frame pink pop |
| wind | `Wind5`, `Wind56`, `wind` (4: `Wind7` 10.5→24, chromatic lens flare) | 0 | 0.2–0.8 | 102374151967894, 115178122155246 | arcs and air around the cut |
| sparks | `slash` specs: `OffCentered Spec 17` ×30, `Spec38` ×15 (VelPar, Squash 0→2), `Spec7` ×15, butterflies ×10, speed 15–112, Drag 5–7 | 0 | 0.2–2 | 13887114225, 16879836402, 16879578139 | violet sparkle spray, 85 particles |
| projectile | `slice` part tweened 50 studs, 1 s Cubic Out; `Crescent19` ×2 (11.5 / 10→13.7 st, LockedToPart, EmitDuration 0.5); specs and smoke with EmitDuration 0.5 | 0 | 1 | 17388367693, 17388365582 | the flying crescent and its sparkle wake |
| beam | `slice` 27 beams: `middle`/`side` straight W 8.3–12.5, `BeamFilled wind`/`Slight shards`/`New44` #0051ff LE 1 Br 30; back `Chromatic Thick` + `Clipping outlines` dark #161c43→#0f0036; `glitch` chromatic W 0→6.2; `Distort` W 2→20 curve 10 | 0 | 0.7–1.2 | 12842713075, 14050986957, 86715939870009 | streak body of the slice; dark outline beams behind the blue |
| impact | `impact` at +15 studs: rings, flares, `light ray`, `Noise Shard Impact` (#ff0000→#6b26ff→#be73ff LE 1 Br 20), smoke | 0 | 0.05–0.7 | 87617291266023, 127261152401550 | hit read close to the player |
| pre-flash | `PreExplosion` at +60: lens circle 40 st, `Star149` 0→20 Br 10, flare 30 st | 0.5 | 0.3–0.4 | 122583135220918, 13908198788 | warning flash before the boom |
| explosion | `explosion` at +60: lens circle 60 st life 1, `circleFlipbook2`, `Wavy Chromatic Circle Smoke` 0→60, `Flower Shockwave` 30, `light ray` ×20, specs ×15–50 speed 100–250, dark smoke `Low res gray smoke` / `Fading Smoke Hole` ×20; ZOffset 20–35 | 0.8 | 0.05–2 | 77629463247168, 79338909305152, 87617291266023 | big chromatic flower burst |
| trail | 3 bezier `beambezier` trails, 10 paths from a sphere, mirrored, duration 0.5–2 s, ramp #ff2e31→#ff5eec→#2e4dff | 0.8 | 0.5–2 | 13315699616, 14050906710 | curling ribbons out of the explosion |
| screen | FOV, Blur, ColorCorrection tweens (see timing) | 0 | 2.1 | — | camera punch |
| sound | `charge`, `Slash` (vol 2) at 0 s; `explosion` (vol 10) at 0.8 s | 0 / 0.8 | — | 139481660862096, 88967797911082, 82337225796108 | audio hits on the two beats |

## Timing (from the LocalScript)

- **0 s:** face the mouse, clone + emit `slash`, `slice` (tween 50 studs, 1 s Cubic Out), `impact` at +15 studs; play charge + Slash sounds.
- **0 → 0.1 s:** FOV 70→60 (linear), Blur 0→7, ColorCorrection Brightness 0.1, Contrast 0.1, Tint (247,231,255).
- **0.1 → 0.6 s:** back to FOV 70, Blur 0, CC 0 (Quad Out 0.5 s).
- **0.5 s:** emit `PreExplosion` at +60 studs.
- **0.6 → 0.9 s:** second punch: FOV 65, Blur 10, CC Brightness 0.2, Contrast 0.5, Tint (255,223,246) (linear 0.3 s).
- **0.8 s:** emit `explosion` at +60 studs, explosion sound (volume 10). Peak frame ≈ 0.8–0.85 s.
- **0.9 → 2.1 s:** everything back over 1.2 s Circular Out. All parts destroyed at 1.8 s (Debris 1 s after the 0.8 s wait).
- Camera shake: `RayValue` `slashshake` and `explosionshake` exist but have **no attributes in the dump**, so the
  module defaults would apply (Amplitude 2.5, Frequency 0.2, FadeIn 0.3, Sustain 1, FadeOut 2, Falloff 30). Unclear
  whether they are tagged and fire.
- All EmitDelay = 0; beams EffectDuration 0.7 / 1.2 s. Bloom: Intensity 1, Size 24, Threshold 2.

## Why it is good

- **Silhouette:** big crescent sprites (13.5–22.5 studs) plus straight 8–12.5 stud beams moving 50 studs give a
  clean, long read; the explosion is a round "flower" (circles 30–60 studs) so the two beats differ in shape.
- **Value:** each bright blue layer has a dark partner: `Shaded Slash 43` black→indigo LE 0, `Slash18` #1f3f55 at
  Z −2, `Clipping outlines` beams #161c43→#0f0036 behind the LE 1 Br 30 beams, dark smoke in the explosion.
- **Colour:** blue #0051ff / violet #5500ff core with pink accents (#ff33d3, #ff4af0) and chromatic red→blue
  ramps; one hue family plus one accent.
- **Timing:** two clear beats, 0 s and 0.8 s, each with its own camera punch and sound; 0.05 s flashes; the
  pre-flash at 0.5 s telegraphs the boom.
- **Camera:** FOV 70→60 in 0.1 s is a strong, cheap punch; blur + tint sells it without shake.

## Weak or risky

- ~550 particles per cast (slash 138 + slice 101 + impact 78 + explosion 227 + pre 4), plus EmitDuration 0.5 loops
  on the slice, 27 beams and 3 bezier trails.
- Sizes up to 60 studs and ZOffset 35 on the explosion: it renders through walls and characters.
- The script creates and parents Blur/ColorCorrection on every press with no cooldown; spamming E stacks effects.
- Uses `spawn` and `wait` (deprecated), `player:GetMouse()`; client-only, no server replication.
- Explosion sound volume 10 is very loud. ~100 hardcoded asset ids.

## Reusable rules

- Camera punch for a cast: FOV −10 in 0.1 s linear, back in 0.5 s Quad Out; Blur 7; CC Brightness 0.1, Contrast 0.1.
- For the second (bigger) beat: FOV −5, Blur 10, Contrast 0.5 for 0.3 s, then 1.2 s Circular Out.
- Delayed AoE: pre-flash at T−0.3 s (here 0.5 s), boom at 0.8 s, both at the same 60-stud point.
- Projectile slice: tween 50 studs over 1 s Cubic Out; emit sparkle with EmitDuration 0.5 so the wake trails behind.
- Pair every additive beam (LE 1, Br 30) with a dark beam (LE 0, #0f0036–#161c43) at the same width behind it.
- One-frame flash: a crescent copy with life 0.05, LE 1, Br 10, in the accent colour.

## Library card

- description: "Blue-violet projectile slash: a crescent at the player, a 50-stud flying slice with beam wake, then a chromatic flower explosion 60 studs away at 0.8 s, with FOV/blur/colour punches and sounds."
- tags: slash, projectile, energy, blue, purple, explosion, chromatic, camera-punch, forge, ranged
