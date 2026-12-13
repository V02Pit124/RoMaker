# Double Fire Slash

**What it is:** a fire / slash melee combo for an R6 katana rig ("SekiroGuy"): dash forward, upward
fire slash, then downward fire slash ("AshinaCross"). Element: fire, slash. Skill type: dash + melee slash.
Driven by Moon Animator 2 markers that call `shared.vfx.emit(...)` (Forge-style emitter: EmitCount /
EmitDelay / EffectDuration attributes). 409 ParticleEmitters, 20 Beams, ~6 tweened meshes.

## Layer table

Two identical slash rigs, `Up` and `Down` (181 emitters / 200 particles each), plus `Dash` (47 emitters / 62 particles).

| layer | what it is | start s | dur s | texture | why |
|---|---|---|---|---|---|
| mesh (dash) | Neon cone `Dash` 1.18→0 wide × 8.2→15.7, `RunMesh` ring 3.5→24.5, `Model` 19.6→0.4 | 0.35 | 0.1–1 | meshes 18434669670, 7472102456, 76812637992657 | the dash itself: a stretched cone and ground ring |
| beam (dash wind) | 8× `Beam100` W 6→90, curve 4.1/−5.5, Static tex len 59, speed 2–3.5; 8× `Beam112` W 8→55 curve ±5.5 | 0.35 | ≤3 | 85772363699785, 137097904100100 | wind twirl around the dash path, LE 1 Br 0.1–1 so it stays soft |
| trail-like sparks | `DashFire` 7× `Fir` speed 30–100, Disc half, VelPar | 0.35 | 0.2–0.4 | 8 fire flipbooks (86955745604080 …) | fire streaks left by the dash |
| distortion/wind | `CenterWinds` 14 emitters, white/grey rings 7–27 studs, some speed 146–366 with life 0.1 | 0.35 | 0.1–2.9 | 109440284900004, 17613747219, 15855894460 | speed lines and air shock |
| speedlines | `DashDust` 3 emitters life 0.06–0.07, size 6.1, red + black | 0.35 | 0.07 | 92756777074741, 18236638593 | 4-frame speed smear |
| beam (launch) | `BeamLaunch` 2 beams W 23.96→0, 360 segments, tex speed 10, LE 0.4–0.5 Br 10 | 0.68 / 0.85 | 0.15 | 13821091893, 12991508490 | tapered wedge = the actual cut line |
| core crescent | `Up/Attachment`: `Shaded Slash 17` 10 st, `Glowing Blurred Slash` 11 st, `Chromatic Shaded Slash` black LE 0.55, life 0.2 | 0.68 / 0.85 | 0.2 | 74423014151204, 87333577017587, 95185012543861 | flipbook sprite crescents, VelPerp, Speed 0 |
| dark/colour layers | `s3` LE −2 Br 10 7 st; `s4` LE −1 Br 15; `s5` blue #2d11ff LE 0.6 Br 0 at Z −0.2; `s6` | same | 0.15–0.4 | 17085222506, 15637447149 | negative LE gives a solid red edge; blue layer behind = cool shadow |
| flash | `Spec` 7.8→15.6 st, LE −1 Br 15, life 0.25; `Tewak` 0→3.2 Br 50 | same | 0.25–0.4 | 17826438728, 125314922601956 | impact pop |
| fire chain | 6 parts `_` × 22 emitters, half-disc (Disc, ShapePartial 0.5), Speed 25–45, Drag 7, Acc (0,30,−35), VelocityInheritance 1 | same | 0.2–1.4 | 84849028410631, 129623777159943, 86955745604080 … | fire licks bursting out along the arc, bent back/up by acceleration |
| shock | `Impact289`, `n3` ×3 white, 0→18.8 st, LE 0.7–1 Br 0.3–0.44 | same | 0.4–1 | 73649245182561, 18527700887 | big soft air ring |
| smoke/debris | `DustRaycast` 11 emitters grey #9d9d9d→#646464, speed 1.5–154, drag 2–8, `Rocks` speed 122 | same | 0.3–1.9 | 92256100738715, 81575182597575 … | ground dust kicked by the cut |
| ground | `Floor`: `Slash` black 6.8 st + `Slash` #ff3815 **LE 10** Br 10, `Glass Shatter`, `Ground18`, `Finished fade` | same | 0.2–0.4 | 82576941307593, 17511015942, 123537613064060 | burn mark under the slash |

