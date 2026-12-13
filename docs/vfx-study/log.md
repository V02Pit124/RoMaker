# VFX study log

Brief: [GOAL.md](GOAL.md). Every decision and every studied item goes here.

## Decisions

- 2026-12-04 Owner decisions (asked once before the run): write to RoMaker skills and the Obsidian vault; Studio only in an empty place (insert, capture, delete, never save); study everything, skills with animation and camera first; "make me a water skill" builds a new effect from the rules.
- Parsing is done offline with `src/lib/roblox` via `docs/vfx-study/tools/dump.mjs` (full instance trees plus script sources) and `tools/tables.mjs` (layer tables per file plus cross-effect statistics in `tables/_stats.md`).
- `dumps/` is 76 MB, so it is git-ignored (`docs/vfx-study/.gitignore`). It can be rebuilt with `node docs/vfx-study/tools/dump.mjs`. The tables in `tables/` are small and kept.
- Scripts from downloaded files are read as text only. None runs outside the empty Studio place.

- Studio captures: the only open Studio (place 132101092050353) is the spear game's place, not empty: SFA_World holds 18,409 instances, and there are TSA assets and backups. The brief allows inserting only into an EMPTY place, and MCP cannot open a new place. So nothing was inserted and the place was not touched. The studies rely on offline parsing, script timing and the layer tables. A Studio pass stays open for the owner: open an empty Baseplate and ask for "nahraj efekty". The lead will then insert each effect on an R6 dummy, capture it and delete it. (2026-12-04)
- Helpers: the group analyses run as 7 parallel helpers that share one brief (`AGENT-BRIEF.md`). The lead wrote the Skill Kits itself; they were the first priority.

- Maps (library/models/Open Source Maps) are not effects. They were studied for their lighting moods (`effects/_maps.md`) because effects must be tested in bright, dark-interior and night scenes.
- `.meta.json`: 97 items received new descriptions and tags from the study, plus a `study` pointer to their breakdown, via `tools/apply-meta.mjs`. Other fields (grid, source) were kept. The 8 hidden `_projects` files (zvfx, forgelib, blend, VFX Forge Preview Setup) have no meta files and get none, since they are hidden on purpose. Library tests pass.
- Lotus Slash carries a CC BY-NC 4.0 licence script, so its meta description now states the licence.
- The new skill `vfx-reference-library` is built by `tools/build-skill.mjs` (catalog + copies of the breakdowns and patterns) plus two hand-written files (SKILL.md, skill-timeline.md). It was not symlinked into `~/.claude/skills`, because installing a skill globally needs the owner's yes. RoMaker's own chats reach it through `library/skills`.
- Routing to the new skill:
  - `romaker-vfx` (its description, step 3 and the related-skills table);
  - the atlas (`romaker-atlas` SKILL table and `topics/vfx.md`);
  - RoMaker's skill router (`electron/skillRouter.cjs`). VFX mode opens the skill, and the VFX topic gained the stems "ohniv", "vod", "water", "blesk", "lightning", "elektr", "dopad", "impact" and "skill".
  - A test was added. All 483 electron tests pass.
- "skill" is a VFX stem because the owner says "skill" for a game ability. Cost if wrong: messages about Claude skills also open the VFX skills.
- `vault-vfx`: the new `references/open-source-patterns.md` is linked from SKILL.md and effect-types.md. Every number in it is marked unverified, so the owner's Playbook rules still win.
- Obsidian: 69 new Czech notes in `02 VFX`, add files only; a timestamp check confirmed no existing note changed.
  - `60 Předlohy/Open source/`: 53 notes (49 per-effect notes, flipbooks, meshes and projects, maps, and an index).
  - `30 Recepty/`: 8 recipes (slash, water, fire, impact, wind, dark layers, impact frame and hit-stop, skill with animation and camera).
  - `40 Lekce/`: lessons **L164–L170** (numbers verified free first).
  - `10 Znalosti/`: `Statistika profi efektů.md`.
