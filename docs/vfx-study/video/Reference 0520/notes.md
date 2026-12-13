# Breakdown: Reference 0520

24.23 s · 1920x1080 · 60 fps CFR · 1454 frames, 1157 unique (≈ 47.7 real fps, ≈ 60 fps during the action) · dominant hue 41° (yellow)

Files: `sheet.png` (overview), `breakdown.json` (all numbers), `frames/` (full-size frames), `window-1.jpg`, `window-2.jpg`, `window-3.jpg`, `window-4.jpg`, `window-5.jpg`, `window-6.jpg`, `window-7.jpg`, `window-8.jpg` (every unique frame of each window).
Times are ms from the first frame. "rel" = ms after the first activity at 560 ms: use rel as your effect's own timeline.

## How to read
- **luma** (grey): mean brightness 0..1. **white** (yellow): share of near-white pixels (flashes, white cores, pale washes).
- **hue** (drawn in its own colour): share of pixels within ±20° of the dominant hue 41°. **diff** (red): mean change from the previous unique frame (motion, flashes, cuts). **mass** (shaded): share of bright/glowing pixels = on-screen size of the effect.
- Events: **G** hit (sudden change + flash or growth: the contact frame), **F** flash (brightness spike, marked on its brightest frame; `dark` = an impact frame that goes dark/inverted for 1–3 frames, underlined on the sheet), **S** cut/jump (layout changes at once: camera cut, teleport, impact-frame swap), **T** size jump (bright mass grows/shrinks fast).
- Windows: short spans of intense action, saved at native fps (every unique frame). `×N` = the frame stays on screen for N recorded frames (game slower than the recorder, or a hold).

## Palette
| # | hex | share | name |
|---|---|---|---|
| 1 | `#C8C5B8` | 71% | grey |
| 2 | `#A67714` | 8% | yellow |
| 3 | `#A32622` | 6% | red |
| 4 | `#21679E` | 5% | sky blue |
| 5 | `#C59330` | 2% | orange |
| dark | `#353436` | | dark grey |

## Phases
| phase | ms | rel ms | length | frame | summary |
|---|---|---|---|---|---|
| idle | 0–566 | -560 … +6 | 566 ms | `frames/f00017_000283ms.jpg` | brightness 0.15 avg (0.15–0.15); yellow 41° on 1% of the screen; bright mass 0% → 0% (peak 0%, steady) |
| impact 1 | 566–833 | +6 … +273 | 267 ms | `frames/f00035_000583ms.jpg` | brightness 0.26 avg (0.15–0.27); yellow 41° on 1% of the screen; own main colour red 3° (6% saturated); bright mass 0% → 1% (peak 1%, steady); events 1G 1F 1S |
| build-up | 833–12466 | +273 … +11906 | 11633 ms | `frames/f00589_009817ms.jpg` | brightness 0.23 avg (0.11–0.33); yellow 41° on 2% of the screen; own main colour sky blue 208° (6% saturated); bright mass 0% → 0% (peak 5%, steady); events 1F 3S |
| impact 2 | 12466–12733 | +11906 … +12173 | 267 ms | `frames/f00749_012483ms.jpg` | brightness 0.32 avg (0.12–0.35); yellow 41° on 5% of the screen; own main colour red 3° (21% saturated); bright mass 1% → 2% (peak 7%, steady); events 1G 1F 1S |
| sustain | 12733–14650 | +12173 … +14090 | 1917 ms | `frames/f00821_013683ms.jpg` | brightness 0.34 avg (0.29–0.40); yellow 41° on 7% of the screen; own main colour red 3° (24% saturated); bright mass 2% → 11% (peak 11%, grows) |
| impact 3 | 14650–14917 | +14090 … +14357 | 267 ms | `frames/f00880_014667ms.jpg` | brightness 0.39 avg (0.35–0.45); yellow 41° on 9% of the screen; own main colour sky blue 208° (24% saturated); bright mass 18% → 7% (peak 18%, shrinks); events 1G 1F 1T |
| sustain | 14917–15483 | +14357 … +14923 | 566 ms | `frames/f00905_015083ms.jpg` | brightness 0.30 avg (0.26–0.35); yellow 41° on 4% of the screen; own main colour sky blue 208° (19% saturated); bright mass 7% → 1% (peak 7%, steady) |
| impact 4 | 15483–15750 | +14923 … +15190 | 267 ms | `frames/f00930_015500ms.jpg` | brightness 0.56 avg (0.56–0.56); yellow 41° on 1% of the screen; bright mass 25% → 25% (peak 25%, steady); events 1G 1F 1S 1T |
| sustain | 15750–23330 | +15190 … +22770 | 7580 ms | `frames/f01169_019483ms.jpg` | brightness 0.56 avg (0.47–0.57); yellow 41° on 1% of the screen; bright mass 25% → 0% (peak 26%, shrinks); events 1T |
| dissipate | 23330–23520 | +22770 … +22960 | 190 ms | `frames/f01402_023367ms.jpg` | brightness 0.41 avg (0.36–0.46); yellow 41° on 1% of the screen; bright mass 0% → 0% (peak 0%, steady) |
| aftermath | 23520–24233 | +22960 … +23673 | 713 ms | `frames/f01433_023883ms.jpg` | brightness 0.18 avg (0.00–0.35); yellow 41° on 0% of the screen; bright mass 0% → 0% (peak 0%, steady) |

