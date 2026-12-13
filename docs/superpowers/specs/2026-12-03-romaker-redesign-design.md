# RoMaker redesign: one agent that sees, remembers and asks first

Date: 2026-12-03. Approved by the owner in chat ("Ano, začni") as a plan of six pieces in this order:
eyes, memory, the brief before leaving, one strong night agent, library first, uploads.

## Why

The owner wants to leave for 8 hours and come back to a good Roblox game that is **exactly** what they asked
for: their prompt plus their reference images. Throw Spear for Animals (2026-12-02 → 03) showed why that
doesn't happen today. The evidence is in `games/throw-spear-for-animals-a6b6ac/` (`night-log.md`,
`plan-day2.md`, `plan-day3.md`, `MORNING.md`):

| What went wrong | Cause |
|---|---|
| UI "awful", nothing like the 6 UI references; arenas, animations and the shop look different | The agent never saw the game. Studio stops drawing when its window is in the background, so `screen_capture` timed out all night, `PrintWindow` gave stale frames and `RenderStepped` was 0. Every check was "by measurement". |
| Owner's instructions forgotten an hour later; the agent improvises | A game's only memory is `game.json → brief` (empty for this game). What the owner says stays in one chat and is lost to compaction, other chats and other pages. |
| 100 reference images, a different game | The prompt (written by Claude) said "mood only, don't copy layouts". No image is tied to a part of the game, so the agent skims a few. |
| Wild animals roaming the arenas, no $0 bar purchase, etc. | Nobody asked the owner the open questions before the night; the agent filled gaps itself. |
| 0 of the owner's ~1,450 library models used; trees, rocks and props rebuilt from Parts | The prompt said "everything 3D in Blender"; ~600 models sit inside 17 `.rbxm/.rbxl` packs that a filename search can't see; the "Insert into Studio" button is a disabled placeholder. |
| Game silent, animations and meshes only work in Studio | Uploads (`open_cloud_invoke`) were denied in auto mode; nothing else can upload. |
| "Python not found" | Python 3.13 is installed, but `python` resolves to the empty Microsoft Store alias in `WindowsApps`. |
| The Director's team of 10 role agents produced worse results than one plain Claude Code session | Narrow roles with restricted tools; the owner wants "a better Claude Code" (memory `romaker-better-claude-code`). |

## Goals

1. **Eyes.** During any run the agent can take a real picture of Studio, look at it next to the reference
   assigned to that part of the game, score it, fix it, and keep the pair for the morning report.