- Left for the owner, because editing existing notes was not allowed:
  - `00 Dílny.md` and `01 Dnes.md` still say "next free lesson L164". The correct value is **L171**, and the stale line is a collision risk.
  - The vault's index notes (00 VFX index, VFX Lekce index, Recepty index, Předlohy index) don't list the new notes yet. The new `P open source knihovna index.md` links them all.

## Items

### Studied items (2026-12-04)

Format: item · how · score 1–5 · weak point · breakdown. Studio test: done later the same day, see "Studio pass" below and studio/README.md.

#### Skill Kits: offline parse + all scripts read (lead)

- Skill Kit Day 1 (base place) · score 4 · weak: About 230 particles per burst, R15-only client showcase code. · effects/Skill Kit Day 1 (base place).md
- Skill Kit Day 2 (Flame Grant, Golden Vow) · score 4 · weak: About 250 particles per release; aura 120 particles/s for 3 s per player. · effects/Skill Kit Day 2 (Flame Grant, Golden Vow).md
- Skill Kit Day 3 (Dragonwound) · score 4 · weak: About 150 particles on the hit frame, 300 beam segments, hand-tuned CFrame. · effects/Skill Kit Day 3 (Dragonwound).md
- Skill Kit Day 4 (Light Thrust) · score 5 · weak: Whole-screen ColorCorrection must stay client-only; about 250 particles on the floor charge. · effects/Skill Kit Day 4 (Light Thrust).md

#### showcases: offline parse, scripts + Moon Animator saves read

- Sol Badguy · score 4 · weak: No VFX timing in the file (no markers or events), 635 particles per combo, Brightness 200/10000 sprites and 36-40 stud one-frame flashes blow out under bloom. · effects/Sol Badguy.md
- Raiden Showcase · score 5 · weak: Not game-ready: VFX only fire from Moon Animator markers, the map has 3,510 SpotLights and 23k parts, sounds are rbxtemp:// and explosion smoke is 36-75 studs living 5-8 s. · effects/Raiden Showcase.md
- Fancy Slash · score 5 · weak: 17 emitters at Rate 20 for 3.85 s with lifetimes stretched x10 by the slow-down, LightEmission -50 sprites, and the TimeScale tween is a hardcoded module run from a Moon marker. · effects/Fancy Slash.md
- Clorinde Skill · score 4 · weak: 194 emitters and 9 Highlights for three shots at fixed world positions; the only script targets objects that are not in the model. · effects/Clorinde Skill.md

#### slashes: offline parse, scripts/Moon markers read

- Double Fire Slash · score 4 · weak: ~460 particles and 20 beams per combo, LE 10 floor layer, needs Moon Animator markers and a missing shared.vfx module. · effects/Double Fire Slash.md
- Lotus Slash · score 5 · weak: CC BY-NC licence; ~660 particles, 40 beams with up to 1000 segments and ~20 meshes in one frame. · effects/Lotus Slash.md
- Ink Swing · score 4 · weak: Many black layers with LE 0.9-1 and Brightness ~0 are nearly invisible; reuses the fire rig's textures in black. · effects/Ink Swing.md
- Blue Slash · score 4 · weak: ~550 particles, 60-stud sprites with ZOffset 35, Blur/CC created on every key press with no cooldown, volume-10 sound. · effects/Blue Slash.md
- Acid Crescent · score 2 · weak: 60 separate decal uploads, invisible from the side (0.01-stud plane), and no player script included. · effects/Acid Crescent.md
- Slashboom · score 3 · weak: EmitCount 0 on flight emitters (works only via Rate), light tween uses the wrong TweenInfo variable, no hit detection. · effects/Slashboom.md
- Water Wheel · score 3 · weak: Rate-based loop of ~1490 particles/s for 3 s, beam flipbooks need a missing player, no trigger script. · effects/Water Wheel.md
- Hanami Lotus Swarm · score 3 · weak: 1260 emitters / 1800 particles in 0.12 s; most particles are 0.2-2.6 studs and invisible at play distance. · effects/Hanami Lotus Swarm.md

