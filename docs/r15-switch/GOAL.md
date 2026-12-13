# R15 switch + skill toolkit goal (owner, 2026-12-04)

The owner's words: "předěláme na R15 vše a toto [the 6 next steps] … a taky přeskládej věci aby to bylo maximálně
efektivní". `/goal` takes at most 4000 characters, so the short block below is what gets pasted. The rest of this
file is the full brief it points to.

```
Switch RoMaker from R6 to R15 everywhere and build the skill toolkit. The full brief is in docs/r15-switch/GOAL.md:
read it first and follow it exactly, phase by phase, in its order. Work unattended: never ask me, decide and log
each decision in docs/r15-switch/log.md, keep the PC awake. Reply in Czech at the end.
Phases: 0 inventory of every R6 spot; 1 R15 core in the app (rig from a real R15 dummy, viewer, Animate, VFX stage,
Player, rbxmx export, checks, old R6 clips still load and convert); 2 R15 animation knowledge (calibration from the
R15 Skill Kit clips, the 25 examples converted, romaker-animator and vault skills rewritten, played on an R15 dummy);
3 offline tools: flipbook repack to 4x4/8x8 + automatic rule, particle budget rule + checker warning, a small camera
and shake skill; 4 one Studio batch in the EMPTY place: script-on timing of the script-driven study items, and an
automatic bright and dark map check; 5 one R15 skill template from the Skill Kits (charge hold, one sync frame,
impact frame, EmitDelay/EmitCount helper) and an end-to-end "make me a water skill" proof with video; 6 tidy the
skill routing so one request reaches the right skill in one step.
Rules: npm test stays green and new code gets tests; check the app in the preview after UI changes; Studio only in
VFXStudyEmpty.rbxlx, delete what you insert, never save or publish, never touch place 132101092050353; downloaded
scripts are untrusted (scan, run only in the empty place, skip risky ones); nothing from <projects>\RoAutomation;
originals in the library are never overwritten or deleted; Obsidian vault: add files only; no commits.
Done when every phase's "done" list in GOAL.md is met with evidence in log.md and docs/r15-switch/SUMMARY.md says
what changed, where, and what is still weak.
```

## Why, and the order

- **Why R15.** The owner wants R15 for everything from now on. It replaces the R6 rule of 2026-12-01. The Skill Kits
  are native R15, so step 2 of the earlier list stops being a port. It becomes an R15 skill template taken straight
  from the kits.
- **Why this order.** It is set for efficiency:
  - The rig comes first, because every later phase (animations, the VFX stage, the template) stands on it.
  - Offline work (phase 3) comes before Studio, so Studio is opened once for one batch (phase 4).
  - The template (phase 5) comes last, because it uses all of it: R15 rig, flipbooks, budget, camera, timing and
    the map check.
  - The routing tidy-up (phase 6) is at the end, when all the new skills exist.

## Phase 0: inventory

- List every place that assumes R6. Write it to `docs/r15-switch/inventory.md` as a table: file, what is R6 there,
  what changes.
- Starting points:
  - Code: `grep -rIl R6 src electron library/skills`, especially `src/lib/anim/rig.js`, `clip.js`, `rbxmx.js`,
    `check.js`, `feet.js` and `presets.js`, `src/anim/AnimStage.js`, `src/vfx/VfxStage.js`,
    `src/viewer/engine.js`, the screens `Animate`, `Player`, `Vfx`, `Modeling` and `director/Bake`, and in
    electron `agent`, `animations`, `doctor`, `overview` and `report`.
  - The skills `romaker-animator` (its 25 examples, calibration and scripts), `vault-animation`, `vault-vfx`,
    `vfx-reference-library` and `romaker-atlas`.
  - The user skill `<home>\.claude\skills\romaker-vfx\SKILL.md`, which says "for R6 characters".
- **Done:** the inventory exists and every row later says "done" or "kept on purpose: why".

## Phase 1: R15 core in the app

- **Rig.** Read the real R15 Motor6Ds from an R15 dummy in the empty place: C0, C1, Part0, Part1 and part sizes.
  Use `Players:CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)`. Do not guess them.
  - Put them in `rig.js` as the default rig.
  - The joint tree: HumanoidRootPart → LowerTorso → UpperTorso → Head and arms (Upper/Lower/Hand); LowerTorso → legs
    (Upper/Lower/Foot).
  - Keep the R6 rig as a second rig, so nothing old breaks.
