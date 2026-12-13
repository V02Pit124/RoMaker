# Skill Kit Day 4: Light Thrust (C)

**What it is:** a gravity thrust. A floor charge lifts the character, they spin forward 45 studs in a
purple vortex, then land. It has a two-frame **impact frame** (Highlight + ColorCorrection).

Element: purple light / gravity (#c466ff, #b879ff, dark #26183d, #582e74). Skill type: dash / thrust
(gap closer). Rig: **R15** (RightHand, UpperTorso). The author says the KeyframeSequence must be re-uploaded or
it will not work.

## Layer table

| Layer | What | Start s | Dur s | Texture | Why |
|---|---|---|---|---|---|
| Impact frame A | Highlight outline white (fill hidden) + ColorCorrection: Brightness 1, Contrast 5, Saturation −1, Tint #74d5ff | 0.16 | 0.0625 | – | a white/blue flash frame |
| Impact frame B | the same Highlight with a black outline; CC Brightness 0, **Contrast −5**, Saturation −1, Tint white; then both destroyed | 0.2225 | 0.0625 | – | inverted frame, manga look |
| Camera | `ShakeOnce(2.85, 25, 0, 0.45)` | 0.125 | 0.45 | – | push-off |
| Floor charge "initial" | Ring3 / Slash / Circle (VelocityPerpendicular, white, flat on the floor), Smoke1 #bababa, Rocks2/3 (Random flipbook, grey), Ripple (3.9 fps), shock2, 2 splash (dark #3f2153 + #c466ff), the burst kit (Glare, extremely bright and **extremely dark #582e74**, Sparkflipx2, rotblues ×35, weirdshock), windemits ×20 (dark #2d173b + purple; Speed 37–160, Drag 7.55, life 0.15–0.22), 2 floor beams (Width 12.5, TextureMode 2 Wrap, TextureSpeed 2–3); PointLight 12 → 5 in 0.1 s | 0.125 | 0.15–0.9 | 16892453445 | power gathers at the feet |
| Lift + slow-mo | sword fx welded; BodyPosition up 7 (P 1500, D 300); **animation at 0.65× speed for 0.64 s** | 0.25 | 0.64 | – | anticipation in the air |
| Thrust | animation speed 1; charge off; floor beams fade in 0.35 s; light → 0 in 0.225 s. BodyPosition: P starts at 20 and tweens to 1000 over 0.5 s (Quad In), D 130, target (0, −6, −45) | 0.89 | 0.55 | – | acceleration: slow start, fast end |
| Spin vortex "SpinPart" | follows UpperTorso every Heartbeat, rotated 90°. Locked/unlocked Ring, Ring2, StatRing, realvortex (VelPerp, Speed 5–33); 4 trails per side (wispy, maincontrast, "terrible unscripted" Wrap 18); WindBeamOld decal + Sparkflipx2 ×13 + wind flipbooks (Loop 14.7 fps, Speed 55–110). **Trail attachments tween to (0, 0, −2) in 0.95 s (Circular In)** | 0.89 | 0.45–0.95 | 18568048335, 18568378162, 18604729281 | the spinning drill |
| Dark wind beams | 6 beams #26183d, Width 0 → 3, CurveSize 6/2, TextureSpeed 1 | 0.89 | ~0.9 | 18568183566 | dark streaks for contrast |
| Exit | the anim jumps to TimePosition 2.283; decal and beams fade in 0.35 s; trails/emitters off at +0.45 s; sword Rate ÷1.85 and off at +0.65 s; BodyPosition (0, 4.5, −14), P 700 | 1.44 | 1.0 | – | land |
| Landing | `floorland` sound on the Humanoid Landed state | ~1.6+ | – | – | sound on contact |

Sounds: `gravthrust` at 0.125, `gravrealfixed` (volume 7.5) at 0.89, `floorland` on landing.
Animation "gravthrust": 104 keyframes. Hand keys up to 0.9 s (0.083, 0.217, 0.3, 0.433, 0.6, 0.683, 0.767,
0.817, 0.85), then **baked every 1/60 s** for the spin, so the spin was made in an external tool (Blender or
Moon).

## Why it is good

- **The impact frame is two frames.** 62.5 ms bright and inverted, then 62.5 ms dark and high-contrast, with a
  white and then a black outline on the character. That gives the anime "flash and negative" hit in 0.125 s
  using only Highlight and ColorCorrection. No screen GUI is needed.
- **Accelerating thrust.** BodyPosition P ramps from 20 to 1000 over 0.5 s (Quad In). The character starts
  slow and arrives fast. Fast-out is the right curve for a gap closer.
- **Slow-mo anticipation.** Animation speed 0.65 during the lift, then 1.0 on the thrust. The contrast in speed
  is the anticipation.
- **The vortex tightens.** Trail attachments pull in to the axis over 0.95 s (Circular In), so the spiral
  closes as it ends. That is a free motion arc with no new emitters.
- **Purple with dark purple.** The light purple #c466ff is paired with dark #26183d / #582e74 / #2d173b
  layers (windemits, extremelydark, splash, wind beams). The value contrast inside one hue keeps it readable.
- **Floor reads first.** Flat VelocityPerpendicular rings, rocks and a ripple at −2.4 studs show the push-off
  point before the dash.

## Weak or risky

- ColorCorrection Contrast ±5 on the whole screen affects every player if run on the server, and depends on the
  lighting (the author warns). Use it client-only and only for the caster or nearby players.
- The SpinPart updates its CFrame every Heartbeat. Fine for one player.
- The floor charge emits about 250 particles in one frame (rotblues ×35, windemits ×40, the burst kit).
- 104 baked keyframes make the animation file large. It is R15 and needs a re-upload.
- BodyPosition is deprecated; a script prints "playingtween" in a loop (debug leftover).

## Reusable rules

- Impact frame: 2 × 0.0625 s.
  - Frame 1: Highlight with a white outline; ColorCorrection Brightness 1, Contrast 5, Saturation −1, plus a
    tint of the skill colour.
  - Frame 2: a black outline; Contrast −5, Brightness 0.
  - Then destroy both.
- Gap-closer motion: the force ramps from about 2 % to 100 % over 0.5 s with Quad In; a 45-stud dash in about
  0.55 s.
- Anticipation: animation at 0.65× speed for 0.4–0.65 s before the release, then 1×.
- Spiral close: tween the trail attachments onto the axis over the effect's length with Circular In.
- Same-hue contrast: every bright layer gets a dark twin at about 25 % value of the same hue, LE 0, Brightness 1–2.

## Library card

- description: "Open-source gravity-thrust skill (key C) for the Day 1 kit place: floor charge, slow-mo lift,
  accelerating 45-stud spinning dash in a purple vortex, a two-frame Highlight + ColorCorrection impact
  frame, and a landing sound. R15; re-upload the animation."
- tags: skill kit, dash, thrust, spin, vortex, purple, impact frame, color correction, highlight, R15