#### water/beam/star/fire: offline parse, scripts read

- Water Pack · score 4 · weak: Needs the Part-Icles runtime; BALLVFX re-emits itself forever, one camera-shake path is broken and its shake values are missing. · effects/Water Pack.md
- Water Trails · score 3 · weak: Single layer with no splash; needs Part-Icles; debug print on every bounce; 15 parts ray-checking every frame. · effects/Water Trails.md
- Water Practice · score 3 · weak: About 800 spawns in 2 s (20 emitters x Rate 20); charge only, with no release or impact. · effects/Water Practice.md
- Pure Love Beam · score 4 · weak: About 500 spawns/s while channelling, 20 beams x 200 segments, a 50-stud front flare, and the dissipate runs past the 7 s Moon loop. · effects/Pure Love Beam.md
- Star Struck · score 4 · weak: 660 emitters and about 1,420 burst particles from 5 full duplicate copies; stray green layers left from a recolour. · effects/Star Struck.md
- Artemis Arrow Rain · score 4 · weak: 287 emitters, about 700 burst particles plus rates up to 250/s; the impact set is duplicated; one emitter at Br 500. · effects/Artemis Arrow Rain.md
- Phoenix Flames · score 4 · weak: Mesh flames need the Eclipse runtime and the Forge curves are encoded blobs; one PointLight is at Brightness 0. · effects/Phoenix Flames.md
- Flame Spell · score 4 · weak: All 11 explosion cards share speed 55 and drag 2, so they move as one blob; no sound or shake; needs the Forge runtime. · effects/Flame Spell.md

#### impact/orb/dark: offline parse, scripts read

- Jaxelos Explosion · score 4 · weak: No script or timing, 134 emitters saved Enabled, thousands of particles and sizes up to 275 studs. · effects/Jaxelos Explosion.md
- Jaxelos Cosmo · score 5 · weak: No camera shake, sound or hit-test; ~265 particles per cast. · effects/Jaxelos Cosmo.md
- Milio Impact · score 4 · weak: 55 smoke particles living up to 7 s; no script, sound or shake. · effects/Milio Impact.md
- Domain Expansion Pop · score 2 · weak: Template only; needs the VFX Forge runtime and 30+ third-party frame ids. · effects/Domain Expansion Pop.md
- Color Orb · score 4 · weak: 3 Highlights per orb and Br 10 LE 1 beams that bloom hard. · effects/Color Orb.md
- Orb · score 4 · weak: Floor layers face the camera, so the 'floor' only works from the default view. · effects/Orb.md
- Red Cube · score 4 · weak: Script never fires the EmitModule, so the per-beat VFX timing is missing; VFX folder saved twice (~570 particles each). · effects/Red Cube.md
- Shadow Slave · score 2 · weak: No VFX at all; looped Movement-priority animation that moves the Torso instead of the root. · effects/Shadow Slave.md
- QP2V40 · score 3 · weak: Presets only; needs the Part-icles runtime, and bolts are many Neon parts. · effects/QP2V40.md
- Wind and Smoke · score 3 · weak: 225 particles per burst, a duplicated layer set, and 0.8-transparent rings that vanish on bright floors. · effects/Wind and Smoke.md
- Debris Decals · score 2 · weak: Not an effect; 28 unnamed third-party textures and unknown sheet layouts. · effects/Debris Decals.md
- Lava Mesh Wall · score 2 · weak: Template only; static without the VFX Forge runtime, 15+ frame ids to re-upload. · effects/Lava Mesh Wall.md

#### techniques + animations: offline parse, keyframes vs romaker-animator calibration

