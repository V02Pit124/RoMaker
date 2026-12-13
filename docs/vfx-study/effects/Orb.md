# Orb

**What it is**: a looping purple-and-black vortex orb on one attachment (spirals, rings, a floor ripple). Element: dark/shadow + buff/aura (portal-like). Skill type: technique demo (idle loop; usable as a held charge, portal or pickup).

Source: `tables/effects/Orb.md`, `dumps/effects/Orb.txt`. 17 emitters, all `Enabled=true`, `EmitCount 0` (rate-driven, no script), all LockedToPart, all Speed ≈ 0.

## Layer table

| layer | what it is | rate × life | texture id | why |
|---|---|---|---|---|
| core (dark) | "inner circle fill" 4x4 flipbook, **black**, LE 0 Br 10, size 6, ω ±20, Z −1.1 | 4 × 0.75 | 17831120172 | black disc behind everything = the hole of the vortex |
| core pulse | "inner circle pulse", black, size 0.59 → 2.08 → 0.61 | 4 × 0.5 | 17831662926 | heartbeat in the centre |
| glow | inner ray (ω ±10) + inner circle purple, #9673ff, LE 1 Br 4.7–10, size 4.4 | 2 × 1 | 17809899487, 17085742609 | bright rim right at the centre |
| spirals (dark) | spiral texture + spiral bottom (rot 180), 8x8 flipbook, black, LE 0 Br 10, size 9.6 | 2 × 1 | 13871373844 | two black spirals turning against each other |
| mask | 8x8 flipbook, #6a6cff, LE 1, transparency 0.74 at peak | 2 × 1 | 13842691999 | breaks up the spirals |
| inner texture | 8x8 flipbook, Squash −0.1, size 9.2 | 4 × 0.75 | 13874342455 | swirling energy |
| outer rings | 3 "outer circle" (LE 0.1/0 with Br 25 and **150**, sizes 8.6–16.4, Z 0.33 to −1) + outer fall 4x4 | 2–4 × 0.5–1 | 17831909344, 14187421660, 17634836062, 138562836001857 | the visible rim, layered depth |
| blur | 2 Basic Blurry Spec (purple LE 1 Br 0.3 size 15.6; black LE 0.5 Br 10 size 19.5), Z −1.05/−1.1 | 2 × 1 | 77024587778878 | soft halo; the black one darkens the background around the orb |
| blur black | Blur black, size 8.8 | 2 × 1 | 17252866581 | inner shadow |
| floor | floor ripple (LE **−0.2** Br 0.04) + floor circle 1 (size 8.6 → 14.6, LE 1 Br 4.1), speed 0.19–0.3 | 2–4 × 1 | 13736910148, 99465225408595 | ground ring that keeps expanding |

## Timing

- No script: everything loops. Each emitter keeps exactly **rate × lifetime = 2** live particles (2/s × 1 s, or 4/s × 0.5 s), except "inner circle fill" and "inner texture" (4 × 0.75 = 3).
- Most transparency curves are 1 → 0 (at 0.5) → 1: each particle fades in and out, and its twin is half a life behind, so the loop has no visible pop.
- OneShot flipbooks play the sheet once over each particle life (the 1 fps value is ignored in OneShot mode).

## Why it is good

- **Value**: 6 of 17 layers are black (LE 0) and sit behind the purple at negative ZOffset. That is why it reads as a hole, not a light bulb.
- **Contrast trick**: "outer circle" with LE 0 and Brightness 150 → a very bright but solid (not additive) rim.
- **Counter-rotation**: spiral and spiral bottom are the same texture rotated 180°, giving a second spiral for free.
- **Seamless loop**: the rate × life = 2 rule with a 1 → 0 → 1 transparency curve.
- **Cheap**: about 40 particles alive at once, no motion, no script.

## Weak or risky

- LockedToPart: if the part moves fast the rings slide with it; fine for a held orb.
- Brightness 150 on one emitter may bloom hard with strong Bloom settings.
- Floor layers are FacingCamera Box (not flat) — they are a "floor" only from the default view.
- 14 third-party texture ids.

## Reusable rules

- Seamless loop: Rate × Lifetime = 2, transparency 1 → 0 → 1 (peak at 0.5), OneShot flipbook (plays once per particle).
- Dark vortex: black flipbook, LE 0, Br 10, ZOffset −1.1, size 60–70 % of the bright rim.
- Solid bright rim: LE 0–0.1 with Br 25–150 instead of LE 1.
- Counter-spiral: duplicate the spiral emitter with Rotation 180.
- Halo pair: purple blur LE 1 Br 0.3 size 15 + black blur LE 0.5 Br 10 size 19.5, both Z ≈ −1.1.

## Library card

- description: "Looping purple-and-black vortex orb: counter-rotating black spirals, a bright rim and an expanding floor ripple, seamless via rate × lifetime = 2 (no script)."
- tags: orb, vortex, portal, dark, purple, loop, aura, idle, cheap
