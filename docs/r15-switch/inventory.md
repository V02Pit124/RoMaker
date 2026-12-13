# Phase 0: where RoMaker assumes R6 (2026-12-04)

How it was found: `grep -rIl R6 src electron library/skills`, plus every user of `src/lib/anim/rig.js`.
The Status column is updated as the phases land.

## App code

| File | What is R6 there | What changes | Status |
|---|---|---|---|
| `src/lib/anim/rig.js` | The rig data: part sizes, Motor6D C0/C1, mirror names, root height 3 | The R15 rig becomes the default: AnimationConstraint attachments read from a real R15 dummy. R6 stays as `R6`, which the converter and the import of R6 sequences use | done (phase 1) |
| `src/lib/anim/clip.js` | `rig: "R6"`; `normalizeClip` refuses anything else | New clips are R15. R6 clips are converted to R15 when they load | done (phase 1) |
| `src/lib/anim/convert.js` (new) | – | R6 → R15 converter: Torso → LowerTorso, limbs → upper segments, a small bend at the elbows and knees, limb `pos` kept | done (phase 1) |
| `src/lib/anim/rbxmx.js` | Export writes the HumanoidRootPart › Torso › limbs tree; R15 sequences are refused on import | Export writes the R15 tree. Import reads R15 directly; R6 is read and then converted | done (phase 1) |
| `src/lib/anim/check.js` | Joint list, part sizes, feet = `Right Leg`/`Left Leg` | R15 names, feet = `RightFoot`/`LeftFoot`, limits for the elbows and knees | done (phase 1) |
| `src/lib/anim/feet.js` | Planting the legs (`Right Leg`/`Left Leg`) | Plant the R15 legs (upper leg + knee) on the foot | done (phase 1) |
| `src/lib/anim/presets.js` | Poses and starters in R6 angles | Converted to R15 with the converter; hand-tuned where needed | done (phase 1) |
| `src/lib/anim/smooth.js` | Uses `partWorld` | Uses the R15 `partWorld`, no other change | done (phase 1) |
| `src/anim/AnimStage.js` | 6 R6 blocks with R6 colours and pivot offsets | 15 R15 blocks (sizes from Studio), R15 colours | done (phase 1) |
| `src/anim/sheet.js` | `pose.Torso` | `ROOT_JOINT` (LowerTorso) | done (phase 1) |
| `src/anim/Timeline.jsx` | `JOINT_NAMES` | Works unchanged (15 rows) | done (phase 1) |
| `src/screens/Animate.jsx` | Labels and slider hints for 6 parts, the Torso slider, feet pivots, the Studio dummy name, "Only R6 can be opened", the "Animate an R6 character" text | R15 labels and hints for 15 joints, LowerTorso as the body, R15 dummy, R15 files open | done (phase 1) |
| `src/screens/Player.jsx` | "not an R6 animation", R6 dummy name | R15 (R6 clips convert) | done (phase 1) |
| `src/vfx/VfxStage.js`, `src/vfx/sheet.js`, `src/screens/Vfx.jsx` | "R6 character" next to the effect; anchors | The R15 figure (from AnimStage), anchors on RightHand / UpperTorso / feet | done (phase 1) |
| `src/viewer/engine.js`, `Viewport.jsx`, `src/screens/Modeling.jsx` | 5-stud R6 scale figure | R15 scale figure (about 5.2 studs) | done (phase 1) |
| `electron/animations.cjs` | Builds an R6 preview dummy in Studio with Motor6Ds | Builds an R15 dummy with `CreateHumanoidModelFromDescription(R15)`. The scan reports R15/R6 per sequence | done (phase 1) |
| `electron/doctor.cjs` | The avatar check passes only for R6 | Passes for R15; warns for R6 | done (phase 1) |
| `electron/overview.cjs`, `electron/report.cjs` | Mentions of the R6 avatar setting | R15 | done (phase 1) |
| `electron/agent.cjs` | Prompts: "animate R6 characters", "animation (R6)" | R15 | done (phase 1) |
| `src/director/Bake.jsx`, `src/data.js` | Text mentions R6 | R15 | done (phase 1) |
| `src/lib/roblox/enums.js` | The `HumanoidRigType` enum | Kept (it is a fact of Roblox) | kept on purpose |
| `package.json` | No `test` script, although the roadmap says `npm test` | Add `"test": "node --test"` | done (phase 1) |

## Skills and knowledge

| Where | What | Change | Status |
|---|---|---|---|
| `library/skills/romaker-animator` (SKILL, references, 25 examples, scripts build-examples/clash/fight, check, sheet) | Everything R6, with R6 calibration | Phase 2: R15 calibration, the examples converted and improved, the scripts on the R15 rig | done (phase 2); build-fight/clash (Blender film) not ported, see SUMMARY |
| `library/skills/vault-animation`, `vault-vfx`, `vault-modeling`, `romaker-atlas`, `quality-score/rubrics/animation.md` | R6 rules and lessons | Rules switched to R15; the old notes marked "R6, legacy" | done (phase 2; vault-modeling finished in phase 6). quality-score has no R6 text |
| `library/skills/vfx-reference-library` | "R6 vs R15" notes in the catalog and effect notes | The kits are now native; the R15 → R6 port advice is turned around | done (phase 2) |
| `<home>\.claude\skills\romaker-vfx\SKILL.md` | "Effects are for R6 characters" | R15 | done (phase 2; it is a link to library/skills/romaker-vfx) |
| `library/skills/anim-vfx-craft`, `folk-treadmills`, `lihfolk-stud-voxel`, `roblox-asset-import`, `roblox-map-builder` examples, `roblox-studio-plugins` | Mentions of R6 in third-party or LihFolk text | Kept: these are other authors' notes, and the routing (phase 6) points to the R15 rules first | kept on purpose |

## Found late (phase 6, 2026-12-05)

| Where | What | Change | Status |
|---|---|---|---|
| `vault-studio-tools` (SKILL, skills-and-plugins), `vault-ui` (recipes, lessons, SKILL), `vault-scripts/references/lessons.md`, `vaultmax` (SKILL, open-questions), `vault-modeling/references` (lessons, recipes), `anim-vfx-craft/SKILL.md` line 13 | "R6 only", "re-check on R6", "the owner now uses R6" (the phase 0 grep looked for the word R6 in app code and the main skills, not in every vault skill's references) | switched to R15 with the history kept ("2026-12-01…04 it was R6") | done (phase 6) |
