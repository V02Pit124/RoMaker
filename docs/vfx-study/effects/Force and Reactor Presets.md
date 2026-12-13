# Force and Reactor Presets

**What it is**: a preset place for a **part-particle / physics plugin** (every object has a Configuration
`PartIcleProperties`; the plugin is not in the file): **Force** emitters (an impulse blast and a vortex) that push
**Reactor** targets (breakable parts that shatter into shards or blocks and then fade, stay or return), plus one
**Driver** preset that recolours/rescales/time-scales a blue electric burst. Element: impact/explosion + wind
(vortex) + lightning (electric burst). Skill type: technique demo (destruction / knockback presets).

Source: `tables/effects/Force and Reactor Presets.md`, `dumps/effects/Force and Reactor Presets.txt`, full attributes
read with the parser (the dump truncates them). 93 Parts (40 in a `Scattered` folder), 9 Configurations, 11
ParticleEmitters, no scripts.

## The presets (what each Configuration says)

| preset | role | key settings |
|---|---|---|
| Part "Part" (top level, LinkMode Follow) | **Force: Impulse** | ActsAs Impulse, Shape Sphere, Strength 50, Range 150, Lift 50, Height 20, Width 20, Angle 60, Spin 1, TravelTime 1, Variation 0.2, Lifetime 2, After **Return**; **Timescale curve 0:1 → 0.123:1.43 → 0.211:0.029 → 0.298:0.014 → 0.414:0.93 → 1:1** |
| Folder/Part #1 | **Force: Impulse** | Sphere, Strength 50, Range 200, Lift 12, Height 45, Spin 3, Pull 0.5, TravelTime 0.5, Pieces 120, After Fade (1 s) |
| Folder/T | **Force: Continuous vortex** | ActsAs Continuous, Shape Vortex, Strength 25, Pull 3, Range 300, Height 100, Spin 4, Turbulence 1, Lifetime 3, After "Reactor's" |
| Baseplate | **Reactor** | Break Shards, ShardPattern Cracks, Pieces 100, Gravity 400, Bounciness 0.1, Friction 0.5–0.7, Hold 800, TumbleSpeed 90–360, After Fade (delay 1, 1.5 s) |
| Folder/Part #2 | **Reactor** | Break **Blocks**, PieceSize 3, Collapse, Gravity 196.2, Bounciness 0.3–0.5, After Stay (2 s) |
| Folder/Part #3 | **Reactor** | Break Shards, ShardPattern Even, PieceSize 15, Pieces 150, After **Return** after 6 s |
| Folder/Part #5 + `Scattered` (40 parts) | **Reactor** | Break None (whole parts fly), ScatterCount 40, box, size 0.8–1.2, spacing 1, upright, MaxAirTime 15 |
| last Part | **Reactor** | Shards Cracks, Pieces 100, Hold 1000 |
| Folder/Part #4 | **Driver** on a blue burst | ColorMode Recolor, DriveColor full rainbow sweep (red→yellow→green→cyan), DriveBrightness 3.25 → 0.97 → 0.57, DriveScale 1 → 3.1 → 1.2 → 0.1 → 2.8 → 0.3 → 1.5 → 0 → 2.5 → 0.9 → 1, **DriveTimescale 1 → 1.62 (0.09) → 0.97 → 0.005 (0.25) → 0 (0.36) → 1.04 (0.375) → 1.73 (0.46) → 1**, DriveScaleSkip "Mesh,Beam,Trail", Lifetime 1 |

The meaning of `Hold`, `Pull`, `Lift`, `SizeResponse` is inferred from the names; unclear without the plugin.

## Layer table (the one particle preset: blue electric burst on Folder/Part #4)