## Events (18)
| t ms | rel | type | strength | note |
|---|---|---|---|---|
| 583 | +23 | G hit | 0.71 |  |
| 583 | +23 | F flash | 0.42 |  |
| 583 | +23 | S cut/jump | 0.20 |  |
| 4067 | +3507 | S cut/jump | 0.17 |  |
| 4550 | +3990 | S cut/jump | 0.17 |  |
| 4617 | +4057 | F flash | 0.38 |  |
| 12000 | +11440 | S cut/jump | 0.34 |  |
| 12483 | +11923 | G hit | 0.97 |  |
| 12483 | +11923 | S cut/jump | 0.39 |  |
| 12517 | +11957 | F flash | 0.94 |  |
| 14667 | +14107 | G hit | 0.63 |  |
| 14667 | +14107 | T size | 0.26 | grow |
| 14700 | +14140 | F flash | 0.19 |  |
| 15500 | +14940 | G hit | 0.84 |  |
| 15500 | +14940 | F flash | 0.69 |  |
| 15500 | +14940 | S cut/jump | 0.48 |  |
| 15567 | +15007 | T size | 0.49 | grow |
| 23250 | +22690 | T size | 0.47 | shrink |

Thresholds used (adaptive, see CFG in electron/breakdown/analyze.cjs): flash rise 0.08, dark-flash drop 0.1, cut layout diff 0.1, size change 0.1, hit diff 0.03.

## Native windows
| window | rank | ms | rel ms | frames | unique | strip | on sheet |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 533–817 | -27 … +257 | 18 | 17 | `window-1.jpg` | yes |
| 2 | 8 | 2733–3650 | +2173 … +3090 | 56 | 28 | `window-2.jpg` | no |
| 3 | 6 | 4483–4767 | +3923 … +4207 | 18 | 16 | `window-3.jpg` | no |
| 4 | 7 | 7033–7900 | +6473 … +7340 | 53 | 21 | `window-4.jpg` | no |
| 5 | 4 | 10950–12417 | +10390 … +11857 | 89 | 47 | `window-5.jpg` | no |
| 6 | 2 | 12433–13700 | +11873 … +13140 | 77 | 71 | `window-6.jpg` | yes |
| 7 | 1 | 14617–15567 | +14057 … +15007 | 58 | 29 | `window-7.jpg` | yes |
| 8 | 5 | 23133–23733 | +22573 … +23173 | 37 | 37 | `window-8.jpg` | no |

## Recreate it (Roblox checklist)

Colours: hot core `#C8C5B8`, body `#A67714` (yellow 41°), dark ink `#353436`. Default ColorSequence: `ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromHex("#C8C5B8")), ColorSequenceKeypoint.new(0.5, Color3.fromHex("#A67714")), ColorSequenceKeypoint.new(1, Color3.fromHex("#353436")) })`.
Glowing layers: `LightEmission = 1`, `LightInfluence = 0`, `Brightness` 2–5 on ParticleEmitters/Beams; Neon or SpecialMesh + white/greyscale texture tinted by Color.
Timeline origin: the first activity at 560 ms of the video = t 0 of your effect. Drive it from one schedule (task.delay / a Heartbeat timeline) with these rel times.

### Global
- [ ] Cinematic: 6 camera cuts (S at 23 ms, 3507 ms, 3990 ms, 11440 ms, 11923 ms, 14940 ms). Script the camera (Camera.CameraType = Scriptable, one CFrame/FieldOfView per shot, snap on the cut frame) and build each shot's layers separately; most cuts hide under a flash or an impact frame.

