# Breakdown: Ultimate Quest Extra VFX

4.24 s · 1680x988 · 59.94 fps CFR · 253 frames, 247 unique (≈ 58.2 real fps, ≈ 60 fps during the action) · dominant hue 30° (orange)

Files: `sheet.png` (overview), `breakdown.json` (all numbers), `frames/` (full-size frames), `window-1.jpg`, `window-2.jpg`, `window-3.jpg` (every unique frame of each window).
Times are ms from the first frame. "rel" = ms after the first activity at 0 ms: use rel as your effect's own timeline.

## How to read
- **luma** (grey): mean brightness 0..1. **white** (yellow): share of near-white pixels (flashes, white cores, pale washes).
- **hue** (drawn in its own colour): share of pixels within ±20° of the dominant hue 30°. **diff** (red): mean change from the previous unique frame (motion, flashes, cuts). **mass** (shaded): share of bright/glowing pixels = on-screen size of the effect.
- Events: **G** hit (sudden change + flash or growth: the contact frame), **F** flash (brightness spike, marked on its brightest frame; `dark` = an impact frame that goes dark/inverted for 1–3 frames, underlined on the sheet), **S** cut/jump (layout changes at once: camera cut, teleport, impact-frame swap), **T** size jump (bright mass grows/shrinks fast).
- Windows: short spans of intense action, saved at native fps (every unique frame). `×N` = the frame stays on screen for N recorded frames (game slower than the recorder, or a hold).

## Palette
| # | hex | share | name |
|---|---|---|---|
| 1 | `#B98B6F` | 63% | orange |
| 2 | `#DFB072` | 19% | orange |
| 3 | `#9C7055` | 7% | orange |
| 4 | `#FDFDE8` | 6% | white |
| 5 | `#F6E29C` | 5% | yellow |
| dark | `#1B1D21` | | near-black |

## Phases
| phase | ms | rel ms | length | frame | summary |
|---|---|---|---|---|---|
| build-up | 0–840 | +0 … +840 | 840 ms | `frames/f00040_000668ms.jpg` | brightness 0.39 avg (0.37–0.41); orange 30° on 10% of the screen; bright mass 5% → 7% (peak 9%, steady) |
| sustain | 840–4242 | +840 … +4242 | 3402 ms | `frames/f00153_002572ms.jpg` | brightness 0.39 avg (0.38–0.41); orange 30° on 10% of the screen; bright mass 6% → 3% (peak 9%, steady) |

## Events (0)
None above the thresholds.

Thresholds used (adaptive, see CFG in electron/breakdown/analyze.cjs): flash rise 0.08, dark-flash drop 0.1, cut layout diff 0.1, size change 0.1447, hit diff 0.0323.

## Native windows
| window | rank | ms | rel ms | frames | unique | strip | on sheet |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 117–1052 | +117 … +1052 | 57 | 53 | `window-1.jpg` | yes |
| 2 | 1 | 1503–2906 | +1503 … +2906 | 84 | 82 | `window-2.jpg` | yes |
| 3 | 2 | 2939–4225 | +2939 … +4225 | 78 | 78 | `window-3.jpg` | yes |

## Recreate it (Roblox checklist)

Colours: hot core `#FDFDE8`, body `#DFB072` (orange 30°), dark ink `#1B1D21`. Default ColorSequence: `ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromHex("#FDFDE8")), ColorSequenceKeypoint.new(0.5, Color3.fromHex("#DFB072")), ColorSequenceKeypoint.new(1, Color3.fromHex("#1B1D21")) })`.
Glowing layers: `LightEmission = 1`, `LightInfluence = 0`, `Brightness` 2–5 on ParticleEmitters/Beams; Neon or SpecialMesh + white/greyscale texture tinted by Color.
Timeline origin: the first activity at 0 ms of the video = t 0 of your effect. Drive it from one schedule (task.delay / a Heartbeat timeline) with these rel times.

### 1. build-up: rel 0 ms → 840 ms (840 ms) · see `frames/f00040_000668ms.jpg`
- [ ] Charge: converging motes (ParticleEmitter, Rate ramps 0 → 40/s over 840 ms, Lifetime 0.84–1.09 s, negative Speed or Acceleration towards the centre), colour `#DFB072` → `#FDFDE8`.
- [ ] Core glow: Neon ball / SpecialMesh sphere scaling with the bright-mass curve (normalised 0.58 → 0.33 → 0.50 → 0.52 → 0.78): Size ≈ `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.809), NumberSequenceKeypoint.new(0.25, 0.659), NumberSequenceKeypoint.new(0.5, 0.767), NumberSequenceKeypoint.new(0.75, 0.775), NumberSequenceKeypoint.new(1, 0.907) })`.
- [ ] PointLight on the core: Brightness 0 → 2.6, Range 8 → 16 over 840 ms, colour `#DFB072`.
- [ ] Numbers: brightness 0.39 avg (0.37–0.41); orange 30° on 10% of the screen; bright mass 5% → 7% (peak 9%, steady).

### 2. sustain: rel 840 ms → 4242 ms (3402 ms) · see `frames/f00153_002572ms.jpg`
- [ ] Looping layers for 3402 ms: aura/body emitters Enabled (Rate 20–60/s, Lifetime 0.3–0.6 s, Size `NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.849), NumberSequenceKeypoint.new(0.25, 0.666), NumberSequenceKeypoint.new(0.5, 0.974), NumberSequenceKeypoint.new(0.75, 0.827), NumberSequenceKeypoint.new(1, 0.653) })`), disabled at rel 4242 ms.
- [ ] Streaks / slashes: Beam or Trail between Attachments (tapered Width0/Width1, TextureSpeed 1–3, FaceCamera), colour `#DFB072` with a `#FDFDE8` core.
- [ ] Rotating crescents / rings: MeshPart or SpecialMesh with a flipbook or scrolling texture, spun each Heartbeat.
- [ ] Numbers: brightness 0.39 avg (0.38–0.41); orange 30° on 10% of the screen; bright mass 6% → 3% (peak 9%, steady).

### Verify
- [ ] Record the recreation at the same camera distance and run the breakdown on it; compare F/G times (±1–2 frames), palette hexes, the bright-mass curve and the window strips side by side. Iterate until they match.
