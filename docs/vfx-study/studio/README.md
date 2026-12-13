# Studio pass (2026-12-04)

Every Roblox library item was inserted into an EMPTY place (`VFXStudyEmpty.rbxlx`, a second Studio started from a
hand-written file; the spear game place was never touched), next to an R6 dummy at the origin. Scripts were disabled
and sounds muted, parts anchored, emitters fired once (`EmitCount` attribute after `EmitDelay`, else Rate × 0.25,
max 120 each), beams and trails enabled. Three stills per item (`-0-placed`, `-1-burst`, `-2-tail`), then
`VFXStudy_Item` was destroyed; after every item only Baseplate, Terrain, Camera and the dummy were left. Nothing was saved.

Tools: `tools/studio-pass.mjs`, `tools/studio-flipbooks.mjs`. Contact sheets: `sheets/burst-1..5.png`.
Videos (Play mode, Client capture): `video/skill-kit-day2.mp4`, `video/skill-kit-day4.mp4`, `video/cool-slash-r6.mp4`
(+ `-strip.png` frame strips at 8 fps).

Limits:
- Stills are edit-mode captures, so effects that are driven by scripts (tweens, mesh flips, Moon markers) only
  show their emitters.
- Two huge place backups were skipped: Fancy Slash's 151,130-instance and Raiden's 236,456-instance ServerStorage
  dumps. A child-by-child budget of 25,000 instances prevents a Studio disconnect.

## What Studio showed that the files did not
- **Flipbook grids.** Roblox plays only 2x2, 4x4 and 8x8.
  - The 4x4 sheets (Fire Blob, Fire Puff, Star Burst, Toon Flame, Splash Curl…) play frame by frame.
  - Every 5x5, 5x7, 6x5, 6x6, 3x4, 4x8 and 5x4 sheet shows the WHOLE sheet as one particle (`flipbooks-row*.png`).
  - 18 of the 35 library sheets need repacking to 4x4 or 8x8 before use; 8 are 4x4 and 9 are single images.
- **Lights flood an empty map.** Skill Kit Day 2's gold light washes out the floor; Blue Slash's stacked
  LightEmission blows out the frame on a grey map. The showcases were tuned on dark stages (Sol Badguy, Fancy).
  On a bright game map: lower Brightness and add a dark twin.
- **Looping streams.** Day 4's flame emitters have Rate > 0, so they never stop unless a script disables them.
- **Peak timing on video.** Day 2 peaks 0.6–1.1 s after the fire and is gone by 1.4 s. Day 4 peaks at 0.25–0.4 s.
  Both are faster in, slower out, as the offline breakdown said.
- **Trails need motion.** Spiral Trail and Water Trails show nothing on a still; test them on a moving part.
- **R6.** Cool Slash Animation is an R6 KeyframeSequence and plays on RoMaker's R6 rig. The Skill Kits are R15
  (RightHand, UpperTorso) and need their attachments moved to Right Arm and Torso.

## Video of every item

- **What exists:** `video/<item>.mp4` for all 55 Roblox files.
  - How: `tools/studio-video.mjs` inserts the item, starts Play, pins a scripted camera on the emitters every
    frame and hides the player's avatar. It records about 3 s, fires every emitter (EmitCount/EmitDelay), swings
    Trail carriers in a circle so trails draw, then stops Play and destroys the item.
  - One frame at 1 s from each video: `sheets/video-1s.png` (order in `sheets/video-1s-index.txt`).
  - The first take (`video/videos-take1.json`) lost the camera to the PlayerModule when the avatar spawned, so
    every video was re-recorded with the camera pinned.

## Meshes and .blend files in Studio

- **How:** Blender 5.1 runs in background with `--disable-autoexec`, so no Python inside the downloaded .blend
  files runs (their drivers failed, as expected). It exported the 5 library meshes and up to 12 largest meshes of
  each .blend as OBJ (`tools/blender-mesh-export.py`, info in `meshes/<source>/info.json`).
- **In Studio:** `tools/studio-meshes.mjs` turned each OBJ into a Roblox `.mesh` (version 2.00) in Studio's
  `content/romaker` folder and showed it as a SpecialMesh on a row of parts in the empty place: one still
  (`meshes/<source>-still.png`, sheet `sheets/meshes-still.png`) and a spinning Play-mode video
  (`meshes/<source>.mp4`). The parts and the copied .mesh files were deleted afterwards.