### 1. idle: rel -560 ms → 6 ms (566 ms) · see `frames/f00017_000283ms.jpg`
- [ ] Nothing to build: the character is idle / the camera settles. Use it to place the caster and the effect origin.
- [ ] Numbers: brightness 0.15 avg (0.15–0.15); yellow 41° on 1% of the screen; bright mass 0% → 0% (peak 0%, steady).

### 2. impact 1: rel 6 ms → 273 ms (267 ms) · see `frames/f00035_000583ms.jpg`
- [ ] Contact at rel 23 ms: flash card (ParticleEmitter:Emit(1), Lifetime 0.05–0.08 s = 1–2 frames, Size 8–14 studs, colour `#C8C5B8`, LightEmission 1).
- [ ] Shockwave: ring/crescent mesh (SpecialMesh ring or ground_ring, or a flipbook card) Scale 0.2 → 3 over 150–250 ms, Transparency 0 → 1 (ease out), colour `#A67714`.
- [ ] Spark burst: Emit(25–40) streak sparks, Speed 40–80, Drag 6–10, Lifetime 0.2–0.4 s, Orientation VelocityParallel, ColorSequence as above.
- [ ] PointLight pulse: Brightness 8 → 0 over 250 ms, Range 20.
- [ ] Camera shake strong (intensity 0.80, 300 ms); hit-stop 0.05–0.08 s on the attacker's AnimationTrack at contact.
- [ ] Cut/jump at rel 23 ms: snap the Camera CFrame (or teleport the root) on that frame; hide the seam under the flash.
- [ ] Transparency over the phase (from the bright-mass curve): `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.888), NumberSequenceKeypoint.new(0.25, 0.1), NumberSequenceKeypoint.new(0.5, 0.453), NumberSequenceKeypoint.new(0.75, 0.541), NumberSequenceKeypoint.new(1, 0.633) })`.
- [ ] Numbers: brightness 0.26 avg (0.15–0.27); yellow 41° on 1% of the screen; own main colour red 3° (6% saturated); bright mass 0% → 1% (peak 1%, steady); events 1G 1F 1S.

### 3. build-up: rel 273 ms → 11906 ms (11633 ms) · see `frames/f00589_009817ms.jpg`
- [ ] Charge: converging motes (ParticleEmitter, Rate ramps 0 → 40/s over 11633 ms, Lifetime 11.63–15.12 s, negative Speed or Acceleration towards the centre), colour `#A67714` → `#C8C5B8`.
- [ ] Core glow: Neon ball / SpecialMesh sphere scaling with the bright-mass curve (normalised 0.09 → 0.10 → 0.15 → 0.03 → 0.06): Size ≈ `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.437), NumberSequenceKeypoint.new(0.25, 0.453), NumberSequenceKeypoint.new(0.5, 0.51), NumberSequenceKeypoint.new(0.75, 0.326), NumberSequenceKeypoint.new(1, 0.389) })`.
- [ ] PointLight on the core: Brightness 0 → 2.3, Range 8 → 16 over 11633 ms, colour `#A67714`.
- [ ] Numbers: brightness 0.23 avg (0.11–0.33); yellow 41° on 2% of the screen; own main colour sky blue 208° (6% saturated); bright mass 0% → 0% (peak 5%, steady); events 1F 3S.

### 4. impact 2: rel 11906 ms → 12173 ms (267 ms) · see `frames/f00749_012483ms.jpg`
- [ ] Contact at rel 11923 ms: flash card (ParticleEmitter:Emit(1), Lifetime 0.05–0.08 s = 1–2 frames, Size 8–14 studs, colour `#C8C5B8`, LightEmission 1).
- [ ] Shockwave: ring/crescent mesh (SpecialMesh ring or ground_ring, or a flipbook card) Scale 0.2 → 3 over 150–250 ms, Transparency 0 → 1 (ease out), colour `#A67714`.
- [ ] Spark burst: Emit(25–40) streak sparks, Speed 40–80, Drag 6–10, Lifetime 0.2–0.4 s, Orientation VelocityParallel, ColorSequence as above.
- [ ] PointLight pulse: Brightness 8 → 0 over 250 ms, Range 20.
- [ ] Camera shake strong (intensity 0.98, 300 ms); hit-stop 0.05–0.08 s on the attacker's AnimationTrack at contact.
- [ ] Cut/jump at rel 11923 ms: snap the Camera CFrame (or teleport the root) on that frame; hide the seam under the flash.
- [ ] Transparency over the phase (from the bright-mass curve): `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.881), NumberSequenceKeypoint.new(0.25, 0.426), NumberSequenceKeypoint.new(0.5, 0.684), NumberSequenceKeypoint.new(0.75, 0.497), NumberSequenceKeypoint.new(1, 0.662) })`.
- [ ] Numbers: brightness 0.32 avg (0.12–0.35); yellow 41° on 5% of the screen; own main colour red 3° (21% saturated); bright mass 1% → 2% (peak 7%, steady); events 1G 1F 1S.

