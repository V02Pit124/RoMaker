// Writes docs/vfx-study/studio/README.md from results.json + the verdicts read off the contact sheets.
import fs from "node:fs";
const R = JSON.parse(fs.readFileSync("docs/vfx-study/studio/results.json", "utf8"));
const SEEN = {
  "Acid Crescent": "green crescent visible; beams only, no emit needed",
  "Animation Pack": "Moon Animator save only, nothing to render (no KeyframeSequence)",
  "Archipelago": "map renders; 26 ambient emitters",
  "Artemis Arrow Rain": "green arrow heads + glints read well at distance",
  "Blue Slash": "flash blows out the frame on a grey map (LightEmission stack): too bright without the dark showcase map",
  "Church Ceiling": "model renders",
  "Clorinde Skill": "camera framing missed the effect (the item spans 1,000+ studs); offline breakdown stands",
  "Color Orb": "teal/red shell + dark smoke reads; good silhouette",
  "Cool Slash Animation": "R6 KeyframeSequence played on the R6 dummy in Play mode: 2.57 s, 89 keyframes (video)",
  "Corinthian Pillar": "mesh renders",
  "Debris Decals": "decal parts render dark (textures load from Roblox ids)",
  "Domain Expansion Pop": "nothing visible without its script (tweened mesh)",
  "Double Fire Slash": "orange crescent with a hot core, readable",
  "Fancy Slash": "white/black manga slash reads; 151k-instance ServerStorage backup skipped",
  "Flame Spell": "small rune + ring; the flame needs its script loop",
  "Force and Reactor Presets": "grey smoke burst, fine",
  "Hallways": "map renders (20k parts)",
  "Hanami Lotus Swarm": "small flames and rings; 1,260 emitters is far over a gameplay budget",
  "Horror Assets": "models render",
  "Ink Swing": "black ink ring with a white core reads on grey",
  "Jaxelos Cosmo": "gold arc + blue sparks; the implode needs its script timing",
  "Jaxelos Explosion": "blue dome with a dark rim and white shock ring, strong read",
  "Lava Mesh Wall": "hidden behind the dummy in the still (mesh only)",
  "Little Nightmares Assets and Environment": "the god-ray beam fills the frame from this angle",
  "Lotus Slash": "green/orange petal ring reads well, best ring silhouette of the set",
  "Mesh Flip": "meshes render; the flip is script-driven",
  "Mesh Flipbook": "pink mesh blobs fill the camera (too close)",
  "Mesh Pack": "meshes render small",
  "Milio Impact": "orange ring decal on the floor, soft",
  "Number Pack": "number display model, no emitters",
  "Orb": "purple dome with a black core, clean",
  "Phoenix Flames": "cyan flame clumps, readable",
  "Pure Love Beam": "purple beam with a dark sleeve, reads",
  "QP2V40": "dark box surround hides it; the effect is mostly a camera shake",
  "Raiden Showcase": "slash streak + small fire visible; 236k-instance backup skipped",
  "Red Cube": "orange fire streak + white flash, strong",
  "Shadow Slave": "character model, no emitters",
  "Shape and Value Practice": "small studies render",
  "Slashboom": "green blades + gold ring, readable",
  "Sol Badguy": "red/orange burst on a black stage, strongest image of the set",
  "Spiral Trail": "nothing on a still; draws in the video once its part moves",
  "Star Mesh": "tiny mesh only",
  "Star Struck": "purple star burst, clean peak",
  "Stuff Pack": "character model",
  "Water Pack": "blue splash + ring around a character, reads as water",
  "Water Practice": "blue orb + droplets, reads as water",
  "Water Trails": "nothing on a still; the video shows a blue arc once its part moves",
  "Water Wheel": "blue/white wheel with spray, strongest water piece",
  "Wind and Smoke": "two small smoke puffs",
  "VFX Forge Preview Setup": "preview rig only",
  "Windy Sakura Tree": "tree renders; petals are script-driven (32 scripts)",
  "Skill Kit Day 1 (base place)": "base map with the orange burst; R15 arena",
  "Skill Kit Day 2 (Flame Grant, Golden Vow)": "gold burst peaks 0.6–1.1 s after the fire, gone by 1.4 s (video); the always-on gold light floods the floor",
  "Skill Kit Day 3 (Dragonwound)": "pink pillar + petals + ground glow; the crescent needs its script",
  "Skill Kit Day 4 (Light Thrust)": "purple burst peaks 0.25–0.4 s (video); flame streams keep looping because their Rate > 0",
};
const rows = [];
for (const [file, r] of Object.entries(R)) {
  const name = file.split("/").pop().replace(/\.\w+$/, "");
  const s = r.stats || {};
  const slug = name.replace(/[^\w]+/g, "-");
  rows.push(`| ${name} | ${r.ok ? "yes" : "no"} | ${s.pe ?? 0} / ${s.beam ?? 0} / ${s.trail ?? 0} | ${Math.round(Number(r.emitted) || 0)} | ${SEEN[name] || "-"} | \`${slug}-1-burst.png\` · \`video/${slug}.mp4\` |`);
}
const md = `# Studio pass (2026-12-04)

Every Roblox library item was inserted into an EMPTY place (\`VFXStudyEmpty.rbxlx\`, a second Studio started from a
hand-written file; the spear game place was never touched), next to an R6 dummy at the origin. Scripts were disabled
and sounds muted, parts anchored, emitters fired once (\`EmitCount\` attribute after \`EmitDelay\`, else Rate × 0.25,
max 120 each), beams and trails enabled. Three stills per item (\`-0-placed\`, \`-1-burst\`, \`-2-tail\`), then
\`VFXStudy_Item\` was destroyed; after every item only Baseplate, Terrain, Camera and the dummy were left. Nothing was saved.

Tools: \`tools/studio-pass.mjs\`, \`tools/studio-flipbooks.mjs\`. Contact sheets: \`sheets/burst-1..5.png\`.
Videos (Play mode, Client capture): \`video/skill-kit-day2.mp4\`, \`video/skill-kit-day4.mp4\`, \`video/cool-slash-r6.mp4\`
(+ \`-strip.png\` frame strips at 8 fps).

Limits:
- Stills are edit-mode captures, so effects that are driven by scripts (tweens, mesh flips, Moon markers) only
  show their emitters.
- Two huge place backups were skipped: Fancy Slash's 151,130-instance and Raiden's 236,456-instance ServerStorage
  dumps. A child-by-child budget of 25,000 instances prevents a Studio disconnect.

## What Studio showed that the files did not
- **Flipbook grids.** Roblox plays only 2x2, 4x4 and 8x8.
  - The 4x4 sheets (Fire Blob, Fire Puff, Star Burst, Toon Flame, Splash Curl…) play frame by frame.
  - Every 5x5, 5x7, 6x5, 6x6, 3x4, 4x8 and 5x4 sheet shows the WHOLE sheet as one particle (\`flipbooks-row*.png\`).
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

- **What exists:** \`video/<item>.mp4\` for all 55 Roblox files.
  - How: \`tools/studio-video.mjs\` inserts the item, starts Play, pins a scripted camera on the emitters every
    frame and hides the player's avatar. It records about 3 s, fires every emitter (EmitCount/EmitDelay), swings
    Trail carriers in a circle so trails draw, then stops Play and destroys the item.
  - One frame at 1 s from each video: \`sheets/video-1s.png\` (order in \`sheets/video-1s-index.txt\`).
  - The first take (\`video/videos-take1.json\`) lost the camera to the PlayerModule when the avatar spawned, so
    every video was re-recorded with the camera pinned.

## Meshes and .blend files in Studio

- **How:** Blender 5.1 runs in background with \`--disable-autoexec\`, so no Python inside the downloaded .blend
  files runs (their drivers failed, as expected). It exported the 5 library meshes and up to 12 largest meshes of
  each .blend as OBJ (\`tools/blender-mesh-export.py\`, info in \`meshes/<source>/info.json\`).
- **In Studio:** \`tools/studio-meshes.mjs\` turned each OBJ into a Roblox \`.mesh\` (version 2.00) in Studio's
  \`content/romaker\` folder and showed it as a SpecialMesh on a row of parts in the empty place: one still
  (\`meshes/<source>-still.png\`, sheet \`sheets/meshes-still.png\`) and a spinning Play-mode video
  (\`meshes/<source>.mp4\`). The parts and the copied .mesh files were deleted afterwards.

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

- **\`.zvfx\` (ZV Studio) and \`.forgelib\` (VFX Forge 3.0 plugin):** these are authoring projects for those tools.
  Neither tool is installed, and installing a plugin needs the owner's yes.
  - Read from the files: Fire template is a 1024² 4x4 flipbook at 16 fps over 3 s with 1 layer.
  - Mesh slash project is a 4x4 flipbook at 24 fps over 3 s with 2 layers.
  - "2 strange slashes" holds 2 Sprite projects, 24 frames at 24 fps.
  - What they render is a flipbook; the library's flipbooks were tested above.
- **The two reference videos** were studied frame by frame with ffmpeg (\`../video/\`). They were also played in
  Studio: converted to WebM in \`content/romaker\`, shown in VideoFrames on two screens behind the R6 dummy and
  recorded (\`video/reference-videos-in-studio.mp4\`). Both loaded and played; the screens and copies were deleted.

## Per item

| Item | inserted | emitters / beams / trails | particles emitted | what the capture shows | still · video |
|---|---|---|---|---|---|
${rows.join("\n")}
`;
fs.writeFileSync("docs/vfx-study/studio/README.md", md);
console.log(rows.length);
