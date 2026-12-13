# Red Cube

**What it is**: a camera-animated R6 sword cutscene (a "katana of deflection" character) with red-orange fire, a glowing cube motif, a dash, a slash, a purple-tinted impact and ground bursts. Element: fire + slash + impact/explosion. Skill type: ultimate (cinematic).

Source: `tables/effects/Red Cube.md`, `dumps/effects/Red Cube.txt`, `dumps/effects/Red Cube.scripts/00_..._cutscene.lua` + the VFX Forge EmitModule (23 modules). 227 emitters (the VFX folder is saved twice: Workspace + ReplicatedStorage, so ~114 unique), 12 beams, 1 trail, 2 mesh-flipbook models, 2 "cylinder" mesh tweens, 1 Neon cube mesh. Rigs are **R6** (RigType 0).

## Layer table (unique layers)

| layer | what it is | count / life | texture id | why |
|---|---|---|---|---|
| charge | `charge`: sci-fi circle 3 (10, size 8 → 0), Retro Swirl (7 → 0), Flare134New + Vignette Lens Circle (10 → 0, life 1.2), Chromatic Fading Circle, light ray ×5, Bezier 1 ×5 | 1–10 / 0.5–1.2 | 75512937974560, 2048097307, 90246218106752, 122583135220918 | everything shrinks to the hand = gathering |
| hand star | Right Arm Star138 ×1 black-red (LE 0) + ×2 orange (LE 1 Br 5) | 1–2 / 0.6 | 13903581452 | glint on the sword hand, dark copy behind |
| body aura | `Torso/right`: Grey Smoke 6 ×2, Stylized Smoke39, Low-res smoke, Diamond Spec, OffCentered Spec 17, Flare, Vignette, + 4 beams (Curved smoke, Fancy smoke 4, Full wind 2, Movement) | rate for 1 s / 0.2–1 | 80330286700273, 13726321388, 13315699616, 8965648552 | fire wrapping the arm and torso |
| right specs | Butterfly, Low-res Chromatic Smoke, Spec38/Spec7/OffCentered 67, purple #866eff, speed 30–225 d7 | 5 each / 0.13–1 | 95131970461822, 80300446146363 | purple accent sparks |
| boost (dash) | Fire16/23/36 (VelPar, speed 50–100, Squash 0 → 0.82), Fire123/31 ×20, Glowing Cube ×5, hexagon-cube ×10, Sideways Spec 73 ×10, Vignette ×10, 2 fire beams | for 0.2 s / 0.2–1 | 16846880120, 96626727980511, 139855447990182, 72320817855123 | the burst of speed; little cubes carry the "red cube" theme |
| step | Light Ray ×10, Vignette, OffCentered Spec ×5, hexagon-cube ×5 | 1–10 / 0.2–1.5 | 14128173698 | footstep pop at the dash start |
| slash | 6 slash sprites (Drawn, Glowing Simple 2, Normal Basic 2, Shaded 43, Thick Flame, Water Slash 5) size 6.5–9, VelPerp, LE 0, ramp #ff4e22 → #410000 → black | 1 each / 0.3–1 | 80275361728655, 112992912425881, 114761326987204 … | stacked arcs, short bright + long dark |
| slash wind | Wind1 ×5 at **LE −2 and −5**, Br 10 | 5 / 0.3–0.9 | 76109550912270 | dark-red wind streaks that stay solid on bright fire |
| slash debris | OffCentered Spec, Spec7, hexagon-cube, line (Squash 2), speed 20–50 d5 | 10 each / 0.5–1.5 | 13887114225, 84208535416388 | sparks off the blade |
| impact | Impact34, Impact346, Impact542, Impact76, Unique Chromatic Star Shine (size 20), Noise Shard Impact (LE 1 **Br 20**), Strange Overlay Shards (dark #1a0a34), Upwards Shard, light ray (22.5), Heat Haze Lens Flare (12, life 0.05), Vignette (15–22.5) | 1–3 / 0.05–0.5 | 16892294888, 15264848485, 127261152401550, 16015157826 … | the purple/blue-tinted hit: colour shift away from orange makes it pop |
| impact core | "impac" LE **−5** Br 2, VelPar, Squash 0 → −1 | 1 / 0.2 | 104460232982269 | a solid dark-red streak in the flash |
| ground / ground0 | AE_Impact_03 (13 → 0, life 0.1), Light Ray ×10, Cartoony Shards / Star Impact Dissolve ×5, Smoke Dispersing ×20 (life 0.2–2), Wind31, Slash4, Circle46 dark #660a0a, circleflipbook2, Fire50 ×10, hexagon-cube ×20, light beam ×10–20 | 1–20 / 0.1–2 | 138487779668330, 131725470525741, 87435985713613 | ground burst and dust ring |
| meshes | 2 "cylinder" Start/End mesh tweens (Neon #ff4d21 + textured rock), mfb1/mfb2 mesh flipbooks (decal frames in `Textures/1…22`, ~16 frames each), Neon cube | EffectDuration 1, EmitDuration 0.2 | meshes 79234694057897, 93239634281161, 94329640711135 | 3D ground crack/cylinder and the red cube itself |
| screen | Lighting ColorCorrection Br 0.1, Contrast 0.2, Saturation 0.1, tint #fffdee; Blur 3 (always on in the place) | — | — | warm graded look for the showcase |

## Timing

- Script: on **E** the player animation (`rbxassetid://137724239668535`) and a camera rig animation (`rbxassetid://71854501551150`) play; `RenderStepped` copies `cam.CamPart.CFrame` to the camera. A FovPart/FieldOfView folder suggests an animated FOV (default 70).
- Local KeyframeSequences in the file run 3.767 s (227 keyframes ≈ 60 fps bake).
- **The cutscene script never calls the EmitModule** and there are no keyframe markers in the file. All EmitDelays are 0. So the VFX timing per beat (charge → step/boost → slash → impact → ground) is **not recoverable** from this file; it was probably fired from Moon/Phobos events that are not saved here.
- Per-emitter: `EmitDuration` 0.2 (boost), 0.4 (Bezier), 1 (torso aura); `TimeScale_Duration 0.1` on 30 emitters (a VFX Forge time-scale attribute, likely a short slow-mo; unclear).

## Why it is good

- **Theme object**: little Glowing Cube and hexagon-cube particles in the dash, steps, slash and ground tie the whole cutscene to the "red cube".
- **Value**: slash ramps from #ff4e22 to #410000 to black; wind streaks at LE −2/−5 and an impact core at LE −5 stay dark and solid on top of bright fire.
- **Hue shift at impact**: everything is orange-red except the impact (purple #8d30ff, #a95eff, blue #4e57ff, pink→blue Vignette). The colour change marks the hit frame.
- **Fast in, slow out**: impact sprites 0.05–0.2 s, ground smoke up to 2 s, cylinder meshes 1 s.
- **Camera is animated** (not shaken): the cut is framed by a keyed camera with FOV.

## Weak or risky

- ~570 particles from EmitCount per copy (sum 1144 for both copies) + 0.2–1 s rate bursts; heavy but it is a cutscene.
- Duplicate VFX folder (Workspace + ReplicatedStorage): delete one before use.
- Animations are asset ids owned by the author → need re-upload; camera/player anims are R6.
- Lighting Blur 3 is always on in the place file; do not copy it into a game.
- No trigger timing (see above). VFX Forge module licence forbids use in plugins/tools; read it as data only.

## Reusable rules

- Gather: 4 rings/flares on the hand, size 7–10 → 0 over 0.5–1.2 s, transparency 0 → 1, LE 0.5–1.
- Dash burst (0.2 s): fire sprites VelPar speed 50–100, Drag 5, Squash 0 → 0.8, life 0.2–0.3; 20 Fire123 at speed 20–100; 5–10 theme shapes.
- Slash stack: 4–6 arc sprites size 6.5–9, life 0.3–1, the shortest is the brightest (Br 4–10), the longest goes to black.
- Dark wind on fire: Wind texture LE −2 to −5, Br 10, life 0.3–0.9, size 5–7.
- Hit hue shift: if the skill is orange, make the impact frame purple/blue (#8d30ff, #4e57ff) for 0.1–0.2 s.
- Lens hit: Chromatic Heat Haze size 12 life 0.05 + Vignette size 15–22.5 life 0.2.

## Library card

- description: "R6 katana cutscene with an animated camera: hand charge, fiery dash with little glowing cubes, stacked red slashes, a purple-shifted impact and ground bursts (VFX timing not included)."
- tags: cutscene, katana, slash, fire, impact, dash, camera-animation, R6, red, cube
