# R15 switch: summary (2026-12-04 → 2026-12-05)

The owner's decision "předěláme na R15 vše" was carried out phase by phase as `GOAL.md` laid it out. Every decision is in `log.md`; this page says what changed, where, the proof, and what is still weak. No commits. Studio was used only in VFXStudyEmpty.rbxlx; everything inserted was deleted and nothing was saved.

## What changed, and where

| Phase | What | Where |
|---|---|---|
| 0 Inventory | every R6 spot in the app and in the skills, each row marked done; a "Found late (phase 6)" table | `inventory.md` |
| 1 R15 core | rig read from a real R15 dummy (AnimationConstraint joints, ROOT_HEIGHT 3.192); `makeRig(R15/R6)`; R6 clips convert on load (`convertedFrom: "R6"`); rbxmx export writes the R15 tree; checks know elbow/knee signs; feet plant on R15; viewer, Animate Player, VFX stage anchors, Studio preview dummy all R15 | `src/lib/anim/rig.js`, `convert.js`, `check.js`, `feet.js`, `src/lib/roblox/rbxmx.js`, `electron/animations.cjs`, `src/lib/vfx/VfxStage.js` |
| 2 Animation knowledge | calibration from the 5 Skill Kit KeyframeSequences; the 25 examples rebuilt as R15 with automatic R15 life (`polish.js`) and floor matching; R6 originals kept in `examples/r6-legacy/`; `romaker-animator`, `vault-animation`, `vault-vfx`, `romaker-atlas`, `vfx-reference-library` rewritten for R15 | `calibration.md/json`, `scripts/build-examples.mjs`, `src/lib/anim/polish.js`, `library/skills/*` |
| 3 Offline tools | flipbook repack to 4x4/8x8 (automatic on Send to Studio, 18 sheets repacked, originals untouched); particle budget 30–150 per cast with a WARN in check.txt; new `romaker-camera` skill with `CameraFX.luau` | `electron/flipbook.cjs`, `electron/vfx.cjs`, `src/lib/vfx/effect.js`, `library/skills/romaker-camera/` |
| 4 Studio batch | script-on timing of the script-driven study items; automatic bright/dark map check (freezes particles at the peak, scores blown and colour kept) | `tools/script-timing.mjs`, `tools/measure-video.mjs`, `tools/map-check.mjs`, `script-timing/`, `map-check/` |
| 5 Skill template | R15 skill template from the Skill Kits: charge hold (`AdjustSpeed(0)` on Charge), one sync frame on Hit (13 bursts via EmitDelay/EmitCount, PointLight, sound, `CameraFX.hit`, server hit check), dark twin, budget 129; water / fire / lightning elements; `make-skill.mjs`; `SkillRuntime.luau`; VFX export writes EmitDelay/EmitCount and SyncAt; the "peak comes late" check counts from the Hit marker | `library/vfx/RoMaker/templates/skill-r15/`, `src/lib/vfx/skillTemplate.js`, `electron/vfx.cjs`, `library/vfx/RoMaker/Water Skill*.vfx.json` |
| 6 Routing | camera and skill topics in the app's router (one request → the right skills); a routing table at the top of `romaker-vfx` and `romaker-animator`; duplicate rules replaced by links to one home; "make me a <element> skill" flow in `romaker-vfx` and `vfx-reference-library`; R6 leftovers fixed in vault-modeling, vault-studio-tools, vault-ui, vault-scripts, vaultmax, anim-vfx-craft | `electron/skillRouter.cjs`, `library/skills/*` |
| Vault | new lessons only (no file edited): L172 R15 joints and bend signs (Animations), L173 map check and dark twin, L174 kit scripts wait for input (VFX), L175 a sleeping monitor breaks Studio captures (Tools) | `<vault>\…\40 Lekce\` |

## Proof

- **Tests:** `npm test`: 679 tests, 677 pass, 0 fail, 2 skipped (2026-12-05). New tests: `r15.test.js`, `polish.test.js`, `flipbook.test.cjs`, budget tests in `effect.test.js`, `skillTemplate.test.js` (5), EmitDelay in `vfx.test.cjs`, router topics in `skillRouter.test.cjs`.
- **Screenshots:** `shots/animate.png`, `shots/modeling.png` (app with the R15 figure).
- **Animation videos on an R15 dummy:** `video/Punch.mp4`, `Walk.mp4`, `Punch-Combo.mp4`, `Sword-Combo.mp4`, `Jump-Land.mp4`, `Wave.mp4`, with strips; sheets in `sheets/`.
- **Flipbook:** `flipbook-proof/proof-row.png` (repacked sheet animates in Studio).
- **Script timing:** `script-timing/timing.json`, mp4s and strips.
- **Map check:** 10 sheets + `scores.json` in `map-check/`. 5 of 10 study effects need a dark twin (Sol Badguy, Day 2, Raiden, Jaxelos Cosmo, Slashboom); 5 read on both.
- **Water skill end to end:** `skill-proof/water-skill.mp4`, strip, `water-hit-closeup.png`, `water.json`. Target health 100 → 90 after the hit. Map check: normal keeps 31 % colour, dark twin 64 % with 2.5× contrast. Scores: read 4, peak 5, timing 5, shape 4, colour 4, cleanup 5.

## Still weak

- The 25 examples are "R6 poses + automatic R15 life", not hand-keyed elbows and wrists; hero moves may want a hand pass.
- The raw old R6 Walk (no floor matching) dips 0.07 studs into the floor at two frames.
- `build-fight.mjs` / `build-clash.mjs` (Blender film choreography) are not ported to R15.
- Walk/idle amplitudes still come from the R6 Free Animation Bundle table (the kits have no cycles).
- The app preview shows only the first cell of a flipbook (Studio animates it).
- Light and ultimate camera shakes are derived, not measured.
- Input-driven kit scripts (Mesh Flip, Jaxelos Cosmo, Windy Sakura, Day 3's main move) were not filmed; their timing is read from the source.
- Map-check thresholds (blown 25 %, colour kept 60 %) are heuristics from 11 effects.
- Water skill: the charge glow goes white on a bright sky; the crescent shows a cell edge; no hit-stop or knockback yet.
- Folk pack textures are local `rbxasset` paths and the skill animation is local: both need uploading for a published game.
- Phase 0 missed some vault skill R6 lines; they were found and fixed in phase 6.
- Fire and lightning are built from the template (offline check: budget fits, 0 errors), but only water was filmed in Studio.
- Fire/Lightning films were retried on 2026-12-05 (empty place opened, kits built and aimed, window brought to the front): Studio did not render while the PC was unattended, so every capture timed out. Run `node docs/r15-switch/tools/skill-proof.mjs fire` (and `lightning`) with someone at the PC.

## Checked again on 2026-12-05

Every phase's done list against what is on disk, in this session:
- Phase 0: inventory 28 rows, all done or kept on purpose.
- Phase 1: `npm test` 677 pass / 0 fail; `shots/animate.png`, `shots/modeling.png`; `video/Punch.mp4`, `Walk.mp4` (valid, ffprobe).
- Phase 2: `check.mjs` 26 example files, 0 errors, all `"rig": "R15"`; 6 videos in `video/` (2.6–4.9 s).
- Phase 3: `flipbook.test.cjs` and the budget test pass; `flipbooks-repacked.json` (18 sheets); `romaker-camera` with routing.
- Phase 4: `script-timing/` 4 videos (7.13 s each) + skip reasons in log.md; map-check tool, 10 sheets, `scores.json`; `flipbook-proof/proof-row.png`; empty place read live: Workspace = Baseplate, Terrain, Camera, ReplicatedStorage and ServerScriptService empty, nothing saved.
- Phase 5: template folder `library/vfx/RoMaker/templates/skill-r15/` (README, template.json, skill.anim.json, SkillRuntime.luau, make-skill.mjs), `skillTemplate.test.js` passes; water: `skill-proof/water-skill.mp4` (8.57 s), `map-check/Water-Skill*.png`, scores ≥ 4 in log.md.
- Phase 6: routing tables in the skills, `skillRouter.test.cjs` passes, merged and moved rules listed in log.md.

Also done after the goal (owner's request): library previews closer to Roblox (effect textures, decals, body colours and clothing, framing, saved animations play, neutral names for unnamed pieces).