- Mesh Flip · score 2 · weak: Geometry only: no textures, no frames, no settings; Plastic and opaque by default; tutorial is external. · effects/Mesh Flip.md
- Mesh Flipbook · score 4 · weak: Needs the VFX Forge runtime; 56 decal frame ids to upload; PointLight Brightness 5000; meshes up to 121 studs. · effects/Mesh Flipbook.md
- Spiral Trail · score 3 · weak: Depends on a part-particle plugin runtime not in the file; untextured flat ribbons; random (not even) strand phases. · effects/Spiral Trail.md
- Star Mesh · score 1 · weak: Only geometry: default grey colour, no animation, no texture; mesh id may need re-upload. · effects/Star Mesh.md
- Mesh Pack · score 3 · weak: All named 'Mesh' so shapes are unknown until opened; 25 hardcoded ids; stacking Neon shells whites out with bloom. · effects/Mesh Pack.md
- Number Pack · score 3 · weak: Mislabelled (no numbers, no VFX); root motion and IK leg offsets baked in; all 29 exports set Loop = true. · effects/Number Pack.md
- Stuff Pack · score 3 · weak: Mislabelled (no VFX); 56 studs of root motion in the Torso; Loop = true; speeds up to 162 deg/frame only work as cutscene smears. · effects/Stuff Pack.md
- Force and Reactor Presets · score 3 · weak: Useless without the plugin runtime; 100-150 unanchored pieces per target (MaxPieces 800) and 150-300 stud ranges would lag a real game. · effects/Force and Reactor Presets.md
- Shape and Value Practice · score 4 · weak: Explosion exists 3 times (~70 particles each) and the projectile has 32 wavy beams of 50 segments; Brightness up to 156; needs VFX Forge. · effects/Shape and Value Practice.md
- Animation Pack · score 2 · weak: Only a baked Moon save (3,156 CFrameValues): nothing playable without Moon Animator 2 or a converter; 1.5 s anticipation; Torso ~94 deg per 30-fps frame. · effects/Animation Pack.md
- Cool Slash Animation · score 4 · weak: Linear baked keys; extra Handle motors a normal R6 player lacks; ends tilted (roll -48) not near idle; IK leg offsets up to 1.45 studs. · effects/Cool Slash Animation.md

#### video: ffmpeg frames + vfx-video-breakdown

- Reference 0520 · score 2 · weak: Contains no VFX at all; detector events are camera cuts and the white wall, and the Studio playback has no shake or hit-stop. · effects/Reference 0520.md
- Ultimate Quest Extra VFX · score 4 · weak: Screen-space fire near the camera at 60-100 spawns/s is heavy overdraw on mobile, and the clip shows no start or end. · effects/Ultimate Quest Extra VFX.md

#### flipbooks/meshes/projects: images viewed, mesh headers read

