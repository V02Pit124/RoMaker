# Sol Badguy

**What it is**: a four-move fire combo for an R6 rig with a big bandaged sword (Guilty Gear's Sol): **Slash → Stab → Spin → Slam**, each with its own VFX attachment. Element: fire (red-orange #ef5425 / #ff2f14 with black smoke and a blue counter-colour). Skill type: ultimate / melee combo showcase.

Source: `tables/effects/Sol Badguy.md`, `dumps/effects/Sol Badguy.txt`. One anchored Part `VFX` holds four attachments: Slash (62 emitters, EmitCount sum 227, 11 beams, 8 trails, 7 mesh effects), Stab (51 / 153, 8 trails, 5 meshes), Spin (4 / 6, 4 meshes), Slam (72 / 265, 6 meshes). Total 189 emitters, 635 particles per full play. Built with **VFX Forge** (attribute-driven: `EmitCount`, `EmitDuration`, `EffectDuration`, `TimeScale_Duration`, `ForgePropMods_*`); the only script is the Forge SDK type file (no timing code).

## Layer table (per move; start = 0 at that move's emit)

| move / layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| Slash: core arc | Glowing Blurred Slash (11 st, LE 0 Br 15), Shaded Slash 17 (10 st, Br 30, ω −360) | 0 | 0.2 | 87333577017587, 74423014151204 | the readable crescent |
| Slash: dark/solid arcs | s3 (LE **−2** Br 10, ω −500), s4 + Spec (LE −1 Br 15, ω 700, 6→12 st) | 0 | 0.15–0.3 | 17085222506, 15637447149, 17826438728 | negative LE makes the arc solid red, not washed out |
| Slash: fade arcs | Chromatic Shaded Slash, s5/s6 (Z −0.2) | 0 | 0.2–0.4 | 95185012543861, 15637447149 | afterimage that outlives the core by 0.2 s |
| Slash: wind | Impact289, n3 ×3 (to 13–15 st), SekiroWind ×3 (6.6→8.8 st, transp 0.8→1) | 0 | 0.3–1.5 | 73649245182561, 18527700887, 74899887803900 | white air ring behind the fire |
| Slash: beams | BeamSlash ×3 (width 15/5/25 → 0, curve ±13.3, Br 5/50, BeamSlash3 blue #001aff), Line "Beam Slash 1/2" (24→0 wide, 360 seg, TextureSpeed 10) | 0 | ≈0.2 | 132896267631926, 13821091893, 12991508490 | a crisp curved blade line; blue under-layer = counter-colour |
| Slash: trails | SpinModel with 4 arms, each Trail "Beam Slash" (life 0.15, Br 15) + "Wind" (life 0.35, #4a2aff) | 0 | spin 1.25 / 0.5 | 129799098294780, 74505180922435 | spinning trail cage = motion arc |
| Slash: meshes | Shockwave DecalMesh 0.4 s, SpinWind 0.8 s, 3 flipbook decals 0.05/0.1/0.1 s, Circle 0.5 s, ColorWind 0.2 s | 0 | 0.05–0.8 | meshes 4681227436, 7472102456 | volume and the shock ring |
| Slash: smoke | 11 grey #9d9d9d→#646464 emitters, speed 15–150 d2–8, TimeScale 0.6–0.7 on some | 0 | 0.4–1.9 | 92256100738715, 109916114854926, 125085407527682 | ground dust, slowed by TimeScale |
| Slash: embers ×5 sets | "Misc/_" parts: ember sparks 4x4 (10), LeafSpec, 1234 (5.5→0 st, 16 fps flipbook, LE 0 Br 25), Spiked Spec | 0 | 0.2–1.4 | 102585449614606, 17000888013, 17323225068, 12800351319 | sparks spread along the arc (5 copies = 5 points on the swing) |
| Stab: hit sparks | Impact/1234 + ember sparks (to 20 st, accel (0,120,−140), blue→#0011ff on one) | 0 | 0.2 | 17323225068, 102585449614606 | thrust direction burst |
| Stab: floor cut | Floor/Slash ×2 (black LE 0.6, and #ff3815 **LE 10 Br 10**), Glass Shatter, Fade (black, 1 s) | 0 | 0.2–1 | 82576941307593, 17511015942, 123537613064060 | a black + glowing gash on the ground |
| Stab: sparks/fire | Circular Smack, 1234, "really bright1" (life **0.04**, 17 st, Br 35), Kickup sparks, 3 fire flipbooks (EmitDuration 0.5–0.75), Cracks 1.8 s | 0 | 0.02–1.8 | 18140248952, 16892305780, 16850891267 | a 1-frame flash then burning ground |
| Stab: glow | Misc/Glow, 19 st, 2.5 s | 0 | 2.5 | 6673021984 | lingering heat |
| Stab: fire + black smoke | Fire 1/2/3/Extra (accel (0,106,0) up), black smoke 12656840930_blur / EnergyVFX8 (#000000, 1.25 s) | 0 | 0.2–1.25 | 84849028410631, 107420715710066, 101845528452864 | fire on top of a black cloud = value contrast |
| Stab: wind/smoke | winds, LingerShock (1.75–2.9 s), gradient (25 st, white→black, LE 1 Br 0.1) | 0 | 0.1–2.9 | 109440284900004, 127240797498085, 15855894460 | the long tail |
| Spin | winds ×2 + Spec + s3 (LE −1/−2 Br 35), all EmitDuration **0.3** (stream, not burst); SpinWind, Circle, 2 flipbooks | 0 | 0.3 + life 0.25–0.8 | 17826438728, 17085222506 | a 0.3 s stream that follows the spinning sword |
| Slam: glow | Misc/Glow 38 st, 2.5 s | 0 | 2.5 | 6673021984 | biggest light of the combo |
| Slam: floor | dusts/fired1/realisticfir (EmitDuration **1.5**), Burn: Crack2 (#2b0801, 4 s), groundcrack, Crack (2) (LE −1, 4 s), scorch, Impact254 | 0 | 1.5–4 | 11155929795, 7524756305, 70529348714314, 7216852799 | burned crater that stays 4 s |
| Slam: fire | Personal shaded flame, 322 (15 embers, LE −2 **Br 200**), -_fire_00000 (13.8 st), Star102 (LE −2 Br 50) | 0 | 0.3–2 | 101324652618658, 16171528032, 118323587821210 | flame pillar + hard sparks |
| Slam: black smoke | ShardFB9, Stylized Smoke43, 106087320867193 (#000000, LE −1, 1.8 s) | 0 | 1.8 | 125286709104562, 16867383201 | dark mass behind the fire |
| Slam: main burst | 1/2/3/Extra, 1234 (19 st), ember sparks (**32.7 st**, accel (0,196,−229)), Rocks ×2 (8+8, speed 108, g −300), Smoke ×3, SmokeWind 19 st | 0 | 0.2–1.9 | 102585449614606, 81575182597575 | the explosion |
| Slam: impact frame | Impact/1: ShardVariant1 ×2 (10 each, speed **227**, life 0.06), HitFX2 (36.6 st, life 0.05), 133; Impact/2: 4 big rings (22–39 st, 0.15–0.25 s) incl. "1_contrast" **blue #315eff** | 0 | 0.05–0.25 | 14052683457, 8133065785, 110703113355989, 110017652984281 | 3–4 frame white-hot pop |
| Slam: lines | Strike ×4 (8x8 30 fps, 20–40 st, 0.09 s), BlackLine (#000000, **Br 10000**, speed 283–356 d200), Claw impact, VerticalLines, Flash ×10 (s200) | 0 | 0.04–0.5 | 111897694712403, 16997139142, 15118104864 | anime speed lines; black lines read on any background |
| Slam: wind/smoke | winds, LingerShock, gradient (31 st), white ×3 (12 + 4 + 2, 1–2 s), smokeskib ×4 out | 0 | 0.2–2.9 | 15855894460, 11943560085, 15415212938 | expanding cloud ring |

## Timing

- Animation: KeyframeSequence "Badguy" (Eclipse Animator, **56 fps**, 155 frames = **2.768 s**, baked 1 key per ~1–4 ms). No KeyframeMarkers and no Eclipse event track was saved (`EclipseEvents` holds only face data; `EclipseFXScene` is empty). **So the file does not say when each VFX attachment fires.** The estimates below come from the pose speed of the Torso and Right Arm (Pose `pos` only, rotation is not in the dump):
  - 0–0.8 s wind-up (arm 4–10 studs/s).
  - **≈0.89–1.05 s Slash**: Right Arm 14–18 studs/s, Torso drops 0.5 studs.
  - **≈1.39 s Stab**: Torso 16 studs/s lunge.
  - **≈1.55–2.2 s Spin / leap**: Torso up to 42 studs/s, moves ~13 studs (Spin's 0.3 s EmitDuration stream and SpinDuration 0.5/1.25 fit here).
  - **≈2.28 s Slam contact**: Torso 39 studs/s → 2.3 studs/s by 2.44 s. Hold 2.44–2.77 s (0.33 s settle).
- Every emitter has EmitDelay 0: each move is one burst; the stagger comes from lifetimes (0.04 s flashes → 0.2 s arcs → 0.4–1.9 s smoke → 2.5–4 s glow/cracks).
- `TimeScale_Duration` 0.1 / 0.125 / 0.067 on 87 emitters: Forge tweens TimeScale over the first 0.07–0.125 s (curve data is encoded, exact start value unreadable) — a built-in micro slow-down right at the hit.
- No camera shake, no sound, no Highlight, no ColorCorrection flash in the file. Lighting: Bloom (Intensity 1, Size 56, Threshold 2), DOF (Near 0.75), letterbox `Bars` ScreenGui.

## Why it is good

- **Value**: every fire layer sits on a black layer (black smoke #000000 LE −1, black floor slash, BlackLine). Fire reads 2× brighter against it without raising Brightness past bloom.
- **Negative LightEmission on the arcs** (s3 −2, Spec/s4 −1, Extra −1) keeps the slash crescents saturated red instead of blowing out to white; the additive layers (Glowing Blurred Slash Br 15, Shaded Slash Br 30) sit on top for the glow.
- **Counter-colour**: one blue layer per move (BeamSlash3 #001aff, Stab 1234 → #0011ff, Slam "1_contrast" #315eff) — a single cold accent makes the red feel hotter.
- **Impact frame**: Slam Impact/1 lives 0.05–0.06 s (3–4 frames) at 12–37 studs with speed 227 shards — a white-hot pop that is gone before the smoke grows.
- **Fast in, slow out**: 0.04–0.25 s flashes, 0.3–0.6 s fire, 1–2 s smoke, 2.5 s glow, 4 s cracks.
- **Escalation**: particle budget grows with the move (Spin 6 → Stab 153 → Slash 227 → Slam 265), and glow size 19 → 38 studs from Stab to Slam.
- **Smoke slowed with TimeScale 0.6–0.85** instead of lower speed: the burst still shoots out, then hangs.

## Weak or risky

- 635 particles per combo is fine, but Slam alone has 265 + Br 200 / Br 10000 layers — very hot on bloom; on low graphics these become white blobs.
- Huge one-frame sprites (HitFX2 36.6 st, Strike 40 st, Impact/2 39 st) cover the screen at close range.
- No timing data: a builder has to re-time the four moves by hand; the per-move attachments must be emitted from the animation (Eclipse events were not saved).
- One texture is an old `assetgame.roblox.com/asset/?id=11037499644` URL — convert to `rbxassetid://`.
- 5 identical "Misc/_" ember parts (35 emitters) could be 1 emitter with a line shape.
- Many textures are third-party packs; re-upload for a published game. Rig is R6 (good for the owner), weapon uses Bones + Motor6D "Handle".

## Reusable rules

- **Solid fire arc**: 2 arcs, one LE −1…−2 Br 10–15 (solid), one LE 0 Br 15–30 (glow), life 0.15–0.3, VelPerp, RotSpeed 500–700, size 10–12.
- **Black-under-fire**: every fire burst gets a #000000 smoke (LE −1, life 1.25–1.8 s, size 9–16) at Z 0 and the fire at Z 2.
- **Counter-colour accent**: 1 layer per move in blue (#0011ff–#315eff), same shape as the main hit, life ≤ 0.25 s.
- **Impact frame**: shards speed 220+ life 0.06, flash 0.04–0.06 s at 2–3× the arc size, then nothing bright after 0.1 s.
- **Ground scar**: crack decal-particles VelPerp, life 1.5–4 s, colour #ff2f14→#030100→#000000, size 12–20.
- **Escalate the budget**: finisher ≈ 1.2× the biggest previous move, glow 2× bigger.
- **Stream moves** (spin/dash): EmitDuration 0.3 instead of one burst so the VFX follows the body.

## Library card

- description: "R6 fire sword combo (Slash, Stab, Spin, Slam) with solid red arcs, black smoke, blue accents and a 4-frame white impact pop; VFX Forge attributes, 56 fps Eclipse animation."
- tags: fire, sword, combo, slash, slam, ultimate, r6, anime, vfx-forge, impact-frame
