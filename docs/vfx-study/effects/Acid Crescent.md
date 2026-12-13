# Acid Crescent

**What it is:** a flat, looping acid-green crescent drawn as a 60-frame pre-rendered image sequence on a
15×15 stud plane, with three flat scrolling beams on top. Element: other (acid/poison), slash shape.
Skill type: technique demo (a flipbook-decal slash you can lay on the ground or a swing plane).
1 Part, 61 Decals, 3 Beams, 4 Attachments, no particles, no script.

## Layer table

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| core (flipbook) | `Plane` 15×0.01×15, Transparency 1; Decal `Visual` on Top (Face 1) | 0 | 2 (loop) | 85273380207472 (frame 1) | the crescent itself, an After-Effects render ("Pre-comp 1") |
| frames | `Frames` folder: 60 Decals `Pre-comp 1_00000…00059` on Face 5 (the 0.01-thin side, so unseen) | — | — | 60 ids, e.g. 117848011942093 … 114687925484391 | texture store; a player copies each into `Visual.Texture` |
| playback | Configuration `PlaybackSettings` attrs FPS 30, IsLooped true, IsPlaying true | — | 60/30 = 2 s | — | settings for an external flipbook player |
| beam (glow) | `BeamGlowing transparent` ×2 (W 5→10 and 5→9) + `Beam109` (W 6→11), from attachment `1` (−4.66,0,0) to `2/3/4` (x 5–7), flat (FaceCamera off), curve 0 | 0 | loop | 15939596990, 105185967968678 | glowing streak scrolling over the crescent |

Beam details: 10 segments; TextureMode 2 (Static), TextureLength 20–60, TextureSpeed 0.4–0.7; LE 0, Brightness 1;
transparency 1.1 at both ends and 0.1–0.66 around 65–70 % of the length (a soft band, invisible ends);
ZOffset 0.28–0.3 so the beams sit on top of the decal.
Colour ramp along the beam (20 keys): #f3ff6b (yellow-lime) → #a2ff4f → #49931e → #0a3400 → #001e1a (near black teal).

## Timing

- No script in the file. The decal sequence is 60 frames at 30 fps = **2.0 s**, looped (from the attributes).
- The beams scroll forever at 0.4–0.7 texture units/s. There is no burst, impact frame, sound or camera.
- To use it as a skill you must write a player that swaps `Visual.Texture` every 1/30 s and fades the part out.

## Why it is good

- **Silhouette:** a hand-made (pre-rendered) crescent has perfect shape and internal detail that particles cannot match.
- **Colour ramp:** the beam ramp goes light yellow-lime → saturated green → almost black teal: hot core to dark
  edge in one gradient, the classic "value falls off with saturation rising" rule.
- **Layering:** a flat image plus additive-looking beams (LE 0 but bright colour) add motion to a static frame.
- **Transparency trick:** beam keys at 1.1 (above 1) guarantee fully invisible ends, so the band has no hard caps.

## Weak or risky

- **60 separate decal uploads** (60 asset ids). Swapping textures on a client causes pop-in the first time each
  frame loads; preload them with ContentProvider.
- Flat plane: from the side it disappears (0.01 studs thick). Works only seen from above or on a camera-facing swing plane.
- No player script included; the effect does nothing alone.
- Decals ignore LightEmission, so the crescent does not glow with Bloom unless the image itself is bright.

## Reusable rules

- Flipbook decal slash: 15×15 plane, 30 fps, 60 frames (2 s) for a loop or 8–12 frames (0.25–0.4 s) for a hit; store
  frames as Decals on a hidden face and swap one `Texture`.
- Cheaper: pack frames into one 4×4 or 8×8 sheet and use a ParticleEmitter flipbook instead of 60 decals.
- Beam band: transparency 0:1.1 → 0.27:1.1 → 0.65–0.7:0.1 → 1:1.1, TextureMode Static, speed 0.4–0.7, ZOffset 0.3.
- Acid ramp: #f3ff6b → #a2ff4f → #49931e → #0a3400 → #001e1a.

## Library card

- description: "Looping acid-green crescent: a 60-frame pre-rendered decal sequence (30 fps) on a 15-stud plane with three flat scrolling glow beams. Needs a flipbook player script."
- tags: acid, poison, crescent, slash, flipbook, decal, pre-rendered, green, beam, technique
