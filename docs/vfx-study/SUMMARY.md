# VFX study: summary (2026-12-04)

**Scope.** RoMaker studied every open-source item the owner added to its library, 105 in total:
- Skill Kit Day 1–4;
- 41 effects;
- 2 animations;
- 35 flipbooks and textures;
- 5 meshes, 4 VFX Forge project files and 4 .blend files;
- 8 maps;
- 2 reference videos.

They hold 5,511 ParticleEmitters, 347 Beams and 111 Trails. Everything was parsed offline with `src/lib/roblox`,
and the scripts were read as text.

**Tested in Studio.**
- The setup was an empty place (`VFXStudyEmpty.rbxlx`) in a second Studio, with an R6 dummy. The spear game was not
  touched and nothing was saved.
- Inserted, fired, captured on stills and video, then deleted: all 55 Roblox files and all 35 flipbooks.
- Meshes: the 5 meshes and the meshes of the 4 .blend files were converted with Blender (scripts off) to Roblox
  `.mesh`, then shown, filmed and deleted.
- Extra videos: Skill Kit Day 2 and Day 4 timing, and the R6 animation Cool Slash on the R6 dummy.
- The 2 reference videos were studied frame by frame, then played and recorded in Studio next to the R6 dummy
  (VideoFrame).
- `.forgelib` (VFX Forge): its stored 256² preview of "strange slash project" was decoded and tested in Studio as a
  slash texture next to the R6 dummy (still and video in `studio/projects/`).
- `.zvfx` (ZV Studio): each project's stored mesh was rebuilt from its parameters and tested in Studio.
  - Fire template: a half-tube twisted 810° and tapered 58 %, a fire swirl.
  - Mesh slash: a 180° crescent blade.
  - Their image layers need ZV Studio. The owner dropped that step ("tak nech to zv studio").
- Results and per-item verdicts are in `studio/README.md`; the numbers in the breakdowns come from the files.

**Where it went:**

| Destination | What |
|---|---|
| skill `library/skills/vfx-reference-library` | catalog by element, 50+ breakdowns, 6 element patterns, skill timeline, pro statistics |
| `vault-vfx` | `references/open-source-patterns.md`, with per-element and per-skill-type numbers |
| routing | `romaker-vfx` and the atlas route to the new skill; RoMaker's skill router opens it for "vodní / fire / lightning / impact / skill" requests |
| Obsidian | Czech notes in `02 VFX` (Předlohy/Open source, recipes, lessons from L164) |
| library | better `.meta.json` descriptions and tags on 97 items |

## The 10 best tricks

1. **Two-frame manga impact frame** (Skill Kit Day 4, Light Thrust).
   - Frame 1 (0.0625 s): a Highlight with a white outline, plus ColorCorrection Brightness 1, Contrast 5,
     Saturation −1, tinted with the skill colour.
   - Frame 2 (0.0625 s): a black outline and Contrast −5.
   - Then destroy both. It gives the anime "flash and negative" hit in 0.125 s, with no GUI.
2. **One sync frame** (Skill Kit Day 3, Dragonwound). At 0.875 s these all fire together:
   - the slash burst;
   - the projectile crescent;
   - a PointLight at 24 that drops to 0 in 0.145 s;
   - the slash sound;
   - `ShakeOnce(3, 25, 0, 0.55)`.

   The peak is unmistakable because everything lands on that one frame.
3. **Dark twin / negative LightEmission** (Sol Badguy, Jaxelos Cosmo, the kits).
   - Each bright burst gets the same texture in black (LightEmission 0) behind it, or a copy with LightEmission
     −1…−3 and Brightness 10–25.
   - Across all files, 396 emitters use negative LightEmission (median −1, Brightness about 20).
   - Effects stay saturated and readable on bright maps.
4. **Charge by freezing the animation** (Skill Kit Day 2, Golden Vow and Flame Grant).
   - `AdjustSpeed(0)` holds the pose for 0.9–1.15 s while the hand effect builds.
   - Then the animation jumps to the release key, whose keys are 17–50 ms apart.
   - The hold is the anticipation, and the release snaps.
5. **ColorCorrection negative window** (Raiden Showcase).
   - Frames 398–405 run at Contrast −100, Brightness −10, Saturation −1, tint #4276ff.
   - The slash fires inside that window, and the window exits with Contrast +50.
   - Before the kick, the striking leg holds still for about 4 frames.
6. **Particle hit-stop** (Fancy Slash).
   - Every barrage emitter's TimeScale tweens 1 → 0.1 over 0.25 s while they keep emitting, so the world freezes
     mid-hit.
   - The cut gets a 5-frame Contrast strobe of +10 / −10 / +10 / −2 / +1.
   - The FOV snaps 56 → 70 within 9 frames.
