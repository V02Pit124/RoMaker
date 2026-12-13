# Clorinde Skill

**What it is**: three flintlock-pistol shots in Clorinde's (Genshin) electro style on an R6 rig: muzzle blast, a bullet that flies a 0.3 s bezier with trails, dark-violet wind rings travelling down-range, short jagged lightning, and a bigger third shot with debris and lingering rings. Element: lightning (violet #8176fc → navy #0e0e52 ramp, with a warm #ffdfd4 → #dc5b44 variant) plus dark smoke. Skill type: projectile (3-hit gun combo).

Source: `tables/effects/Clorinde Skill.md`, `dumps/effects/Clorinde Skill.txt`, script `00_EzEntryGun_Script.lua`. A model (.rbxm): three anchored parts `ClorindeSkill`, `ClorindeSkill2`, `ClorindeSkill3` (1st Shot 65 rows, 2nd 65, 3rd 89 = 194 emitters, 9 trails, 9 Highlights), plus the rig `EzEntryGun` with KeyframeSequence "Clorinde Skill" (Phase Animator, 3.333 s). Built with VFX Forge-style attributes (EmitDelay, EffectDuration, Bezier `Duration`, Lightning `Jaggedness/Segments/Dissipate`).

## Layer table (per shot; start = shot emit)

