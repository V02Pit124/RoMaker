# Ultimate Quest Extra VFX (video breakdown)

Source: `library/vfx/Reference Videos/Ultimate Quest Extra VFX.mp4` — 4.242 s, 1680x988, 59.94 fps CFR,
247/253 unique frames (game ran ~60 fps, only 2 doubled frames). Roblox Studio edit-mode capture, static camera
looking down at a baseplate grid.
Breakdown folder: `docs/vfx-study/video/Ultimate Quest Extra VFX/` (`sheet.png`, `notes.md`, `window-1..3.jpg`,
`frames/`, plus my extra sheets `seq-2000ms-every2f.jpg`, `seq-2500ms-everyframe-lowerright.jpg`,
`avg-all-frames.png` = mean of the last 240 frames).

## What it is

Fire, **screen-edge flame vignette / "burning" overlay** — a looping status/ultimate-mode screen effect, not a
hit. Flame tongues flicker in from all four screen edges and leave the centre clear. One skill, one continuous
loop; there is no anticipation and no impact in the clip (the detector found 0 events; the clip starts and ends
mid-loop).

## Layers (from the frames; no file, so textures unknown)

| layer | what it is | start s | duration | why it is there |
|---|---|---|---|---|
| flame tongues | soft, elongated wispy fire puffs, ~1/5–1/3 screen width each, oriented **radially** (pointing at the screen centre), white-hot core → orange body → transparent | 0 (already running) | loop, each tongue ~0.12–0.20 s | the fire read; edge-only placement frames the view without hiding it |
| hot cores | small blown-out white blobs inside 1–3 tongues per frame | 0 | ~3–5 frames each (50–80 ms) | gives the "bloom" sparkle; only ~0.7 % of the screen is near-white |
| soot / dark wisps | thin streaks slightly DARKER than the background, hugging the underside of tongues | 0 | same as tongues | contrast: makes orange pop on a mid-grey floor (subtle: #5A545E on #6B656F) |
| background softening | grid looks slightly soft/distorted under the flames | 0 | whole clip | unclear: could be heat distortion, a BlurEffect or DepthOfField. Not provable from the video |

No light flash, no camera shake, no colour correction change (luma flat 0.374–0.410 for the whole clip).

## Timing / motion (frame by frame)

- Every-frame crop (`seq-2500ms-everyframe-lowerright.jpg`, from 2.500 s): one tongue appears faint at frame +1,
  grows and brightens to a white core at +6…+9 (≈100–150 ms), slides 30–60 px outward/sideways while it lives,
  and is gone by +11 (≈180 ms). Another one is born next to it before it dies, so coverage never drops.
- Every-2-frame sheet: after 33 ms most tongues have visibly changed shape; after ~100 ms the layout is
  completely new. => very short lifetime + random rotation, or a fast fire flipbook (no repeating pattern visible
  in 4.2 s, so if it is a flipbook it is randomised per particle).
- Rate estimate: ~10–16 tongues visible at once ÷ ~0.16 s life ≈ **60–100 spawns/s** total around the border
  (estimate, ±30 %).
- Diff series: median 0.029, max 0.049 — steady churn, no spikes. Small diff peak at ~2.45–2.55 s is just two
  big tongues overlapping, not an event.

## Palette (hex, sampled)

| role | hex |
|---|---|
| white-hot core | `#FBFFF5` / `#FDFDE8` |
| hot yellow | `#FFF8BA` / `#F6E29C` |
| body orange | `#DFB072` |
| edge / falloff orange-brown | `#C18553`, `#B98B6F` (blended with the floor) |
| soot | `#5A545E` (vs floor `#6B656F`) |

## Size curve / coverage

- Bright mass (glowing pixels): min 2.1 %, median 5.4 %, max 8.9 % of the screen; orange-hue share 6–16 %.
  Flat: no build or decay inside the clip — it is a sustain loop.
- Spatial (mean image `avg-all-frames.png`): flames live in the outer ~25 % on left/right and ~20 % top/bottom;
  centre ≈ 45 % × 50 % of the screen stays almost clean. Corners densest (top-left, bottom-right).
- Streak direction is radial: averaged streaks point toward the centre like speed lines.

## Camera

Static (grid does not move between frames). No shake. Effect is screen-attached, so it would move with the
camera anyway.

## How it ends

Not shown (clip loops through the end). For a game: fade Rate to 0 and let live tongues die out (~0.2 s), which
is the natural end of this build.

## Why it is good

- Silhouette: radial tongues read as "you are inside a fire/rage mode" while the centre (crosshair, character)
  stays readable — ~50 % of the screen is untouched.
- Value: almost all the flame is mid-orange; true white only ~0.7 % of pixels (white series median 0.007), so the
  few white cores feel very hot without washing the screen. Mean luma barely moves (±0.02) = no flicker fatigue.
- Ramp: white → yellow → orange → transparent, plus a faint darker soot edge for contrast.
- Timing: short life (~0.15 s) with constant re-spawn = lively flicker but steady overall coverage.

## Weak or risky

- Screen-space fire for 60–100 spawns/s near the camera = big overdraw on mobile; cap Rate and Size.
- Covers 20–25 % of each edge: fine for a short ultimate, tiring as a permanent state.
- The source effect (textures, scripts) is not in the clip; textures must be redrawn or re-uploaded.

## Reusable rules

- Edge vignette fire: ParticleEmitters on 4 edge attachments of a camera-locked part (or a ring of emitters
  around the camera), particles aimed radially inward, keep the centre ~45 % × 50 % empty.
- Tongue Lifetime 0.12–0.20 s, Size grows 0.6 → 1 → 0.8 over life, Transparency 1 → 0.1 (at 0.3) → 1, random
  Rotation, Squash or a stretched texture so length ≈ 3× width.
- Colour ramp `#FDFDE8` → `#F6E29C` → `#DFB072` → `#C18553`; LightEmission ~0.6–1, Brightness 1.5–3; keep near-white
  under ~1 % of the screen.
- Add a dark soot emitter (same shape, LightEmission negative or a dark tint, Transparency ~0.8) slightly
  offset below the flames: +contrast on bright floors.
- Rate 60–100/s total with no bursts → flat luma; begin with a 0.2–0.3 s Rate ramp and end by Rate → 0.

## Library card

- description: "Looping screen-edge fire overlay: short-lived radial flame tongues (≈0.15 s) burn in from all
  four borders while the centre stays clear — a rage/ultimate-mode status effect."
- tags: fire, screen-effect, vignette, overlay, buff, ultimate, loop, flame, status, orange
