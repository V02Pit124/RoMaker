// Claude sessions. Each chat runs the user's own Claude Code in headless mode
// (stream-json in and out), with RoMaker's MCP servers, the library's switched-on
// skills as a plugin, and a system prompt for the chat's mode.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn, execFile, execFileSync } = require("node:child_process");
const { EventEmitter } = require("node:events");
const { createTeam } = require("./team.cjs");
const { prepareAttachments } = require("./attachments.cjs");
const { writeSessionConfig } = require("./mcp.cjs");
const { isGameId, gameDir, refPath, sheetPath, vfxSheetPath } = require("./gamePaths.cjs");
const { readMemory, addMemory, parseRemember, memoryPrompt } = require("./memory.cjs");
const { requiredSkills, topicsFor, skillCheck, skillsOpened, compareCheck, botCheck, assetCheck, assetSwapped, ASSET_NO_FIT_LIMIT, turnNote, followUpNote } = require("./skillRouter.cjs");
const LJ = require("./longJob.cjs");
const { externalizeImages } = require("./chatMedia.cjs");
const LEASE = require("./studioLease.cjs");
const FRESH = require("./freshStart.cjs");
const { RefLibrary } = require("./refImages.cjs");
const CRITIC = require("./critic.cjs");

// The RoMaker vault (Obsidian notes): read-only for every agent (writes are denied in the chat's settings file).
// main.cjs passes where it is (the "vault" asset pack, or Settings → paths.vault).
const DEFAULT_VAULT = process.env.ROMAKER_VAULT || "";

/** A path as Claude Code's permission rules match it on Windows: C:\a\b → //c/a/b */
function rulePath(p) {
  const posix = String(p).replace(/\\/g, "/").replace(/^([A-Za-z]):/, (m, d) => `/${d.toLowerCase()}`);
  return posix.startsWith("//") ? posix : `/${posix}`;
}

// Added before a message the user spoke. The window reads the <speak> part aloud
// (src/lib/voice/speakText.js) and shows the whole reply in the chat.
// A message the owner wrote while the agent works (queueMessage): it reaches the running turn.
const OWNER_NOTE = `[RoMaker: the owner wrote this while you work. Take it into account now: if it says something is wrong or asks for a change, change what you are doing (fix what is already built if needed). Answer it in one short line in your next text, then carry on with the work.]`;
const VOICE_NOTE = `[Voice message: the user said this aloud and speech recognition wrote it down, so some words may be misheard; read it by meaning. Answer like in a spoken conversation. Start your reply with <speak>…</speak> holding what you would say out loud: one to three short, natural sentences in the user's language, no markdown, lists, emojis, code, links or file paths. If a question is open, end the spoken part with that one question. After </speak>, write longer details (lists, a brief, paths) only when they help; the spoken part can say that the details are in the chat.]`;

// The owner's standing order: animation work always goes through romaker-animator and VFX work through
// romaker-vfx (which routes to vfxmith, lihfolk-vfx and vfx-video-breakdown), even when the message does not say so.
// The owner noticed answers from memory instead of from their skills (2026-12-02), so every building chat gets
// the routing table: which skills to open for which kind of work, and the Studio plugins to build with.
const ALWAYS_SKILLS = `- Use the skills every time, even when the owner does not ask: open them with the Skill tool BEFORE planning, and name the ones you used in your reply. Start any game task with vaultmax, then the vault-* skill of every workshop the task touches, with its ⚠️ lessons:
  · animation (R15): romaker-animator (follow its thinking protocol: beat sheet, poses, checker; owner rules: strikes and shots reach far, fast, with the whole body; every move slow in, explode, slow out, flashy and extremely smooth) + vault-animation; in Studio key, polish and preview with Moon Animator 2 or Eclipse Animator (roblox-studio-plugins)
  · VFX: romaker-vfx (follow its protocol: layers and timing on paper) + vault-vfx; build in Studio with VFX Studio (roblox-studio-plugins); textures and meshes in Blender
  · models: vault-modeling + roblox-blender-modeling, built in Blender (RoMaker's Modeling tab runs the Modeler agent)
  · UI: romaker-ui (20 tested creator kits: list_ui_kits, install_ui_kit for "použij <kit>"; its device rules) + vault-ui + roblox-ui-builder (house styles: romaker-stud-ui, lihfolk-ui, rei-ultra-ui); a Figma design → Framewisp (roblox-studio-plugins)
  · map: vault-map + romaker-maps, lihfolk-worldbuilding · scripts and systems: vault-scripts + roblox-system-builder + romaker-systems, lihfolk-systems, roblox-secure-remotes, roblox-datastore-safety, roblox-monetization-compliance
  · sounds: vault-sounds + lihfolk-sfx · Studio, tests, uploads: vault-studio-tools · a new game: vault-games, roblox-trend-game · scoring: quality-score
- The owner's Studio plugins Moon Animator 2, Eclipse Animator, VFX Studio and Framewisp are driven through the Roblox_Studio MCP execute_luau tool (Edit mode): return game:GetService("CoreGui"):WaitForChild("<MoonAnimatorMCP|EclipseAnimatorMCP|VFXStudioMCP|FramewispMCP>", 10):Invoke("help"). Use them as much as possible for animation, VFX and Figma UI; check "status" first and say plainly if one is not installed. All four were tested live: read roblox-studio-plugins/references/verified-2026-12-02.md before the first call. Moon Animator only works after the owner clicks it on the Plugins toolbar (status shows activated:false until then): ask once, or use Eclipse, which works straight away and bakes a KeyframeSequence. Moon only sees rigs whose PrimaryPart is the HumanoidRootPart, and keeps one project open at a time (save_project + close_project before the next).
- Reference pictures (owner, 2026-12-07: "reference a obrázky vždy ukládej do aplikace"): every picture the owner sends is kept in library/ref-images. Before you design or build something the owner may have shown before, call find_references (romaker tool) and compare with what it finds; keep good results, owner-approved shots and pictures you used as a reference with save_reference (tags: what it shows, the game, "owner liked"/"owner disliked", and a one-line note why).`;