| layer | what it is | start s | dur s | texture id | why |
|---|---|---|---|---|---|
| muzzle core | Shot: Impact49, LightningNew2/3, Lightning30, Impact65, speedline1, shards, Upwards impact 4 — all VelPar speed **76**, life **0.28**, 1.2–2.7 st, Squash, ramp #eaddff→#8176fc→#6b57dc→#0e0e52 | 0 | 0.28 | 121440295632927, 86186431822396, 17005865240, 86100421716343 | forward-shooting electric streaks |
| muzzle glow | High Glow 2x2 | **0.034** | 0.28 | 11189071174 | 2 frames late: the glow blooms after the streaks |
| muzzle blast | Impact: Filled hollow impact (LE **−1** Br 10, warm ramp), Impact6122/9/Large (3.6 st, 0.2 s), Sprint Burst + Push (#090512 **near-black**, speed 54, Squash), Blurred Spec 6 (LE 1), Circle Radial Fading (1 s) | 0 | 0.2–1 | 71119868215891, 115257157082446, 79948426035004, 14379736824 | a dark punch with a bright rim |
| impact2 sparks | Impact2: shards, Lightning25/13/30, Directional/Arrow/Upwards impact, "Stylized Shard black", dark-inside lightning (5 each, speed 22–54, 0.25 s, Squash) + OffCentered Spec ×10 | 0 | 0.25–0.8 | 109409005018110, 17005839768, 8708744804, 133251338098969 | jagged spray around the muzzle |
| bullet | Bezier: Part flies a 2-point bezier in **0.3 s** (3rd shot **0.35 s**), trails BeamErased swirl (#b79cf0, life 0.15, width 4), beamd (#512cd6, 0.1), WispBeam (#0b061e dark, 0.15) | 0 | 0.3 | 7071778278, 94971612927662, 94246944406791 | visible projectile with a dark + light trail pair |
| lightning bolts | Lightning: Segments 3, Jaggedness 0.1–0.18, width 0.09 → 0.18, length 0.5 → 1, Duration 0.05, Dissipate Scale 0.1 s, colour #d6cbf7; 3rd shot also "Lightnings" EmitCount 3, 0.1 s | **0.1** | 0.05 + 0.1 | (procedural) | 3-frame crackle after the shot |
| wind rings (travel) | DarkWind @ −2 studs and DarkWind2 (delay **0.05**), DarkWind3 @ **−17 studs** (delay **0.1**): Wind26/Wind1 (#0d0922 dark, 0.55 s), "5" (ramp, 0.15 s), Wind43 (white, 0.2 s), VelPerp, ω ±180 | 0.05 / 0.1 | 0.15–0.55 | 107577948223334, 135948969663723, 92824085650493 | rings appear along the bullet path = travel at ~150 studs/s |
| ground | Ground Wind (Smokey Impact + Wind19, @ −2.6 down / −6.1 forward, 0.4 s); SmokeGround (#0d0724, 0.6–1 s) | 0 | 0.4–1 | 70631714895628, 11627083142 | floor reaction under the gun |
| smoke | Smoke: Greyish Smoke, Water Splash 8, Smoke Debris, Dark Grey Smoke 2 (#0d0724 **dark violet**, speed 22–49, ZOffset −2) | 0 | 0.4–1 | 16172858603, 14198059051, 11627083142 | dark body behind the glow |
| particles | OffCentered Spec 84 ×10 cold + ×10 warm (LE −1 Br 15, speed 31–58 d10) | 0 | 0.5–1 | 13047163430 | two-tone sparks |
| meshes | 6 MeshPartMesh + DecalMesh (0.28–0.5 s); 2 of them Neon #8162ff with a **Highlight Fill #000000, FillTransparency 0** | 0 | 0.28–0.5 | meshes 92186084064759, 105815365297419 | black-core electric shells (ink look) |
| 3rd shot extras | Impact3 (Circle21/13 8 st, Fuller impact, glass/spec ×5 speed 45–75), Wind (Wind Crescent, Water Splash 5 + Erica wave 8x8, speed 65–100, 1–2 s), Debris (3 × 6 rocks, speed 50–80, one **black**), smoke ×10/8/8/4, meshes 1.5 s (delay 0.1 / 0.2) and 0.25 s (delay **0.276**) | 0–0.276 | 0.3–2 | 16878089168, 18838828771, 7216855595, 626588936 | finisher: more mass, rocks and a long fade |

## Timing

- Animation "Clorinde Skill": 3.333 s, three keyframes named **"Flare"** at **0.5, 1.25, 2.083 s** (shot frames 30, 75, 125 at 60 fps; gaps 0.75 s and 0.83 s). These are the hooks where Shot 1/2/3 should be emitted (the file has no script that does it).
- Arm motion around each Flare: the shooting arm holds still (0.12–0.48 s, 1.2–1.4 s), then snaps 7–20 studs/s (recoil) right at the flare; the third shot has the biggest snap (**38 studs/s** at 2.37 s) and the body rises 1.8 studs (2.35–2.48 s) then holds 0.85 s to the end.
- Per shot: 0 muzzle + blast + smoke + bullet start → 0.034 glow → 0.05 near wind rings → 0.1 far ring (−17 studs) + lightning (lives 0.05 s, dissipates 0.1 s) → **0.276 / 0.3 bullet arrives** (Bezier Duration 0.3, 3rd 0.35; a 3rd-shot mesh with delay 0.276 marks the arrival) → 0.28–0.5 meshes end → 1–2 s smoke and 3rd-shot rings fade.
- Script (`EzEntryGun/Script`): a Highlight on `workspace.EzEntry2`, FillTransparency 1 → 0 with TweenInfo **0.45 s Quad Out, reverses = true** (0.9 s round trip), and `workspace.CriticalPunch.PointLight` Brightness → 10 with the same tween. Neither `EzEntry2` nor `CriticalPunch` exists in this file → leftover from another project; the idea (flash the caster white + light pulse) is still useful.
- No camera shake, no sound, no hit-stop in the file.

## Why it is good

- **Delay chain = travel**: 0 at the muzzle, 0.05 s at −2 studs, 0.1 s at −17 studs, bullet lands at 0.3 s. The rings march down-range without moving any part.
- **Two-frame glow lag** (0.034 s): the streaks fire first, the bloom follows; makes the shot feel like it "ignites".
- **Value**: every shot has near-black layers (#090512 Push/Sprint Burst, #0d0724 smoke, #0b061e WispBeam trail, black Highlight on Neon meshes) under violet LE 0 Br 10 sprites. Electro reads purple, not white.
- **5-stop colour ramp** #eaddff → #8176fc → #6b57dc → #290578 → #0e0e52: each sprite cools and darkens as it dies (fast in, dark out).
- **Short life**: the core is 0.2–0.28 s, lightning 0.05 s; the gun stays snappy for a 0.75 s cadence.
- **Escalation**: shot 3 adds 24 emitters (89 vs 65), rocks, 1–2 s wind waves and 1.5 s rings, plus a longer bullet (0.35 s) and the biggest recoil.

## Weak or risky

- 194 emitters and 9 Highlights for three shots; Highlights are limited (31 active per client) — 9 Neon+Highlight meshes per combo is costly if several players shoot.
- Shots are three fixed copies at fixed world positions (anchored parts at (−98, 3.5, 287.5) etc.); a game must attach them to the gun barrel.
- The script references objects that are not in the model (would error).
- Bezier/Lightning/Highlight behaviour depends on the Forge emitter runtime; without it only plain particles play.
- Third-party textures; re-upload. Rig is R6 (good).

## Reusable rules

- **Down-range delay chain**: rings at distance d get EmitDelay = d / 150 (−2 st → 0.05 s, −17 st → 0.1 s); bullet bezier 0.3 s for ~45 studs.
- **Muzzle core**: 8–10 streak sprites VelPar speed 70–80, life 0.25–0.3, size 1.2–2.7, Squash on; one glow sprite delayed 0.034 s.
- **Dark punch**: 2 near-black sprites (#090512) speed 50–55, life 0.2, Squash, under a LE −1 Br 10 rim sprite.
- **Electro ramp**: #eaddff → #8176fc → #6b57dc → #290578 → #0e0e52 over the life; LE 0, Brightness 10.
- **Ink mesh**: Neon mesh coloured #8162ff with a Highlight FillColor #000000 FillTransparency 0, life 0.28–0.3.
- **Gun combo cadence**: shots 0.75–0.83 s apart, arm hold 0.2–0.35 s then a 2–3-frame recoil snap; last shot +35 % particles and 1.5 s lingering rings.
- **Lightning crackle**: 3 segments, jaggedness 0.1–0.18, life 0.05 s, dissipate 0.1 s, delay 0.1 after the muzzle.

## Library card

- description: "Three-shot violet electro pistol combo (R6): muzzle streaks, dark punch, 0.3 s bezier bullet with trails, wind rings delayed along the path and a heavier third shot with rocks; Flare keyframes at 0.5 / 1.25 / 2.083 s."
- tags: lightning, electro, gun, projectile, combo, violet, bezier, r6, genshin, dark-core