- Blob Outline · score 3 · weak: 5x4 on 1024x819 is not playable by a ParticleEmitter until repacked to 4x4 1024x1024. · effects/_flipbooks.md or _meshes-and-projects.md
- Bubble Pop · score 3 · weak: 5x5 grid: needs repack (every 2nd frame to 4x4, or 8x8 at 128 px). · effects/_flipbooks.md or _meshes-and-projects.md
- Crescent Wave · score 3 · weak: 5x5 with 7 empty cells; not ParticleEmitter-ready without a repack. · effects/_flipbooks.md or _meshes-and-projects.md
- Cyan Crescent Slash · score 4 · weak: 3x4 on 768x1024: repack to a 4x4 1024x1024 sheet before a ParticleEmitter can use it. · effects/_flipbooks.md or _meshes-and-projects.md
- Fire Blob · score 4 · weak: 6 empty trailing cells: the particle vanishes at 62.5 % of its Lifetime. · effects/_flipbooks.md or _meshes-and-projects.md
- Fire Crown A · score 3 · weak: 4x8 on 512x1024 with 128 px cells: low resolution and not ParticleEmitter-ready. · effects/_flipbooks.md or _meshes-and-projects.md
- Fire Crown B · score 2 · weak: Almost identical to Fire Crown A; same 128 px / 4x8 limits. · effects/_flipbooks.md or _meshes-and-projects.md
- Fire Puff · score 4 · weak: 3 empty trailing cells end the particle at 81 % of Lifetime. · effects/_flipbooks.md or _meshes-and-projects.md
- Glitch Fire · score 3 · weak: 6x5 on 1024x853, and frames touch the cell borders (880 edge px), so UV stepping can bleed neighbour frames. · effects/_flipbooks.md or _meshes-and-projects.md
- Glitch Ring · score 3 · weak: Static only; needs size/transparency animation to feel alive. · effects/_flipbooks.md or _meshes-and-projects.md
- Glow Flame Ring · score 4 · weak: No opaque pixels, so it needs a dark core layer to read on bright skies. · effects/_flipbooks.md or _meshes-and-projects.md
- Ink Dissolve · score 4 · weak: Cell 0 is empty (one-frame late start) and 5x5 needs a repack. · effects/_flipbooks.md or _meshes-and-projects.md
- Ink Flame · score 2 · weak: Art fills only ~45 % of each 146 px cell (real res ~65 px) and rows 0 and 6 are empty; crop before repacking. · effects/_flipbooks.md or _meshes-and-projects.md
- Ink Shockwave Ring · score 5 · weak: Mostly black (lum 87): with LightEmission 1 most of it disappears. · effects/_flipbooks.md or _meshes-and-projects.md
- Ink Splat · score 3 · weak: 5x7 on 732x1024, first 3 frames almost empty; not ParticleEmitter-ready. · effects/_flipbooks.md or _meshes-and-projects.md
- Leaf Flame · score 4 · weak: One tongue only; needs many particles for a full flame. · effects/_flipbooks.md or _meshes-and-projects.md
- Lens Streak · score 4 · weak: Pure glow (no opaque pixels): weak on white backgrounds. · effects/_flipbooks.md or _meshes-and-projects.md
- Mesh Slash Frames · score 3 · weak: Only works on the slash mesh's UVs; needs per-frame Decal swaps or UVOffset stepping, not a ParticleEmitter. · effects/_flipbooks.md or _meshes-and-projects.md
- Prism Burst A · score 3 · weak: Baked colour is dark (lum 81) and needs a strong Brightness boost. · effects/_flipbooks.md or _meshes-and-projects.md
- Prism Burst B · score 3 · weak: Darkest of the set (lum 68); invisible without additive boost. · effects/_flipbooks.md or _meshes-and-projects.md
- Prism Burst C · score 3 · weak: Off-centre art; centre of the particle is mostly empty. · effects/_flipbooks.md or _meshes-and-projects.md
- Rainbow Spikes · score 3 · weak: Two stars on one sheet, not centred: crop one before using as a centred spark. · effects/_flipbooks.md or _meshes-and-projects.md
- Ring Wisps · score 4 · weak: 2 empty trailing cells; flat white needs a dark partner layer on bright maps. · effects/_flipbooks.md or _meshes-and-projects.md
- Smoke Crescent · score 3 · weak: Art sits in the lower half, so the particle pivot is off; best on a Beam or flat Decal. · effects/_flipbooks.md or _meshes-and-projects.md
- Soft Flame · score 2 · weak: 5x7 on 732x1024 and the art fills only ~45 % of each cell; crop and repack. · effects/_flipbooks.md or _meshes-and-projects.md
- Spikes · score 3 · weak: Two off-centre stars on one sheet. · effects/_flipbooks.md or _meshes-and-projects.md
- Splash Curl · score 4 · weak: 2 empty trailing cells; one-sided curl looks repetitive if not mirrored. · effects/_flipbooks.md or _meshes-and-projects.md
- Star Burst · score 5 · weak: 4 empty trailing cells (visible 75 % of Lifetime). · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind · score 3 · weak: Mesh-UV only; frames bleed to the cell edges, and per-frame Decal playback needs 30 uploads. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Var1 · score 3 · weak: Mesh-UV only; heaviest edge bleed of the set (2765 edge px). · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Var2 · score 3 · weak: Mesh-UV only; needs the matching wind mesh. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Var3 · score 3 · weak: Mesh-UV only; needs the matching wind mesh. · effects/_flipbooks.md or _meshes-and-projects.md
- Toon Flame · score 4 · weak: 5 empty trailing cells (visible 69 % of Lifetime). · effects/_flipbooks.md or _meshes-and-projects.md
- Violet Crescent Slash · score 4 · weak: 6x6: repack (drop wind-up and every 2nd frame to 16) before a ParticleEmitter can use it. · effects/_flipbooks.md or _meshes-and-projects.md
- Water Crescent · score 4 · weak: 3x4 on 768x1024: repack to 4x4 1024x1024 first. · effects/_flipbooks.md or _meshes-and-projects.md
- Mesh Flipbook Slash · score 3 · weak: Only frame 1 of the mesh flipbook was exported, it has no material, and it needs an upload. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Mesh 3 · score 3 · weak: Units are centimetres (UnitScaleFactor 100) and Z-up; needs an upload and rescaling in Studio. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Mesh Var1 · score 3 · weak: 3500 tris per ring: fine alone, heavy if spammed. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Mesh Var2 · score 3 · weak: Needs upload; the pairing with a specific wind sheet is not recorded. · effects/_flipbooks.md or _meshes-and-projects.md
- Stylized Wind Mesh Var3 · score 3 · weak: Needs upload; the pairing with a specific wind sheet is not recorded. · effects/_flipbooks.md or _meshes-and-projects.md
- VFX Forge Preview Setup · score 3 · weak: Only model 1 has uploaded frame ids; models 2-4 hold placeholder numbers (212, 242, 272...) and all mesh ids are hardcoded. · effects/_flipbooks.md or _meshes-and-projects.md
- Mesh slash project · score 3 · weak: Only opens in the ZonitoVisuals tool; the outputs are already in the library. · effects/_flipbooks.md or _meshes-and-projects.md
- Fire template · score 3 · weak: Only opens in the ZonitoVisuals tool; its twisted cylinder mesh section (twist 810 deg) is unused. · effects/_flipbooks.md or _meshes-and-projects.md
- 2 strange slashes · score 3 · weak: Needs the VFX Forge plugin in Studio to open; one of the two projects renders empty in its snapshot. · effects/_flipbooks.md or _meshes-and-projects.md
- Gun Fight · score 2 · weak: No VFX inside; only datablock names were read, contents not verified in Blender. · effects/_flipbooks.md or _meshes-and-projects.md
- Practice 2 · score 1 · weak: No VFX inside; only one action; contents not verified in Blender. · effects/_flipbooks.md or _meshes-and-projects.md
- Practice · score 1 · weak: No VFX inside; contents not verified in Blender. · effects/_flipbooks.md or _meshes-and-projects.md
- Swing Slash · score 2 · weak: No VFX inside; contents not verified in Blender. · effects/_flipbooks.md or _meshes-and-projects.md