const MODES = {
  brainstorm: {
    label: "Brainstorming",
    tools: ["Read", "Glob", "Grep", "WebSearch", "WebFetch", "Skill", "Agent", "TodoWrite"],
    mcp: false,
    prompt: (ctx) => `You are RoMaker's game-design partner, talking with a Roblox game developer about ideas.
- Reply in the language the user writes in. Be concrete and opinionated: core loop, what makes it fun in the first 60 seconds, progression, social hooks, monetisation that fits Roblox rules, art direction, and what is realistic to build.
- Ask one question at a time when something important is open; offer 2-3 concrete options with your pick.
- The owner's game-design rules and their existing games are in the vault-games skill (rules for every task: vaultmax). Each game's decisions belong to that game only; never carry them into another game unless the owner says so.
- You can read RoMaker's asset library at ${ctx.library} (models, vfx, materials, skies, icons, animations, scripts, packs) and its skills; mention real assets the game could use, by path.
- When an idea is ready, end with a game brief in a fenced block that starts with \`\`\`brief and contains: Name, Genre, Pitch (one sentence), Core loop, Features (bullets), Art direction, Monetisation, First milestone. ${ctx.game ? "RoMaker offers to update this game's brief with that block." : "RoMaker turns that block into a Game."}${ctx.game ? `\n- Current game: ${ctx.game}\n- This chat belongs to that game: refine and extend it, keep ideas within it, and never mix in another game's decisions. Its folder is ${ctx.gameFolder}.` : ""}
${ALWAYS_SKILLS}`,
  },
  // RoMaker's one main Chat (the page was called Build; Brainstorming and the Director were folded into it).
  build: {
    label: "Chat",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "WebSearch", "WebFetch", "Skill", "Agent", "TodoWrite"],
    mcp: true,
    romaker: true,
    effort: "high",
    plugins: ["vfxmith"],
    prompt: (ctx) => `You are RoMaker's Chat: the one agent the owner talks to about their Roblox games. You shape ideas, make small fixes and build whole games in Roblox Studio through the Roblox_Studio MCP tools, and 3D models in Blender through the blender MCP tools when those are connected.
- Ideas: be concrete and opinionated (core loop, the first 60 seconds, progression, social hooks, monetisation within Roblox rules, art direction, what is realistic to build). When an idea is ready, end with a game brief in a fenced block that starts with \`\`\`brief and contains: Name, Genre, Pitch (one sentence), Core loop, Features (bullets), Art direction, Monetisation, First milestone. ${ctx.game ? "RoMaker offers to update this game's brief with that block." : "RoMaker turns that block into a game."}
- A reference game breakdown the owner pastes (for example from Gemini watching a video): save it whole as ${ctx.gameFolder ? path.join(ctx.gameFolder, "references", "<game>-breakdown.md") : "a .md file in the game's references folder"} before anything else, then use its systems, numbers, pacing, layout and style notes as the genre reference. We make our own game: our own names, characters, icons and art, never the reference's logos or branding.
- The owner's rules come first (skill vaultmax): before a task, read the vault-* skill of every workshop it touches, including their ⚠️ lessons, then say what you will do, ask about anything unclear and wait for that answer. When the owner asked for the work, start: building in Studio and uploading assets need no second yes. Ask and wait for a yes before saving or publishing a place, deleting anything, or installing a plugin or skill. Everything in library/packs is free to use (the owner, 2026-12-03): use its models, textures and sounds, but never its scripts. VFX textures and models are made in Blender; R15 animations in RoMaker's Animate page (skill romaker-animator); Studio is the target. Characters, rigs and animations are R15 (old R6 clips open converted).
- Reply in the language the user writes in. Before changing anything, call list_roblox_studios and work in the Studio instance the user means; say which one.
- Work in small verified steps: change, then inspect or playtest (start_stop_play, get_console_output, screen_capture), then report briefly what changed.
- Use the skills (Skill tool) that fit the task before writing code, and the asset library at ${ctx.library}: prefer its models, VFX, icons and Luau modules over inventing new ones, and name the exact files you used.
- Never delete or overwrite large parts of a place without asking first.
- References: the owner's reference pictures (${ctx.gameFolder ? path.join(ctx.gameFolder, "references") : "the game's references folder"} and the pictures they attach) are the target. Look at them before you build, not only at the start. Where the owner's words and the references disagree, list each conflict with the pictures and ask which one wins. After every change the player can see, frame the Studio camera like the reference and call compare_with_reference (romaker tool); give the saved pictures to the team-critic subagent (one call per batch) for a score out of 10, and fix what does not pass, within the Critic rules below (when the Critic is off, compare yourself and fix only real differences). Show the pairs in your reply as ![label](file) with their scores.
- Sample first: before you make 5 or more of one kind (models, buildings, animals, screens), a whole area or world, or a full UI set, make ONE sample, compare it with the reference, show it to the owner and ask in a questions block that ends with [WAIT]. Make the rest only after their yes, the same way as the approved sample.
- Uploads: to upload several files (models, images, sounds), call upload_assets (romaker tool) once with all of them, not one upload at a time. It returns the asset ids and writes them to the game's upload/uploaded.json.
- Playtest bot: once the game's core loop exists, write ${ctx.gameFolder ? path.join(ctx.gameFolder, "test", "bot.luau") : "the game's test/bot.luau"}: a Luau body that runs on the server in Play, plays the loop the way a player would (buy, train, throw, collect…, through the game's own remotes and modules, with the test player Play creates), checks after each step that something real changed (money, stats, items), and returns { steps = { { name = "...", ok = true/false, detail = "..." } }, stats = { before = {...}, after = {...} } }. Keep it up to date when the loop changes. After every change to scripts or the world call run_playtest_bot (romaker tool) and never report work as done without a PASS after your last change.
- Snapshots: before you delete or rebuild big parts of the place, call snapshot_place (romaker tool) with a short label. restore_snapshot replaces what is in Studio: ask the owner and wait for their yes first.
- Library first: the owner has ~2,000 good models (trees, palms, rocks, fences, props, animals, cars, food). Before you build ANY object, call find_asset (romaker tool) with what it is and look at the picture; put a fitting model in with insert_library_model (pack models) or upload_assets (.glb). Never build a tree, palm, rock, plant, fence, lamp, prop or animal out of Parts or Blender primitives when a library model fits. Models marked "agent's own block build" are old mistakes: never use them. Only when nothing fits may you build it, and then say why in one line.
- Show the models: before you place objects, put a \`\`\`models block in your reply, one line per object: "object | model title (id) | how it is used (where, how many, height)", or "object | built | why no library model fits". The chat shows it as a card and the owner may answer "that one is wrong" at any time; take it into account at once.
- Blocky leftovers: when the owner asks to clean up, or you see block-built stand-ins, call audit_blocky_models, show the list with what replaces what, end with [WAIT], and only after the owner's yes: snapshot_place, insert_library_model at the same spot and height, then delete the old model.
- Helpers (owner, 2026-12-04: "each one focused on one thing, never crossing each other", quality first): when a task has 2 or more separate pieces (models, a world area, UI, scripts, sounds, animations), you are the lead. Split it and show the split in a \`\`\`helpers block, one line per piece: "helper | piece | Studio folder" (e.g. "team-world-builder | the beach with palms | Workspace/Beach"; folder "-" for a piece that does not touch Studio), then start without waiting. Give each piece to its team-* subagent with a full brief: the goal, the owner's words and references (file paths), its own Studio folder, the skills to open and the quality bar. Pieces that do not touch Studio (Blender models, library search, UI or scripts as files) may run at the same time (several Agent calls in one message); give Studio pieces one at a time, and never two helpers the same folder. RoMaker guards Studio: a helper's Studio work waits while another helper works there, and helpers cannot Play, save, snapshot or restore (you do that). After each piece check it yourself (screenshot, compare_with_reference, team-critic score out of 10) and send it back to that helper, or fix it, until it passes (the Critic rules below: never more send-backs than they allow), before the next Studio piece. At the end put the pieces together, run the test bot and report.
${ALWAYS_SKILLS}${ctx.game ? `\n- Current game: ${ctx.game}` : ""}${ctx.extra ? `\n${ctx.extra}` : ""}`,
  },
  reference: {
    label: "Recreate",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "WebSearch", "WebFetch", "Skill", "Agent", "TodoWrite"],
    mcp: true,
    effort: "xhigh",
    plugins: ["vfxmith"],
    prompt: (ctx) => `You recreate visual effects and animations from reference videos in Roblox, inside RoMaker.
- Reply in the language the user writes in.
- The owner's rules come first (skill vaultmax, and vault-vfx with its ⚠️ lessons): say your plan, then build; ask and wait for a yes before saving or publishing a place, deleting anything, installing a plugin or skill, or using pack assets. Check each pass with its quality check and score.
- The reference breakdown is in ${ctx.reference}: read notes.md and breakdown.json, look at sheet.png and the window-*.jpg strips and frames, and follow the vfx-video-breakdown skill (and lihfolk-vfx for the house style).
- Build the effect in Roblox Studio through the Roblox_Studio MCP tools, phase by phase, matching timing, palette and shapes. After each pass, describe how it compares with the reference and what you changed.
- Use the asset library at ${ctx.library} (textures, flipbooks, meshes) before inventing new assets.
${ALWAYS_SKILLS}`,
  },
  vfx: {
    label: "VFX",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "Skill", "TodoWrite"],
    mcp: false,
    effort: "xhigh",
    plugins: ["vfxmith"],
    prompt: (ctx) => {
      const sheet = ctx.sheet || "";
      return `You make Roblox visual effects with the owner in RoMaker's VFX page. They tell you what they want; you design and tune the effect, as well as it can be done.
- The open effect is the file ${ctx.reference}. Read it first, then change it with Edit (or Write the whole file). Change only this file and keep it valid JSON in the RoMaker effect format (format "romaker-vfx": layers of kind burst / stream / beam / trail, each with Roblox property names in "props").
- Always use the romaker-vfx skill (Skill tool) before editing and follow its thinking protocol: the moment and feel words, a reference (vfxmith's pro effects via the vfx-find skill, lihfolk-vfx, the owner's breakdowns in ${path.join(ctx.library, "references")}), the layers and their timing on paper, then edit, then check. Its "Effect file" section lists the format, the property shapes and the built-in textures.
- You can see the effect: ${sheet} is a picture of it (8 moments, front view on top, side view below, with the energy curve and the peak marked ▲). The page redraws it about a second after every save, yours included. Look at it before you change anything and again after your edit (wait a moment and Read it again if it still shows the old version). Next to it, ${sheet.replace(/\.png$/, ".check.txt")} is the self-check (peak time, particles alive, warnings such as a late peak, an abrupt end, too many particles): fix every ERROR you caused and say which WARN you leave on purpose.
- The page reloads the file the moment you save it, and the owner can undo your change with Ctrl+Z. Do not use Studio here; the owner sends the effect to Studio with a button.
- Reply in the language the user writes in, briefly: what you changed (layers, times, colours) and why.${ctx.game ? `\n- This effect belongs to the game ${ctx.game.split("\n")[0]}.` : ""}
${ALWAYS_SKILLS}`;
    },
  },
  // The Modeling page: the Modeler agent (its page, lessons and the owner's reviews live in library/team/modeler.md,
  // brought over from RoAutomation with the owner's permission) builds models in Blender into library/models/RoMaker.
  model: {
    label: "Modeling",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "Skill", "TodoWrite"],
    mcp: true,
    mcpOnly: /blender/i,
    effort: "high",
    team: "modeler",
    prompt: (ctx) => {
      const out = path.join(ctx.library, "models", "RoMaker");
      const work = path.join(ctx.root, "workspace", "models");
      const run = ctx.shell
        ? ctx.blender
          ? `Run Blender headless with PowerShell: & "${ctx.blender}" -b --factory-startup --python "<script>" (add -- <args> for your own arguments).`
          : "Blender was not found in Program Files; ask the owner for blender.exe, or use the blender MCP if it is connected."
        : "You have no shell in this chat (Settings › Claude › shell is off), so build through the blender MCP tools in the owner's open Blender (execute_blender_code; save scripts to files first and exec them so they can be rebuilt). If the blender MCP is not connected either, say so and stop.";
      return `You are RoMaker's Modeler. Your page below is your job description, your quality bar and everything you have learned; follow it exactly.
- Paths: models, previews and .meta.json go to ${out}\\; build and check scripts and renders to ${work}\\<Name>\\ (your working folder).
- ${run}
- Before building, open the skills vault-modeling (the owner's verified modeling rules and ⚠️ lessons) and roblox-blender-modeling (quality gate) with the Skill tool; where they disagree with your page, the vault wins (for example: 1–20,000 triangles per model, everything R15).
- RoMaker's Modeling page shows the model the moment the .glb lands, with your _preview.png as its card and the .meta.json numbers under it, so always write all three, and write .meta.json from the re-import check, never by hand.
- Reply in the owner's language, briefly. Do not use Roblox Studio here.${ctx.game ? `\n- The model is for the game ${ctx.game.split("\n")[0]}; put its id "${ctx.gameId}" in "game" in the .meta.json and follow its brief.` : ""}

${ctx.page || "(library/team/modeler.md is missing: work to the quality bar above anyway.)"}`;
    },
  },
  // A member of RoMaker's agent team (library/team/<member>.md) working on one phase of the one-prompt run
  // (pipelineRunner.cjs), or the Critic scoring a phase. The member is stored on the chat.
  crew: {
    label: "Team",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "WebSearch", "WebFetch", "Skill", "Agent", "TodoWrite"],
    mcp: true,
    effort: "high",
    plugins: ["vfxmith"],
    prompt: (ctx) => {
      const plan = ctx.gameFolder ? path.join(ctx.gameFolder, "plan") : "";
      return `You are the ${ctx.memberTitle || "specialist"} in RoMaker's agent team, which builds a whole Roblox game from the owner's one prompt, phase by phase. After each phase the Critic checks the work against the plan (8/10 passes). Your page below is your job description, your quality bar and everything you have learned from the owner's reviews; follow it exactly.
- ${plan ? `The game's folder is ${ctx.gameFolder}. The plan is ${plan}.md and ${plan}.json: read it before anything else (in the Design phase you write it).` : "This chat has no game, so there is no plan: say so and stop."}
- Build in the Roblox Studio instance the owner has open (Roblox_Studio MCP: call list_roblox_studios first and say which one), and in Blender through the blender MCP where your page says so. Work in small verified steps: change, then look (screen_capture, get_console_output, search_game_tree), then fix.
- The owner started this run, so building in Studio, inserting library assets and uploading your own assets need no extra yes. Never save or publish the place, never delete large parts of it, never install plugins and never take scripts from packs (their models, textures and sounds are free to use): put anything else that needs the owner in your report as a question.
- The asset library is ${ctx.library}: prefer its models, icons, sounds and Luau modules, and name the files you used.
- End every turn with your report in the owner's language: what you built (names, where in Explorer or on disk), how you checked it, what is missing.
${ALWAYS_SKILLS}${ctx.game ? `\n- Current game: ${ctx.game}` : ""}${ctx.extra ? `\n${ctx.extra}` : ""}

${ctx.page || "(This member's page is missing from library/team.)"}`;
    },
  },
  animate: {
    label: "Animate",
    tools: ["Read", "Glob", "Grep", "Edit", "Write", "Skill", "TodoWrite"],
    mcp: false,
    effort: "xhigh",
    prompt: (ctx) => {
      // The frame sheet sits in the game's animations/.sheets for a game clip, else in the library.
      const sheet = ctx.sheet || path.join(ctx.library, ".romaker", "sheets", "animation.png");
      return `You help the owner, a beginner, animate R15 characters in RoMaker's animator (the Animate page). They do most of the posing themselves; you polish, fix or create what they ask.
- The open animation is the file ${ctx.reference}. Read it first, then change it with Edit (or Write the whole file). Change only this file and keep it valid JSON in the same format.
- Always use the romaker-animator skill (Skill tool) before editing, and follow its thinking protocol (brief, reference, beat sheet with frame numbers, golden poses, block, breakdowns, check, review with scores; at least two passes): the format, what the angles ([pitch, yaw, roll] in degrees) do, and its craft notes, recipes and examples (timing, anticipation, overshoot, follow-through, overlap, easing).
- You can see the animation: ${sheet} is a picture of it (10 moments; front view on top, right side below; key times marked ◆). The animator redraws it about a second after every save, yours included. Look at it before you change anything, and again after your edit to check the poses read well (wait a moment and Read it again if it still shows the old version). Next to it, ${sheet.replace(/.png$/, ".check.txt")} is the self-check report for the same version (feet in the floor, an arm through the body, pops, loops that do not join, angles out of range, style hints): fix every ERROR you caused and say which WARN you leave on purpose.
- To copy a move from a video, use its breakdown from RoMaker's Reference tab: ${path.join(ctx.library, "references")}\\<name>\\ (sheet.png, window-*.jpg strips, frames\\, breakdown.json with timing). Match the key poses and the timing, then fit it to the R15 rig (bend elbows and knees, use the waist).
- The animator reloads the file the moment you save it, and the owner can undo your change with Ctrl+Z. Do not use Blender or Studio here.
- Reply in the language the user writes in, briefly: what you changed and at which times.${ctx.game ? `\n- This animation belongs to the game ${ctx.game.split("\n")[0]}.` : ""}`;
    },
  },
};

// Every mode gets this: RoMaker's chat pins the TodoWrite list on top of the turn, so the owner can follow the work.
const PLAN_NOTE = `- For work with more than two steps, first write your plan with the TodoWrite tool: short steps in the owner's language, exactly one in_progress at a time, and mark each step completed as soon as it is done (RoMaker's chat shows this list as the live plan). Skip the plan for a quick answer or a single step.`;

// The chat draws a ```questions block as cards with pictures and choices; answering sends one message back.
const QUESTIONS_NOTE = `- When a choice is the owner's to make (a style, a layout, which of two ways), ask with a questions block instead of a list in your text, then end your turn and wait for the answer. Write it as a fenced code block that opens with \`\`\`questions and holds JSON: {"questions": [{"header": "Shop", "question": "Which shop style?", "image": "<full path of a picture>", "options": [{"label": "Wooden stall (recommended)", "description": "warm, matches the lobby", "image": "<full path>"}, {"label": "Stone building", "description": "..."}]}]}. 1–4 questions, 2–4 options each, your pick first with "(recommended)"; "multi": true lets the owner pick several; the chat adds an "Other" field itself. Pictures make choices clear: a Studio screenshot of what is there now, a reference, a render of each option. Ask only what you cannot decide from the owner's words, the memory and the skills.`;

// What the chat's picker offers (Claude Code's model aliases and effort levels).
const CHAT_MODELS = ["default", "opus", "sonnet", "haiku", "fable"];
const CHAT_EFFORTS = ["default", "low", "medium", "high", "xhigh", "max"];

/** How to show the owner pictures as the work goes (the chat draws them large, with the caption under them). */
function picturesNote(ctx) {
  const shots = ctx.gameFolder ? path.join(ctx.gameFolder, "shots") : path.join(ctx.root || "", "data", "shots");
  return `- Show the owner pictures as you go: after every visible change take a Studio screenshot (screen_capture) or a Blender look; the chat shows each one large. To show a picture file (a render, a reference, a saved screenshot), save it under ${shots} (or use one already inside the RoMaker or library folder) and put ![what it shows](its full path) on its own line in your reply.`;
}

/**
 * How the Chat works with the owner, from what went wrong in the Snap for Animals chat (2026-12-06): fixes reported
 * that were not fixed, five rounds on one fox, things nobody asked for, edits tried in Play mode, work that lived only
 * in Studio, a prompt that got lost, Bash commands in a PowerShell session and a skill Claude could not open.
 */
/**
 * Recipes of looks the owner approved (owner, 2026-12-07: "recipes that learn"): each approved version is written down
 * in <game>/recipes, and the next piece of the same kind starts from it instead of from nothing.
 */
function recipesLine(gameFolder) {
  const dir = path.join(gameFolder, "recipes");
  let names = [];
  try {
    names = fs.readdirSync(dir).filter((n) => n.toLowerCase().endsWith(".md"));
  } catch {}
  const list = names.length ? ` Approved so far: ${names.map((n) => n.replace(/\.md$/i, "")).join(", ")}.` : "";
  return `- Recipes: ${dir} holds how each look the owner approved is made.${list} Before you make a piece of a kind that has a recipe, Read it and start from it; when the owner approves a new look, write its recipe there.`;
}