## Timing (Moon Animator, 60 fps, length 93 frames = 1.55 s)

- frame 21 = **0.35 s**: `shared.vfx.emit(workspace.Dash)`.
- frame 41 = **0.683 s**: `emit(workspace.Up)` (first cut). Peak frame = this frame + 1–2 frames (crescent life 0.2).
- frame 51 = **0.85 s**: `emit(workspace.Down)` (second cut), **0.167 s** (10 frames) after the first.
- All EmitDelay = 0; everything in a group fires on the marker. Beams use EffectDuration 0.1–1.
- No camera shake, hit-stop, sound or flash in the file (the `LunarSound2` folders are empty). Bloom: Intensity 1, Size 56, Threshold 2.

## Why it is good

- **Silhouette:** the crescent is a 10–11 stud flipbook sprite, but the readable shape comes from the 24-stud
  wedge beam (Width0 24 → Width1 0) that tapers to a point, so the cut reads as a blade line, not a blob.
- **Value:** layers alternate bright additive (LE 0–1, Br 20–55) with solid dark (black `Chromatic Shaded Slash`
  LE 0.55, black `Slash` on the floor, LE −1/−2 `s3`/`s4`). The dark rim keeps the fire readable on a bright baseplate.
- **Colour ramp:** fire goes **blue → red**: `Fir` 0 #1e29ff → 0.11 #441eb8 → 0.2 #ff3b21 → 1 #ff3122; chain base
  `1` #ff2f14 → 0.36 #ff3c2a → 0.62 #661111 → 1 #000000 (burns out to black). The blue birth frame is the hot core.
- **Timing:** crescent 0.2 s, sparks/fire 0.2–0.7 s, smoke to 1.9 s: fast in, slow out. Two cuts 10 frames apart give a rhythm.
- **Layering:** core + dark + flash + fire chain + shock + dust + ground per cut, about 12 jobs.
- **Animation sync:** the markers sit on the animation timeline, so the VFX cannot drift from the swing.

## Weak or risky

- ~460 particles per full combo (200 per cut + 62 dash) plus 20 beams; heavy for spam attacks.
- Wind beams up to 90 studs wide; dash meshes 24 studs. Fine for an ultimate, too big for a basic attack.
- `LightEmission = 10` on the floor `Slash` is unusual (stats max is 10); with Bloom threshold 2 it will blow out.
- Needs Moon Animator markers and a `shared.vfx` Forge-style emitter module that is NOT in the file.
- ~60 asset ids (flipbooks, meshes) are hardcoded; they must stay public or be re-uploaded.
- Credit ScreenGui in the place ("CREDIT ME"); check the creator's licence before shipping (sister files are CC BY-NC).

## Reusable rules

- Fire-burst chain: 6 invisible 4×0.001×4 parts scattered ±5 studs around the hit point, each with a half-disc
  emitter (Disc, ShapePartial 0.5), VelocityParallel, Speed 25–45, Drag 7, Acc (0,30,−35), Size 0→2→0 peak at 0.1,
  EmitCount 1, Lifetime 0.2–0.7.
- Fire colour: start blue #1e29ff for the first 10 % of life, red #ff3b21 by 20 %, LE 0 with Brightness 25–55.
- Cut line: a beam Width0 20–24 → Width1 0, 360 segments, TextureSpeed 10, LE 0.4–0.5, Br 10, alive 0.15 s.
- Crescent stack: 2–3 flipbook slash sprites 10–11 studs, VelPerp, life 0.2, plus 1 black copy at LE 0.55 behind.
- Two cuts in a combo: 0.167 s (10 frames at 60 fps) apart.
- Ground dust: grey #9d9d9d→#646464, speed 15–150, drag 2–8, life 0.4–1.9, TimeScale 0.6–0.7.

## Library card

- description: "Two-hit R6 katana combo: a dash with wind beams, then up and down fire slashes made of tapered beam cuts, crescent sprites and half-disc fire bursts, synced to Moon Animator markers."
- tags: fire, slash, katana, combo, dash, melee, moon-animator, crescent, r6, sword