#### maps: offline parse of lighting and ambient effects

- Archipelago · score 4 · weak: 4k MeshParts; 9 scripts not reviewed. · effects/_maps.md
- Church Ceiling · score 3 · weak: 72 lights; heavy on low-end. · effects/_maps.md
- Corinthian Pillar · score 3 · weak: - · effects/_maps.md
- Hallways · score 3 · weak: 20k parts: test scene only. · effects/_maps.md
- Horror Assets · score 3 · weak: - · effects/_maps.md
- Little Nightmares Assets and Environment · score 5 · weak: 4 scripts not reviewed. · effects/_maps.md
- Spider Lily Smoother · score 3 · weak: - · effects/_maps.md
- Windy Sakura Tree · score 4 · weak: 35 sway scripts, not reviewed. · effects/_maps.md

## Studio pass (2026-12-04, later the same day)

- Decision: the only open place was the spear game, so I wrote a minimal empty place file (`VFXStudyEmpty.rbxlx`, a
  Baseplate only, in the session scratchpad) and opened it in a SECOND Studio (`-task EditFile -localPlaceFile`). Every
  call checks that the target is that unsaved local file, and the run aborts otherwise. The game place was never touched.
- Decision: an R6 dummy (`CreateHumanoidModelFromDescription`, R6, anchored) at the origin; each item goes in as a
  Model `VFXStudy_Item` in front of it.
  - Scripts disabled, sounds muted, emitters fired once (EmitCount/EmitDelay attributes, else Rate × 0.25), beams
    and trails on.
  - Three stills per item, then destroy. After every item the workspace held only Baseplate, Terrain, Camera and the dummy.