### 5. sustain: rel 12173 ms → 14090 ms (1917 ms) · see `frames/f00821_013683ms.jpg`
- [ ] Looping layers for 1917 ms: aura/body emitters Enabled (Rate 20–60/s, Lifetime 0.3–0.6 s, Size `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.517), NumberSequenceKeypoint.new(0.25, 0.577), NumberSequenceKeypoint.new(0.5, 0.652), NumberSequenceKeypoint.new(0.75, 0.835), NumberSequenceKeypoint.new(1, 1) })`), disabled at rel 14090 ms.
- [ ] Streaks / slashes: Beam or Trail between Attachments (tapered Width0/Width1, TextureSpeed 1–3, FaceCamera), colour `#A67714` with a `#C8C5B8` core.
- [ ] Rotating crescents / rings: MeshPart or SpecialMesh with a flipbook or scrolling texture, spun each Heartbeat.
- [ ] Numbers: brightness 0.34 avg (0.29–0.40); yellow 41° on 7% of the screen; own main colour red 3° (24% saturated); bright mass 2% → 11% (peak 11%, grows).

### 6. impact 3: rel 14090 ms → 14357 ms (267 ms) · see `frames/f00880_014667ms.jpg`
- [ ] Contact at rel 14107 ms: flash card (ParticleEmitter:Emit(1), Lifetime 0.05–0.08 s = 1–2 frames, Size 8–14 studs, colour `#C8C5B8`, LightEmission 1).
- [ ] Shockwave: ring/crescent mesh (SpecialMesh ring or ground_ring, or a flipbook card) Scale 0.2 → 3 over 150–250 ms, Transparency 0 → 1 (ease out), colour `#A67714`.
- [ ] Spark burst: Emit(25–40) streak sparks, Speed 40–80, Drag 6–10, Lifetime 0.2–0.4 s, Orientation VelocityParallel, ColorSequence as above.
- [ ] PointLight pulse: Brightness 8 → 0 over 250 ms, Range 20.
- [ ] Camera shake strong (intensity 0.74, 300 ms); hit-stop 0.05–0.08 s on the attacker's AnimationTrack at contact.
- [ ] Transparency over the phase (from the bright-mass curve): `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(0.25, 0.289), NumberSequenceKeypoint.new(0.5, 0.453), NumberSequenceKeypoint.new(0.75, 0.592), NumberSequenceKeypoint.new(1, 0.652) })`.
- [ ] Numbers: brightness 0.39 avg (0.35–0.45); yellow 41° on 9% of the screen; own main colour sky blue 208° (24% saturated); bright mass 18% → 7% (peak 18%, shrinks); events 1G 1F 1T.

### 7. sustain: rel 14357 ms → 14923 ms (566 ms) · see `frames/f00905_015083ms.jpg`
- [ ] Looping layers for 566 ms: aura/body emitters Enabled (Rate 20–60/s, Lifetime 0.3–0.6 s, Size `NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(0.25, 0.444), NumberSequenceKeypoint.new(0.5, 0.535), NumberSequenceKeypoint.new(0.75, 0.562), NumberSequenceKeypoint.new(1, 0.441) })`), disabled at rel 14923 ms.
- [ ] Streaks / slashes: Beam or Trail between Attachments (tapered Width0/Width1, TextureSpeed 1–3, FaceCamera), colour `#A67714` with a `#C8C5B8` core.
- [ ] Rotating crescents / rings: MeshPart or SpecialMesh with a flipbook or scrolling texture, spun each Heartbeat.
- [ ] Numbers: brightness 0.30 avg (0.26–0.35); yellow 41° on 4% of the screen; own main colour sky blue 208° (19% saturated); bright mass 7% → 1% (peak 7%, steady).

