# Water Practice

## 1. What it is
Element: **water**. Skill type: **buff/aura charge (technique demo)**, a 2-second looping water channel. There are two Models,
each with `SpinDuration 3` and `SpinRotation (0,360,0)`, so each spins one full turn every 3 s:
- **Model 1 (ground swirl)**: water sheets and splashes, plus two Bezier "streams" that fire again and again on an S-curve
  to 15 studs forward.
- **Model 2 (orb)**: a floating water orb at about 7.5 studs height (Start y 5 + attachment 2.5), with ripple rings, a glow
  and a PointLight.

Every emitter is rate-based: Rate 20 with `EmitDuration 2` (the emitter is enabled for 2 s).

## 2. Layer table
| layer | what it is | start s | duration s | texture | why it is there |
|---|---|---|---|---|---|
| sparks ×4 | simple glowing star and fireflies, size 3.5→0, speed 1–30, Locked. Pairs: #3172ff LE 1 and #173378 LE 0 (Br 5) | 0 | 2 (life 0.6–1.2) | 99621248183954, 137072596387997 | glow motes, each with a dark twin |
| mesh-like sheets ×2 | Water27 (0→20) and Water7 (0→28.8), VelPerp, 64/16 fps, #397eff Br 5 | 0 | 2 (life 0.3–0.6) | 16866055035, 16865854535 | flat water discs on the floor |
| splashes ×4 | Water44, Water39 (size 0→2.1→0, speed 1–50), Paint Splash2 (0→5.9), Water Splatter2 (0→10) | 0 | 2 (life 0.3–0.6) | 16866200449, 16866193510, 131268064929889, 95364728062846 | small splashes kicking up |
| distortion/wave ×2 | Erica Water Wave Blur 8x8, 0→19.5, squash 0.3, ZOffset −3. Two copies: Br 5 and Br 0 | 0 | 2 (life 0.3–0.6) | 123266658426840 | a blurred wave ring under everything |
| core | Water11, size 10, Br 15, ZOffset −1 | 0 | 2 | 16865902191 | the bright water centre |
| trail (beam stream) ×2 | Bezier 0 → (0,0,−15) via T0 (−4,0,6) and T1 (4,0,−6), Duration 0.6, re-fired for 2 s. Trail Beam114, life 0.3, width 0→1@0.47→0, #3374ff, one LE 1 Br 5 and one LE 0 Br 15 | 0 | 2 (0.6 per shot) | 125603075630254 | water whips snaking forward |
| orb core | Diagonal Orb 3D (64 fps), CirclesFlipbook02, both size 3, transparency 1→0→1 | 0 | 2 (life 0.6) | 14483718869, 78587143742689 | the orb body |
| ground/ripple | ripple01 3→8.9 Br 15, Smoke circle 5 #3067ff Br 50 at 0.85+ transparency | 0 | 2 | 91195065145907, 139445984471521 | expanding rings around the orb |
| core (blob) | Water Blob 8x8, size 5, life 1, EmitDuration 1.8 | 0 | 1.8 | 95270010685394 | a wobbling water mass |
| glow ×2 | Glow 3→8.9 (squash −1), Rainbow Lens Flare 3→8.9 | 0 | 2 | 13189667061, 101943315608494 | a soft halo |
| light | PointLight #2a6aff, Brightness 1, Range 20 | 0 | 2 | — | blue light spill on the ground |

## 3. Timing
- No script. Each emitter turns on at t = 0 and emits at Rate 20 for 2 s. The Bezier streams re-fire for 2 s with 0.6 s
  per shot (DestroyDelay 0.6).
- Both Models rotate 360° in 3 s (120°/s), so the 2 s cast covers 240° of spin.
- The orb layers use transparency 1 → 0 at 0.5 → 1, a triangle pulse that peaks halfway through each 0.6 s particle life.
  Because spawns overlap at Rate 20, the orb looks steady and shimmering.
- There is no single peak frame (it is a sustain effect). The last particles fade by about 3.2 s. No shake and no sound.

## 4. Why it is good
- **Value pairing**: the same texture is used twice, once with LE 1 or Br 15 (glow) and once with LE 0 or Br 0–5 (body).
  Examples: fireflies #3172ff LE 1 + #173378 LE 0, the wave blur Br 5 + Br 0, the Beam114 trail LE 1 Br 5 + LE 0 Br 15.
  Water keeps a solid body and still glows.
- **Motion without velocity**: most layers have speed 0. The whole Model spinning at 120°/s is what makes the ground swirl
  churn.
- **Silhouette**: the S-curve Bezier streams (±4 studs sideways over 15 forward) break up the round orb and floor disc.
- **Layer order**: ZOffset −3 (wave blur) and −1 (core) under +1 (orb, ripples, glow) keeps the orb readable over the floor.

## 5. Weak or risky
- Rate-based cost: 20 emitters × 20/s × 2 s is about **800 spawns**, with roughly 120–480 alive at once. That is heavy for a
  "practice" charge.
- Smoke circle 5 at Br 50 is the outlier. It only stays subtle because its transparency never goes below 0.85.
- There is no impact or release. It is a looping charge only, with no end beat.
- Model spin needs a runtime (the `SpinDuration`/`SpinRotation` attributes come from the emitter plugin, not from Roblox).
- The flipbooks are custom ("custom OneShot") ids from the author, so they may need re-upload.

## 6. Reusable rules
- **Glow and body twin**: duplicate a water emitter and set one copy to LE 1 Br 5 and the other to LE 0 (Br 0–15, with a
  darker colour such as #173378). This gives depth without washing out to white.
- **Swirl by spinning the parent**: rotate the effect model 360° every 3 s instead of giving particles RotSpeed or velocity.
- **Water whip**: a Bezier with 15 studs reach, ±4 studs S-offset, Duration 0.6, re-fired for the channel time, and a
  trail with life 0.3, width 0 → 1 at 0.47 → 0.
- **Shimmer orb**: life 0.6, transparency 1 → 0 → 1 (peak at 0.5), Rate 20, size 3–9, ZOffset +1, plus a PointLight in the
  same hue (Br 1, Range 20).
- **Floor water disc**: VelPerp sheet, size 0 → 20–29, life 0.3–0.6, Br 5, ZOffset −3.

## 7. Library card
- description: "Two-second water channel: a spinning ground swirl with S-curve water whips and floor sheets, plus a shimmering water orb with ripple rings, glow and a blue PointLight."
- tags: water, charge, aura, orb, swirl, bezier, trail, ripple, loop, blue