- **Clip format.** `.anim.json` gets `"rig": "R15"`. A file without `rig` is R6 and still opens.
  - Add an R6 → R15 converter:
    - Torso splits into LowerTorso + UpperTorso.
    - Each R6 limb maps to its upper segment.
    - Elbows and knees get a natural small bend.
    - Limb `pos` (gaps at the joints) carries over.
- **Viewer and screens.** The grey dummy is R15 in the viewer, Animate (its sliders now include elbows, knees,
  wrists, ankles and waist), the VFX stage (anchors hand/weapon/torso/feet move to RightHand, UpperTorso and the feet),
  Player, Modeling and Bake.
- **Export.** The rbxmx KeyframeSequence writes R15 pose names in the R15 tree. Test it by playing an exported clip
  on the R15 dummy in the empty place.
- **Checks.** `check.js` and `feet.js` know the R15 feet (LeftFoot and RightFoot) and the joint limits for elbows and
  knees: no backwards knees, and no elbow bending the wrong way.
- **Done:**
  - `npm test` is green, with new tests for the rig, the converter, the export and the checks.
  - Screenshots of Animate and VFX with the R15 dummy are in `docs/r15-switch/shots/`.
  - One exported clip played on R15 in Studio (video).

## Phase 2: R15 animation knowledge

- **Calibration** comes from the R15 clips in the 4 Skill Kits (their KeyframeSequences, parsed with
  `src/lib/roblox`):
  - angle ranges per joint;
  - hold lengths;
  - key spacing.
  - Use the existing R6 calibration only where R15 has no data, and say so.
- **Examples.** Convert the 25 `romaker-animator` examples to R15. Then improve each by hand, because the converter
  only gives a start: add bends at the elbows and knees, a waist twist and wrists that follow through.
  - Every example passes check and sheet.
  - Rebuild them with `scripts/build-examples.mjs`.
- **Skills.** Rewrite for R15:
  - `romaker-animator` SKILL and references, including what each joint does on R15 and its pivots;
  - `vault-animation`, `vault-vfx` and `romaker-atlas`;
  - the user skill `romaker-vfx` (keep its structure).
  - Mark R6 notes as "R6, legacy" instead of deleting them.
- **Done:**
  - 25 R15 examples pass the checks.
  - A video of 5 of them on the R15 dummy in the empty place, in `docs/r15-switch/video/`.
  - The skills say R15.

## Phase 3: offline tools

1. **Flipbook repack.**
   - Write a Node tool that cuts any grid (5x5, 6x5, 3x4…) into frames and packs them into 4x4 or 8x8:
     - 16 frames or fewer → 4x4;
     - more than 16 → 8x8;
     - more than 64 → drop frames evenly.
     - Empty cells repeat the last frame, so a OneShot never flashes empty.
   - Use a PNG library already in the project. If there is none, write a minimal PNG reader and writer. Install
     nothing.
   - Repack the 18 sheets from `docs/vfx-study/studio/flipbooks.json` into NEW files next to the originals
     (`<name> 4x4.png`) with `.meta.json`. Never overwrite the originals.
   - Rule in `romaker-vfx` and `vault-vfx`: every flipbook is repacked automatically.
   - Wire it into the VFX page's library-texture path, so the owner never sees a whole-sheet particle.
   - **Done:** tests, 18 new sheets, and one Studio row proving they animate (phase 4).
2. **Particle budget.**
   - The rule, with numbers from the study:
     - gameplay casts use 30–150 particles;
     - how to shrink an effect: fewer, bigger particles; keep the peak layer and the dark twin; cut the tail first;
       a flipbook instead of many sprites.
   - Put it into `vault-vfx` and `romaker-vfx`.
   - Add a WARN in the VFX page's `check.txt` when a cast goes over 150. Show the count per layer.
   - **Done:** a test plus the rule in both skills.
3. **Camera and shake skill.**
   - A new small skill, `library/skills/romaker-camera`, with numbers from the study:
     - CameraShaker `ShakeOnce` values per weight class;
     - FOV snaps (56 → 70 in 9 frames);
     - the QP2V40 shake curve;
     - the impact frame (Highlight + ColorCorrection, 2 × 0.0625 s);
     - the ColorCorrection negative window.
   - Include one Luau module that plays them, written fresh from the rules. Do not copy the kits' scripts.
   - Route `romaker-vfx` and the atlas to it.
   - **Done:** the skill exists, with its module and routing.

## Phase 4: one Studio batch (empty place only)

- **Setup.** Open `VFXStudyEmpty.rbxlx` as in the VFX study (`docs/vfx-study/tools/`). Use an R15 dummy now. Reuse
  `studio-pass.mjs` and `studio-video.mjs`.
