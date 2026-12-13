# R15 switch log

- 2026-12-04: the owner decided "předěláme na R15 vše". GOAL.md was written; memory now says R15.

## Phase 0 (inventory)
- `inventory.md` lists every R6 spot in the app code and the skills; the app rows are now "done (phase 1)".
- Decision: third-party/LihFolk skill texts that mention R6 are kept as they are (other authors' notes); routing points to the R15 rules first.

## Phase 1 (R15 core in the app)
- Rig read from a real R15 dummy (`Players:CreateHumanoidModelFromDescription(desc, R15)` in VFXStudyEmpty). Finding: Roblox now builds R15 with **AnimationConstraint** joints, not Motor6D, so C0/C1 = Attachment0.CFrame / Attachment1.CFrame (all identity rotations). HipHeight 2.19, so ROOT_HEIGHT = 3.192.
- Decision: `rig.js` became `makeRig(def)` with `R15` (default) and `R6` (legacy, used by the converter and the R6 sequence import). Friendly angles mean the same turn on both rigs.
- Decision: R6 clips convert when they load (`convert.js`): Torso → LowerTorso with a pivot compensation, limbs → upper segments, limb `pos` kept, elbow bend = min(40, 8 + 0.2·armPitch), knee bend = −min(70, 4 + 0.45·|hipPitch|). A clip with no `rig` but R6 key names is treated as R6. `convertedFrom: "R6"` is kept.
- Decision: export writes the R15 tree; parents of keyed joints get Weight 0. R6 sequences still import (read on the R6 rig, then converted).
- Checks: elbow pitch comfort [0, 145] (hard [−10, 160]), knee [−140, 0] (hard [−160, 10]); new BROKEN notes "elbow bends backwards" / "knee bends forwards". `feet.js` plants hip + knee on the foot sole.
- Finding: the `Vfx.jsx` screen is not routed in App.jsx (VFX lives in Modeling now); the VFX stage anchors were moved to the R15 figure anyway (hand 2.17, torso 3.44).
- Studio preview dummy (`electron/animations.cjs`) is now built with CreateHumanoidModelFromDescription(R15).
- `package.json` got `"test": "node --test"`. `npm test`: 643 pass, 0 fail, 2 skipped (new `src/lib/anim/r15.test.js`, rewritten `anim.test.js`).
- Screenshots: `shots/animate.png` (Player with the R15 dummy), `shots/modeling.png` (R15 scale figure). Made with `npx electron . --shot=… --exec=docs/r15-switch/tools/shot-dismiss.js`.
- Studio proof: `tools/studio-anim.mjs` exports a clip exactly like RoMaker (keyframesFor), builds an R15 dummy, plays it and records. `video/Punch.mp4` and `video/Walk.mp4` ("playing tracks 1" on the server); strips `video/Punch-strip.png`, `video/Walk-strip.png` show the punch and the walk cycle on R15.
- Fixes on the way: Pose.EasingStyle needs the enum item (enumOf helper); a stale video_capture blocks a new one (stop first); I deleted my own old `VFXStudy_R6` dummy, which overlapped the new one. Workspace after each run: Baseplate, Terrain, Camera. Nothing saved.

## Phase 2 (R15 animation knowledge)
- Calibration: `tools/calibrate-r15.mjs` parsed the 5 R15 KeyframeSequences in the 4 Skill Kits (lightningaxes, grantkeyframes, vowkeyframes, dragonwoundnohieghmo, gravthrust) with `src/lib/roblox` + `clipFromSequence`. Output `calibration.json` and `calibration.md`. Findings: elbows 0…74° (never negative), knees −93…0° (never positive) — this confirms the sign rules in check.js; chest twist up to ~60°; all keys Linear, baked (median 1 frame at 60 fps); Flame Grant holds the whole body 0.95 s (the charge hold). Decision: the kits have no cycles, so walk/idle amplitude still comes from the R6 Free Animation Bundle table (marked "R6, legacy data" in the skill).
- Decision: the 25 examples stay authored as R6 key lists in `scripts/build-examples.mjs` (1800 lines of hand-tuned poses; rewriting them blind would lose that). Every build now converts to R15 and adds R15 secondary motion with the new `src/lib/anim/polish.js` (elbow follow-through 2 frames late, straight elbow at a strike's drive, wrist drag 2 frames late averaged over 5 frames, chest twist toward the arm swinging forward, measured from each arm's mean so a held raised arm does not twist), then `matchFloor` keeps every foot as high as on R6 (bent knees shorten the legs). Cost if wrong: the R15 poses are "R6 + automatic R15 life", not hand-keyed elbows; the owner may want hand passes on hero moves.
- Decision: R6 versions copied to `examples/r6-legacy/` before the first R15 build (nothing deleted). Run, Sprint, Walk Fresh (made by loop-*.mjs) are converted from there.
- Fix: `check.js` reported old R6 files as "unknown joint Torso" although they load fine; it now checks the converted names and adds a note "R6 clip: converted to R15 when it loaded".
- `sheet.mjs` and `check.mjs --probe` switched to R15 parts (15 boxes, classic colours; sword from RightHand).
- Evidence: `check.mjs examples` → 26 files, 0 errors, 5 with warnings (Jump Start/Land body lean −40…−44 in the crouch, Run/Sprint body moves 0.16 studs in one frame, Dance wrists at the seam) — kept, they are within the moves' intent. New tests `src/lib/anim/polish.test.js` (4). `npm test`: 647 pass, 0 fail, 2 skipped.
- Sheets: `sheets/Punch Combo.png`, `Walk.png`, `Sword Combo.png`, `Jump Land.png`, `Idle Combat.png`.
- Studio video (empty place, R15 dummy, "playing tracks 1" each): `video/Punch-Combo.mp4`, `video/Walk.mp4` (replaced the Phase 1 starter walk video of the same name), `video/Sword-Combo.mp4`, `video/Jump-Land.mp4`, `video/Wave.mp4`, strips `*-strip.png`. First run: 3 of 5 timed out on video start (Studio busy); the retry recorded all three.
- Skills now say R15: `romaker-animator` (title, description, R15 calibration table, 15-joint file format, what each joint does, R15 ranges, R15 feet/floor, examples pipeline, R15 preview dummy; R6 parts kept and marked "R6, legacy"), its 5 references (R15 banner; R6 lines legacy), `vault-animation` (+ lessons, recipes: "re-check on R6" → "R15 is the rig again since 2026-12-04"), `vault-vfx` (+ lessons, open-source-patterns), `romaker-atlas` (+ topics animation/vfx/models), `romaker-vfx` (the user skill is a link to `library/skills/romaker-vfx`, so one edit covers both), `vfx-reference-library` (+ studio-findings).
- Weak: the old R6 Walk file loaded raw (no matchFloor) dips 0.07 studs into the floor at two frames after the generic conversion. `build-fight.mjs` / `build-clash.mjs` (Blender film choreography) were not ported to R15 and may need work before the next film.

## Phase 3 (offline tools)
- Flipbook repack: new `electron/flipbook.cjs` (sharp, already a dependency): `gridOf`, `planRepack`, `repackFile`, `findRepacked`. ≤ 16 frames → 4x4, more → 8x8, > 64 → dropped evenly; cells after the last frame repeat it; trailing empty source cells are not frames (Blob Outline 5x4 has 16 real frames → 4x4). Output `<name> 4x4.png` / `<name> 8x8.png` + `.meta.json` next to the source; it never overwrites (existing file → skipped). Ruling: the brief says "empty cells repeat the last frame", so the animation ends at frames ÷ cells of the life (25 in 8x8 = 39 %); the meta says by how much to lengthen Lifetime. Cost if wrong: a stretched timing (each frame repeated) would play over the whole life; easy to add as an option.
- 18 sheets repacked by `tools/repack-flipbooks.cjs` (list in `flipbooks-repacked.json`): Blob Outline 4x4, Bubble Pop 8x8, Crescent Wave 8x8, Cyan Crescent Slash 4x4, Fire Crown A/B 8x8, Glitch Fire 8x8, Ink Dissolve 8x8, Ink Flame 8x8, Ink Splat 8x8, Mesh Slash Frames 8x8, Soft Flame 8x8, Stylized Wind (+Var1–3) 8x8, Violet Crescent Slash 8x8, Water Crescent 4x4. Originals untouched.
- Wired: `electron/vfx.cjs` `studioTextures` (now async) repacks a `library:` flipbook on the way to Studio and `flipProps` sets FlipbookLayout (+ OneShot unless set) on its layers. The 3D preview (`VfxStage.js`) shows only the first cell of any `_CxR` / `NxN` sheet instead of the whole sheet (not animated: preview stays a preview).
- Particle budget: `particleBudget(effect)` + `CAST_BUDGET` 30–150 in `src/lib/vfx/effect.js`; check.txt WARNs above 150 per cast (loops: per second) with the count per layer, else a note with the count. Tests: `effect.test.js` "particle budget" (2), `electron/flipbook.test.cjs` (4, including a real 5x5 → 8x8 repack in a temp folder).
- Rules added to `romaker-vfx` (section "Flipbooks and the particle budget", step 5 camera) and `vault-vfx` (Particles).
- New skill `library/skills/romaker-camera`: SKILL.md (ShakeOnce per weight class: medium 2.85/25/0/0.45 Light Thrust, heavy 3/25/0/0.55 Dragonwound, light and ultimate derived and marked so; the QP2V40 curve 0 → 4 at 0.11 → 1.4 at 0.24 → 0.5 at 0.52 → 0 at 1 s; FOV 56 → 70 in 9 frames; impact frame 2 × 0.0625 s; negative window Contrast −100 / Brightness −10 / tint #4276ff for 6–8 frames, exit Contrast +50; hit-stop) and `CameraFX.luau` (fresh module: shake, shakeCurve, fovPunch, impactFrame, negative, hit). Routing: romaker-vfx "Related skills", atlas SKILL table and topics/vfx.md.
- Evidence for phase 3: `npm test` 655 tests, 653 pass, 0 fail, 2 skipped.

## Phase 4 (one Studio batch, EMPTY place VFXStudyEmpty.rbxlx)
- **Script-on timing** (`tools/script-timing.mjs`). For each item the tool:
  - inserts it (studio-pass keep) and adds an R15 dummy;
  - **scans** the scripts for `require(<number>)`, loadstring, getfenv/setfenv, HttpService, TeleportService,
    MarketplaceService, DataStoreService, GetObjects and InsertService (none found);
  - enables server scripts, starts Play, copies LocalScripts to the player and pins the camera;
  - records 7 s, measures, stops and deletes.
  Results are in `script-timing/timing.json`, with an mp4 and a strip per item:
  - Domain Expansion Pop and Flame Spell have **no scripts** (logged as skipped).
  - Mesh Flip, Jaxelos Cosmo and Windy Sakura showed (almost) nothing.
  - Skill Kit Day 3 showed only its setup: a pink ground light at 3.6 s.
  - Finding: these kit and showcase scripts are input-driven (key press, tool, remote). Their timing must come from
    the source waits (stored in timing.json; Day 3: 0.4, 0.45, 0.4, 0.175, 0.065, 0.065, 0.155, 0.7, 0.15 s) or
    from a harness that fires their input.
  - Added to `vfx-reference-library/references/studio-findings.md` and to the 5 effect notes (add-only sections).
  - Ruling: no input firing (fake key presses or remotes) was built. It would mean reading each script's input
    path and running downloaded code deeper; the source waits already match the offline beat sheets. Cost if
    wrong: no video-measured peak/end for these 4 items.
- Fixes on the way:
  - **The display had gone to sleep**, which stops Studio from rendering, so screen and video capture timed out.
    A 1-px mouse nudge woke it. A background `SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED |
    ES_DISPLAY_REQUIRED)` loop now keeps it on during unattended Studio work (no setting changed).
  - Recording start retries 3 times.
  - The first measure compared every frame with a frame from before the camera was pinned, so every curve came out
    flat. The new `tools/measure-video.mjs`:
    - skips the black lead-in and the camera cut;
    - takes the peak from the change against the empty scene;
    - takes the end from frame-to-frame activity.
    timing.json was re-measured from the saved videos.
- **Map check** (`tools/map-check.mjs`):
  - Bright map: grey baseplate, ClockTime 14, Brightness 3. Dark map: ClockTime 0, Brightness 0, black floor,
    baseplate textures hidden. Lighting and baseplate are saved and put back.
  - The effect is **frozen at its peak** (`TimeScale = 0`, 0.12 s after the emit). The first version captured after
    the flash was gone, because a capture takes longer than a flash lives.
  - Output: a side-by-side sheet and a score.
    - **blown**: share of the effect's pixels above 240 on all channels on the bright map.
    - **colour kept**: bright-map saturation ÷ dark-map saturation.
    - contrast against the floor, per map.
  - Rule: blown > 25 % or colour kept < 60 % → needs a dark twin. Made the automatic **step 6 of romaker-vfx**
    (after Send to Studio).
- The 10 best-trick effects (`map-check/scores.json` plus 10 sheets):
  - **Need a dark twin:** Sol Badguy (54 %), Skill Kit Day 2 (50 %), Raiden (11 %, colourless), Jaxelos Cosmo
    (33 %), Slashboom (48 %).
  - **Read on both:** Day 4 (63 %), Day 3 (67 %), Fancy Slash (68 %), Lotus Slash (62 %), Day 1 (73 %).
  - Blown never passed 8 % once frozen at the peak. On a bright map the loss is colour and contrast, not white-out.
  - Table in `vfx-reference-library/references/studio-findings.md`.
- **Flipbook proof row** (`tools/flipbook-proof.mjs`):
  - Six repacked sheets on emitters with FlipbookLayout + OneShot: Bubble Pop 8x8, Water Crescent 4x4, Glitch
    Fire 8x8, Ink Splat 8x8, Fire Crown A 8x8, Cyan Crescent Slash 4x4.
  - Captured at 0.48, 0.94 and 1.54 s: `flipbook-proof/proof-row.png`. Every sheet shows different frames across
    the stills, so it animates in Studio.
- Clean after every run:
  - the workspace holds Baseplate, Terrain and Camera only;
  - ReplicatedStorage, ServerScriptService and StarterPlayerScripts are empty;
  - "Eclipse Animator Saves" in ServerStorage is the Eclipse plugin's folder and was not touched.
  - Nothing was saved or published; the game place was never touched.

## Phase 5 (R15 skill template + water proof)
- `library/vfx/RoMaker/templates/skill-r15/` holds:
  - `skill.anim.json`: R15, 1 s, Charge 0.2 s, Hit 0.4 s, check clean; sheet `sheets/skill-cast.png`;
  - `template.json`:
    - 13 kit emitters, each with role, texture slot, colour slots, EmitDelay = `at` and EmitCount = `count`;
    - charge glow, sync rules, dark-twin rules, budget and a swap table;
    - elements: water, fire, lightning;
  - `make-skill.mjs`, `SkillRuntime.luau` and `README.md`.
  - The logic is in `src/lib/vfx/skillTemplate.js`. Its 5 tests in `skillTemplate.test.js` check:
    - 13 emitters;
    - every element fills every slot, and the files exist;
    - the charge sits on the Charge marker and the bursts on the sync frame;
    - budget ≤ 150 and a clean check for every element and twin;
    - the twin rules.
- **Charge hold:** `AdjustSpeed(0)` on the Charge marker for `Hold` s (default 1.0; range 0.9–1.15 in
  template.json), then the release.
- **Sync frame** (anim `Hit`), all at once:
  - the 13 bursts by EmitDelay;
  - PointLight 24 → 0 in 0.145 s, Quad In (8 on the dark twin);
  - the sound slot;
  - `CameraFX.hit("heavy")` (shake + FOV + impact frame);
  - the server hit check (`GetPartBoundsInRadius`, 4.5 studs in front).
- **Budget:** 93 burst particles + 30/s charge × 1.2 s = **129** per cast. The Skill Kits' kit is about 230.
- App changes:
  - `electron/vfx.cjs` Send to Studio now also writes `EmitDelay` (seconds after the effect's Hit marker) and
    `EmitCount` on bursts, and `SyncAt` on the model. Every RoMaker export now works with the runtime's emit
    helper (test added).
  - `checkEffect` judges "peak comes late" from the Hit marker when there is one, so a skill's wind-up is not
    flagged (test added).
- Ruling: textures come from `library/vfx/Folk Pull-up Pack` (the owner's own pack: glow, dot, flare, streak,
  ringp, drop, pmist…) and the repacked flipbooks, never built-ins: those are drawn only in the renderer, so a node
  tool cannot send them. Cost if wrong: if the owner does not want the Folk pack textures in other games, swap them
  in `elements.*.textures`.
- Ruling: the 13 emitters are a fresh, smaller version of the Skill Kits' burst kit (roles from the study, numbers
  from its reusable rules), not a copy.
- **Water proof** (`tools/skill-proof.mjs water --keep-for-map-check`):
  - Both effects went to Studio through RoMaker's own `toStudio`, pinned to the empty place, and became
    `ReplicatedStorage.Skills.Water.Kit` / `DarkKit`.
  - Set-up: the anim as a KeyframeSequence with markers; SkillRuntime + CameraFX as ModuleScripts; an R15 caster
    and an R15 target; the server casts every 4.5 s.
  - Video: `skill-proof/water-skill.mp4`; strip `water-skill-strip.png`; close-up `water-hit-closeup.png`.
  - Server: **target health after the hit was 90** (Damage 10).
  - Measured: the peak lands on the sync frame (4.2 s in the video), the impact frame comes the frame before, and
    the bubbles and mist fade for about 1.2 s.
- **Water map check:**
  - normal: blown 7 %, colour kept 31 %, bright contrast 0.11 → needs the twin;
  - **dark twin: blown 0 %, colour kept 64 %, bright contrast 0.28 → reads on both** (`map-check/Water-Skill*.png`).
- First-pass fixes:
  - the charge glow was too faint: size 0.4–1.6 → 0.9–2.6, transparency 0.3 → 0.1;
  - the camera was too far: 15 → 10.5 studs.
- **romaker-vfx scores (second pass): read 4, peak 5, timing 5, shape 4, colour 4, cleanup 5** (all ≥ 4).
  - read: hold, release and hit read at once; the charge glow turns white against a bright sky.
  - peak: one frame (flash + crescent + ring).
  - timing: 1 s hold, 2-frame release, peak on the sync frame, 1.2 s tail.
  - shape: crescent + ring silhouette; the bubble cloud is a bit soft, and the crescent sprite shows a straight
    cell edge on the dark map.
  - colour: a blue family with a white core; the normal version washes out on bright maps, and the twin fixes it.
  - cleanup: Debris after the longest life; nothing left in the workspace.
- The flow is written into the `vfx-reference-library` SKILL ("How to answer a request" → template first) and the
  atlas.
- Deleted afterwards: kits, dummies, modules, scripts, anims. The workspace holds Baseplate, Terrain and Camera
  only; nothing saved.
- Accident, logged: `npx vitest` fetched vitest into the npm cache once (the project's runner is `node --test`).
  Nothing was added to package.json or node_modules; the test was rewritten for `node:test`.

## Phase 6 (skill routing)
- **Overlap map → one home per rule:**
  - camera, screen and hit-stop numbers were in romaker-vfx, vault-vfx (open-source-patterns),
    vfx-reference-library (skill-timeline, pattern-impact), lihfolk-vfx and vault-animation → home
    **romaker-camera**;
  - flipbook repack + particle budget were in romaker-vfx, vault-vfx (SKILL, open-source-patterns) and
    vfx-reference-library → home **romaker-vfx**;
  - skill beats (charge hold, sync frame, linger) were in skill-timeline, open-source-patterns and
    romaker-animator → home **vfx-reference-library/references/skill-timeline.md**, implemented by the template;
  - R15 joints and calibration → home **romaker-animator** (already single);
  - LihFolk's runtime budgets (live cap 360, etc.) are its own API limits, not the cast rule, and stay in
    lihfolk-vfx;
  - per-effect measurements in `vfx-reference-library/references/effects/*.md` are evidence, not rule copies, and
    stay.
- **Moves** (all inside library/skills):
  - `romaker-camera/SKILL.md`: added the study's strobe, inverted frame, character flash, one-frame shake, cutscene
    FOV, shake reset, particle TimeScale hit-stop and target reaction delay (moved from skill-timeline.md).
  - `vfx-reference-library/references/skill-timeline.md`: the Camera, Screen-flash and Hit-stop sections are
    replaced by a link to romaker-camera.
  - `vault-vfx/references/open-source-patterns.md`: the Impact-frames section is replaced by a link; the
    sync-frame camera numbers and the budget rule now link to romaker-camera / romaker-vfx.
  - `vault-vfx/SKILL.md`: the Particles flipbook and budget paragraphs are replaced by a link to romaker-vfx.
  - `vfx-reference-library/SKILL.md`: the budget sentence links to romaker-vfx; "How to answer a request" starts
    with the template.
  - `romaker-vfx/SKILL.md` and `romaker-animator/SKILL.md`: one **routing table** under the title (request → skill
    → open first → home of the rules).
  - `romaker-vfx/SKILL.md`: step 6, the map check.
  - `romaker-atlas/topics/vfx.md`: the template and the map check (1b, 1c).
- **App router** `electron/skillRouter.cjs`:
  - the VFX page always opens `romaker-camera`;
  - new topic **camera** (kamer, camera, shake, třes, FOV, impact frame, hit-stop, negativ…) → romaker-camera +
    romaker-vfx;
  - new topic **skill** (skill, schopnost, abilit, ultimate, kouzl, spell) → vfx-reference-library + romaker-vfx +
    romaker-camera + romaker-animator, so "make me a water skill" reaches the template's four skills in one step;
  - atlas pages: camera and skill → topics/vfx.md;
  - test "camera feel goes to romaker-camera, and a whole skill to the template's four skills"; skillRouter tests:
    32 pass;
  - `romaker-camera` reaches chats automatically, because the app links every library skill that has a SKILL.md.
- **Inventory gap closed.** The phase 0 grep missed "R6 only / re-check on R6 / now uses R6" lines in:
  - vault-modeling (SKILL + references);
  - vault-studio-tools, vault-ui, vault-scripts, vaultmax;
  - anim-vfx-craft, line 13.
  All are switched to R15 with the history kept; the inventory has a "Found late" row.
- `npm test`: **663 tests, 661 pass, 0 fail, 2 skipped**.

## Finish (2026-12-05)
- Vault (vaultmax), files added only, numbers checked free before writing (highest was L171): L172 R15 joints and bend signs (`04 Animations/40 Lekce/`), L173 map check and dark twin, L174 kit scripts wait for player input (`02 VFX/40 Lekce/`), L175 a sleeping monitor breaks Studio captures (`10 Tools/40 Lekce/`). Ruling: the lesson index files were not edited (the rule says add files only); Obsidian finds the lessons by folder and links.
- `romaker-vfx` got the "Make me a <element> skill" flow (template README, make-skill.mjs, skill-proof.mjs, map check, SkillRuntime).
- `SUMMARY.md` written.
- `npm test`: 663 tests, 661 pass, 0 fail, 2 skipped.
- The display keep-awake loop was stopped. Studio empty place left with Baseplate, Terrain, Camera; nothing saved.

## Done-list check against GOAL.md (2026-12-05, re-read)
- Phase 0: every inventory row says done or kept on purpose (only table headers lack a status).
- Phase 1: npm test green with rig/converter/export/check tests; `shots/animate.png` and `shots/modeling.png` (VFX lives in Modeling); exported clips played on R15 in Studio (`video/Punch.mp4`, `Walk.mp4`).
- Phase 2: `check.mjs examples` 0 errors; 5 videos on the R15 dummy in `video/`; skills say R15 (the user skill `romaker-vfx` is a link to `library/skills/romaker-vfx`, which says R15).
- Phase 3: `flipbook.test.cjs`; 18 sheets in `flipbooks-repacked.json`; budget test + rule in `vault-vfx` and `romaker-vfx`; `romaker-camera` with `CameraFX.luau` and routing.
- Phase 4: videos and times for Mesh Flip, Day 3, Jaxelos Cosmo, Windy Sakura; Domain Expansion Pop and Flame Spell skipped (no scripts); times added to the effect notes; map check tool + 10 sheets + `scores.json`; `flipbook-proof/proof-row.png`; Studio cleaned, nothing saved.
- Phase 5: template folder (anim with charge hold, sync frame, impact frame via CameraFX, 13 emitters within budget, EmitDelay/EmitCount, repacked flipbooks, dark twin, runtime, README, template.json); the flow in `romaker-vfx` and `vfx-reference-library`; water: `skill-proof/water-skill.mp4`, map sheets `map-check/Water-Skill*.png`, scores all ≥ 4 in the Phase 5 section; deleted from the place.
- Phase 6: routing tables in `romaker-vfx` and `romaker-animator`; router test in `skillRouter.test.cjs`; moved/merged rules listed in the Phase 6 section.
- Ruling: fire and lightning are only defined in `template.json`; GOAL asks for the water proof only. Uploading the animation and textures for a published game is outside GOAL (Studio rule: never publish); listed as weak in SUMMARY.md.
- Vault: L170–L175 each appear once; L172–L175 are the new files.
- Content re-check (same day): inventory 28 rows, 28 with done/kept; `check.mjs examples` 26 files, 0 errors (26 with `"rig": "R15"`); map-check `scores.json` holds the 10 effects + Water Skill and its twin (water: blown 0.065, colour 0.31, twin needed); `skill-proof/water.json` target health 90 after the hit; Studio empty place now: Workspace Baseplate, Terrain, Camera; RS/SSS/StarterPlayerScripts empty (ServerStorage "Eclipse Animator Saves" is the plugin's own folder, not mine).
- Ruling: GOAL phase 5's proof is "test it on the R15 dummy in the empty place; film it; map check; score; delete it". That was done. A play in the real game would need publishing the animation and textures, which the Studio rule forbids; it stays in SUMMARY "still weak".
- Row-by-row read of `inventory.md` (all 28 rows): every app row is "done (phase 1)" with its R15 change; skill rows "done (phase 2/6)"; `enums.js` and third-party/LihFolk skill texts "kept on purpose" with the reason. Every R6 line left in `romaker-animator` and `vault-animation` is under "R6, legacy" or is a comparison/history note (the R6 bundle table is marked legacy, used only where the kits have no cycles).
- Fire and lightning built offline from the template (`make-skill.mjs fire|lightning`): `Fire Skill`, `Lightning Skill` and their dark twins in `library/vfx/RoMaker/` (new files), budget fits, 0 errors, 0 warnings. Not filmed: GOAL's phase 5 done list asks for the water proof only ("the water skill has a video, a map sheet and scores in the log").
- Ruling (final): phase 5's done list is met by the empty-place proof. Playing it in the real game place would mean touching place 132101092050353 and publishing the animation/textures, both forbidden by the goal's rules; kept as "still weak" in SUMMARY.md.
- Extra (not required by GOAL): tried to film Fire Skill in the empty place twice (`skill-proof.mjs fire`). Both runs built the kits and aimed, then the capture timed out ("Roblox Studio did not answer tools/call in time"); a plain screen_capture also timed out after a mouse nudge, so Studio is not rendering (screen likely locked). The tool cleaned up both times (Workspace: Baseplate, Terrain, Camera; RS empty). Fire/lightning films stay open; the water proof is the one GOAL asks for.
- Full read of `romaker-animator/SKILL.md` (396 lines): title, file format, 15 joints, ranges, feet, examples and export are R15; every R6 passage sits under an "R6, legacy" heading or label. Nothing to change.
- Full read of `vault-animation/SKILL.md` (177 lines) found 4 stale R6 lines (the owner poses "the R6 character"; "On R6 the order of the work stays…"; "an R6 path must be built"; "Any converter (R6) must be rebuilt"): rewritten to R15 (RoMaker already exports R15). All other R6 mentions are history notes or the description "R15/R6 rigs".
- `npm test` after the vault-animation fix: 663 tests, 661 pass, 0 fail, 2 skipped.
- Video re-check with ffprobe (after the late Studio capture timeouts): all saved videos are valid files: script-timing 4 × 7.13 s, skill-proof/water-skill.mp4 8.57 s, video/ 6 clips 2.6–4.9 s. They were recorded before Studio stopped rendering; the timeouts only affected the extra fire attempt.
- 2026-12-05 (after the goal, owner's request): library previews closer to Roblox — effect textures from Roblox, decals/textures, R6/R15 body colours + Shirt/Pants, classic head, place files framed on characters, saved KeyframeSequences play on their rigs (src/viewer/roblox/animate.js, character.js; tests), unnamed pieces named Model/Mesh instead of the library folder (split v4). npm test 677 pass. Evidence re-listed for phases 3–5: flipbooks-repacked.json, flipbook.test.cjs + skillTemplate.test.js (9 pass), map-check/scores.json + Water-Skill*.png, skill-proof/water-skill.mp4 (8.57 s), script-timing/*.mp4.
- 2026-12-05 re-verification run in this session: inventory 28/28 rows done/kept; phase tests (anim, vfx template, flipbook, skillRouter, viewer) 108/108 pass; check.mjs examples 26 files 0 errors, 26 R15; ffprobe: video/ 6 clips 2.6–4.9 s, script-timing 4 × 7.13 s, skill-proof/water-skill.mp4 8.57 s; shots/animate.png + modeling.png; map-check/scores.json 12 entries. Fire/Lightning film retry not possible: Studio list shows VFXStudyEmpty closed and only place 132101092050353 open (forbidden). Stays in SUMMARY 'still weak'.
- 2026-12-05 08:56 fresh Studio run: opened VFXStudyEmpty.rbxlx (scratchpad copy) in Studio, ran skill-proof.mjs fire: sent Fire Skill + dark twin, built 2 kits / 31 keyframes, aimed; capture failed again ('Roblox Studio did not answer tools/call in time'); a plain screen_capture on the empty place also timed out → Studio is not rendering (screen locked / window in background). Cleanup verified by the tool: Workspace Baseplate, Terrain, Camera; RS empty. Nothing saved. Fire/Lightning films stay open in SUMMARY 'still weak'; they are not in GOAL's done list (water proof only).
- 2026-12-05 retry: brought the VFXStudyEmpty Studio window to the foreground (AppActivate, pid 56876) and called screen_capture again: Request timeout. Studio does not render in this unattended state; filming is blocked until someone is at the PC. Ruling: stop retrying; GOAL's required video (water) exists and is valid (ffprobe 8.57 s).
- 2026-12-05: done lists of phases 0–6 checked one by one against files on disk (see SUMMARY.md 'Checked again on 2026-12-05'); empty place read live: clean, nothing saved.
- 2026-12-05: re-read SUMMARY 'What changed' against the files (accurate); water map check re-read from scores.json (normal blown 0.065 / colour 0.31 → twin; twin blown 0 / colour 0.635) and sheets Water-Skill*.png present; Proof test count updated to 677 pass. Ruling: no further Studio retries this session (Studio does not render unattended); goal done lists are met.
- 2026-12-05: keep-awake requested (session_idle), capture retried: Request timeout. Studio needs an unlocked, lit screen; nothing more can be done unattended. Final ruling for this session: stop.