| Source | in Studio | what it holds |
|---|---|---|
| Mesh Flipbook Slash.obj | 1 mesh, 1,344 tris | one crescent blade; loads and reads as a slash arc |
| Stylized Wind Mesh 3.fbx | 2 meshes, 1,750 tris each | an open half-bowl and a full funnel |
| Stylized Wind Mesh Var1–3.fbx | 1 mesh each, 3,500 tris | wind bowls with a lip; a scrolling texture makes them wind |
| Gun Fight.blend | 12 of 51 objects | gun models (3,942 tris), 17 actions (one 602 frames), 60 fps |
| Practice.blend | 12 of 27 objects | weapon handles; 5 actions, 60 fps, 0–249 |
| Practice 2.blend | 12 of 31 objects | weapon handles; 1 action 0–242, 60 fps |
| Swing Slash.blend | 12 of 44 objects | knife packs up to 19,519 tris, too heavy for Roblox without decimation; ArmatureAction 0–363 at 60 fps |

- **Traps:**
  - The .blend animations are 60 fps rigs; Roblox keyframes are time-based, so export at 60 fps or bake.
  - The 19.5k-triangle knives must be cut under Roblox's 20k-per-mesh limit with a margin, so about 5k for an effect.

## Not testable in Studio (decision)

- **`.zvfx` (ZV Studio) and `.forgelib` (VFX Forge 3.0 plugin):** these are authoring projects for those tools.
  Neither tool is installed, and installing a plugin needs the owner's yes.
  - Read from the files: Fire template is a 1024² 4x4 flipbook at 16 fps over 3 s with 1 layer.
  - Mesh slash project is a 4x4 flipbook at 24 fps over 3 s with 2 layers.
  - "2 strange slashes" holds 2 Sprite projects, 24 frames at 24 fps.
  - What they render is a flipbook; the library's flipbooks were tested above.
- **The two reference videos** were studied frame by frame with ffmpeg (`../video/`). They were also played in
  Studio: converted to WebM in `content/romaker`, shown in VideoFrames on two screens behind the R6 dummy and
  recorded (`video/reference-videos-in-studio.mp4`). Both loaded and played; the screens and copies were deleted.

## Per item