7. **Implode before the boom** (Jaxelos Cosmo).
   - At 1.925 s a glow shrinks 15 → 0 in 0.08 s.
   - At 1.975 s a white flash grows 0 → 30.
   - The impact lands at 2.025 s.
   - Smoke starts at size −15, so it pops in mid-growth.
8. **Accelerating thrust and a closing spiral** (Skill Kit Day 4).
   - The force (BodyPosition P) ramps 20 → 1000 over 0.5 s (Quad In), so the dash starts slow and arrives fast.
   - The anticipation runs the animation at 0.65× speed for 0.64 s.
   - The trail attachments tween onto the spin axis over 0.95 s (Circular In), so the vortex tightens as it ends.
9. **Curved-beam crescent with a dark outline** (Lotus Slash, Slashboom, Dragonwound).
   - The crescent is built from beams with CurveSize ±3…±10 rather than particles.
   - Each glowing beam has a slightly wider black copy under it (Slashboom: Width 2.35 at Brightness 0 behind
     2.25 at Brightness 10).
   - Projectile crescents fly 20 studs in 0.15 s, then their widths go to 0 in 0.165 s.
   - Lotus blooms 8 S-curved petal beams around a 12-stud ring, with an outer ring 0.2 s later.
10. **One burst template for every skill** (Skill Kit Day 1–4).
    - About 13 emitters: Glare, two shock flipbooks, a hot core, streak sparks (VelocityParallel, Drag 6.76),
      flicker dots (a Size sequence with about 20 random keys), 35 rotating bits, 30–32 fps lightning and a light.
    - The template is recoloured per skill: orange, purple, gold, red.
    - The arrival version is the same template at 0.55× lifetime, so it feels sharper than the departure.
    - Timing lives in `EmitDelay` / `EmitCount` attributes fired by one helper.

Runners-up:
- Clorinde: a delay chain (rings at −2 and −17 studs with EmitDelay 0.05 / 0.1) that makes a shot travel without
  moving a part.
- QP2V40: shake curve 0 → 4 at 0.11 s → 0 at 1 s, frequency 12.
- Pure Love Beam: the beam's black sleeve.
- Ultimate Quest: screen-edge fire that keeps the centre clear.
- Little Nightmares map: one warm Beam plus dust motes make a god-ray.

## What the study warns about

- **Particle storms.** Many showcases spend 250–1,800 particles per cast. Gameplay should stay at about 30–150.
- **Timing lives outside the scripts** for Moon Animator or plugin-driven files: Raiden, Fancy, Lotus, Ink,
  Hanami, Water Pack, QP2V40.
- **R15-only code** in the kits. The owner uses R6.
- **Asset ids** for sounds and animations, including `rbxtemp://`, must be replaced.
- **Licence.** Lotus Slash is CC BY-NC 4.0.
- **Flipbook limits.** ParticleEmitter flipbooks only take 2x2, 4x4 or 8x8 grids; OneShot also plays empty cells.

## What the Studio test added

- **Flipbooks.** Only the 4x4 sheets play as flipbooks. 18 of the 35 sheets (5x5, 6x5, 3x4…) show as one whole sheet
  and must be repacked to 4x4 or 8x8.
- **Light floods bright maps.**
  - Day 2's gold light and Blue Slash's LightEmission stack wash out a grey map.
  - The showcases were tuned on dark stages, so a game map needs lower Brightness and a dark twin.
- **Peak on video.** Golden Vow peaks 0.6–1.1 s after the fire and is gone by 1.4 s; Light Thrust peaks at 0.25–0.4 s.
- **Loops.** Day 4's flames have Rate > 0 and never stop without a script.
- **Trails need motion.** Test them on a moving part.
- **Rigs.** Cool Slash plays on R6. The kits need R15 → R6 attachments: RightHand → Right Arm, UpperTorso → Torso.

## Still open

- Script-driven moments are only in the offline breakdowns, because the Studio stills ran with scripts off. These
  are the tweened meshes, the Moon markers and the Day 3 crescent.
- Fancy Slash's and Raiden's huge ServerStorage backups were not inserted.
- The `.zvfx` image layers (ZV Studio's procedural fire-shape, wave-warp and wipe-cells) were not rendered. The
  owner closed this on 2026-12-04: "tak nech to zv studio". Their meshes were tested, and their parameters are in
  the log.
- The Obsidian counter in `00 Dílny.md` was moved to **L172**, which the owner approved.