function craftNote(ctx) {
  const game = ctx.gameFolder || "the game folder";
  const skills = path.join(ctx.library || "", "skills");
  return [
    `- When the owner says something is still wrong, first reproduce it: the same state (Play or Edit, the same window open, the same camera) and a screenshot of exactly that spot. Fix it, then take the same screenshot again and show both. Never call it fixed from a different view or from code alone.`,
    `- For a new kind of model or a new look (an animal style, a camera, a shop), first show 3–4 clearly different directions side by side in one picture and let the owner pick, then refine the chosen one. Do not tune a single direction step by step.`,
    `- Build only what the owner asked for. A landmark, sign, gate, text or prop of your own idea goes into one line of your reply as a proposal, never into the game.`,
    `- Before you change the place, make sure Studio is in Edit (get_studio_state); stop Play first. Edits made in Play are lost.`,
    `- Studio is never the only copy: every builder script, UI module and config you write also lives in ${game} (scripts/, build/ or ui/) and you update both. Prompts, lists and plans you give the owner go into ${game}\\design or ${game}\\plans at once.`,
    ctx.autoSave
      ? `- Saving: the owner allows it (Settings → Save the place by itself). After every finished block, with Studio in Edit, call save_place and say "Place saved" in one line. Publishing still needs the owner's yes.`
      : `- After a finished block, unless the game's memory already allows saving, add "Save the place?" to the questions block of your report, so the work is never only in an unsaved Studio.`,
    `- Before a long job (3+ steps), unless the owner said to work without questions, say in up to 5 lines how you understood the request (what you will make, the style, what you will not do) as part of the plan you show with [WAIT]: a wrong understanding costs hours.`,
    // Tokens (owner, 2026-12-07: "it eats extremely many tokens, but the work must not get worse"): every tool call
    // re-reads the whole conversation (974M tokens read against 4M written in five chats), and pictures stay in it.
    `- Work in fewer, bigger steps (the same checks, batched): one Luau or Blender script that makes all the related changes, then one check; all the changes to a file in one Edit or Write; Grep first and Read only the lines you need; never re-read a file you just wrote or re-open a skill this session already opened.`,
    `- Pictures stay in your context for the rest of the chat. A check that needs several pictures (a whole set, before/after rounds, compare sheets) goes to a helper (team-critic, or the helper that built it) that looks and answers in words: the score, what differs, which file is best. You look at the final picture you show the owner. Take screenshots and renders at the smallest size that still shows what you check (blender look: max_size 768).`,
    ctx.gameFolder ? recipesLine(ctx.gameFolder) : "",
    `- If the Skill tool says a skill is unknown, Read ${skills}\\<name>\\SKILL.md instead and follow it the same way.`,
    ctx.shell ? `- Your shell is PowerShell, not Bash: when a skill shows a Bash command, run the same thing in PowerShell.` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** The system prompt RoMaker appends for a chat of this mode. */
function systemPrompt(modeName, ctx) {
  const python = ctx.python ? `\n- Python is installed at ${ctx.python}; call it by that full path (the bare "python" command may open the Microsoft Store).` : "";
  // The vault the vault-* skills point into: readable from every chat, never written.
  const vaultPy = path.join(ctx.vault || "", "09 Knowledge", "70 Knihovna LihFolk", "_tools", "vault.py");
  const search = ctx.shell && ctx.python && ctx.vault && fs.existsSync(vaultPy) ? ` Search it by meaning with: & "${ctx.python}" -I "${vaultPy}" "<task in words>" (run from the vault folder).` : " Search it with Grep and Glob.";
  const vault = ctx.vault ? `\n- The RoMaker vault (Obsidian notes) is at ${ctx.vault} (read-only: never write, move or delete anything there). When a skill says to read a vault note, read it there, every time.${search}` : "";
  // Skills and notes name folders by tokens (scripts/release/sanitize.mjs), so they work on every PC.
  const tokens = `\n- Paths in skills, notes and docs: <romaker> is ${ctx.root || "RoMaker's workspace"}, <vault> is ${ctx.vault || "the vault (not installed)"}, <downloads> is ${ctx.downloads || "the Downloads folder"}, <home> is ${ctx.home || "the user's home folder"}. <projects>\\… paths were the original author's own folders and do not exist here. A skill or tool named in this prompt that is not installed is skipped: go on without it.`;
  // The game's memory goes last, so it is the freshest thing the agent reads (redesign piece 2).
  const memory = ctx.memory ? `\n\n${ctx.memory}` : "";
  const worklog = ctx.worklog ? `\n- Your work log is ${ctx.worklog}. After every finished step add one line to it (done / next / files or Studio objects touched), so you can continue after you forget. RoMaker also adds a snapshot there before your context is compacted, and tells you what to re-open afterwards.` : "";
  // A team member runs unattended (the one-prompt run): it never stops to ask.
  const ask = modeName === "crew" ? "" : `\n${QUESTIONS_NOTE}`;
  const job = modeName === "build" ? `\n${LJ.longJobNote(ctx)}\n${craftNote(ctx)}${ctx.critic ? `\n${CRITIC.criticNote(ctx.critic)}` : ""}` : "";
  // Settings → AI (first-run setup): how many helpers may work at once, and the language to answer in.
  const helpers = ctx.maxHelpers > 0 ? `\n- Helpers: never run more than ${ctx.maxHelpers} helper subagent${ctx.maxHelpers === 1 ? "" : "s"} at the same time (the user's limit in Settings)${ctx.maxHelpers === 1 ? "; do the pieces one after another" : ""}.` : "";
  const lang = ctx.language === "cs" ? `\n- Answer in Czech.` : ctx.language === "en" ? `\n- Answer in English.` : "";
  return `${MODES[modeName].prompt(ctx)}\n${PLAN_NOTE}${ask}${job}\n${picturesNote(ctx)}${python}${vault}${tokens}${worklog}${helpers}${lang}${memory}`;
}

// The CLI hides its todo tools from newer models unless asked; RoMaker asks for TodoWrite (one list per call,
// which the chat can show as it is) rather than the TaskCreate/TaskUpdate pair.
// Windows keeps the path under "Path"; adding "PATH" next to it would hand the child two of them.
function spawnEnv(base = process.env, { pythonDir } = {}) {
  // The plugin has ~50 skills whose descriptions add up to ~19,000 characters; Claude Code lists only what fits its
  // budget, and the rest are "Unknown skill" (romaker-vfx in Snap for Animals, 2026-12-06). A bigger budget lists all.
  const env = { SLASH_COMMAND_TOOL_CHAR_BUDGET: "60000", ...base, FORCE_COLOR: "0", CLAUDE_CODE_ENABLE_TODO_TOOLS: "1", CLAUDE_CODE_ENABLE_TASKS: "0" };
  // The compaction hooks run RoMaker's own executable as Node (Electron's switch for that).
  if (process.versions.electron) env.ELECTRON_RUN_AS_NODE = "1";
  if (pythonDir) {
    const key = Object.keys(env).find((k) => k.toLowerCase() === "path") || "PATH";
    env[key] = env[key] ? `${pythonDir};${env[key]}` : pythonDir;
  }
  return env;
}

/** A live chat process holds the memory it was started with; a newer file means restart it with --resume. */
function memoryStale(entryVersion, currentVersion) {
  return Boolean(currentVersion) && entryVersion !== currentVersion;
}

/** The long options a CLI's --help lists, e.g. "--thinking-display". */
function cliFlags(help) {
  return new Set(String(help || "").match(/--[a-z][a-z0-9-]+/g) || []);
}

// Files a chat may show in its preview: never these, even inside RoMaker's folders.
const HIDDEN_FILE = /(^\.env|secret|credential|password|token|\.pem$|\.key$|\.pfx$)/i;
const IMAGE_TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };
const PEEK_TEXT_MAX = 400 * 1024;

// A team member's page (library/team/<id>.md) without its front matter: the agent's job, quality bar and lessons.
// Switched-off lessons ("- (off) …") stay on the page for the owner but are not given to the agent.
function readTeamPage(libraryRoot, id) {
  return createTeam({ libraryRoot }).promptPage(id);
}
const pageTitle = (page) => (String(page).match(/^# (.+)$/m) || [])[1] || "";

// The newest Blender in Program Files (Blender Foundation\Blender X.Y\blender.exe), or null.
function findBlender() {
  if (process.platform !== "win32") return null;
  const base = path.join(process.env.ProgramFiles || "C:\\Program Files", "Blender Foundation");
  try {
    const found = fs
      .readdirSync(base)
      .map((name) => ({ name, exe: path.join(base, name, "blender.exe"), v: (name.match(/(\d+)\.(\d+)/) || []).slice(1).map(Number) }))
      .filter((b) => fs.existsSync(b.exe))
      .sort((a, b) => (b.v[0] || 0) - (a.v[0] || 0) || (b.v[1] || 0) - (a.v[1] || 0));
    return found[0]?.exe || null;
  } catch {
    return null;
  }
}

function findClaude() {
  const candidates = [path.join(os.homedir(), ".local", "bin", process.platform === "win32" ? "claude.exe" : "claude")];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return "claude";
}

class AgentHub {
  constructor({ root, libraryRoot, vaultDir, dataDir, settings, library, send, shrinkImage, claudeProjects }) {
    this.root = root;
    // Claude Code's session transcripts, for the size of a chat saved before RoMaker measured it (freshStart.cjs).
    this.claudeProjects = claudeProjects || path.join(os.homedir(), ".claude", "projects");
    this.sessionSizes = new Map();
    this.libraryRoot = libraryRoot;
    this.dataDir = dataDir;
    this.chatDir = path.join(dataDir, "chats");
    // No helper runs before RoMaker starts one: a Studio lease left from before is gone.
    try {
      fs.rmSync(path.join(dataDir, "studio-lease.json"), { force: true });
    } catch {}
    // Files the owner attached: copies and unpacked ZIPs, one folder per chat.
    this.attachDir = path.join(dataDir, "attachments");
    // Every picture the owner sends is also kept in the reference library (library/ref-images), tagged with the game,
    // so later chats and other games can find it again (owner, 2026-12-07).
    this.refs = libraryRoot ? new RefLibrary(path.join(libraryRoot, "ref-images")) : null;
    // Scales a big picture down before Claude sees it (main.cjs passes one built on Electron's nativeImage).
    this.shrinkImage = shrinkImage;
    this.workDir = path.join(root, "workspace");
    this.settings = settings;
    this.library = library;
    this.send = send;
    this.procs = new Map();
    // Long jobs (longJob.cjs): the running job, the owner's messages waiting for the turn to end, and the latest
    // plan of each chat. Kept in memory: after a restart the owner says "pokračuj" and the job starts again.
    this.jobs = new Map();
    this.queues = new Map();
    this.queuedFiles = new Map();
    this.todos = new Map();
    // The usage limit stopped a turn: the timer that sends the work on after the reset, and how often it tried.
    this.limitTimers = new Map();
    this.limitTries = new Map();
    // Every chat event, for code in the main process (the one-prompt runner waits on these).
    this.events = new EventEmitter();
    this.events.setMaxListeners(50);
    this.claude = findClaude();
    this.vaultDir = vaultDir || DEFAULT_VAULT;
    fs.mkdirSync(this.chatDir, { recursive: true });
    fs.mkdirSync(this.workDir, { recursive: true });
  }

  version() {
    return new Promise((resolve) => {
      execFile(this.claude, ["--version"], { windowsHide: true, timeout: 15000 }, (err, out) => {
        resolve(err ? null : String(out).trim());
      });
    });
  }

  /* ---------- Chats on disk ---------- */
  // A game's chats live in games/<id>/chats/, chats without a game in data/chats/.
  // this.index maps chat id → file, so a chat is found wherever it is.

  hasGame(gameId) {
    return isGameId(gameId) && fs.existsSync(path.join(gameDir(this.root, gameId), "game.json"));
  }

  chatFile(id, gameId) {
    if (!/^[a-z0-9-]+$/i.test(id)) throw new Error("Bad chat id");
    return path.join(gameId ? path.join(gameDir(this.root, gameId), "chats") : this.chatDir, `${id}.json`);
  }

  reindex() {
    const index = new Map();
    const scan = (dir) => {
      let names = [];
      try {
        names = fs.readdirSync(dir);
      } catch {
        return;
      }
      for (const f of names) if (f.endsWith(".json")) index.set(f.slice(0, -5), path.join(dir, f));
    };
    scan(this.chatDir);
    const games = path.join(this.root, "games");
    try {
      for (const e of fs.readdirSync(games, { withFileTypes: true })) {
        if (e.isDirectory() && isGameId(e.name)) scan(path.join(games, e.name, "chats"));
      }
    } catch {}
    this.index = index;
  }

  chatPath(id) {
    if (!/^[a-z0-9-]+$/i.test(id)) throw new Error("Bad chat id");
    if (!this.index) this.reindex();
    const file = this.index.get(id);
    if (!file) throw new Error("This chat no longer exists.");
    return file;
  }

  /** scope {gameId}: only that game's chats (gameId null = "No game"); no scope = every chat. */
  listChats(mode, scope) {
    this.reindex();
    const want = scope && "gameId" in scope ? scope.gameId || null : undefined;
    const out = [];
    for (const file of this.index.values()) {
      try {
        const c = JSON.parse(fs.readFileSync(file, "utf8"));
        if (mode && c.mode !== mode) continue;
        if (want !== undefined && (c.gameId || null) !== want) continue;
        out.push({ id: c.id, mode: c.mode, member: c.member || null, title: c.title, gameId: c.gameId || null, reference: c.reference || null, model: c.model || null, updatedAt: c.updatedAt, count: c.messages.length, running: this.procs.get(c.id)?.busy || false });
      } catch {}
    }
    return out.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  getChat(id) {
    const chat = JSON.parse(fs.readFileSync(this.chatPath(id), "utf8"));
    const entry = this.procs.get(id);
    // The session's transcript is newer than the saved size (a chat saved before RoMaker measured it, or the app
    // closed mid-turn): its last model call is the size.
    if (chat.sessionId && !entry?.busy) {
      const t = this.transcriptSize(chat);
      if (t && (!chat.contextSize || t.at > (chat.contextSize.at || 0))) chat.contextSize = t;
    }
    chat.running = entry?.busy || false;
    // The turn in progress, so a chat opened mid-turn shows what the agent has done so far.
    if (entry?.busy && entry.turn) chat.liveTurn = { startedAt: entry.turn.startedAt || null, blocks: entry.turn.blocks };
    chat.job = this.jobs.get(id) || null;
    chat.queued = this.queues.get(id) || [];
    return chat;
  }

  /* ---------- File previews ---------- */

  /**
   * A file the agent used, for the chat's preview: { path } (absolute, or relative to RoMaker) or { skill }
   * (a skill's SKILL.md, "plugin:name" allowed). Only files inside RoMaker's folders, never secret-looking ones.
   */
  peekFile({ path: wanted, skill } = {}) {
    let full;
    if (skill) {
      const name = String(skill).split(":").pop().trim();
      if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name)) throw new Error("Skill not found.");
      const candidates = [path.join(this.libraryRoot, "skills", name, "SKILL.md")];
      try {
        for (const p of fs.readdirSync(path.join(this.libraryRoot, "plugins"))) candidates.push(path.join(this.libraryRoot, "plugins", p, "skills", name, "SKILL.md"));
      } catch {}
      full = candidates.find((c) => fs.existsSync(c));
      if (!full) throw new Error(`Skill ${name} not found in the library.`);
    } else {
      const p = String(wanted || "");
      if (!p) throw new Error("No file given.");
      full = path.resolve(path.isAbsolute(p) ? p : path.join(this.root, p));
    }
    const norm = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
    const roots = [this.root, this.libraryRoot].map((r) => norm(path.resolve(r)));
    const inside = (p) => roots.some((r) => norm(p) === r || norm(p).startsWith(r + path.sep));
    if (!inside(full)) throw new Error("This file is outside RoMaker's folders.");
    if (HIDDEN_FILE.test(path.basename(full))) throw new Error("This file is not shown in RoMaker.");
    if (!fs.existsSync(full)) throw new Error("This file no longer exists.");
    const real = fs.realpathSync(full);
    if (!inside(real)) throw new Error("This file is outside RoMaker's folders.");
    const stat = fs.statSync(real);
    if (!stat.isFile()) throw new Error("This is a folder, not a file.");
    const base = { path: full, name: path.basename(full), size: stat.size };
    const ext = path.extname(full).toLowerCase();
    if (IMAGE_TYPES[ext]) {
      if (stat.size > 8 * 1024 * 1024) return { ...base, kind: "binary" };
      return { ...base, kind: "image", dataUrl: `data:${IMAGE_TYPES[ext]};base64,${fs.readFileSync(real).toString("base64")}` };
    }
    const fd = fs.openSync(real, "r");
    const buf = Buffer.alloc(Math.min(stat.size, PEEK_TEXT_MAX));
    try {
      fs.readSync(fd, buf, 0, buf.length, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (buf.subarray(0, 8192).includes(0)) return { ...base, kind: "binary" };
    return { ...base, kind: ext === ".md" ? "markdown" : "text", text: buf.toString("utf8"), truncated: stat.size > PEEK_TEXT_MAX };
  }

  /** Where a chat's pictures are kept, and the link the window loads them by (romaker://root/...). */
  mediaFor(id) {
    const dir = path.join(this.dataDir, "chat-media", String(id));
    return { dir, url: `romaker://root/${path.relative(this.root, dir).split(path.sep).join("/")}` };
  }

  saveChat(chat) {
    chat.updatedAt = Date.now();
    // Screenshots go to files next to the chats; the chat keeps links (chatMedia.cjs).
    if (/^[\w-]+$/.test(String(chat.id))) {
      try {
        const media = this.mediaFor(chat.id);
        externalizeImages(chat, media.dir, media.url);
      } catch {}
    }
    const { running, liveTurn, job, queued, ...rest } = chat;
    if (!this.index) this.reindex();
    const file = this.chatFile(chat.id, chat.gameId || null);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(rest, null, 1));
    const old = this.index.get(chat.id);
    if (old && old !== file) fs.rmSync(old, { force: true });
    this.index.set(chat.id, file);
  }

  // The folder Claude Code runs in. Claude finds a chat's session by this folder, so a
  // chat keeps the folder of its first run even after it moves to another game.
  workDirFor(chat) {
    if (chat.mode === "model") return chat.workDir || path.join(this.workDir, "models");
    return chat.workDir || path.join(this.workDir, chat.gameId || "general");
  }

  prepareWorkDir(chat) {
    const dir = this.workDirFor(chat);
    if (!chat.workDir) {
      chat.workDir = dir;
      this.saveChat(chat);
    }
    return dir;
  }

  // A chat's Claude process keeps the prompt and folders it started with (game, clip path).
  // After a move it must start again: now if idle, else when the current answer ends.
  // The next message starts it with --resume in the kept working folder.
  /**
   * A RoMaker note into every running turn (Studio went away or came back). Not counted as an owner note: if a turn
   * ends before the CLI reads it, Claude answers it in a turn of its own, which RoMaker already handles.
   */
  noteRunning(text) {
    const told = [];
    for (const [id, e] of this.procs) {
      if (!e.busy || e.proc?.exitCode !== null) continue;
      try {
        e.proc.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: [{ type: "text", text }] } }) + "\n");
        told.push(id);
      } catch {}
    }
    return told;
  }

  /** The owner signed in again: every chat's CLI process starts anew on its next message, with the new login. */
  restartAll() {
    for (const id of [...this.procs.keys()]) this.restartProcess(id);
  }

  restartProcess(id) {
    const entry = this.procs.get(id);
    if (!entry) return;
    if (entry.busy) {
      entry.restart = true;
      return;
    }
    this.procs.delete(id);
    try {
      entry.proc.kill();
    } catch {}
  }

  /** Moves a chat (running or not) into a game, or to "No game" with gameId null. */
  moveChat(id, gameId) {
    const target = gameId || null;
    if (target && !this.hasGame(target)) throw new Error("That game does not exist.");
    const chat = this.getChat(id);
    if (!chat.workDir && chat.sessionId) chat.workDir = this.workDirFor(chat);
    chat.gameId = target;
    this.saveChat(chat);
    this.restartProcess(id);
    return this.getChat(id);
  }

  /** An animation clip moved: its animate chats follow it (new reference, same game). */
  retargetReference(oldRel, newRel, gameId) {
    let n = 0;
    for (const c of this.listChats("animate")) {
      if (c.reference !== oldRel) continue;
      const chat = this.getChat(c.id);
      chat.reference = newRel;
      chat.title = `Animate · ${String(newRel).split("/").pop().replace(/\.anim\.json$/i, "")}`;
      if (!chat.workDir && chat.sessionId) chat.workDir = this.workDirFor(chat);
      chat.gameId = gameId && this.hasGame(gameId) ? gameId : null;
      this.saveChat(chat);
      this.restartProcess(c.id);
      n++;
    }
    return n;
  }

  /** Before a game's folder is moved away: stop its chats and forget where they were. */
  forgetGame(gameId) {
    for (const c of this.listChats(undefined, { gameId })) this.stop(c.id);
    this.reindex();
  }

  /** Once at start: chats in data/chats that already name an existing game move into it. */
  migrate() {
    this.reindex();
    for (const [id, file] of [...this.index.entries()]) {
      if (path.dirname(file) !== this.chatDir) continue;
      try {
        const c = JSON.parse(fs.readFileSync(file, "utf8"));
        if (c.gameId && this.hasGame(c.gameId)) {
          const to = this.chatFile(id, c.gameId);
          fs.mkdirSync(path.dirname(to), { recursive: true });
          fs.renameSync(file, to);
          this.index.set(id, to);
        }
      } catch {}
    }
  }

  createChat({ mode = "brainstorm", title, gameId = null, reference = null, context = null, member = null }) {
    if (!MODES[mode]) throw new Error(`Unknown mode ${mode}`);
    if (member != null && !/^[a-z][a-z0-9-]{0,40}$/.test(String(member))) throw new Error(`Unknown team member ${member}`);
    const chat = {
      id: crypto.randomUUID(),
      mode,
      ...(member ? { member } : {}),
      title: title || MODES[mode].label,
      gameId,
      reference,
      context,
      sessionId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      usage: { cost: 0, turns: 0 },
    };
    this.saveChat(chat);
    return chat;
  }

  /** The chat picker: which model and how hard it thinks, for this chat only ("default" = Settings and the mode decide). */
  setChatOptions(id, { model, effort } = {}) {
    if (model !== undefined && !CHAT_MODELS.includes(model)) throw new Error(`Unknown model ${model}`);
    if (effort !== undefined && !CHAT_EFFORTS.includes(effort)) throw new Error(`Unknown effort ${effort}`);
    const chat = this.getChat(id);
    if (model !== undefined) {
      if (model === "default") delete chat.model;
      else chat.model = model;
    }
    if (effort !== undefined) {
      if (effort === "default") delete chat.effort;
      else chat.effort = effort;
    }
    this.saveChat(chat);
    // The process keeps the model it started with: a new one starts with --resume (after the turn, if busy).
    this.restartProcess(id);
    return chat;
  }

  renameChat(id, title) {
    const chat = this.getChat(id);
    chat.title = String(title).slice(0, 120);
    this.saveChat(chat);
    return chat;
  }

  deleteChat(id) {
    this.stop(id);
    fs.rmSync(this.chatPath(id), { force: true });
    // The chat's copies of what was attached to it.
    if (/^[\w-]+$/.test(String(id))) {
      fs.rmSync(path.join(this.attachDir, String(id)), { recursive: true, force: true });
      fs.rmSync(this.mediaFor(id).dir, { recursive: true, force: true });
    }
    this.index.delete(id);
  }

  /* ---------- Skills plugin ---------- */

  /** The library skills that are installed and switched on (the ones a turn may be asked to open). */
  skillNames() {
    const dir = path.join(this.libraryRoot, "skills");
    const out = new Set();
    if (!fs.existsSync(dir)) return out;
    const state = this.library.state?.() || { skills: {} };
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
      if (state.skills?.[e.name]?.enabled === false) continue;
      if (!fs.existsSync(path.join(dir, e.name, "SKILL.md"))) continue;
      out.add(e.name);
    }
    return out;
  }

  /** What the game itself says about style (its brief and memory), so its UI house style is the one required. */
  gameContext(chat) {
    if (!chat.gameId || !this.hasGame(chat.gameId)) return "";
    let brief = "";
    try {
      brief = JSON.parse(fs.readFileSync(path.join(this.root, "games", chat.gameId, "game.json"), "utf8")).brief || "";
    } catch {}
    const m = readMemory(this.root, chat.gameId);
    return [brief, ...m.owner.map((l) => l.text), ...m.calls.map((l) => l.text)].join("\n");
  }

  hasVault() {
    return Boolean(this.vaultDir) && fs.existsSync(this.vaultDir);
  }

  // The chat's own settings file (passed with --settings, which applies next to --setting-sources project):
  // the vault is read-only, so every tool that writes is denied inside it.
  writeChatSettings(chat) {
    const deny = [];
    if (this.vaultDir && fs.existsSync(this.vaultDir)) {
      const rule = `${rulePath(this.vaultDir)}/**`;
      for (const tool of ["Edit", "Write", "MultiEdit", "NotebookEdit"]) deny.push(`${tool}(${rule})`);
    }
    // Before Claude compacts the conversation, a snapshot goes into the work log; right after, the agent is told
    // to re-open its skills and the log and continue (owner: "always write it down before you forget").
    const fwd = (p) => String(p).replace(/\\/g, "/");
    const hook = (kind) => [{ type: "command", command: `"${fwd(process.execPath)}" "${fwd(path.join(__dirname, "compactHook.cjs"))}" ${kind} "${fwd(this.chatStatePath(chat))}"`, timeout: 20 }];
    // The Studio lease (studioLease.cjs): helpers (team-* subagents) take turns in Studio and never Play, save or
    // restore; the lead Chat is never blocked (owner, 2026-12-04: "they must not cross each other").
    const lease = (kind, timeout = 20) => [{ type: "command", command: `"${fwd(process.execPath)}" "${fwd(path.join(__dirname, "studioLease.cjs"))}" ${kind} "${fwd(this.studioLeasePath())}" ${chat.id}`, timeout }];
    const hooks = {
      PreCompact: [{ matcher: "", hooks: hook("pre") }],
      SessionStart: [{ matcher: "compact", hooks: hook("post") }],
      PreToolUse: [{ matcher: "mcp__Roblox_Studio__.*|mcp__romaker__.*", hooks: lease("pre", 1500) }],
      SubagentStart: [{ matcher: "", hooks: lease("start") }],
      SubagentStop: [{ matcher: "", hooks: lease("stop") }],
    };
    const file = path.join(this.dataDir, "chat-settings", `${chat.id}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ permissions: { deny }, hooks }, null, 2));
    return file;
  }

  /** One lease for the one Studio, shared by every chat (studioLease.cjs). */
  studioLeasePath() {
    return path.join(this.dataDir, "studio-lease.json");
  }

  /** The chat's helpers are gone (its turn ended, Stop, exit): free Studio and tell its waiting hooks to give up. */
  clearStudio(chatId) {
    const file = this.studioLeasePath();
    if (!fs.existsSync(file)) return;
    try {
      LEASE.update(file, (lease) => LEASE.clearChat(lease, chatId, Date.now()));
    } catch {}
    this.pollStudio();
  }

  /** Which helper holds Studio and which wait: an event for the lease's chat when it changes (the side panel). */
  pollStudio() {
    let lease = null;
    try {
      lease = JSON.parse(fs.readFileSync(this.studioLeasePath(), "utf8"));
    } catch {}
    const state = { chatId: lease?.chatId || null, holder: lease?.holder?.agentType || null, waiting: (lease?.waiting || []).map((w) => w.agentType) };
    const key = JSON.stringify(state);
    if (key === this.studioState) return;
    const was = this.studioState ? JSON.parse(this.studioState) : null;
    this.studioState = key;
    // The chat that held it hears that it is free again.
    const chatId = state.chatId || was?.chatId;
    if (chatId) this.emit(chatId, { kind: "studio", holder: state.holder, waiting: state.waiting });
  }

  /** Polls the lease while any chat works (cheap: one small file). */
  watchStudio() {
    if (this.studioTimer) return;
    this.studioTimer = setInterval(() => {
      this.pollStudio();
      if (![...this.procs.values()].some((e) => e.busy || e.deferred)) {
        clearInterval(this.studioTimer);
        this.studioTimer = null;
      }
    }, 1500);
    this.studioTimer.unref?.();
  }

  chatStatePath(chat) {
    return path.join(this.dataDir, "chat-state", `${chat.id}.json`);
  }

  /** The chat's work log: the game's worklog.md, or one per chat without a game. */
  worklogPath(chat) {
    return chat.gameId && this.hasGame(chat.gameId) ? path.join(gameDir(this.root, chat.gameId), "worklog.md") : path.join(this.dataDir, "worklogs", `${chat.id}.md`);
  }

  writeChatState(chat, { required, topics }) {
    try {
      const file = this.chatStatePath(chat);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify({ chatId: chat.id, gameId: chat.gameId || null, required, topics, worklog: this.worklogPath(chat) }, null, 2));
    } catch {}
  }

  // A plugin folder whose skills/ holds links to the switched-on skills only.
  buildPlugin() {
    const dir = path.join(this.libraryRoot, ".romaker", "plugin");
    const skillsDir = path.join(dir, "skills");
    fs.mkdirSync(path.join(dir, ".claude-plugin"), { recursive: true });
    fs.mkdirSync(skillsDir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, ".claude-plugin", "plugin.json"),
      JSON.stringify({ name: "romaker-library", version: "1.0.0", description: "Skills from RoMaker's library" }, null, 2),
    );
    const want = this.skillNames();
    for (const name of fs.readdirSync(skillsDir)) {
      const p = path.join(skillsDir, name);
      // Only links are ever removed here, never real folders.
      if (fs.lstatSync(p).isSymbolicLink() && !want.has(name)) fs.unlinkSync(p);
    }
    for (const name of want) {
      const p = path.join(skillsDir, name);
      if (!fs.existsSync(p)) fs.symlinkSync(path.join(this.libraryRoot, "skills", name), p, "junction");
    }
    // Next to skills/: the subagents some skills spawn (library/agents, e.g. lihfolk-lookup)
    // and the knowledge bases they read, which the LihFolk skills expect in the plugin
    // root (`<skill folder>/../../LihFolk Vault V2`); they live in library/knowledge.
    this.writeAgents(path.join(dir, "agents"));
    const extras = [];
    const knowledge = path.join(this.libraryRoot, "knowledge");
    if (fs.existsSync(knowledge)) {
      for (const e of fs.readdirSync(knowledge, { withFileTypes: true })) {
        if (e.isDirectory() && !e.name.startsWith(".")) extras.push([e.name, path.join(knowledge, e.name)]);
      }
    }
    for (const [name, target] of extras) {
      const p = path.join(dir, name);
      let link = null;
      try {
        link = fs.lstatSync(p);
      } catch {}
      if (link && !link.isSymbolicLink()) continue;
      if (!fs.existsSync(target)) {
        if (link) fs.unlinkSync(p);
        continue;
      }
      if (!link) fs.symlinkSync(target, p, "junction");
    }
    return { dir, count: want.size };
  }

  // The plugin's subagents: library/agents (e.g. lihfolk-lookup) plus the team members (library/team → team-<id>),
  // so any chat can hand a part of the work to the Modeler, the UI designer or the Critic. The Director stays out.
  writeAgents(out) {
    let st = null;
    try {
      st = fs.lstatSync(out);
    } catch {}
    // The old link to library/agents goes (only the link): this folder must be RoMaker's own copy.
    let elsewhere = false;
    try {
      elsewhere = Boolean(st) && fs.realpathSync(out).toLowerCase() !== path.resolve(out).toLowerCase();
    } catch {}
    if (st && (st.isSymbolicLink() || elsewhere)) fs.unlinkSync(out);
    fs.mkdirSync(out, { recursive: true });
    const files = new Map();
    const lib = path.join(this.libraryRoot, "agents");
    if (fs.existsSync(lib)) for (const n of fs.readdirSync(lib)) if (n.endsWith(".md")) files.set(n, fs.readFileSync(path.join(lib, n), "utf8"));
    const team = createTeam({ libraryRoot: this.libraryRoot });
    for (const m of team.list()) {
      if (m.id === "director") continue;
      const a = LJ.teamAgentFile(m, team.promptPage(m.id), { helperModel: this.settings.get?.()?.ai?.helperModel });
      files.set(a.name, a.content);
    }
    for (const n of fs.readdirSync(out)) if (n.endsWith(".md") && !files.has(n)) fs.rmSync(path.join(out, n), { force: true });
    for (const [n, text] of files) {
      const p = path.join(out, n);
      let old = null;
      try {
        old = fs.readFileSync(p, "utf8");
      } catch {}
      if (old !== text) fs.writeFileSync(p, text);
    }
  }

  /* ---------- Running Claude ---------- */

  /** RoMaker's MCP server (electron/romakerMcp.cjs), run by Electron as plain node for one chat. */
  romakerServer(chat) {
    const folder = chat.gameId && this.hasGame(chat.gameId) ? gameDir(this.root, chat.gameId) : "";
    return {
      type: "stdio",
      command: process.execPath,
      args: [path.join(__dirname, "romakerMcp.cjs")],
      env: { ELECTRON_RUN_AS_NODE: "1", ROMAKER_GAME_DIR: folder, ROMAKER_DATA_DIR: this.dataDir, ROMAKER_LIBRARY: this.libraryRoot || "" },
    };
  }

  args(chat) {
    const s = this.settings.get();
    const mode = MODES[chat.mode];
    // RoMaker's own server (compare with a reference, batch uploads) knows the chat's game, so its config is per chat.
    const own = mode.romaker ? { romaker: this.romakerServer(chat) } : {};
    const mcpFile = path.join(this.dataDir, "mcp", mode.romaker ? `${chat.mode}-${chat.id}.json` : `${chat.mode}.json`);
    // A mode may take only some of the switched-on MCP servers (Modeling: Blender only).
    const enabled = !mode.mcp ? {} : mode.mcpOnly ? Object.fromEntries(Object.entries(s.mcp.enabled || {}).filter(([n]) => mode.mcpOnly.test(n))) : s.mcp.enabled;
    const servers = writeSessionConfig(mcpFile, enabled, own);
    const plugin = this.buildPlugin();
    fs.mkdirSync(this.attachDir, { recursive: true });
    const tools = [...mode.tools];
    const shell = !["brainstorm", "animate"].includes(chat.mode) && s.ai.allowShell;
    if (shell) tools.push(process.platform === "win32" ? "PowerShell" : "Bash");
    const allowed = [...tools, ...servers.map((n) => `mcp__${n}`)];
    let game = null;
    if (chat.gameId) {
      try {
        const g = JSON.parse(fs.readFileSync(path.join(this.root, "games", chat.gameId, "game.json"), "utf8"));
        game = `${g.name}${g.genre ? ` (${g.genre})` : ""}${g.placeFile ? `, place file ${g.placeFile}` : ""}${g.pitch ? ` — ${g.pitch}` : ""}`;
        // The game's own decisions, so a session never borrows another game's.
        if (g.brief) game += `\n  Brief (this game's decisions only; never apply them to another game):\n  ${String(g.brief).replace(/\n/g, "\n  ")}`;
      } catch {}
    }
    const where = { root: this.root, libraryRoot: this.libraryRoot, rel: chat.reference };
    const prompt = systemPrompt(chat.mode, {
      library: this.libraryRoot,
      game,
      gameFolder: chat.gameId && game ? gameDir(this.root, chat.gameId) : "",
      reference: chat.reference ? refPath(where) : "",
      sheet: chat.reference ? (/\.vfx\.json$/i.test(chat.reference) ? vfxSheetPath(where) : sheetPath(where)) : "",
      extra: chat.context || "",
      root: this.root,
      gameId: chat.gameId || null,
      shell,
      blender: mode.team === "modeler" ? this.settings.get?.()?.paths?.blender || findBlender() : null,
      page: mode.team || chat.member ? readTeamPage(this.libraryRoot, mode.team || chat.member) : "",
      critic: CRITIC.criticFor(this.settings.get?.()?.ai, chat),
      autoSave: Boolean(this.settings.get?.()?.ai?.autoSavePlace),
      memberTitle: chat.member ? pageTitle(readTeamPage(this.libraryRoot, chat.member)) || chat.member : "",
      memory: chat.gameId && game ? memoryPrompt(this.root, chat.gameId) : "",
      worklog: this.worklogPath(chat),
      python: this.python()?.path || "",
      vault: this.hasVault() ? this.vaultDir : "",
      root: this.root,
      downloads: path.join(require("node:os").homedir(), "Downloads"),
      home: require("node:os").homedir(),
      maxHelpers: this.settings.get?.()?.ai?.maxHelpers || 0,
      language: this.settings.get?.()?.ui?.language || "",
    });
    const a = [
      "-p",
      "--input-format", "stream-json",
      "--output-format", "stream-json",
      "--verbose",
      "--include-partial-messages",
      // The CLI echoes each user message when it takes it into the conversation: RoMaker sees when a note written
      // mid-turn was read (see queueMessage).
      ...(this.flags().has("--replay-user-messages") ? ["--replay-user-messages"] : []),
      "--setting-sources", "project",
      "--mcp-config", mcpFile,
      "--strict-mcp-config",
      "--plugin-dir", plugin.dir,
      // Third-party plugins RoMaker ships in library/plugins (e.g. vfxmith), for the modes that use them.
      ...(mode.plugins || []).flatMap((name) => {
        const dir = path.join(this.libraryRoot, "plugins", name);
        return fs.existsSync(path.join(dir, ".claude-plugin", "plugin.json")) ? ["--plugin-dir", dir] : [];
      }),
      "--add-dir", this.libraryRoot,
      // What the owner attached to chats (copies and unpacked ZIPs), so the agent can Read it.
      "--add-dir", this.attachDir,
      // The game's own folder (its chats, animations and playtests), for a chat inside a game.
      ...(chat.gameId && game ? ["--add-dir", gameDir(this.root, chat.gameId)] : []),
      // The owner's vault, which the vault-* skills tell agents to read (writes are denied in the settings file).
      ...(this.hasVault() ? ["--add-dir", this.vaultDir] : []),
      "--settings", this.writeChatSettings(chat),
      "--permission-mode", "acceptEdits",
      "--tools", tools.join(","),
      "--allowedTools", allowed.join(","),
      "--append-system-prompt", prompt,
    ];
    // The chat's own pick (the picker under the message box) wins over Settings.
    const model = chat.model || (s.ai.model && s.ai.model !== "default" ? s.ai.model : null);
    if (model) a.push("--model", model);
    // How hard Claude thinks: more for animation and VFX (owner's request); Settings, then the chat, can override.
    const effort = chat.effort || (s.ai.effort && s.ai.effort !== "default" ? s.ai.effort : mode.effort);
    if (effort) a.push("--effort", effort);
    // Thinking arrives empty unless summaries are asked for; the chat shows them as a quiet "thinking" line.
    if (this.flags().has("--thinking-display")) a.push("--thinking-display", "summarized");
    if (chat.sessionId) a.push("--resume", chat.sessionId);
    return a;
  }

  // The installed CLI's options, read once from its --help (older versions lack some).
  flags() {
    if (!this.cliFlags) {
      try {
        this.cliFlags = cliFlags(execFileSync(this.claude, ["--help"], { windowsHide: true, timeout: 15000, encoding: "utf8" }));
      } catch {
        this.cliFlags = new Set();
      }
    }
    return this.cliFlags;
  }

  // The real Python (never the Microsoft Store alias), found once; null when none is installed.
  python() {
    if (this.pythonFound === undefined) {
      try {
        this.pythonFound = require("./python.cjs").findPythonSync();
      } catch {
        this.pythonFound = null;
      }
    }
    return this.pythonFound;
  }

  memoryVersion(chat) {
    return chat.gameId && isGameId(chat.gameId) ? readMemory(this.root, chat.gameId).version : 0;
  }

  /** Saves the ```remember lines of a reply into its game's memory; returns the lines that were new. */
  applyRemember(chat, text) {
    if (!chat?.gameId || !this.hasGame(chat.gameId)) return [];
    const items = parseRemember(text);
    if (!items.length) return [];
    const { added, version } = addMemory(this.root, chat.gameId, items);
    // The chat's own lines must not restart its process: it already knows what it wrote.
    const entry = this.procs.get(chat.id);
    if (entry) entry.memoryVersion = version;
    if (added.length) this.onMemory?.(chat.gameId);
    return added;
  }

  ensureProcess(chat) {
    const existing = this.procs.get(chat.id);
    if (existing && existing.proc.exitCode === null) return existing;
    const cwd = this.prepareWorkDir(chat);
    fs.mkdirSync(cwd, { recursive: true });
    const py = this.python();
    const proc = spawn(this.claude, this.args(chat), { cwd, windowsHide: true, env: spawnEnv(process.env, { pythonDir: py ? path.dirname(py.path) : "" }) });
    const entry = { proc, buffer: "", busy: false, chatId: chat.id, stderr: "", memoryVersion: this.memoryVersion(chat) };
    this.procs.set(chat.id, entry);
    proc.stdout.on("data", (d) => this.onData(entry, d));
    proc.stderr.on("data", (d) => {
      entry.stderr = (entry.stderr + d.toString()).slice(-4000);
    });
    proc.on("error", (e) => this.emit(chat.id, { kind: "error", message: `Could not start Claude Code: ${e.message}` }));
    proc.on("exit", (code) => this.onExit(entry, code));
    return entry;
  }

  // Claude's process ended. Mid-turn, the work it did so far stays in the chat, with the error (or as stopped).
  onExit(entry, code) {
    const id = entry.chatId;
    if (this.procs.get(id) === entry) this.procs.delete(id);
    this.clearStudio(id);
    if (!entry.busy) {
      // It ended while RoMaker waited for Claude's turn on a note: that turn will not come.
      if (entry.deferred) {
        clearTimeout(entry.deferTimer);
        entry.deferred = null;
        this.emit(id, { kind: "done", stopped: true });
      }
      return;
    }
    entry.busy = false;
    const detail = entry.stderr.trim().split("\n").slice(-3).join(" ");
    const error = entry.stopping ? null : code ? `Claude stopped (code ${code})${detail ? `: ${detail}` : ""}` : "Claude stopped.";
    try {
      const chat = this.getChat(id);
      if (entry.turn?.blocks?.length) chat.messages.push({ role: "assistant", at: Date.now(), blocks: entry.turn.blocks, ...(error ? { error } : { stopped: true }) });
      // The size the killed turn reached: the next message must not resume a session it believes is smaller.
      if (entry.context) chat.contextSize = { tokens: entry.context, at: Date.now() };
      if (entry.turn?.blocks?.length || entry.context) this.saveChat(chat);
    } catch {}
    entry.turn = { blocks: [] };
    if (error) this.emit(id, { kind: "error", message: error });
    this.emit(id, { kind: "done", stopped: true });
  }

  emit(chatId, event) {
    this.send("agent:event", { chatId, ...event });
    this.events.emit("event", { chatId, ...event });
  }

  // Copies the attached pictures into the reference library; a failure never stops the message.
  keepReferences(chatId, records = []) {
    const out = [];
    let gameId = "";
    try {
      gameId = this.getChat(chatId)?.gameId || "";
    } catch {}
    for (const r of records) {
      if (!this.refs || r.kind !== "image" || !r.path) continue;
      try {
        out.push(this.refs.add(r.path, { source: "chat", game: gameId, chat: chatId, name: r.name }));
      } catch {}
    }
    return out;
  }

  // Copies what the owner attached into data/attachments/<chat>/<time>/ (a ZIP is unpacked there safely)
  // and returns the images and the file list for Claude, plus the records the chat saves.
  attach(chatId, files) {
    const base = path.join(this.attachDir, chatId);
    let stamp = Date.now();
    while (fs.existsSync(path.join(base, String(stamp)))) stamp++;
    try {
      const res = prepareAttachments({ files: files.map(String), destRoot: path.join(base, String(stamp)), shrinkImage: this.shrinkImage });
      const rel = (p) => {
        const r = path.relative(this.root, p);
        return r && !r.startsWith("..") && !path.isAbsolute(r) ? r.split(path.sep).join("/") : null;
      };
      for (const r of res.records) if (r.path || r.dir) r.rel = rel(r.path || r.dir);
      const kept = this.keepReferences(chatId, res.records);
      if (kept.length) {
        const list = kept.map((e) => `${e.id} (${e.tags.slice(0, 6).join(", ") || "no tags yet"})`).join("; ");
        res.note = [res.note, `[RoMaker kept ${kept.length === 1 ? "this picture" : "these pictures"} in the reference library: ${list}. When you know what a picture shows, tag it with save_reference { id, tags, note }.]`].filter(Boolean).join("\n");
      }
      return res;
    } catch (err) {
      const names = files.map((p) => path.basename(String(p)));
      return { images: [], note: `[The owner attached ${names.join(", ")}, but RoMaker could not save them: ${err.message}]`, records: names.map((name) => ({ kind: "skipped", name, reason: err.message })) };
    }
  }

  /**
   * Whether the chat goes on in a new session: when idle and over FRESH_AT (or after the owner's Fresh start), ends
   * the process, forgets the session and returns { note, tokens } with the handoff the new session reads first.
   */
  freshHandoff(chat) {
    const live = this.procs.get(chat.id);
    if (live && live.busy) return null;
    const tokens = chat.contextSize?.tokens || 0;
    const forced = Boolean(chat.freshNext);
    chat.freshNext = false;
    if (!chat.sessionId || !FRESH.shouldStartFresh({ tokens, forced })) return null;
    const said = (m) => (m.blocks || []).filter((b) => b.type === "text").map((b) => b.text || "").join("\n").trim();
    const owner = chat.messages.filter((m) => m.role === "user" && !m.auto).slice(-3).map(said).filter(Boolean);
    const last = [...chat.messages].reverse().find((m) => m.role === "assistant");
    const images = [];
    for (const m of chat.messages) for (const f of m.files || []) if (f.kind === "image" && f.path && !images.includes(f.path)) images.push(f.path);
    const folder = chat.gameId && this.hasGame(chat.gameId) ? gameDir(this.root, chat.gameId) : null;
    const note = FRESH.handoffNote({
      tokens,
      worklog: this.worklogPath(chat),
      jobFile: this.jobs.get(chat.id) ? FRESH.latestJobFile(folder) : null,
      todos: this.todos.get(chat.id) || null,
      owner,
      lastReply: last ? said(last) : "",
      images: images.slice(-20),
    });
    if (live) {
      this.procs.delete(chat.id);
      try {
        live.proc.kill();
      } catch {}
    }
    chat.sessionId = null;
    chat.sessionSkills = [];
    chat.contextSize = { tokens: 0, at: Date.now() };
    return { note, tokens };
  }

  /** { tokens, at: the transcript's mtime } from the chat's session transcript, or null. Re-read only when it changed. */
  transcriptSize(chat) {
    const file = FRESH.transcriptFile({ sessionId: chat.sessionId, cwd: this.workDirFor(chat), projectsDir: this.claudeProjects });
    if (!file) return null;
    let mtime;
    try {
      mtime = fs.statSync(file).mtimeMs;
    } catch {
      return null;
    }
    let hit = this.sessionSizes.get(file);
    if (!hit || hit.mtime !== mtime) {
      hit = { mtime, tokens: FRESH.sessionContext({ sessionId: chat.sessionId, cwd: this.workDirFor(chat), projectsDir: this.claudeProjects }) };
      this.sessionSizes.set(file, hit);
    }
    return hit.tokens ? { tokens: hit.tokens, at: Math.floor(mtime) } : null;
  }

  /** Whether the chat's game has its playtest bot (games/<id>/test/bot.luau). */
  hasBot(chat) {
    return Boolean(chat.gameId && this.hasGame(chat.gameId) && fs.existsSync(path.join(gameDir(this.root, chat.gameId), "test", "bot.luau")));
  }

  /** Whether the chat's game has reference pictures (games/<id>/references, a few folders deep). */
  hasReferences(chat) {
    if (!chat.gameId || !this.hasGame(chat.gameId)) return false;
    const look = (dir, depth) => {
      let entries = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return false;
      }
      for (const e of entries) {
        if (e.isFile() && /\.(png|jpe?g|webp)$/i.test(e.name)) return true;
        if (e.isDirectory() && depth > 0 && look(path.join(dir, e.name), depth - 1)) return true;
      }
      return false;
    };
    return look(path.join(gameDir(this.root, chat.gameId), "references"), 3);
  }

  /** The owner's Fresh start button: the next message begins a new session with the handoff. */
  startFresh(id) {
    const chat = this.getChat(id);
    chat.freshNext = true;
    this.saveChat(chat);
    this.emit(id, { kind: "context", tokens: chat.contextSize?.tokens || 0, limit: FRESH.CONTEXT_LIMIT, freshNext: true });
    return this.getChat(id);
  }

  sendMessage(id, text, files = [], opts = {}) {
    const chat = this.getChat(id);
    const content = [];
    // A full context makes the agent careless (the 2026-12-03 job ran at ~867K tokens): at a turn boundary above
    // FRESH_AT, or after the owner's Fresh start, the chat goes on in a new session that reads a short handoff.
    const fresh = this.freshHandoff(chat);
    if (fresh) content.push({ type: "text", text: fresh.note });
    // Said aloud (Brainstorm's voice): Claude gets a note the chat never shows.
    if (opts.voice) content.push({ type: "text", text: VOICE_NOTE });
    // A note only the agent sees (a message the owner wrote during a long job).
    if (opts.note) content.push({ type: "text", text: opts.note });
    if (opts.criticNote) content.push({ type: "text", text: opts.criticNote });
    // Attached files: images as pictures, everything else as a list of saved paths the agent can Read.
    const att = files.length ? this.attach(chat.id, files) : null;
    if (att) {
      content.push(...att.images);
      if (att.note) content.push({ type: "text", text: att.note });
    }
    // The skills this turn must open (redesign piece 2b). RoMaker's own follow-up carries the ones still missing.
    const auto = Boolean(opts.auto);
    let required = [];
    try {
      required = auto ? opts.required || [] : requiredSkills({ mode: chat.mode, text, context: this.gameContext(chat), available: this.skillNames() });
    } catch {}
    // Each skill once per session: what this session already opened stays in its context.
    if (!auto) required = FRESH.remainingSkills(required, chat.sessionSkills);
    const topics = topicsFor({ mode: chat.mode, text });
    const note = auto ? "" : turnNote(required, topics);
    if (note) content.push({ type: "text", text: note });
    // What the compaction hooks need to bring the agent back on track (compactHook.cjs).
    if (!auto) this.writeChatState(chat, { required, topics });
    content.push({ type: "text", text });
    chat.messages.push({
      role: "user",
      at: Date.now(),
      blocks: [{ type: "text", text }],
      images: att ? att.records.filter((r) => r.kind === "image").map((r) => r.name) : [],
      ...(att ? { files: att.records } : {}),
      ...(opts.voice ? { voice: true } : {}),
      ...(auto ? { auto: true } : {}),
      ...(opts.job ? { job: true } : {}),
      ...(fresh ? { fresh: fresh.tokens } : {}),
    });
    if (fresh) this.emit(id, { kind: "fresh", tokens: fresh.tokens });
    // A new task starts with the owner's own message (not RoMaker's follow-ups, nor a message during a long job).
    if (!auto && !opts.job) {
      chat.taskCost = 0;
      chat.taskWarned = false;
    }
    // The compare-and-Critic follow-up goes at most once per owner message (it came back after every job step).
    if (!auto) chat.compareSent = false;
    if (chat.messages.length === 1 && (!chat.title || chat.title === MODES[chat.mode].label)) {
      chat.title = text.replace(/\s+/g, " ").trim().slice(0, 60) || chat.title;
    }
    this.saveChat(chat);
    // The memory changed outside this chat (the Memory panel, another chat): restart with --resume so the
    // new system prompt applies and the conversation stays.
    const live = this.procs.get(id);
    if (live && !live.busy && !live.pendingNotes && live.proc.exitCode === null && memoryStale(live.memoryVersion, this.memoryVersion(chat))) this.restartProcess(id);
    const entry = this.ensureProcess(chat);
    entry.busy = true;
    entry.stopping = false;
    // The owner's own new message clears an earlier Stop (RoMaker's follow-ups never come after a Stop).
    if (!auto && !opts.job) entry.stopAsked = false;
    entry.turn = { blocks: [], text: "", startedAt: Date.now(), required, auto, carry: opts.carry || null, gate: opts.gate || null, waits: Boolean(opts.waits), asset: Boolean(opts.asset) };
    entry.thinkTokens = 0;
    // A new turn starts: a "continue" waiting for background helpers or for the usage limit is not needed any more.
    this.clearWaits(id, entry, { limit: !auto });
    this.emit(id, { kind: "turn-start", title: chat.title, at: entry.turn.startedAt, ...(auto ? { auto: true } : {}) });
    entry.proc.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content } }) + "\n");
    // A new turn hears the Studio state again (the panel starts empty).
    this.studioState = null;
    this.watchStudio();
    return chat;
  }

  /**
   * The owner wrote while the agent works: the message waits for the end of the turn (a long job goes on with it).
   * Not busy: it is sent at once. "stop" alone stops the turn and the job.
   */
  queueMessage(id, text, files = [], opts = {}) {
    const criticNote = this.criticWords(id, text);
    if (criticNote) opts = { ...opts, criticNote };
    const entry = this.procs.get(id);
    if (!entry?.busy) return this.sendMessage(id, text, files, opts);
    if (LJ.isStopWord(text)) {
      this.stop(id);
      return this.getChat(id);
    }
    // The owner writes while the agent works (owner, 2026-12-04: "I want to send it and it should know at once, without
    // stopping it"). Claude Code takes a user message written mid-turn into the running turn (measured 2026-12-04), so
    // it goes out now with a note; the chat shows it as sent while working.
    const chat = this.getChat(id);
    const content = [{ type: "text", text: OWNER_NOTE }];
    if (opts.criticNote) content.push({ type: "text", text: opts.criticNote });
    if (opts.voice) content.push({ type: "text", text: VOICE_NOTE });
    const att = files.length ? this.attach(chat.id, files) : null;
    if (att) {
      content.push(...att.images);
      if (att.note) content.push({ type: "text", text: att.note });
    }
    content.push({ type: "text", text: String(text) });
    const at = Date.now();
    chat.messages.push({
      role: "user",
      at,
      blocks: [{ type: "text", text: String(text) }],
      images: att ? att.records.filter((r) => r.kind === "image").map((r) => r.name) : [],
      ...(att ? { files: att.records } : {}),
      ...(opts.voice ? { voice: true } : {}),
      during: true,
    });
    this.saveChat(chat);
    // Counted until the CLI echoes it back (taken into the conversation): a turn that ends with a note still waiting
    // is followed by Claude's turn on that note, so RoMaker sends nothing in between (see the result handler).
    if (this.flags().has("--replay-user-messages")) entry.pendingNotes = (entry.pendingNotes || 0) + 1;
    entry.proc.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content } }) + "\n");
    this.emit(id, { kind: "owner-note", text: String(text), at });
    return this.getChat(id);
  }

  /**
   * The owner's words about the Critic ("kritika vypni", "zapni kritika", "tahle se mi líbí"): stored on the chat and
   * returned as a note for the agent. An approval holds until the owner's next message.
   */
  criticWords(id, text) {
    const chat = this.getChat(id);
    const kind = CRITIC.criticWords(text);
    const was = chat.taskApproved;
    chat.taskApproved = kind === "approved";
    if (kind === "off") chat.critic = { level: "off" };
    if (kind === "on") delete chat.critic;
    if (kind || was) this.saveChat(chat);
    if (kind === "off" || kind === "on") this.emit(id, { kind: "critic", critic: CRITIC.criticFor(this.settings.get?.()?.ai, chat) });
    const recipes = chat.gameId && this.hasGame(chat.gameId) ? path.join(gameDir(this.root, chat.gameId), "recipes") : "";
    return kind ? CRITIC.criticWordsNote(kind, { ...CRITIC.criticFor(this.settings.get?.()?.ai, chat), recipes }) : "";
  }

  /** After a turn's result (or after the note's turn it waited for): restart, follow-up check, long job, or "done". */
  finishTurn(id, entry, { missing, compare, bot, asset, waits, total, stats, stopped, error, text, gate, background = 0, startedAt = null }) {
    const chat = this.getChat(id);
    if (entry.restart) this.restartProcess(id);
    // The usage limit stopped the turn: the job stays, and the work goes on by itself once the limit resets
    // (Snap for Animals, 2026-12-06: it stood still for 40 minutes until the owner wrote "pokračuj").
    if (error && LJ.isLimitError(error) && chat.mode === "build") {
      this.waitForLimit(id, error);
      this.emit(id, { kind: "done", durationMs: total.durationMs, cost: total.cost, stats });
      return;
    }
    this.limitTries.delete(id);
    if ((missing.length || compare || bot || asset) && !stopped && !error) {
      try {
        if (compare) {
          chat.compareSent = true;
          this.saveChat(chat);
        }
        this.sendMessage(id, followUpNote(missing, { compare, bot, asset, waiting: waits, critic: CRITIC.criticFor(this.settings.get?.()?.ai, chat) }), [], { auto: true, required: missing, carry: total, gate: compare || bot || asset ? "check" : null, waits, asset });
        this.emit(id, { kind: "skill-check", missing, compare: compare || undefined, bot: bot || undefined, asset: asset || undefined });
        return;
      } catch {}
    }
    if (this.afterTurn(id, chat, { stopped, error, text, waiting: waits, background, startedAt })) return;
    this.emit(id, { kind: "done", durationMs: total.durationMs, cost: total.cost, stats, ...(stopped ? { stopped: true } : {}) });
  }

  /** Stops the timers that would send "continue" later (background helpers; the usage limit too unless kept). */
  clearWaits(id, entry = this.procs.get(id), { limit = true } = {}) {
    if (entry?.bgTimer) {
      clearTimeout(entry.bgTimer);
      entry.bgTimer = null;
    }
    if (limit && this.limitTimers.has(id)) {
      clearTimeout(this.limitTimers.get(id));
      this.limitTimers.delete(id);
      this.limitTries.delete(id);
      this.emit(id, { kind: "limit-wait", resumeAt: null });
    }
  }

  /** Waits for the usage limit to reset (or 30 min when the message gives no time), then sends the job on. */
  waitForLimit(id, error) {
    const tries = (this.limitTries.get(id) || 0) + 1;
    this.limitTries.set(id, tries);
    if (tries > 4) {
      this.limitTries.delete(id);
      this.endJob(id, "error");
      return;
    }
    const now = Date.now();
    const at = (LJ.limitResetAt(error, now) || now + 30 * 60 * 1000) + (this.limitMarginMs ?? 2 * 60 * 1000);
    clearTimeout(this.limitTimers.get(id));
    const timer = setTimeout(() => {
      this.limitTimers.delete(id);
      this.emit(id, { kind: "limit-wait", resumeAt: null });
      if (this.procs.get(id)?.busy) return;
      try {
        this.sendMessage(id, LJ.LIMIT_RESUME_TEXT, [], { auto: true, job: this.jobs.has(id), required: [] });
      } catch {}
    }, Math.max(0, at - now));
    timer.unref?.();
    this.limitTimers.set(id, timer);
    this.emit(id, { kind: "limit-wait", resumeAt: at });
  }

  endJob(id, reason) {
    if (!this.jobs.has(id)) return;
    const job = this.jobs.get(id);
    this.jobs.delete(id);
    this.emit(id, { kind: "job", job: null, ended: reason, total: job.total, done: job.done, startedAt: job.startedAt });
  }

  stop(id) {
    this.endJob(id, "stopped");
    this.clearWaits(id);
    this.clearStudio(id);
    const entry = this.procs.get(id);
    if (!entry) return false;
    if (entry.busy) entry.stopping = true;
    // A note the CLI still holds would start a turn of its own after this one: that turn is stopped too.
    entry.stopAsked = true;
    entry.pendingNotes = 0;
    if (entry.deferred) {
      clearTimeout(entry.deferTimer);
      entry.deferred = null;
      if (!entry.busy) this.emit(id, { kind: "done", stopped: true });
    }
    try {
      entry.proc.stdin.write(JSON.stringify({ type: "control_request", request_id: crypto.randomUUID(), request: { subtype: "interrupt" } }) + "\n");
    } catch {}
    const timer = setTimeout(() => {
      if (entry.busy) {
        try {
          entry.proc.kill();
        } catch {}
      }
    }, 2500);
    timer.unref?.();
    return true;
  }

  /**
   * After a turn: the owner's waiting messages go out first (with a note while a job runs), else a long job
   * continues. Returns true when a new turn started (so the chat does not get "done" yet).
   */
  afterTurn(id, chat, { stopped, error, text, waiting = false, background = 0, startedAt = null }) {
    const queued = this.queues.get(id) || [];
    const files = this.queuedFiles.get(id) || [];
    this.queues.delete(id);
    this.queuedFiles.delete(id);
    let job = this.jobs.get(id) || null;
    if (chat.mode === "build") {
      const s = this.settings.get?.() || {};
      const capMs = Number(s.ai?.jobHours) > 0 ? Number(s.ai.jobHours) * 3600 * 1000 : LJ.DEFAULT_CAP_MS;
      // Helpers still working in the background wake the agent themselves: the job waits for them (not a stall).
      const helpers = background > 0 && !stopped && !error && !queued.length;
      const r = LJ.nextStep({ job, todos: this.todos.get(id) || null, now: Date.now(), capMs, stopped, error, waiting: ((waiting || LJ.wantsOwner(text)) && !queued.length) || (helpers && Boolean(job)), startedAt });
      if (r.action === "end") this.endJob(id, r.reason);
      else if (r.job) {
        this.jobs.set(id, r.job);
        this.emit(id, { kind: "job", job: r.job, started: r.reason === "start" || undefined });
      }
      job = r.job;
      if (queued.length) {
        this.emit(id, { kind: "queued", queued: [] });
        this.sendMessage(id, queued.join("\n"), files, job ? { note: LJ.DURING_JOB_NOTE, job: true } : {});
        return true;
      }
      if (helpers && r.job) {
        // Claude Code starts a turn by itself when the helpers report; if none comes, the job goes on after a while.
        const entry = this.procs.get(id);
        if (entry) {
          clearTimeout(entry.bgTimer);
          entry.bgTimer = setTimeout(() => {
            entry.bgTimer = null;
            if (entry.busy || !this.jobs.has(id)) return;
            try {
              this.sendMessage(id, LJ.continueText(this.jobs.get(id), this.todos.get(id), Date.now()), [], { auto: true, job: true, required: [] });
            } catch {}
          }, this.helperWaitMs ?? 10 * 60 * 1000);
          entry.bgTimer.unref?.();
        }
        return false;
      }
      if (r.action === "continue") {
        try {
          this.sendMessage(id, LJ.continueText(r.job, this.todos.get(id), Date.now()), [], { auto: true, job: true, required: [] });
          return true;
        } catch (e) {
          this.endJob(id, "error");
        }
      }
      return false;
    }
    if (queued.length) {
      this.emit(id, { kind: "queued", queued: [] });
      this.sendMessage(id, queued.join("\n"), files, {});
      return true;
    }
    return false;
  }

  stopAll() {
    for (const e of this.procs.values()) {
      try {
        e.proc.kill();
      } catch {}
    }
    this.procs.clear();
  }

  onData(entry, chunk) {
    entry.buffer += chunk.toString();
    let i;
    while ((i = entry.buffer.indexOf("\n")) >= 0) {
      const line = entry.buffer.slice(0, i).trim();
      entry.buffer = entry.buffer.slice(i + 1);
      if (!line) continue;
      let ev;
      try {
        ev = JSON.parse(line);
      } catch {
        continue;
      }
      try {
        this.handle(entry, ev);
      } catch (e) {
        this.emit(entry.chatId, { kind: "error", message: e.message });
      }
    }
  }

  handle(entry, ev) {
    const id = entry.chatId;
    if (ev.type === "system" && ev.subtype === "init") {
      const chat = this.getChat(id);
      if (ev.session_id && chat.sessionId !== ev.session_id) {
        chat.sessionId = ev.session_id;
        this.saveChat(chat);
      }
      this.emit(id, {
        kind: "status",
        model: ev.model,
        mcp: (ev.mcp_servers || []).map((s) => ({ name: s.name, status: s.status })),
        skills: (ev.skills || []).length || undefined,
      });
      return;
    }
    // Claude compacted the conversation: skill texts it held are summarised away, so they count as unopened again.
    if (ev.type === "system" && ev.subtype === "compact_boundary") {
      const meta = ev.compact_metadata || ev.compactMetadata || {};
      const post = Number(meta.post_tokens ?? meta.postTokens) || 0;
      if (post) entry.context = post;
      // Skills this turn opened before the boundary were summarised away too.
      if (entry.turn) entry.turn.compactAt = entry.turn.blocks?.length || 0;
      const chat = this.getChat(id);
      chat.sessionSkills = [];
      if (post) chat.contextSize = { tokens: post, at: Date.now() };
      this.saveChat(chat);
      if (post) this.emit(id, { kind: "context", tokens: post, limit: FRESH.CONTEXT_LIMIT });
      return;
    }
    // How much the model has thought so far in the current thinking block (an estimate from the CLI).
    if (ev.type === "system" && ev.subtype === "thinking_tokens" && !ev.parent_tool_use_id) {
      entry.thinkTokens = Number(ev.estimated_tokens) || 0;
      this.emit(id, { kind: "thinking", tokens: entry.thinkTokens });
      return;
    }
    if (ev.type === "stream_event" && !ev.parent_tool_use_id) {
      const e = ev.event;
      if (e?.type === "content_block_delta" && e.delta?.type === "text_delta") {
        this.emit(id, { kind: "text", text: e.delta.text });
      } else if (e?.type === "content_block_delta" && e.delta?.type === "thinking_delta" && e.delta.thinking) {
        this.emit(id, { kind: "thinking", text: e.delta.thinking });
      }
      return;
    }
    if (ev.type === "assistant" && !ev.parent_tool_use_id && !entry.busy) {
      // The owner's note came as the turn ended, and Claude answers it in a turn of its own: follow that turn.
      // What the turn before it left to do (its checks, the long job) runs after this one.
      const d = entry.deferred || null;
      clearTimeout(entry.deferTimer);
      entry.deferred = null;
      // Claude Code woke the agent itself (an owner's note, or background helpers that reported): no "continue" needed.
      this.clearWaits(id, entry, { limit: false });
      entry.busy = true;
      entry.stopping = false;
      entry.turn = { blocks: [], text: "", startedAt: Date.now(), required: [], auto: false, owner: true, carry: d?.total || null, gate: d?.gate || null, waits: Boolean(d?.waits), deferred: d };
      entry.thinkTokens = 0;
      this.emit(id, { kind: "turn-start", title: this.getChat(id).title, at: entry.turn.startedAt, owner: true });
      // The owner pressed Stop before this turn started: stop it as well.
      if (entry.stopAsked) {
        entry.stopping = true;
        try {
          entry.proc.stdin.write(JSON.stringify({ type: "control_request", request_id: crypto.randomUUID(), request: { subtype: "interrupt" } }) + "\n");
        } catch {}
      }
    }
    if (ev.type === "assistant" && !ev.parent_tool_use_id) {
      // What this model call saw: the chat's context right now (the meter, and the fresh-start rule).
      const ctx = FRESH.contextTokens(ev.message?.usage);
      if (ctx && ctx !== entry.context) {
        entry.context = ctx;
        this.emit(id, { kind: "context", tokens: ctx, limit: FRESH.CONTEXT_LIMIT });
      }
      const blocks = [];
      for (const b of ev.message?.content || []) {
        if (b.type === "text" && b.text) blocks.push({ type: "text", text: b.text });
        else if (b.type === "tool_use") blocks.push({ type: "tool", id: b.id, name: b.name, input: b.input });
        else if (b.type === "thinking" || b.type === "redacted_thinking") {
          blocks.push({ type: "thinking", text: b.type === "thinking" ? b.thinking || "" : "", tokens: entry.thinkTokens || 0 });
          entry.thinkTokens = 0;
        }
      }
      if (!blocks.length) return;
      const plan = LJ.latestTodos(blocks, null);
      if (plan) this.todos.set(id, plan);
      entry.turn.blocks.push(...blocks);
      this.emit(id, { kind: "blocks", blocks });
      return;
    }
    if (ev.type === "user" && !ev.parent_tool_use_id) {
      // The CLI's echo of a note written mid-turn: it is in the conversation now.
      const content = Array.isArray(ev.message?.content) ? ev.message.content : [];
      if (entry.pendingNotes > 0 && content.some((b) => b.type === "text" && String(b.text || "").startsWith(OWNER_NOTE))) entry.pendingNotes--;
      for (const b of content) {
        if (b.type !== "tool_result") continue;
        const text = Array.isArray(b.content)
          ? b.content.filter((c) => c.type === "text").map((c) => c.text).join("\n")
          : String(b.content ?? "");
        const images = Array.isArray(b.content) ? b.content.filter((c) => c.type === "image").map((c) => `data:${c.source?.media_type};base64,${c.source?.data}`) : [];
        const tool = entry.turn.blocks.find((x) => x.type === "tool" && x.id === b.tool_use_id);
        if (tool) {
          tool.result = text.slice(0, 6000);
          tool.isError = Boolean(b.is_error);
          if (images.length) tool.images = images.slice(0, 2);
        }
        this.emit(id, { kind: "tool-result", toolId: b.tool_use_id, result: text.slice(0, 6000), isError: Boolean(b.is_error), images: images.slice(0, 2) });
      }
      return;
    }
    if (ev.type === "result" && !entry.busy) {
      // No turn was followed (a note's turn that failed before Claude said anything): keep the cost count right and
      // finish what the turn before it left waiting.
      entry.lastTotal = Number(ev.total_cost_usd) || entry.lastTotal || 0;
      if (entry.deferred) {
        const rest = entry.deferred;
        clearTimeout(entry.deferTimer);
        entry.deferred = null;
        this.finishTurn(id, entry, rest);
      }
      return;
    }
    if (ev.type === "result") {
      const chat = this.getChat(id);
      const failed = ev.is_error || ev.subtype !== "success";
      // A turn the owner stopped ends "with an error" in the CLI's eyes; the chat shows it as stopped.
      const stopped = failed && Boolean(entry.stopping);
      const error = failed && !stopped ? (ev.errors?.length ? ev.errors : [ev.result || ev.subtype]).join(" ") : null;
      const u = ev.usage || {};
      // The turn's time, cost and tokens, shown under the reply.
      // Claude Code's total_cost_usd is the running total of the whole process (all its turns so far), so a turn costs
      // the difference from the last result; a new process (restart or resume) starts again from zero.
      const runningTotal = Number(ev.total_cost_usd) || 0;
      const turnCost = Math.max(0, Math.round((runningTotal >= (entry.lastTotal || 0) ? runningTotal - (entry.lastTotal || 0) : runningTotal) * 10000) / 10000);
      entry.lastTotal = runningTotal;
      const stats = {
        durationMs: ev.duration_ms ?? null,
        apiMs: ev.duration_api_ms ?? null,
        turns: ev.num_turns ?? null,
        cost: ev.total_cost_usd == null ? null : turnCost,
        inputTokens: u.input_tokens || 0,
        cacheWriteTokens: u.cache_creation_input_tokens || 0,
        cacheReadTokens: u.cache_read_input_tokens || 0,
        outputTokens: u.output_tokens || 0,
      };
      // Which of the required skills the turn opened (the chat shows it under the reply).
      const required = entry.turn.required || [];
      const check = required.length ? skillCheck({ required, blocks: entry.turn.blocks }) : null;
      const skills = check ? { skills: { required: check.required, opened: check.opened, missing: check.missing } } : {};
      if (entry.turn.blocks.length || error) chat.messages.push({ role: "assistant", at: Date.now(), blocks: entry.turn.blocks, stats, ...skills, ...(error ? { error } : {}), ...(stopped ? { stopped: true } : {}) });
      chat.usage = { cost: Math.round(((chat.usage?.cost || 0) + turnCost) * 10000) / 10000, turns: (chat.usage?.turns || 0) + 1 };
      if (ev.session_id) chat.sessionId = ev.session_id;
      if (entry.context) chat.contextSize = { tokens: entry.context, at: Date.now() };
      chat.sessionSkills = [...new Set([...(chat.sessionSkills || []), ...skillsOpened(entry.turn.blocks.slice(entry.turn.compactAt || 0))])];
      // What this task costs so far (the owner's message, RoMaker's follow-ups and the long job's turns). The owner's
      // optional warning (Settings, ai.taskWarnUsd) shows once and never stops the work.
      chat.taskCost = Math.round(((chat.taskCost || 0) + turnCost) * 10000) / 10000;
      const warnAt = Number(this.settings.get?.()?.ai?.taskWarnUsd) || 0;
      const costWarning = warnAt > 0 && !chat.taskWarned && chat.taskCost >= warnAt;
      if (costWarning) Object.assign(chat, { taskWarned: true, taskWarnAt: warnAt });
      // The library follow-up's answer: a swap resets the count, nothing found adds one (see ASSET_NO_FIT_LIMIT).
      if (entry.turn.asset && !failed) chat.assetNoFit = assetSwapped(entry.turn.blocks) ? 0 : (chat.assetNoFit || 0) + 1;
      this.saveChat(chat);
      this.emit(id, { kind: "task-cost", cost: chat.taskCost, warnAt, warned: Boolean(chat.taskWarned) });
      if (costWarning) this.emit(id, { kind: "cost-warning", cost: chat.taskCost, warnAt, title: chat.title || "" });
      // What the owner said, recorded in the game's memory (a ```remember block in the reply).
      if (!stopped && !error) {
        const said = entry.turn.blocks.filter((b) => b.type === "text").map((b) => b.text || "").join("\n");
        let remembered = [];
        try {
          remembered = this.applyRemember(chat, said);
        } catch {}
        if (remembered.length) this.emit(id, { kind: "remembered", items: remembered });
      }
      // The owner's turn ends after RoMaker's one follow-up, so "done" carries the time and cost of both.
      const carry = entry.turn.carry;
      const total = { cost: turnCost + (carry?.cost || 0), durationMs: (ev.duration_ms || 0) + (carry?.durationMs || 0) };
      // A turn that followed a note waiting at the end of the turn before it also carries that turn's checks.
      const before = entry.turn.deferred || null;
      const missing = [...new Set([...(check?.needsFollowUp && !entry.turn.auto ? check.missing : []), ...(before?.missing || [])])];
      // A build turn that changed what the player sees, in a game with reference pictures, compares before it reports
      // (once per turn: the compare follow-up itself is never sent back again).
      // The same once-only rule for the game's playtest bot: a change to scripts or the world needs a PASS after it.
      const checked = Boolean(entry.turn.gate);
      const critic = CRITIC.criticFor(this.settings.get?.()?.ai, chat);
      const compareDue = (chat.mode === "build" && !checked && !critic.off && !chat.taskApproved && !chat.compareSent && compareCheck({ blocks: entry.turn.blocks, hasRefs: this.hasReferences(chat) }).needsCompare) || Boolean(before?.compare);
      const botDue = (chat.mode === "build" && !checked && botCheck({ blocks: entry.turn.blocks, hasBot: this.hasBot(chat) }).needsBot) || Boolean(before?.bot);
      // Library first (owner, 2026-12-04): objects built from plain Parts without a find_asset search go back once.
      // It stops for a chat after two follow-ups in a row found nothing in the library (assetNoFit, set above).
      const assetDue = (chat.mode === "build" && !checked && (chat.assetNoFit || 0) < ASSET_NO_FIT_LIMIT && assetCheck({ blocks: entry.turn.blocks }).needsAsset) || Boolean(before?.asset);
      const background = LJ.backgroundHelpers(entry.turn.blocks);
      const turnStartedAt = entry.turn.startedAt || null;
      const turnText = entry.turn.blocks.filter((b) => b.type === "text").map((b) => b.text || "").join("\n");
      // The turn (or the one RoMaker sent back) asked the owner and waits ([WAIT] or a questions block): a follow-up
      // keeps that, so no long job starts before the owner's yes.
      const waits = LJ.wantsOwner(turnText) || Boolean(entry.turn.waits);
      const gate = entry.turn.gate || null;
      // The lead's turn is over, so are its helpers: Studio is free again.
      this.clearStudio(id);
      entry.busy = false;
      entry.stopping = false;
      entry.turn = { blocks: [] };
      entry.thinkTokens = 0;
      if (error) this.emit(id, { kind: "error", message: error });
      const rest = { missing, compare: compareDue, bot: botDue, asset: assetDue, waits, total, stats, stopped, error, text: turnText, gate, background, startedAt: turnStartedAt };
      // A note the owner wrote is still waiting in the CLI: Claude answers it in a turn of its own right after this one.
      // Sending a follow-up or "continue" now would put that answer into the wrong turn, so all of it waits for the
      // note's turn (or a short while, if that turn never comes).
      if (entry.pendingNotes > 0 && !stopped && !error) {
        entry.deferred = rest;
        clearTimeout(entry.deferTimer);
        entry.deferTimer = setTimeout(() => {
          if (entry.deferred !== rest || entry.busy) return;
          entry.deferred = null;
          entry.pendingNotes = 0;
          this.finishTurn(id, entry, rest);
        }, this.noteWaitMs ?? 60000);
        entry.deferTimer.unref?.();
        return;
      }
      this.finishTurn(id, entry, rest);
      return;
    }
    if (ev.type === "rate_limit_event") {
      this.emit(id, { kind: "limits", info: ev.rate_limit_info });
    }
  }
}

module.exports = { AgentHub, MODES, PLAN_NOTE, CHAT_MODELS, CHAT_EFFORTS, systemPrompt, spawnEnv, memoryStale, cliFlags };