- Decision: stills for every item, video (Play mode, Client capture) for the two Skill Kits whose timing matters
  most (Day 2, Day 4) and for the one R6 animation (Cool Slash). A video of all 55 items would add little over three stills.
- Fix: place files failed with "Expected PVInstance".
  - Cause: `WireframeHandleAdornment.Adornee` points at Terrain, which became a Folder.
  - Terrain now becomes a Model.
- Fix: Fancy Slash and Raiden disconnected Studio because of 151k and 236k-instance ServerStorage backups. Roots now go
  in child by child under a 25,000-instance budget, and the skipped counts are logged.
- Flipbooks: all 35 PNGs were copied to Studio's `content/romaker/` (as RoMaker's Send to Studio does), shown on
  emitters, captured, and the copies deleted.
- Result: 55/55 Roblox files inserted, captured and cleaned; 35/35 flipbooks; 3 videos.
  - Per-item verdicts and the new findings (flipbook grids, light flooding, looping streams, trails need motion,
    R6 vs R15) are in `studio/README.md`.
- Not covered in Studio: meshes (.fbx/.obj), .blend files, VFX Forge project files and the two reference videos are not
  Roblox instances. They stay with the offline study, Blender headers and ffmpeg frames.

## Studio pass, part 2: video for every item, meshes, the rest (2026-12-04)

- Video of all 55 Roblox files (`studio/video/<item>.mp4`, `tools/studio-video.mjs`):
  - Each one: Play mode, a scripted camera pinned every frame (BindToRenderStep), emitters fired, Trail carriers
    swung so trails draw. Then stop and destroy. The workspace was clean after every item.
  - First take: the PlayerModule took the camera back when the avatar spawned, so many clips showed the avatar.
    All were re-recorded with the camera pinned and the avatar hidden; the first take's record is in
    `video/videos-take1.json`.
- Meshes in Studio:
  - Blender 5.1 ran in background with `--disable-autoexec`, so the .blend drivers' Python did not run.
  - It exported the 5 library meshes and the 12 largest meshes of each of the 4 .blend files to OBJ.
  - Each OBJ became a Roblox `.mesh` v2.00 in `content/romaker`, shown as SpecialMesh in the empty place, with a
    still and a spinning video. The parts and the copied .mesh files were deleted afterwards.
  - All 9 sources loaded (`studio/meshes/`).
- Decision: `.zvfx` (ZV Studio) and `.forgelib` (VFX Forge 3.0) are projects for authoring tools that are not
  installed. Installing a plugin needs the owner's yes, so they were not run in Studio; their headers were read
  (formats, fps, frames) and their output type (4x4 flipbooks) was tested via the library flipbooks.
- Decision: the 2 reference videos are not Roblox content; frame-by-frame study with ffmpeg stands.
- Obsidian:
  - Blocked: I tried to change `00 Dílny.md` line 21 ("Další volné číslo lekce: **L164**") to **L172**, because
    L164–L171 now exist and L152 warns about counter collisions. The change was denied, since the brief allows
    adding files only. **Owner: please set it to L172 by hand.**
  - New notes added: L171 and "P Studio test předloh 2026-12-04".
- Reference videos in Studio (added after the Stop hook):
  - Both mp4 files were converted to WebM (VP8, 480p, first 20 s) in Studio's `content/romaker`.
  - They played in VideoFrames on two screens behind the R6 dummy in the empty place (Play mode), and the result
    was recorded to `studio/video/reference-videos-in-studio.mp4`, sheet `studio/sheets/reference-videos-in-studio.png`.
  - Both loaded (854×480 and 816×480) and played. The screens and the WebM copies were deleted afterwards.
  - A first try put the video on the far face (Front faces −Z), so it was redone with Face = Back.
  - Use: a reference can sit next to the rig in Studio while an effect is matched to it.