| Item | inserted | emitters / beams / trails | particles emitted | what the capture shows | still · video |
|---|---|---|---|---|---|
| Skill Kit Day 3 (Dragonwound) | yes | 30 / 2 / 3 | 512 | pink pillar + petals + ground glow; the crescent needs its script | `Skill-Kit-Day-3-Dragonwound--1-burst.png` · `video/Skill-Kit-Day-3-Dragonwound-.mp4` |
| Skill Kit Day 1 (base place) | yes | 55 / 0 / 3 | 553 | base map with the orange burst; R15 arena | `Skill-Kit-Day-1-base-place--1-burst.png` · `video/Skill-Kit-Day-1-base-place-.mp4` |
| Skill Kit Day 2 (Flame Grant, Golden Vow) | yes | 56 / 0 / 2 | 693 | gold burst peaks 0.6–1.1 s after the fire, gone by 1.4 s (video); the always-on gold light floods the floor | `Skill-Kit-Day-2-Flame-Grant-Golden-Vow--1-burst.png` · `video/Skill-Kit-Day-2-Flame-Grant-Golden-Vow-.mp4` |
| Skill Kit Day 4 (Light Thrust) | yes | 55 / 8 / 11 | 347 | purple burst peaks 0.25–0.4 s (video); flame streams keep looping because their Rate > 0 | `Skill-Kit-Day-4-Light-Thrust--1-burst.png` · `video/Skill-Kit-Day-4-Light-Thrust-.mp4` |
| Acid Crescent | yes | 0 / 3 / 0 | 0 | green crescent visible; beams only, no emit needed | `Acid-Crescent-1-burst.png` · `video/Acid-Crescent.mp4` |
| Artemis Arrow Rain | yes | 287 / 0 / 15 | 698 | green arrow heads + glints read well at distance | `Artemis-Arrow-Rain-1-burst.png` · `video/Artemis-Arrow-Rain.mp4` |
| Blue Slash | yes | 225 / 55 / 6 | 1188 | flash blows out the frame on a grey map (LightEmission stack): too bright without the dark showcase map | `Blue-Slash-1-burst.png` · `video/Blue-Slash.mp4` |
| Clorinde Skill | yes | 194 / 0 / 9 | 744 | camera framing missed the effect (the item spans 1,000+ studs); offline breakdown stands | `Clorinde-Skill-1-burst.png` · `video/Clorinde-Skill.mp4` |
| Color Orb | yes | 44 / 12 / 0 | 112 | teal/red shell + dark smoke reads; good silhouette | `Color-Orb-1-burst.png` · `video/Color-Orb.mp4` |
| Debris Decals | yes | 0 / 0 / 0 | 0 | decal parts render dark (textures load from Roblox ids) | `Debris-Decals-1-burst.png` · `video/Debris-Decals.mp4` |
| Domain Expansion Pop | yes | 0 / 0 / 0 | 0 | nothing visible without its script (tweened mesh) | `Domain-Expansion-Pop-1-burst.png` · `video/Domain-Expansion-Pop.mp4` |
| Double Fire Slash | yes | 409 / 20 / 0 | 462 | orange crescent with a hot core, readable | `Double-Fire-Slash-1-burst.png` · `video/Double-Fire-Slash.mp4` |
| Fancy Slash | yes | 83 / 5 / 0 | 332 | white/black manga slash reads; 151k-instance ServerStorage backup skipped | `Fancy-Slash-1-burst.png` · `video/Fancy-Slash.mp4` |
| Flame Spell | yes | 48 / 0 / 10 | 254 | small rune + ring; the flame needs its script loop | `Flame-Spell-1-burst.png` · `video/Flame-Spell.mp4` |
| Force and Reactor Presets | yes | 11 / 0 / 0 | 44 | grey smoke burst, fine | `Force-and-Reactor-Presets-1-burst.png` · `video/Force-and-Reactor-Presets.mp4` |
| Hanami Lotus Swarm | yes | 1260 / 0 / 0 | 1800 | small flames and rings; 1,260 emitters is far over a gameplay budget | `Hanami-Lotus-Swarm-1-burst.png` · `video/Hanami-Lotus-Swarm.mp4` |
| Ink Swing | yes | 171 / 0 / 5 | 236 | black ink ring with a white core reads on grey | `Ink-Swing-1-burst.png` · `video/Ink-Swing.mp4` |
| Jaxelos Cosmo | yes | 90 / 0 / 1 | 217 | gold arc + blue sparks; the implode needs its script timing | `Jaxelos-Cosmo-1-burst.png` · `video/Jaxelos-Cosmo.mp4` |
| Jaxelos Explosion | yes | 167 / 27 / 1 | 309 | blue dome with a dark rim and white shock ring, strong read | `Jaxelos-Explosion-1-burst.png` · `video/Jaxelos-Explosion.mp4` |
| Lava Mesh Wall | yes | 0 / 0 / 0 | 0 | hidden behind the dummy in the still (mesh only) | `Lava-Mesh-Wall-1-burst.png` · `video/Lava-Mesh-Wall.mp4` |
| Lotus Slash | yes | 521 / 40 / 6 | 664 | green/orange petal ring reads well, best ring silhouette of the set | `Lotus-Slash-1-burst.png` · `video/Lotus-Slash.mp4` |
| Mesh Flip | yes | 0 / 0 / 0 | 0 | meshes render; the flip is script-driven | `Mesh-Flip-1-burst.png` · `video/Mesh-Flip.mp4` |
| Mesh Flipbook | yes | 15 / 0 / 0 | 83 | pink mesh blobs fill the camera (too close) | `Mesh-Flipbook-1-burst.png` · `video/Mesh-Flipbook.mp4` |
| Mesh Pack | yes | 0 / 0 / 0 | 0 | meshes render small | `Mesh-Pack-1-burst.png` · `video/Mesh-Pack.mp4` |
| Milio Impact | yes | 31 / 0 / 0 | 129 | orange ring decal on the floor, soft | `Milio-Impact-1-burst.png` · `video/Milio-Impact.mp4` |
| Number Pack | yes | 0 / 0 / 0 | 0 | number display model, no emitters | `Number-Pack-1-burst.png` · `video/Number-Pack.mp4` |
| Orb | yes | 17 / 0 / 0 | 0 | purple dome with a black core, clean | `Orb-1-burst.png` · `video/Orb.mp4` |
| Phoenix Flames | yes | 45 / 0 / 0 | 235 | cyan flame clumps, readable | `Phoenix-Flames-1-burst.png` · `video/Phoenix-Flames.mp4` |
| Pure Love Beam | yes | 23 / 20 / 0 | 101 | purple beam with a dark sleeve, reads | `Pure-Love-Beam-1-burst.png` · `video/Pure-Love-Beam.mp4` |
| QP2V40 | yes | 1 / 0 / 0 | 3 | dark box surround hides it; the effect is mostly a camera shake | `QP2V40-1-burst.png` · `video/QP2V40.mp4` |
| Raiden Showcase | yes | 89 / 24 / 8 | 521 | slash streak + small fire visible; 236k-instance backup skipped | `Raiden-Showcase-1-burst.png` · `video/Raiden-Showcase.mp4` |
| Red Cube | yes | 227 / 12 / 1 | 1144 | orange fire streak + white flash, strong | `Red-Cube-1-burst.png` · `video/Red-Cube.mp4` |
| Shadow Slave | yes | 0 / 0 / 0 | 0 | character model, no emitters | `Shadow-Slave-1-burst.png` · `video/Shadow-Slave.mp4` |
| Shape and Value Practice | yes | 140 / 48 / 5 | 421 | small studies render | `Shape-and-Value-Practice-1-burst.png` · `video/Shape-and-Value-Practice.mp4` |
| Slashboom | yes | 48 / 4 / 1 | 122 | green blades + gold ring, readable | `Slashboom-1-burst.png` · `video/Slashboom.mp4` |
| Sol Badguy | yes | 189 / 11 / 16 | 651 | red/orange burst on a black stage, strongest image of the set | `Sol-Badguy-1-burst.png` · `video/Sol-Badguy.mp4` |
| Spiral Trail | yes | 0 / 0 / 1 | 0 | nothing on a still; draws in the video once its part moves | `Spiral-Trail-1-burst.png` · `video/Spiral-Trail.mp4` |
| Star Mesh | yes | 0 / 0 / 0 | 0 | tiny mesh only | `Star-Mesh-1-burst.png` · `video/Star-Mesh.mp4` |
| Star Struck | yes | 660 / 28 / 0 | 1420 | purple star burst, clean peak | `Star-Struck-1-burst.png` · `video/Star-Struck.mp4` |
| Stuff Pack | yes | 0 / 0 / 0 | 0 | character model | `Stuff-Pack-1-burst.png` · `video/Stuff-Pack.mp4` |
| Water Pack | yes | 42 / 0 / 2 | 134 | blue splash + ring around a character, reads as water | `Water-Pack-1-burst.png` · `video/Water-Pack.mp4` |
| Water Practice | yes | 20 / 0 / 2 | 86 | blue orb + droplets, reads as water | `Water-Practice-1-burst.png` · `video/Water-Practice.mp4` |
| Water Trails | yes | 0 / 0 / 2 | 0 | nothing on a still; the video shows a blue arc once its part moves | `Water-Trails-1-burst.png` · `video/Water-Trails.mp4` |
| Water Wheel | yes | 54 / 4 / 0 | 383 | blue/white wheel with spray, strongest water piece | `Water-Wheel-1-burst.png` · `video/Water-Wheel.mp4` |
| Wind and Smoke | yes | 74 / 0 / 0 | 225 | two small smoke puffs | `Wind-and-Smoke-1-burst.png` · `video/Wind-and-Smoke.mp4` |
| VFX Forge Preview Setup | yes | 0 / 0 / 0 | 0 | preview rig only | `VFX-Forge-Preview-Setup-1-burst.png` · `video/VFX-Forge-Preview-Setup.mp4` |
| Animation Pack | yes | 0 / 0 / 0 | 0 | Moon Animator save only, nothing to render (no KeyframeSequence) | `Animation-Pack-1-burst.png` · `video/Animation-Pack.mp4` |
| Cool Slash Animation | yes | 0 / 0 / 0 | 0 | R6 KeyframeSequence played on the R6 dummy in Play mode: 2.57 s, 89 keyframes (video) | `Cool-Slash-Animation-1-burst.png` · `video/Cool-Slash-Animation.mp4` |
| Archipelago | yes | 26 / 0 / 0 | 78 | map renders; 26 ambient emitters | `Archipelago-1-burst.png` · `video/Archipelago.mp4` |
| Church Ceiling | yes | 0 / 0 / 0 | 0 | model renders | `Church-Ceiling-1-burst.png` · `video/Church-Ceiling.mp4` |
| Corinthian Pillar | yes | 0 / 0 / 0 | 0 | mesh renders | `Corinthian-Pillar-1-burst.png` · `video/Corinthian-Pillar.mp4` |
| Hallways | yes | 0 / 0 / 0 | 0 | map renders (20k parts) | `Hallways-1-burst.png` · `video/Hallways.mp4` |
| Horror Assets | yes | 0 / 0 / 0 | 0 | models render | `Horror-Assets-1-burst.png` · `video/Horror-Assets.mp4` |
| Little Nightmares Assets and Environment | yes | 1 / 8 / 0 | 30 | the god-ray beam fills the frame from this angle | `Little-Nightmares-Assets-and-Environment-1-burst.png` · `video/Little-Nightmares-Assets-and-Environment.mp4` |
| Windy Sakura Tree | yes | 0 / 0 / 0 | 0 | tree renders; petals are script-driven (32 scripts) | `Windy-Sakura-Tree-1-burst.png` · `video/Windy-Sakura-Tree.mp4` |