### 8. impact 4: rel 14923 ms → 15190 ms (267 ms) · see `frames/f00930_015500ms.jpg`
- [ ] Contact at rel 14940 ms: flash card (ParticleEmitter:Emit(1), Lifetime 0.05–0.08 s = 1–2 frames, Size 8–14 studs, colour `#C8C5B8`, LightEmission 1).
- [ ] Shockwave: ring/crescent mesh (SpecialMesh ring or ground_ring, or a flipbook card) Scale 0.2 → 3 over 150–250 ms, Transparency 0 → 1 (ease out), colour `#A67714`.
- [ ] Spark burst: Emit(25–40) streak sparks, Speed 40–80, Drag 6–10, Lifetime 0.2–0.4 s, Orientation VelocityParallel, ColorSequence as above.
- [ ] PointLight pulse: Brightness 8 → 0 over 250 ms, Range 20.
- [ ] Camera shake strong (intensity 0.89, 300 ms); hit-stop 0.05–0.08 s on the attacker's AnimationTrack at contact.
- [ ] Cut/jump at rel 14940 ms: snap the Camera CFrame (or teleport the root) on that frame; hide the seam under the flash.
- [ ] Transparency over the phase (from the bright-mass curve): `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.111), NumberSequenceKeypoint.new(0.25, 0.1), NumberSequenceKeypoint.new(0.5, 0.102), NumberSequenceKeypoint.new(0.75, 0.101), NumberSequenceKeypoint.new(1, 0.104) })`.
- [ ] Numbers: brightness 0.56 avg (0.56–0.56); yellow 41° on 1% of the screen; bright mass 25% → 25% (peak 25%, steady); events 1G 1F 1S 1T.

### 9. sustain: rel 15190 ms → 22770 ms (7580 ms) · see `frames/f01169_019483ms.jpg`
- [ ] Looping layers for 7580 ms: aura/body emitters Enabled (Rate 20–60/s, Lifetime 0.3–0.6 s, Size `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.99), NumberSequenceKeypoint.new(0.25, 0.99), NumberSequenceKeypoint.new(0.5, 0.992), NumberSequenceKeypoint.new(0.75, 0.99), NumberSequenceKeypoint.new(1, 0.244) })`), disabled at rel 22770 ms.
- [ ] Streaks / slashes: Beam or Trail between Attachments (tapered Width0/Width1, TextureSpeed 1–3, FaceCamera), colour `#A67714` with a `#C8C5B8` core.
- [ ] Rotating crescents / rings: MeshPart or SpecialMesh with a flipbook or scrolling texture, spun each Heartbeat.
- [ ] Beats inside: T@22690 ms: a small Emit burst + light flicker on each.
- [ ] Numbers: brightness 0.56 avg (0.47–0.57); yellow 41° on 1% of the screen; bright mass 25% → 0% (peak 26%, shrinks); events 1T.

### 10. dissipate: rel 22770 ms → 22960 ms (190 ms) · see `frames/f01402_023367ms.jpg`
- [ ] Fade everything out over 190 ms; Transparency following the bright mass: `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1), NumberSequenceKeypoint.new(0.25, 0.743), NumberSequenceKeypoint.new(0.5, 1), NumberSequenceKeypoint.new(0.75, 1), NumberSequenceKeypoint.new(1, 1) })`.
- [ ] Smoke / embers: Emit(10–20) puffs in `#353436` with lighter tops, Lifetime 0.19–0.29 s, RotSpeed ±60, Drag 2–4; disable the looping emitters at rel 22770 ms.
- [ ] PointLight Brightness → 0 over 190 ms.
- [ ] Numbers: brightness 0.41 avg (0.36–0.46); yellow 41° on 1% of the screen; bright mass 0% → 0% (peak 0%, steady).

### 11. aftermath: rel 22960 ms → 23673 ms (713 ms) · see `frames/f01433_023883ms.jpg`
- [ ] Residue for 713 ms: ground decal / scorch (Decal Transparency 0.3 → 1), a few slow motes; clean up (Debris) after rel 23673 ms.
- [ ] Numbers: brightness 0.18 avg (0.00–0.35); yellow 41° on 0% of the screen; bright mass 0% → 0% (peak 0%, steady).

### Verify
- [ ] Record the recreation at the same camera distance and run the breakdown on it; compare F/G times (±1–2 frames), palette hexes, the bright-mass curve and the window strips side by side. Iterate until they match.