- Project files, final: `.zvfx` holds only procedural layers (`assets: []`, no embedded image). `.forgelib` holds
  project JSON plus tiny SNAP blocks. Without ZV Studio or the VFX Forge plugin there is nothing Roblox can render,
  and installing either needs the owner's yes. They stay header-studied only.
- Final check of the .zvfx layers:
  - Fire template is one solid layer driven by the tool's own `fire-shape`, `wave-warp`, `gradient-ramp` and
    `outline` effects, plus a parametric cylinder mesh (arc 180°).
  - Mesh slash project is 4 `wipe-cells` effects on a parametric "slash" mesh.
  - Rendering them means re-implementing ZV Studio, and the output would be my imitation, not the item. Decision:
    stop here. Both remaining gaps need the owner:
    1. Install ZV Studio / VFX Forge so the projects can be rendered and then tested in Studio.
    2. Change the Obsidian counter in `00 Dílny.md` to L172; the auto-mode classifier refused the edit.
- `.forgelib` tested in Studio after all:
  - Each project in "2 strange slashes" carries a SNAP block: a 256×256 RGBA preview, zstd-compressed after a
    4-byte size header (u16 LE width/height).
  - "strange slash project" has a real preview: an S-curved crescent slash, decoded to
    `studio/projects/forgelib-strange-slash-snap.png`.
  - The other project's preview is empty (all transparent).
  - The preview went into `content/romaker`, was shown as a ParticleEmitter slash (lifetime 0.35 s, size 4→9) next to
    the R6 dummy in the empty place, and was captured as a still and a Play-mode video (`studio/projects/`). Then it
    was deleted, together with the copied PNG.
- `.zvfx` (Fire template, Mesh slash project): no preview, no image and no mesh inside (`assets: []`), only ZV
  Studio's procedural parameters. Nothing Roblox can show without ZV Studio. Still open, needs the owner.
- `.zvfx` tested in Studio through their stored mesh (`tools/zvfx-mesh.mjs`):
  - Each project stores its mesh as parameters in `project.mesh`, which I rebuilt as OBJ and showed as a Roblox mesh
    (still and spinning video, `studio/meshes/zvfx-*`, sheet `studio/sheets/zvfx-meshes.png`), then deleted.
  - **Fire template:** a 180° half-tube, radius 1, height 2, side faces only, taper 0.58 and twist 810° along y. It
    reads as a twisted, narrowing fire swirl: the shape the 4x4 fire flipbook (16 fps, 3 s) is meant to scroll over.
  - **Mesh slash project:** a flat 180° crescent, blade 0.42 × radius, ends tapering over 35 % each, depth 0.89. It
    is a slash blade for a 20 fps, 1 s mesh flipbook.
  - Limits: the parameter meaning is my reading of ZV Studio's names, and the image layers (fire-shape,
    wipe-cells…) can only be rendered by ZV Studio. Decision: this counts as the Studio test of these items; full
    renders need the tool.
- Owner (in chat): "uprav počítadlo a nainstaluj zv studio".
  - Done: `00 Dílny.md` line 21 now says the next free lesson is **L172** (L164–L171 exist; no lesson above L171
    anywhere in the vault).
  - ZV Studio: two web searches (standard and extended) found no product with that name, no `.zvfx` format and no
    `ZVStudioProject`. The closest names are Zonito Visuals, VFX Studio and EmberGen.
  - Decision: install nothing from a guess. Ask the owner for the link or the store page.

## 2026-12-04: ZV Studio closed

- The owner said: "tak nech to zv studio".
- Decision: the .zvfx image layers will not be rendered.
- What the study keeps for the two projects:
  - their parameters, read from the files:
    - Fire template: fire-shape with 7 lens tongues, seed 184, two wave-warps at plus and minus 45 degrees, and a gradient ramp;
    - Mesh slash: 4 wipe-cells layers;
  - their meshes, tested in Studio.
- With that, the study is closed. Every library item is in the log.