2. **Memory.** Every game has a memory: the owner's instructions and decisions, one line each, dated. Every
   agent working on that game gets it in its system prompt on every turn (so compaction can't drop it) and
   adds to it the moment the owner says something new. The owner sees and edits it in the app.
3. **The brief before leaving.** Before a night, RoMaker reads the prompt and the references, asks every open
   question at once (with a suggested answer for each), and maps each reference to a part of the game with a
   match level. The result is the game's spec, the single source of truth for the night.
4. **Pre-flight.** "Start night" is enabled only when every check is green: Studio open on this game and
   actually drawing (a test picture works), Blender connected, Python found, uploads possible, place saving
   allowed or declined, keep-awake on, owner-only settings (R6, API access) done or acknowledged.
5. **One strong night agent.** A night run is one general Claude Code agent with full tools, working through
   the spec's plan step by step, each step proven by pictures and checks. No team of role agents. It never
   stops to ask: an unknown becomes "my call", logged in memory and on the morning list.
6. **Library first.** The agent searches one catalog of every library model (pack contents included), inserts
   a model into Studio in one call, and models in Blender only when nothing fits or memory says so.
7. **Uploads.** RoMaker uploads sounds, animations, images and meshes with the Open Cloud key the owner saved in
   the app, and gives the ids back to the agent.
8. **A plain game screen** with ordinary labelled buttons: Chat, Spec, Memory, References, Night (▶ Start /
   ■ Stop), Morning.

## Non-goals

- Rewriting RoMaker in Python. None of the causes above lives in Electron; Python becomes a tool the agents can use.
- New animation or VFX features (memory `romaker-improve-app-not-anim-vfx`).
- Publishing a game. RoMaker never publishes; the owner does.
- A team of role agents, or more pipeline layers.

## Anti-goals (a failure even if it "works")

- A night that stops at 1 a.m. waiting for an answer.
- "Done" without pictures: a step whose look was never compared with its reference counts as not done.
- An owner instruction silently overridden by an older plan, a role page or the agent's taste.
- Copying another game's names, logos or branding. Layout and style follow the references as closely as the
  owner asks; names, icons and text are our own.

## Constraints (standing rules)

- RoAutomation: never run its code or read its secrets; only its Modeler page (already in `library/team/modeler.md`).
- Claude never types credentials and never reads `%APPDATA%\RoMaker\secrets.json`. The **app** may use the key
  the owner saved in Settings (that is the app working, not Claude reading a secret).
- Downloaded files and extracted archives are untrusted: never run them, never take scripts from packs.
- The vault `<vault>` is read-only.
- Studio: never delete without asking (overnight: move to `ServerStorage.<Game>_Backup` instead); saving or
  publishing a place needs the owner's yes (asked once in pre-flight); never click with the real mouse.
- Installing plugins, skills or packages needs the owner's yes. Commit only when asked.
- Windows 11, Electron 45 + React 19 + Vite, the `claude` CLI, the Roblox Studio MCP and the Blender MCP.
- Tests: `node --test electron/*.test.cjs src/lib/*.test.js`; build: `npm run build`.

## Approaches considered

**How the night agent runs**

| | How | Trade-off |
|---|---|---|
| A. **Step loop** (chosen) | RoMaker runs a fresh `claude` process per plan step. Each one gets the night rules, the memory, the spec, the reference map, the step and the last progress notes in its system prompt, works until the step is proven (pictures + checks) or its time cap, and writes its notes. RoMaker then checkpoints, saves and starts the next step. | Nothing can be lost to compaction; RoMaker keeps control of time, money, saving and the report; a crash costs one step. Each step re-reads the game's files (a few minutes of tokens). |
| B. One long session with `/loop` | What the Throw Spear bake did. | Proven to finish a game, but compaction drops details, RoMaker can't see or steer it, and a usage limit stalls it. |
| C. Keep the Director's phases, one general agent per phase | Smallest change. | Keeps the phase-by-role shape (map, systems, UI …) that produced the weakest results; phases are too big to prove with pictures. |

**How the agent reaches RoMaker's tools** (memory, catalog, insert, snapshot, upload, compare log)

| | How | Trade-off |
|---|---|---|
| A. **RoMaker MCP server** (chosen) | A small stdio MCP server (`electron/romakerMcp.cjs`) that RoMaker adds to every session's MCP config. It forwards each call to the RoMaker main process over `127.0.0.1` with a per-run token. | Typed tools that work without a shell; secrets, the Studio link and the library index stay inside the app; the same tools serve chats and nights. One more process per session. |
| B. Shell scripts the agent runs | `node tools/snap.cjs …` | Needs the shell tool, untyped, and scripts would need the secret store. |

**How Studio becomes visible for pictures**

| | How | Trade-off |
|---|---|---|
| A. **Studio in front for the night** (chosen, to prove in the first spike) | Pre-flight brings Studio's window to the front (Win32, never a mouse click) and keeps it there while the owner is away; keep-awake stops sleep and the lock screen. RoMaker takes pictures of the Studio window itself (`CopyFromScreen` of its rectangle) and the agent can also use `screen_capture`. | Simple, uses Studio's own renderer. Fails if the screen locks or Studio is covered, so pre-flight tests a picture and the runner re-tests before each step. |
| B. Restore without focus (today's `studioWindow.cjs`) | | Throw Spear proved Studio still doesn't draw in the background. |
| C. Render elsewhere (Blender, a second client) | | Doesn't show the real game UI or lighting. |

**How a library model gets into Studio** (spike decides; both stay possible)

- Pack items (`.rbxm/.rbxl`): RoMaker already parses them (`library/.romaker/index`). Path 1: write the item to a
  temporary `.rbxmx` and load it with `InsertService:LoadLocalAsset` through the Studio MCP. Path 2: rebuild it in
  Studio from the parsed properties, MeshParts via `InsertService:CreateMeshPartAsync(meshId, …)` (plugin security).
- `.glb/.fbx`: upload the mesh (goal 7), then the same as path 2.

## The design, piece by piece (how it fits today's code)

Today's code, in short (file:line from a code map on 2026-12-03):

- **Chats.** Each chat is one long-lived `claude` process (`agent.cjs:629-644`), fed over stream-json. The system
  prompt is fixed when the process starts; `--resume` is used only on restart (`:613`). The game context is just
  `game.json` name, genre, pitch and brief (`:559-565`).
- **The Director.** It runs 9 fixed phases by role (`pipeline.cjs:9-19`) in `pipelineRunner.cjs`, with budget, stop,
  checkpoints, `savePlace` (local `.rbxl` only), Studio restore and minimize around visual phases, and a
  screenshot per phase for the report only (`:351-364`). Nothing compares pictures with references.
- **Libraries and keys.** `library.cjs` already splits packs into items (`library/.romaker/index`). Uploads don't
  exist: `robloxAssets.cjs` only downloads, and `opencloud.cjs` only publishes places. The Open Cloud key is the
  secret `openCloudKey`.
- **Doctor.** It checks Studio, the place, Eclipse, Moon, R6, Blender, claude, node, disk and the key. No code
  looks for Python.

### Piece 1: Eyes
- **Spike first (S1):** with Studio brought to the front by RoMaker (Win32 restore + foreground, no mouse), and the
  PC idle with the screen unlocked and the monitor possibly off, does Studio keep drawing? Does a capture of its
  window rectangle give fresh frames, and does `screen_capture` stop timing out? Test it with the camera moved
  between two pictures. If foreground can't be taken from a background process, the fallback is minimize then
  restore, or a pre-flight instruction to the owner: "leave Studio in front".
- `electron/studioShot.cjs`: `front()` brings Studio to the front. `shot(gameId, name)` captures the Studio window
  to `games/<id>/shots/<name>.png` and returns `{path, width, height, blank, sameAsLast}`.
- RoMaker MCP tools:
  - `studio_snapshot(name)` → a path the agent then Reads;
  - `references_for(part)` → the reference files and match level for that part of the game (until piece 3, all
    images in `games/<id>/references/` plus `library/references/<game>/`, untagged);
  - `compare_log({step, shot, references, score, differences, fixed})` → appends to `games/<id>/compare.jsonl`.
- Agent rule (night and build chats): after every visible change, a snapshot, read it next to its references,
  score 1–10, fix anything under 8, log the comparison.
- The runner uses `studioShot` instead of `screen_capture` for report pictures, and the front mode during nights.

### Piece 2: Memory
- **File.** `games/<id>/memory.md` has two sections: `## Owner said` and `## Agent's calls (check these)`. Each line
  is `- YYYY-MM-DD: <one sentence>`, with the owner's Czech words in quotes when they matter.
  `electron/memory.cjs` provides `read`, `add`, `update`, `remove` and `version` (mtime).
- **How it's written.** Any agent, in any mode (brainstorm has no Edit tool), ends a reply with a fenced
  "remember" block: one line per item, each starting with `owner:` or `call:`. RoMaker appends them and the chat
  shows "Remembered: …". This is the same pattern as the existing "brief" block.
- **How it's read.** `systemPrompt()` adds the memory, capped at about 8,000 characters (newest kept; beyond the
  cap the agent is told to Read the file), plus the rules:
  - write down every new owner instruction or decision right away;
  - the newest owner line wins over plans, role pages and taste;
  - in a chat, ask when unsure; at night, decide and write it as a `call:`.
- **Staying fresh.** Each chat records the memory version at spawn. If the file changed from outside the chat
  (the UI or another chat), the next message restarts the process with `--resume`, so the new system prompt
  applies and the conversation is kept.
- **In the app.** A Memory panel on the game: add, edit and delete lines.
- **Seeding.** The Throw Spear memory is seeded once from the owner's notes in `plan-day2.md`, `plan-day3.md` and
  `night-log.md`.

### Piece 3: The brief before leaving, and pre-flight
- **Files.**
  - `games/<id>/spec.md`: the owner's prompt verbatim, the answered questions, and the accepted defaults.
  - `games/<id>/references.json`: `[{file, part, match: "copy"|"style"|"ignore", note}]`, where part is one of
    hud, shop, index, pens, lobby, arena, animal, player-anim, vfx, sound, other. Reference images live in
    `games/<id>/references/`; drag-and-drop adds them there.
- **Spec chat mode `spec`.**
  - It reads the prompt and Reads every reference image.
  - It proposes a part and a match level per image.
  - It lists every open question with a suggested answer in a "questions" JSON block.
  - RoMaker renders that block as a form: accept a suggestion or type an answer.
  - The answers go back, and the chat writes `spec.md` and `references.json` (a "spec" block that RoMaker saves).
- **References screen.** A grid of the images, each with a part picker and copy/style/ignore.
- **Pre-flight.** It extends Doctor with:
  - `studio-draws` (piece 1);
  - `python`;
  - `uploads` (the key is present; piece 6 adds a real permission check);
  - `save-place` (the owner's yes or no, asked once; Team Create or cloud places count when Studio's open placeId
    matches `game.json`);
  - `keep-awake`;
  - R6 and API access (done, or "acknowledged: put it on the morning list").
  - "▶ Start night" stays off until every check is green or acknowledged.
- **Python.** `findPython()` (in `doctor.cjs`, shared) parses `py -0p`, then tries
  `%LOCALAPPDATA%\Programs\Python\Python3*\python.exe`, and never uses the `WindowsApps` alias. RoMaker prepends its
  folder to `PATH` for every `claude` it spawns and names the path in the system prompt.

### Piece 4: One strong night agent
- **Run kind.** A new run kind, `night`, in `pipelineRunner.cjs`. Its steps come from `games/<id>/night-plan.json`
  (not `plan.json`, which the old Director phases still use), written by the spec chat before the owner leaves:
  small steps, each with "done when" and the reference files it must match. It does not use the fixed `PHASES`.
- **Each step.** A fresh `night`-mode process (a new chat per step):
  - tools: build tools, shell, all MCP servers and the RoMaker MCP;
  - effort: high;
  - system prompt: the night rules, the memory, the spec, the reference map, the step, and the last 60 lines of
    `night-log.md`, which the agent keeps.
  - The night rules: never ask; library first; prove the look; move instead of delete; save only as allowed.
- **Done.** The agent ends a step with a "step" JSON block: `{status: "done"|"blocked", shots, scores, notes, morning}`.
  - For a visible step, the runner accepts "done" only if a **separate judge** scores the step's latest snapshot 8 or
    more against each "copy" reference the step lists. The judge is a fresh, cheap process that sees only the
    picture, those references and the step's "done when", never the builder's own story. The builder's
    `compare.jsonl` entries are its working notes.
  - Otherwise it retries, up to 3 attempts. Then it marks the step "needs you", puts it on the morning list, and
    moves on.
- **Reused from today.** Budget, stop, checkpoints, `savePlace` (widened as in piece 3), notifications, and the
  report. The report adds the comparison pairs, the agent's calls and the morning list.
- **The team.** The Director's team panel and role phases leave the default path. The Director screen becomes
  the Night screen. The old phase code stays until the night run is proven, then goes.

### Piece 5: Library first
- **Catalog.** `library/.romaker/catalog.json` is built from the library scan and covers every model, pack items
  included: `{id, title, category, file, ref, kind, parts, meshes, tris, preview, licence: "ok"|"unknown"|"restricted", words}`.
  The licence comes from `library/_licenses`.
- **Tools.** RoMaker MCP gets `find_model(query, limit)` and `insert_model(id, {position, parent})`; the Assets
  screen's "Insert into Studio" button uses the same code.
- **Spike first (S2):** path 1 (`LoadLocalAsset` of a temporary `.rbxmx`) against path 2 (rebuild via
  `CreateMeshPartAsync`), on the Pine Tree from `models/Cartoon Assets/Customizable Cartoon Asset Pack.rbxl`.
- **Rule** for the night, build, crew and model prompts: for props, nature, buildings and anything not
  game-specific, call `find_model` first and use what fits the style. Model in Blender only when nothing fits or
  memory says so (Throw Spear animals: own models). An item with an unknown licence is fine in Studio and goes on
  the morning list.

### Piece 6: Uploads
- **Module.** `electron/opencloudAssets.cjs` uploads with `openCloudKey` through the Open Cloud Assets API
  (multipart create, then poll the operation), for the asset types it supports. The creator id comes from
  Settings.
- **Tool.** RoMaker MCP `upload_asset(path, type, name)` returns the id and writes it to `games/<id>/assets.json`.
- **Spike first (S3):** which types the API takes today (Audio, Decal/Image, Model/FBX, Animation?), what
  permission scopes the key needs, and how to check the key without creating junk assets. Whatever it can't
  upload (possibly animations) stays a morning-list item with exact steps.

### The game screen (built alongside pieces 2–4)
- `src/screens/Game.jsx` has ordinary labelled buttons along the top: **Chat · Spec · References · Memory ·
  Night · Morning**. It shows the latest Studio picture beside the current step while a night runs.
- The sidebar shrinks to Overview, Game, Assets, Settings and Help; everything else moves under "More".

## Order of work

0. Commit the current state (done: `3c6c6e8`).
1. **Memory and Python.** No Studio needed; the Throw Spear night session is using Studio now.
2. **Eyes:** spike S1 as soon as Studio is free, then the snapshot and compare tools (the RoMaker MCP bridge is
   born here).
3. **Brief and pre-flight**, plus the game screen.
4. **Night agent and report.**
5. **Library:** spike S2, then the catalog and insert.
6. **Uploads:** spike S3, then the upload tool.

Ruling: memory goes before eyes (the owner approved eyes first) because Studio is busy, and memory needs no
Studio. If the spike S1 fails, the owner hears it before piece 3, because pre-flight depends on it.

## Left to the builder
- Exact UI layout and styling, within the existing design system (`src/styles.css`).
- The RoMaker MCP transport details (port choice, token passing through the MCP config's env).
- How the "remember", "questions", "spec" and "step" blocks are parsed: reuse the existing "brief" block parsing
  where it fits.
- Caps and retry counts, unless named above.

## Calls made after the builder check (2026-12-03, Claude's calls; the owner can overrule)

1. **New and existing games.** The spec chat works for both. For a game that already has a place with content
   (Throw Spear), it first surveys Studio and the game folder (`memory.md`, any `plan-day*.md`, `MORNING.md`) and
   writes a plan of changes only. Linking a game to the open Studio fills `game.json → placeId` (and `universeId`),
   so pre-flight's "Studio open on this game" works for Team Create places too.
2. **A separate judge passes visible steps.** It doesn't rely on the builder's self-score, because on day 2 the
   builder reported "UI rebuilt 1:1" and the owner called it awful. The judge is a fresh process on a cheaper
   model, roughly one image comparison per visible step.
3. **Parts are per game, and the gate is per step.** The spec chat proposes each game's list of parts, so
   Throw Spear's list isn't a fixed enum. A plan step names the exact reference files it must match, and the
   gate checks only those.
4. **Night permissions.**
   - **Shell:** the night needs it. Pre-flight shows "Shell for the night" as a check the owner switches on;
     nothing overrides the owner's setting silently.
   - **Blocked by tool rules** (`--disallowedTools`), not just the prompt:
     - publishing;
     - `open_cloud_invoke`;
     - Studio `save_place` (unless the owner said yes to saving);
     - credit-spending generators (Blender `generate_*`, Studio `generate_*`), unless the owner allows them in
       pre-flight.
5. **The screen stops drawing mid-night.** Before each visible step the runner tests a picture.
   - If the test fails, it brings Studio to the front again and re-tests.
   - If that still fails, it goes on with steps that need no pictures, queues the visible ones and retries every
     15 minutes.
   - What never got checked by eye goes on the morning list as "not checked by eye". The night never stops for
     this.
6. **The plan is written before the owner leaves.** The spec chat writes `night-plan.json` and shows it in
   pre-flight as a short list. The owner may start without reading it, but sees how the prompt was split.

## Open (ask the owner before piece 6)
- Should uploads go to the owner's own account or to a Roblox group? Assets uploaded to the wrong one won't play
  in the game. This decides the upload target, the key check and a new Settings field.

## The owner's additions (2026-12-03 afternoon) and the new order

The owner added these while piece 2 was being built:

- **Skills and vault, always.** "I have more skills and more in the vault, and it doesn't use any of it; I spent so
  long collecting and training these things and nothing ever comes of it." It is a must-have, and it must look
  and compare against them.
- **The main chat like Claude Code, in our style:**
  - a model picker;
  - it asks questions (with a picture and text under it);
  - it sends pictures as it goes;
  - it watches the game well.
- **The screen stays awake** while a run works, or if it does sleep, the agent can still see the game.
- **Models shown whole.** Treadmills and pull-up bars appear as loose pieces (e.g. `Treadmills/Angler/Angler.glb`,
  `AnglerBelt.glb`, `AnglerFinL.glb` … are one treadmill).
- **Zip upload.** The agent reads every asset inside and writes a description of each.
- **Agents upload everything themselves** (piece 6).
- **Style first.** Library assets that fit the game's style are imported and used; one that doesn't fit at all is
  replaced by our own model.
- **Fixing an existing, half-made game** (already in "Calls" 1).
- Two new files from the owner: `Folk-PullUpBar-Pack.zip` (50 pull-up bars: rbxm, kit `.glb` parts,
  `animdata.json`, `.blend`, Luau sources) and `folk-stud-ui.skill` (a UI house-style skill).

### Why skills and the vault go unused (found 2026-12-03)
- **Advice, not a rule.** The skills are only advice in the prompt (`ALWAYS_SKILLS`, `agent.cjs:24`); nothing
  checks that a skill was opened. In RoMaker's saved chats only 3 of 9 replies opened any skill, and brainstorm
  opened 0 of 4.
- **Brainstorm has no routing table.** Brainstorm, where games and briefs start, doesn't get it at all.
- **The vault is out of reach.** The `vault-*` skills say "read the vault first: `05 UI/00 UI index` … run
  `py -I vault.py`", but agents can't reach the vault folder: `--add-dir` covers only the library, attachments and
  the game. And `py`/`python` looked missing until the Python fix.
- **Plain Claude Code sessions don't see the library skills.** A session opened in the RoMaker folder (like the
  Throw Spear bake) doesn't load RoMaker's 43 library skills as skills; it only sees the user's 70 global ones,
  mostly Unity and other unrelated tools.

### Piece 2b: Skills and vault, always (enforced and visible)
- **The vault, read-only.** Every agent gets `--add-dir "<vault>"` (the vault folder).
  Writes there are blocked by permission rules (`Edit(…vaultmax/**)` and `Write(…vaultmax/**)` disallowed),
  because the vault is read-only. The real Python path makes `vault.py` search work.
- **A skill router.** RoMaker decides the required skills itself: per mode, plus per task from the owner's words
  and the step (UI → `vault-ui`, `roblox-ui-builder`, the game's UI house style such as `folk-stud-ui`; animation
  → `romaker-animator`, `vault-animation`; …, from the existing `ALWAYS_SKILLS` table, made data). The system
  prompt says "Before you start, open with the Skill tool: X, Y".
- **A check.** RoMaker watches the tool calls in the stream.
  - When a turn did building work (Edit, Write, Studio or Blender changes) without opening a required skill,
    RoMaker sends one automatic follow-up: "You didn't open X. Open it now, compare your work with its rules
    and lessons, and fix what differs."
  - At night, a step isn't "done" until its required skills were opened.
- **Visible.** Every reply shows a "Skills used" strip, and a missing required skill shows as a warning chip.
- **The same skills in plain Claude Code.** `RoMaker/.claude/skills/<name>` are directory links to
  `library/skills/<name>`, so a Claude Code session opened in the RoMaker folder loads the same skills.
- **The owner's new skill** `folk-stud-ui` replaces the library copy after its contents are read: it's a
  downloaded file, its scripts are never run, and its Luau is UI code to follow, not a pack to paste.

### New order of work
1. Memory and Python (built; visual check pending).
2. **Skills and vault always** (2b). Import the owner's skill and pull-up pack; show models whole.
3. Eyes (spike S1 when Studio is free).
4. **The main chat like Claude Code**: model picker, question cards (picture + text, choices), live pictures,
   skills strip, memory chips, plan and progress. It becomes the game screen's main view; night runs report into it.
   (2026-12-03: the chat part is built — plan `docs/superpowers/plans/2026-12-03-chat-like-claude-code.md`. Still
   open: the game screen it becomes the main view of, and night runs reporting into it, with pieces 5–6.)
5. The brief before leaving, pre-flight (with "screen stays awake": `powerSaveBlocker` `prevent-display-sleep`
   while a run works), and the existing-game fix mode.
6. The night agent and the report.
7. Library: catalog with an agent-written description of every asset (also for a dropped zip), style-fit rule,
   and insert into Studio (scripts stripped).
8. Uploads by agents (ask the owner: account or group).
