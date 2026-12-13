# Raiden Showcase

**What it is**: a cinematic R6 cyborg-samurai showcase (Raiden-style, Murasama katana) in a full city/park map: intro, stealth kill, a 12.6 s **finisher** (lightning run → flying kick → wall impact → 6-kick barrage → iai slash → sheath → delayed explosion) and an outro. Element: lightning (blue #2a7bff–#427eff) with red (#ff3131) eye/blade accents and grey dust. Skill type: ultimate / cinematic finisher.

Source: `tables/effects/Raiden Showcase.md`, `dumps/effects/Raiden Showcase.txt` (922k lines: 23k Parts, 34k Welds, 3,510 SpotLights, 5,829 SurfaceAppearances are the map). The 48 scripts are all park-bench "click to sit" scripts: **no VFX code**. All timing lives in **Moon Animator 2 saves** (`ServerStorage/MoonAnimator2Saves`): marker tracks with `shared.vfx.emit(workspace.FinisherVFX.X)` plus keyed Lighting, ColorCorrection, Blur, DOF and camera FOV. Moon runs at **60 fps** (finisher save 757 frames = KeyframeSequence 12.61 s).

## Layer table (finisher; start = emit frame / 60)

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| lightning footsteps | LightningSteps part moved every ~10 frames (6.5 studs/step), Emit 2/4/4/1 per step: Thingy (4x4 25 fps), WindDown/Wind2 (4 each), Lightning #2a7bff LE 1 Br 15 | 0.05–1.83 (12 steps) | 0.2–0.7 | 101535472799928, 101543208462261, 86186431822396 | every footfall crackles; sells speed |
| take-off dust | WindKickUp1: 15 streaks speed 3–45 VelPar + 3 + 3 + 1 puffs | 2.02 | 0.3–0.6 | 387288028, 86398684443004 | kick-off from the ground |
| kick hit | Kick/Impact: RingsVP, WindOut1, Flare1 (5 each, to 25.9 st), **Impact1 ×10 life 0.05–0.1, 37 st**, Debris1 ×10 (g −130) + 2 blue (LE 1 Br 50) | 2.95 | 0.05–1.2 | 94861951141388, 13801456121, 123861359432816 | the flying-kick contact |
| kick streams | 4 emitters EmitDelay 0.05, EmitDuration **0.6**: speed 223 lines (VelPar, locked), blue LE 1 Br 50 crackle | 3.00 | 0.6 + 0.1–0.6 | 88037510195812, 86186431822396, 106985701441341 | trail while victim is carried 60 studs |
| KickRotate mesh | Start→End mesh model (spinning) | 2.95 | ? | — | rotating wind cone (duration not stored) |
| wall impact | MainImpactWall: Gr1/Gr2 cracks (**LE −1**, life 3, 6 st), flashes 10 st (0.1–0.2) and **30 st life 0.05–0.1** (Br 50), 3 × 10 grey dust (0.6–3 s), 10 blue sparks | 3.48 | 0.05–3 | 92875473712388, 78777197785281, 10198439352, 11858203067 | the big stop |
| kick barrage ×6 | Kicks/2to4: 3 + 3 (6.2 st, 0.06–0.12), **5 × 18.6 st life 0.03–0.06**, 10 blue sparks, 10 grey dust | 4.08, 4.28, 4.58, 4.82, 5.05, 5.28 | 0.03–1.2 | 13195681934, 10198439352, 86186431822396 | 31 particles per kick; 2–4-frame flashes keep the barrage readable |
| iai slash | SlashHalf: blue #3866ff slash sprites (5 st, LE 0 Br 50, 0.3–1 s), 10 × 0.05 s flashes, red #990101 blood-ink ×4 + 4 | 6.70 | 0.05–1.2 | 119373840389661, 13771935078, 16866058024 | the cut |
| explosion | Explosion: 2 smoke balls 36.5 st life **5.4–8.1 s**, flames #d3411d→#4b4b4b (56/75 st, 1.6–4.7 s), blue lightning #3369ff (LE 1 Br 50), Debris folders (Amount 10, LinearMagnitude 20, Airtime 0.3–1) | 8.45 | 1–8 | 13368444414, 125872341901622, 15483343964 | delayed payoff after the sheath |
| landing dust | WindKickUp1 again | 9.50 | 0.3–0.6 | 387288028 | body lands at 9.56 s |
| beams | WindFinisher F1/F2 (width 100, Br 2), Front lightning beams (5→10 / 2→20 wide, Br 15, TextureSpeed 3) | keyed Enabled | — | 13703813488, 118741503383946 | wind tunnel / electric arcs |
| body FX | eye flares (#ff3131 Br 50, lens streak 2.6 s), blade Lightning1/2 (rate 30, LE 1 Br 50), leg lightning (rate 30, 64 fps flipbook) | constant | — | 72766370524616, 100769589581570, 120345380857184 | character always "on" |
| smears | Workspace/Folder: 30+ "Smear" MeshParts; outro keys one smear's CFrame per frame for frames 76–91, Size → 0 at 92 | outro 1.27–1.53 | 0.27 | (meshes) | hand-animated sword smear, 15 frames |

## Timing (finisher, frame / seconds at 60 fps)

- f0–22: camera FOV **20 → 12** (Sine InOut, f8→22) = telephoto push-in; Blur 0 → **20** (f10→24) → 0 (f34); ExposureCompensation 0 → 1 (f28) → 0.5 (f51).
- f3–110: 12 lightning footsteps, one every 9–11 frames. Camera cut at f69.
- f121 (2.02 s) take-off dust. Camera cut f145.
- **f169–175 (2.86–2.92 s): kicking leg is frozen** (speed 0) for ~4 frames = anticipation hold. **f177 (2.95 s) Kick + KickRotate**.
- f177–209: victim + kick FX carried 60 studs (112 studs/s, Torso pose speed 110–112 studs/s). Camera cut f191; at f191/192 four emitter groups switch off and four switch on (Enabled keys) so each shot has its own set.
- **f209 (3.48 s) MainImpactWall**; body stops at 3.52 s. Camera position jitters f192–219 (frame-to-frame accel 0.1–0.35 studs) = baked hand-held shake. Rotation is not in the dump, so rotational shake can't be measured.
- f245, 257, 275, 289, 303, 317: Kicks (gaps 12/18/14/14/14 frames ≈ 0.2–0.3 s). Camera jitter again f314–339.
- **f398–405 (6.63–6.75 s): impact frame**: ColorCorrection Saturation −1, Contrast **−100**, Tint **#4276ff**, Brightness **−10** (screen goes dark blue/black), f405 Contrast 50, then disabled. **f402 SlashHalf** fires inside those 7 frames.
- f403–486 (6.7–8.1 s): sheath + still hold (body 0.3–1.2 studs/s for 1.3 s).
- f486 camera cut, Blur 10 → 0 over 9 frames; f507 (8.45 s) **Explosion** = 105 frames (1.75 s) after the slash.
- f570 (9.5 s) landing dust. f610–680 DOF focus pull (FocusDistance 0.5 → 0.009, InFocusRadius 10 → 3).
- Intro save (1,319 frames; its exported KeyframeSequence is only 14.98 s, so the frame→second mapping is unclear): f628–700 two meshes grow 0 → 25 (f672, RotSpeed 360) → 50 (f700); **f692 GOingDown** (speed −558 streaks), **f710 Explosion** with FOV 13 → 15 kick on the same frame and Blur 1 → 20 (f716) → 1 (f738) → 14 (f763) → 1 (f800).
- Outro (355 frames): f178–200 red flash: Saturation −10, Tint #ff0000, Brightness 1 → 0 (0.37 s); FogColor → #990505 and ClockTime 17.5 → 22 over f175–267 (sky turns night-red); FOV 15 → 20 → 30.
- Sounds: 4 LunarSound clips (walk/run/stealth/outro) with **`rbxtemp://` ids** (not uploaded); finisher and intro have no sound keys.

## Why it is good

- **Hold before hit**: 4 frozen frames on the kicking leg, then the hit — the clearest anticipation→contact in the set.
- **Impact frame done with ColorCorrection**: 7 frames of Contrast −100 / Brightness −10 / blue tint, with the slash VFX fired in the middle (f402 of 398–405). The whole screen becomes a dark silhouette, then snaps back with Contrast +50.
- **Delayed payoff**: iai slash → 1.75 s quiet sheath → explosion. The silence makes the boom land.
- **Flash lifetimes 0.03–0.1 s at 18–37 studs**: barrage hits read as single-frame pops; 6 kicks never smear into a blob.
- **Value**: grey dust (#9a9a9a, LE 0) + blue lightning (LE 1, Br 50) + LE −1 wall cracks — three value levels per hit.
- **Camera does the work**: FOV 12–20 (telephoto, flattens depth), FOV push 20 → 12 in 14 frames, blur pulses of 10–20 on whooshes and cuts, exposure lift.
- **Emitter sets swap on camera cuts** (Enabled keys at f191/192) so each shot only renders what it sees.
- **Speed sold by repetition**: a lightning puff every 10 frames on the run, 6.5 studs apart.

## Weak or risky

- Not game-ready: VFX are fired by Moon Animator markers (`shared.vfx.emit` from a VFX plugin), not by a runtime script. A game needs its own emit module and animation events.
- Map is enormous (3,510 SpotLights, 23k parts); only `FinisherVFX`, `IntroVFX`, `OutroVFX`, the character emitters and the smear meshes are worth reusing.
- Explosion smoke: 2 sprites 36.5 st living 5–8 s, flames up to 75 studs — expensive overdraw.
- Brightness 50 / 500 sprites (Star1 Br 500) blow out under Bloom.
- Sounds are `rbxtemp://` (lost); textures are third-party → re-upload.
- Camera shake is baked into the camera animation (position only visible), not a reusable shake call.
- Rig is R6 with 49 extra Motor6Ds (hair); fine for the owner.

## Reusable rules

- **Anticipation hold**: freeze the striking limb 3–5 frames (0.05–0.08 s) right before the contact frame; fire the hit VFX on the first moving frame.
- **ColorCorrection impact frame**: 6–8 frames of Contrast −100, Brightness −10, Saturation −1, Tint a cold accent (#4276ff); fire the slash VFX in the middle; exit with one frame of Contrast +50, then disable.
- **Barrage flashes**: per hit 5 sprites, 15–20 studs, life 0.03–0.06; 10 sparks LE 1 Br 50; 10 grey dust LE 0 life 0.6–1.2. Hits 12–18 frames apart.
- **Delayed finisher**: slash → 1.5–2 s still hold → explosion; give the explosion its own camera cut and a 9-frame Blur 10 → 0.
- **Footstep FX**: emit 10–12 particles per step every 9–11 frames at 60 fps (≈6 Hz) for a dash/run.
- **Cinematic camera**: FOV 12–20 for showcases, push 20 → 12 over ~14 frames with Sine InOut, blur pulse 0 → 20 → 0 over 24 frames on the first move.
- **Carry FX with the victim**: key the impact part's CFrame along the victim path (60 studs / 32 frames) and stream sparks with EmitDuration 0.6.

## Library card

- description: "Cinematic R6 cyborg-samurai finisher: lightning footsteps, frozen-frame flying kick, wall impact, 6-kick barrage, 7-frame blue ColorCorrection impact frame on the iai slash and a delayed explosion, all timed by Moon Animator markers at 60 fps."
- tags: lightning, katana, cinematic, finisher, ultimate, r6, impact-frame, camera, moon-animator, showcase