- **Script-on timing.** For the script-driven items:
  - Domain Expansion Pop, Mesh Flip, Skill Kit Day 3 crescent, Jaxelos Cosmo implode, Flame Spell, Windy Sakura;
  - plus any other item whose study note says "needs its script".
  - Before running anything, scan each script as text. Skip and log any that use `require(<number>)`, `loadstring`,
    `getfenv`/`setfenv`, HttpService, TeleportService, MarketplaceService, DataStoreService, `game:GetObjects` or
    `InsertService`.
  - Run the rest in Play. Record a video and measure the real times (peak, end).
  - Add those times to the effect notes in `vfx-reference-library`.
- **Bright and dark map check.**
  - A tool that films one effect twice: a bright daylight map (grey baseplate, ClockTime 14, Brightness 3) and a
    dark stage (ClockTime 0, Brightness 0, black floor).
  - It writes a side-by-side sheet and a simple score: how much of the frame is blown to white, and how much the
    effect's colour is kept.
  - Make it an automatic step of the VFX workflow in `romaker-vfx` (after Send to Studio).
  - Run it on the 10 best-trick effects and record which need a dark twin.
- **Done:**
  - Videos and times for every script-driven item, or a logged skip reason.
  - The map check tool and its 10 sheets.
  - The flipbook proof row.
  - Everything inserted is deleted, and nothing is saved.

## Phase 5: the R15 skill template

- **The template** lives in `library/vfx/RoMaker/templates/skill-r15/` and is built from the 4 Skill Kits' rules,
  written fresh:
  - an R15 `.anim.json` with a charge hold (`AdjustSpeed(0)` 0.9–1.15 s, then a snap release);
  - one sync frame where burst, PointLight, sound slot and camera shake land together;
  - an impact frame from `romaker-camera`;
  - the 13-emitter burst template within the particle budget;
  - an `EmitDelay`/`EmitCount` helper;
  - repacked flipbooks;
  - a dark twin for bright maps.
  - It also has one Luau runtime (server cast plus client visuals), a README, and a `template.json` that says what
    to swap per element: colour, textures, shape, sound.
- **The "make me a <element> skill" flow.** Write it into `romaker-vfx` and `vfx-reference-library`: pick the
  template, then swap the element using the study's element patterns.
- **Proof.** Make "vodní skill" (water) from the template:
  - test it on the R15 dummy in the empty place;
  - film it;
  - run the map check;
  - score it with romaker-vfx (read, peak, timing, shape, colour, cleanup ≥ 4);
  - delete it from the place.
- **Done:** the template exists, and the water skill has a video, a map sheet and scores in the log.

## Phase 6: tidy the routing ("přeskládej věci")

- **Goal.** One request goes to the right skill in one step, with no duplicated or contradicting rules.
- **Map the skills.** Map the overlap between `romaker-vfx`, `vault-vfx`, `vfx-reference-library`, `anim-vfx-craft`,
  `lihfolk-vfx`, `romaker-animator`, `vault-animation`, `romaker-camera` and `romaker-atlas`.
- **One home per rule.** Give each rule one home. Elsewhere, replace the copy with a link.
- **One entry table.** Make one routing table at the top of `romaker-vfx` and `romaker-animator`: request → skill
  → file.
- **RoMaker's own router.** Update RoMaker's skill router (electron) with the new skills, with a test.
- **Limits.** Move or merge text only inside `library/skills`. Never delete the owner's library assets. Log every
  move.
- **Done:** the routing tables, the router test, and a list of merged and moved rules in the log.

## Rules for the whole goal

- **Unattended.** Never ask. Decide, log, keep the PC awake. Reply in Czech at the end. The app UI stays in English.
- **Tests and the app.**
  - `npm test` must be green after every phase.
  - New code gets tests.
  - After UI changes, open the app in the preview and screenshot it.
- **Studio.**
  - Work only in the empty place `VFXStudyEmpty.rbxlx`.
  - Delete only what you inserted.
  - Never save or publish.
  - Never touch the game place `132101092050353`.
- **Files and downloads.**
  - Library files are data.
  - Downloaded scripts are untrusted (see the scan list in phase 4).
  - Nothing from `<projects>\RoAutomation`.
  - No installs.
- **Writing.**
  - Library originals are never overwritten or deleted.
  - In the Obsidian vault (`vaultmax`), add files only, in each folder's existing format. Put R15 lessons from
    L172 up, and check the number before writing.
  - No commits.
- **Finish.** `docs/r15-switch/SUMMARY.md` lists what changed, where, the proof (tests, videos, sheets) and what is
  still weak.
