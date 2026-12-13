# Fancy Slash

**What it is**: an R6 iai (quick-draw) katana cut: wind-up glint, one white slash through a victim, then a frozen "everything is cut" moment where a looping barrage of slash/impact sprites slows down to 10 % speed, and finally the sheath ends it. Element: slash (pure white #ffffff, greyscale smoke, black highlight on the victim). Skill type: melee slash / technique demo (Moon Animator 2 + ForgeVFX).

Source: `tables/effects/Fancy Slash.md`, `dumps/effects/Fancy Slash.txt`, scripts `00_Workspace_KatanaVFX_VFX_local.lua`, `41_ReplicatedStorage_Effects.lua`. 83 emitters, 5 beams, 11 mesh effects on one Part `VFX` with three attachments: **Windup**, **Slash**, **Barrage**. Timing is in the Moon Animator 2 save `ServerStorage/MoonAnimator2Saves/VFX` (367 frames at **60 fps** = 6.12 s, matches the KeyframeSequence 6.117 s).

## Layer table

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| glint (Windup) | Charge: Bright Gleaming Star + Star4 (life 0.06, 2.9 st, Br 15), black + white streaks (speed 28–230, 2x2, EmitDuration 0.5) | 0.08 | 0.5 + 0.06 | 73245886600206, 17062426399, 97073167273125 | the sword-glint before the draw |
| charge pops | Emit/On: Full short impact (LE **−2.35** Br 8.75), Swirl Outline (ω 1000), Circle72, chromatic spark ×6 (EmitDuration 0.1); Emit/Spark: specs, star impact, Flare199 | 0.08 | 0.05–0.43 | 115475105765006, 106231215266919, 90473195102029 | small sharp tells around the hand |
| windup meshes | Impact DecalMesh, Circle, Shockwave | 0.08 | 0.1–0.4 | 8216160845, 13348146849 | ring + flash shape |
| highlight | `Juni.Highlight` (white fill/outline) emitted with the wind-up; victim Highlight fill **#000000** outline white | 0.08 | ? (tween data in RayValues, unreadable) | — | flashes the hero white, turns the victim into a black silhouette |
| slash arc | Main/Slash ×5: Glowing, Shaded 24 (LE 1), Chromatic, Medium Glowing **Dark**, Stylized Fire; 10–11 st, rotations 45/180/200/−90, Z −0.15…0.1 | 1.35 | 0.2 | 13580352351, 104528372666221, 117487421159630, 107491452097107, 124528317992705 | 5 differently-angled crescents stacked into one rich arc |
| slash beams | BeamSlash ×3 (width 25/5/15 → 0, curve ±13.3, Br 5/50), Beam100 + black swirl beam (#000000) | 1.35 | 0.25 | 132896267631926, 85772363699785, 15881443696 | crisp curved blade line, black swirl for contrast |
| hit flash | Hit/Impact: Fuller impact ×3+4 (24 st), Impact7, Impact40, Blank White 2x2 (**LE −50** Br 15), lens lines 20–25 st, Rainbow Lens Flare + Blurred Spec (1.25 s) | 1.35 | 0.1 (flare 1.25) | 77765352190188, 13801373992, 101943315608494 | a 6-frame white pop at the victim |
| hit debris | solid wind beziers ×8 (LE −5, speed 50–80), Cartoon AOE ×6, OffCentered Spec ×8, fog debris ×6 (speed 15–60 d4–7) | 1.35 | 0.2–1.5 | 76974401034497, 118104965185066, 15419187058 | outward burst |
| embers | 4 × "Embers/_" parts, each 6 emitters (Spec 57 ×10 LE −5 Br 50, fog debris, Noisy Cursed Energy, Energy Esque, Greyish Smoke white→black), locked, speed −5.5…27.5 d8–10 | 1.35 | 0.6–2 | 15419161283, 14842257638, 16172858603 | floating ash that hangs in the freeze |
| wind + ground | Wind20/34/51 (8 st, 0.8–1.5 s), ground smoke ×30 (speed 20–60 d10), shockwave DecalMesh, Windy/Circle/Circle2 meshes (0.1–0.8 s) | 1.35 | 0.1–1.6 | 74899887803900, 14050551379, 15068135889 | air pressure + ground reaction |
| barrage loop | Barrage/Main: Impact (6, Rate 20, Blurred Spec Rate 5), Slashes (4 × Rate 20), Impact part (7 × Rate 20, life 0.05), Circle/Windy meshes 0.1/0.2 s | enabled 1.35 → 5.20 | 3.85 | 13801373992, 85243072462010, 104528372666221, 18140248952 | "the air keeps getting cut" after the slash |

## Timing (Moon save, frame / s at 60 fps)

- **f5 (0.08 s)** marker "Start": `emit(Juni.Highlight)` + `emit(VFX.Windup)`.
- f5 → 20: camera FOV 70 → 67.5 (f10) → **58** (f20) slow push-in; ColorCorrection f10–20 Contrast +1, Saturation +1, Brightness +0.1 (scene pops during the wind-up), back to 0 at f35.
- 0–0.6 s draw (hand/sword fast), **0.62–1.2 s still hold** (Torso 0.1–0.6 studs/s) = the iai pause.
- f81: FOV 56.
- **f80–81 (1.33–1.35 s) the cut**: Right Arm 18.5 studs/s for 3 frames. **f81 marker "Slash"**: `emit(VFX.Slash)` + `enable(VFX.Barrage)`.
- **f82–86 strobe impact frame**: ColorCorrection Contrast **+10, −10, +10, −2, +1**, Saturation **−1, −1, +1, −1** on consecutive frames, back to 0 at f87. Five frames of flicker = an anime impact flash without a white screen.
- **f81 → 90 FOV 56 → 70**: snap back out in 9 frames (camera "recoils" with the hit).
- 1.5–5.1 s: the swordswoman holds almost still (0–0.5 studs/s, sword Handle 0.0 for 3.6 s).
- **f135 (2.25 s) marker "Slow"**: `tweenTimescale(TweenInfo 0.25 s Cubic Out, 0.1)` — every ParticleEmitter in Barrage tweens **TimeScale 1 → 0.1** over 0.25 s = particle hit-stop / bullet time.
- f160–310: CC Contrast/Saturation +0.1, Brightness −0.1 (slightly darker, crisper freeze); FOV 70 → 68 → 66 (slow creep in).
- **f311–312 (5.18–5.2 s) sheath**: Handle speed 44 studs/s. **Marker "End"**: `disable(Barrage)`, `emit(Juni.Highlight)` again, and TimeScale back (code truncated in dump; the LocalScript copy tweens to 1 with default 0.1 s TweenInfo). FOV 66 → 70 (f315), CC back to 0.
- No sound, no camera shake (camera CFrame static; FOV only).

## Why it is good

- **The freeze is in the particles, not the animation**: TimeScale 1 → 0.1 over 0.25 s Cubic Out while the barrage keeps emitting at Rate 20 — sprites hang in the air like a manga panel. The sheath at 5.2 s releases it.
- **Strobe impact frame**: 5 frames of ±10 Contrast flicker reads as a flash but never blinds; cheaper and cleaner than a white frame.
- **Camera breathing**: slow push 70 → 58 during the wind-up, then +14 FOV in 9 frames at the cut (a camera kick-back), then a slow 2–4° creep during the freeze.
- **Monochrome**: everything is #ffffff; contrast comes from LE −2.35 … −50 "solid" sprites, black swirl beam, black victim Highlight and white→black smoke. Pure value design.
- **Layered arc**: 5 slash textures at different rotations (45°, 180°, 200°, −90°) and ZOffsets (−0.15…0.1) build one thick, irregular crescent.
- **Fast in, slow out**: flashes 0.05–0.1 s, arcs 0.2, beams 0.25, debris 0.2–1.5, embers to 2 s (and to 20 s of screen time once slowed to 0.1).
- **Animation sync**: VFX markers sit exactly on the animation key moments (draw → hold → 3-frame cut → long still → sheath).

## Weak or risky

- Barrage: 17 emitters at Rate 20 ≈ 325 particles/s for 3.85 s (fewer after TimeScale 0.1 — check in Studio); with life multiplied ×10 by the slow-down, many sprites stay alive at once.
- `Blank White 2x2` with **LightEmission −50** and Spec LE −5 Br 50: extreme values; may behave differently across graphics levels.
- `Effects` module hardcodes `workspace.KatanaVFX.VFX.Barrage` and is `require`d from a Moon marker; markers only run in Moon preview. A game needs a runtime version (animation events → emit/enable/tween TimeScale).
- Highlight tween values are in RayValues the dump cannot read; re-create the flash by hand.
- R15 head spoof model on an R6 rig (`Anti-Juni_KatanaR15HeadSpoof`): cosmetic, harmless. Third-party textures need re-upload.

## Reusable rules

- **Particle hit-stop**: after the cut, tween every emitter's TimeScale to 0.1 over 0.25 s (Cubic Out); restore to 1 over 0.1 s on the follow-up beat (sheath, next hit).
- **Strobe impact frame**: on the 5 frames after contact, key ColorCorrection Contrast +10/−10/+10/−2/+1 and Saturation −1/−1/+1/−1, then 0.
- **FOV kick**: push in 12° over 15 frames during the wind-up, snap out +14° in 9 frames on the hit.
- **Iai rhythm**: draw 0.6 s → hold 0.6 s → cut in 3 frames → hold 3–4 s with looping barrage → sheath ends the effect.
- **Thick arc**: stack 4–5 slash sprites, life 0.2, size 10–11, rotations spread 45–200°, ZOffset −0.15…0.1, one of them dark.
- **Silhouette victim**: Highlight FillColor #000000, OutlineColor white, during the freeze.
- **Barrage loop**: slash + impact sprites at Rate 20, life 0.05–0.1, enable on hit, disable on the resolving beat.

## Library card

- description: "White R6 iai katana slash: glint, 3-frame cut, 5-frame contrast-strobe impact frame, then a looping slash barrage frozen to 10 % TimeScale until the sheath; Moon Animator markers at 60 fps."
- tags: slash, katana, iai, white, monochrome, hit-stop, timescale, impact-frame, r6, moon-animator