| layer | what | start s | dur s | texture | why |
|---|---|---|---|---|---|
| ground/shockwave | 2× "W", EmitCount 4, size 0 → 10 over life 0.1, white, transp 1 → 0.27 → 0.84 → 1, Br 0.3, VelPerp | 0 | 0.1 | 426653646, 78451246308177 | wind rings at the moment of release |
| lightning | 4 arc emitters, Rate 20/20/5/5 for 0.8 s, **life 0.1**, size 0 → 3.5 → 0.8 → 3.1 → 1.1 → 0 (flicker inside one life), #45bfff / #1c6eff, Br 12, one LE −4 | 0.4 | 0.8 | 483124183, 6479341134, 9573351641, 9841260358 | crackle; the size wobble makes each 0.1 s spark flicker twice |
| glow | arc, Rate 5, LE 1, ZOffset 1 | 0.4 | 2 | 10365553480 | soft halo |
| sparks | Rate 35, VelPerp, RotSpeed **2555 °/s**, size 5 → 1.3 → 0, 4x4 sheet | 0.4 | 2 | 13580357521 | spinning spark stars |
| core | 2 × size 7, transp 1 → 0.17 → 1, 4x4 sheet, Rate 12 / 4, one squash 0.09 → −1.3 | 0.4 | 2 | 71933679055307, 136977096681935 | electric core blob |
| flash | Rate 5, life 0.05–0.1, size 6 → 1.1 → 9.7, LE 1 | 0.4 | 2 | 120932177605718 | strobe pops |

## Timing

- Driver burst: 0 s wind rings (4, 0.1 s); 0.4 s electric layers start, 0.8 s of crackle, 2 s of halo/sparks.
  The DriveTimescale freezes the particles from 0.25 s to 0.36 s of each 1 s life (≈ 0.11 s), then plays them at
  1.73× — a built-in **hit-stop then rush**.
- Impulse Force (top Part): over its 2 s life the Timescale runs 1.43× until 0.25 s, drops to 0.03–0.01 from
  0.42 s to 0.6 s (debris nearly frozen ≈ 0.2 s), returns to 0.93× by 0.83 s. Debris returns home afterwards.
- No camera shake, sounds or lights in the file.

## Why it is good

- **Impact frame in physics**: the Timescale curves freeze flying debris for 0.1–0.2 s right after the burst,
  the same idea as animation hit-stop, applied to the world. Then it rushes (1.4–1.7×) to catch up.
- **Silhouette**: Shards with a Cracks pattern break along crack lines (reads as stone); Blocks read as bricks.
- **Value**: the electric burst mixes LE 1 glows with one LE −4 layer for a dark crackle core.
- **Reset**: "After Return" rebuilds the target (6 s) — good for a reusable dummy/arena.

## Weak or risky

- Unusable without the plugin's runtime (no code in the file); the attribute meanings are partly guessed.
- Physics cost: 100–150 unanchored pieces per Reactor, MaxPieces 800, 40 scattered targets; Gravity 400 (2× normal).
  In a real game that is the biggest lag risk in this group. Cap at ~30 pieces, anchor or delete after 2 s.
- Range 150–300 studs for a Force is huge (whole map); a skill needs 10–30.
- Server/client: breaking parts must be done on the client for visuals, or replicate 100+ parts.
- Hardcoded texture ids.

## Reusable rules

- Debris hit-stop: Timescale 1.4× for the first 0.25 s, ~0.02× from 0.4 to 0.6 s, back to 1× by 0.8 s.
- Particle hit-stop: TimeScale ~0 for 0.1 s, then 1.7× for 0.1 s, then 1× (DriveTimescale shape).
- Electric crackle: life 0.1, Rate 20, size wobble 0 → 3.5 → 0.8 → 3 → 1 → 0, Br 12, one copy with LE −4.
- Release wind: 4 white rings, size 0 → 10 in 0.1 s, transparency 1 → 0.27 → 1, Brightness 0.3, VelPerp.
- Breakables: Shards (Cracks) for stone, Blocks size 3 for walls; Bounciness 0.1–0.5, Friction 0.5–0.7,
  tumble 90–360 °/s, fade after 1 s over 1.5 s.
- Knockback impulse: Strength 50, Lift 12–50, cone Angle 60°, travel 0.5–1 s.

## Library card

- description: "Preset place for a part-physics plugin: impulse and vortex Force emitters, Reactor targets that shatter into shards or blocks and fade or rebuild, and a blue electric burst whose particles freeze for 0.1 s then rush at 1.7×."
- tags: physics, destruction, debris, shards, knockback, vortex, hit-stop, electric, presets, technique
