# Games as Projects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every game is a project. The menu has a game switcher; the active game's chats, animations and playtests are stored in `games/<id>/` and shown on every page; each game has a name and an icon.

**Architecture:**
- Pure path helpers in `electron/gamePaths.cjs` are shared by the store, the AgentHub and the animations module.
- The main process owns the active game (in settings) and broadcasts changes.
- The renderer reads it through one shared store (`src/lib/games.js`). `App.jsx` remounts the page when the active game changes, so each page simply loads data for `activeId`.

**Tech Stack:** Electron (CommonJS main), React 19 + motion, lucide-react, node:test.

**Spec:** `docs/superpowers/specs/2026-12-01-game-projects-design.md` (read it first; this plan does not repeat its behaviour descriptions).

## Global Constraints

- Not a git repo: there are no commit steps. Verify with tests, `npm run build` and screenshot runs instead.
- Game ids match `^[a-z0-9-]+$` (case-insensitive). Anything else is rejected before a path is built.
- **"No game" keeps today's places:**
  - `data/chats`
  - `library/animations/RoMaker`
  - `data/playtests.jsonl`
  - `data/playtests/`
  - `library/.romaker/sheets`
- **Never delete game data.** Removing a game moves `games/<id>` to `games/.removed/<id>-<yyyymmdd-hhmm>`.
- **Files other sessions may be editing:**
  - `electron/agent.cjs`, `electron/main.cjs`, `electron/preload.cjs`
  - `src/components/ChatShell.jsx`, `src/components/Chat.jsx`, `src/screens/Brainstorm.jsx`
  - `src/styles.css`
  
  Make only small targeted Edit calls in these files, re-reading the region right before each edit. Never rewrite them whole. New styles go in `src/components/games.css`.
- **Never touch:** `<projects>\RoAutomation`, `%APPDATA%\RoMaker\secrets.json`, the vault.
- **UI text:** English, sentence case. Replies to the owner are in Czech.

## Review Focus

1. A running chat moved to another game keeps resuming its Claude session (kept `workDir`), and later saves land in the new folder. Test in Task 3.
2. `activeGameId` naming a removed or missing game falls back to "No game" in the main process and in the renderer. Tests in Tasks 2 and 6.
3. An uploaded icon of any size or aspect becomes the centre square at 256×256, and an unreadable file gives a clear error. Test of `squareCrop` in Task 1.
4. Two games each with an "Idle" clip get separate frame sheets. Test in Task 1.
5. Moving a clip into a game that already has one of the same name gets the " 2" suffix and brings its chat along. Test in Task 4.

---

### Task 1: Path helpers

**Files:**
- Create: `electron/gamePaths.cjs`
- Test: `electron/gamePaths.test.cjs`

**Interfaces:**
- Produces (all pure; `root` is the RoMaker folder, `libraryRoot` is `root/library`):
  - `isGameId(id: string): boolean`
  - `gameDir(root, id): string`. Throws `Error("Bad game id")`.
  - `gameOfRel(rel: string): string | null`. Returns the id for `games/<id>/…`, otherwise null.
  - `resolveAnim({ root, libraryRoot, rel }): string`. The full path, for a writable clip only.
    - It accepts only `animations/**/*.{anim.json,rbxmx}` or `games/<id>/animations/*.{anim.json,rbxmx}`.
    - It throws on `..`, backslashes, absolute paths or any other shape.
  - `refPath({ root, libraryRoot, rel }): string`. Joins `games/…` rels onto `root` and every other rel onto `libraryRoot`. Uses the same `..` and absolute-path rejection.
  - `sheetPath({ root, libraryRoot, rel }): string`.
    - For game clips: `games/<id>/animations/.sheets/<name>.png`.
    - Otherwise: `library/.romaker/sheets/<name>.png`.
    - `<name>` is the basename without `.anim.json`, with `[^a-z0-9 _.-]` replaced by `_`, at most 80 characters.
  - `squareCrop(w, h): { x, y, width, height }`. The centred square, side `min(w,h)`, integer offsets.
  - `removedName(id, date: Date): string`. Returns `<id>-<yyyymmdd-hhmm>`.

- [ ] **Step 1: Write the failing tests** with `node:test` and `assert`:
  - `resolveAnim accepts library and game clips`:
    - `rel "animations/RoMaker/Punch Combo.anim.json"` → `path.join(libraryRoot, "animations","RoMaker","Punch Combo.anim.json")`
    - `rel "games/anime-arena-59760f/animations/Idle.anim.json"` → `path.join(root,"games","anime-arena-59760f","animations","Idle.anim.json")`
  - `resolveAnim rejects other shapes`: each of these throws:
    - `"games/x/../../data/a.anim.json"`
    - `"games/Bad Id/animations/a.anim.json"`
    - `"games/x/chats/a.anim.json"`
    - `"animations/../skills/a.anim.json"`
    - `"C:/a.anim.json"`
    - `"animations/a.txt"`
  - `sheetPath separates games`:
    - `sheetPath(games/a/animations/Idle.anim.json) !== sheetPath(games/b/animations/Idle.anim.json)`
    - the library clip maps to `path.join(libraryRoot,".romaker","sheets","Punch Combo.png")`
  - `squareCrop centres`:
    - `squareCrop(400,200)` → `{x:100,y:0,width:200,height:200}`
    - `squareCrop(301,500)` → `{x:0,y:99,width:301,height:301}`
  - `gameOfRel`:
    - `"games/a-1/animations/x.anim.json"` → `"a-1"`
    - `"animations/x.anim.json"` → `null`
  - `removedName`: for `new Date(2026,11,1,9,5)` it returns `"x-20261201-0905"`.
- [ ] **Step 2: Run** `node --test electron/gamePaths.test.cjs`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `electron/gamePaths.cjs`. Split `rel` on `/` and check each segment, rather than relying on `path.resolve`.
- [ ] **Step 4: Run** the same command. Expected: all pass.

### Task 2: Store — icons, removal, per-game playtests, active game

**Files:**
- Modify: `electron/store.cjs`
- Modify: `electron/settings.cjs` (DEFAULTS: `activeGameId: null`)
- Test: `electron/store.test.cjs`

**Interfaces:**
- Consumes: `gameDir`, `isGameId`, `removedName` (Task 1).
- Produces on `Store`:
  - `listGames()`. Skips folders that start with `.`.
  - `saveGame(input)`. Unchanged, and passes `icon` through.
  - `setIconImage(id, png: Buffer): game`. Writes `games/<id>/icon.png` and sets `icon = { kind: "image", v: Date.now() }`.
  - `removeGame(id): { movedTo }`. Moves the folder to `games/.removed/removedName(id, new Date())`. Replaces `deleteGame`; keep `deleteGame` as an alias calling it.
  - `hasGame(id): boolean`.
  - `addPlaytest(run)`. Writes to `games/<gameId>/playtests.jsonl` when `run.gameId` names an existing game, else to `data/playtests.jsonl`.
  - `playtests(limit = 100, gameId = null)`.
  - `playtestDir(gameId|null): string`. Either `games/<id>/playtests` or `data/playtests`.
  - `activeGame(settings): string|null`. Returns `settings.get().activeGameId` if `hasGame`, else null.

- [ ] **Step 1: Write failing tests**, using a temp root from `fs.mkdtempSync`:
  - `setIconImage writes icon.png and icon.kind "image"`
  - `removeGame moves the whole folder, listGames no longer lists it, and a file inside chats/ still exists under games/.removed/`
  - `addPlaytest with gameId lands in the game's playtests.jsonl, and playtests(100, id) returns it while playtests(100, null) does not`
  - `activeGame returns null for a missing id`
- [ ] **Step 2: Run** `node --test electron/store.test.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement** in `electron/store.cjs` and add `activeGameId: null` to the settings DEFAULTS.
- [ ] **Step 4: Run** the store and gamePaths tests. Expected: pass.

### Task 3: Chats stored per game (AgentHub)

**Files:**
- Modify: `electron/agent.cjs` (chat storage block, `args()`, `ensureProcess()`, brainstorm and animate prompts)
- Test: `electron/agentChats.test.cjs`

**Interfaces:**
- Consumes: Task 1 helpers.
- Produces on `AgentHub`:
  - `chatFile(id, gameId|null): string`
  - `reindex(): void`. Rebuilds the `id → file` Map by scanning `data/chats` and `games/*/chats`.
  - `listChats(mode?, scope?: { gameId: string|null })`. Without `scope` it returns everything.
  - `getChat(id)`. Reads through the index.
  - `saveChat(chat)`. Writes to `chatFile(chat.id, chat.gameId)` and removes the old file if the index pointed elsewhere.
  - `moveChat(id, gameId|null): chat`. It throws if the target game does not exist.
  - `retargetReference(oldRel, newRel, gameId|null): number`. Rewrites `reference` on animate chats with `oldRel` and moves them; returns the count.
  - `forgetGame(gameId)`. Stops that game's running chats, then calls `reindex()`.
  - `migrate()`. Moves `data/chats/*.json` whose `gameId` names an existing game.
- Behaviour to keep:
  - `createChat` keeps its signature.
  - `ensureProcess` uses `chat.workDir ?? path.join(workDir, chat.gameId || "general")`. On the first spawn it stores that value in `chat.workDir` and saves the chat.
- `args()` changes:
  - The game context is built for every mode.
  - It adds `--add-dir games/<id>` when the chat has a game.
  - `reference: refPath(...)`.
  - New ctx field `sheet: sheetPath(...)` for animate. The animate prompt uses `ctx.sheet` instead of computing it.
  - Brainstorm prompt, when `ctx.game` is set, appends: "\n- Current game: … Keep ideas within this game; a brief block you write updates this game's brief."

- [ ] **Step 1: Write failing tests**. Construct the hub with temp `root`, `dataDir`, `libraryRoot`, `settings: { get: () => ({ ai: {}, mcp: { enabled: {} } }) }`, `library: {}` and `send: () => {}`. Tests:
  - `createChat with gameId writes games/<id>/chats/<chatId>.json`
  - `listChats("brainstorm", { gameId: null }) excludes game chats`
  - `moveChat moves the file and getChat still finds it`
  - `a chat with workDir keeps it after moveChat`: set `workDir` and `sessionId` by hand, move, and check `getChat(id).workDir` is unchanged.
  - `migrate moves a data/chats file whose gameId exists`
  - `retargetReference rewrites reference and moves the chat`
- [ ] **Step 2: Run** `node --test electron/agentChats.test.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement** with small Edit calls. Check that `findClaude()` in the constructor does not spawn anything.
- [ ] **Step 4: Run** the tests. Expected: pass.

### Task 4: Animations per game

**Files:**
- Modify: `electron/animations.cjs`
- Test: `electron/animations.test.cjs`

**Interfaces:**
- Consumes: Task 1 helpers.
- `createAnimations({ library, studio, root })`. New `root` param.
- `list(gameId|null)`:
  - with a game: that game's `kind:"romaker"` clips, plus examples, plus library `kind:"roblox"` files (library `.anim.json` excluded);
  - with no game: today's output.
- `read(rel): string`. Game rels go through `resolveAnim`; every other rel through `library.readText`.
- `write(rel, text)`. Accepts both shapes via `resolveAnim`.
- `sheetPath(rel)`
- `writeSheet(rel, bytes, report)`
- `move(rel, gameId|null): { rel }`. Moves the `.anim.json` and the sibling `.rbxmx` if present, plus the sheet `.png` and `.check.txt`.
- `copy(rel, gameId|null): { rel }`. Copies the `.anim.json` only.
- Target folder for move and copy: `games/<id>/animations`, or `animations/RoMaker` for no game. Name clashes get `" 2"`, `" 3"`, and so on.

- [ ] **Step 1: Write failing tests** with a temp root and a stub `library = { root: libraryRoot, resolve: (r) => path.join(libraryRoot, r), readText: (r) => fs.readFileSync(path.join(libraryRoot, r), "utf8") }`:
  - `write then read a game clip`
  - `list(gameId) includes the game clip and excludes library RoMaker clips`
  - `move library clip into a game that already has "Punch Combo" → "games/<id>/animations/Punch Combo 2.anim.json"; the old file and its sheet are gone, and the new sheet exists`
  - `copy keeps the source`
- [ ] **Step 2: Run** `node --test electron/animations.test.cjs`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the tests. Expected: pass.

### Task 5: Main process and bridge wiring

**Files:**
- Modify: `electron/main.cjs`, `electron/preload.cjs`

**Interfaces:**
- **IPC** (renderer name → main):
  - `games.list()`
  - `games.save(game)`. Broadcasts `games:changed`.
  - `games.remove(id)`. Calls `agents.forgetGame(id)` then `store.removeGame(id)`. If the removed game was active, sets `activeGameId` to null. Broadcasts `games:changed` and `games:active`.
  - `games.setIcon(id, filePath)`. Uses `nativeImage.createFromPath`, `crop(squareCrop(...))`, `resize({ width: 256, height: 256, quality: "best" })` and `toPNG()`, then `store.setIconImage`. Throws `Error("That file is not a picture RoMaker can read.")` when `isEmpty()`. Broadcasts `games:changed`.
  - `games.getActive()` → `store.activeGame(settings)`.
  - `games.setActive(id|null)`. Validates with `hasGame`, saves to settings, broadcasts `games:active {id}`.
  - `games.onChanged(cb)`, `games.onActive(cb)`.
  - `agent.list(mode, scope)`, `agent.move(id, gameId)`.
  - `anim.list(gameId)`, `anim.read(rel)`, `anim.writeSheet(rel, bytes, report)`.
  - `anim.move(rel, gameId)`. Calls `animations.move`, then `agents.retargetReference(old, new, gameId)`.
  - `anim.copy(rel, gameId)`.
  - `playtest.list(gameId)`, `playtest.run({ studioId, seconds, gameId })`. Screenshots go to `store.playtestDir(gameId)`.
- **Protocol:**
  - host `game` serves only `games/<id>/icon.png` for valid ids;
  - host `root` also allows files under `ROOT/games/`.
- **Watch:** `fs.watch(ROOT/games, { recursive: true })` sends `anim:changed { rel: "games/…" }` for `.anim.json` (150 ms per-file debounce, `.sheets` ignored).
- **Start:** call `agents.migrate()` once after the hub is created.

- [ ] **Step 1: Implement** with small edits.
- [ ] **Step 2: Check** with `node -e "require('./electron/preload.cjs')"`. Skip it if it fails only on `electron` being missing; in that case use `node --check electron/main.cjs electron/preload.cjs`. Expected: no syntax errors.
- [ ] **Step 3: Run** all node tests from Tasks 1–4 together with `electron/studioMeshes.test.cjs`. Expected: pass.

### Task 6: Renderer game store and icon component

**Files:**
- Create: `src/lib/games.js`, `src/lib/gameIcons.js`, `src/components/GameIcon.jsx`, `src/components/games.css`
- Test: `src/lib/games.test.js`

**Interfaces:**
- `gameIcons.js` exports:
  - `ICON_COLORS`: 10 entries `{ key, hex }` (violet, indigo, blue, teal, green, lime, amber, orange, red, pink);
  - `ICON_SYMBOLS`: about 30 entries `{ key, Icon }` from lucide (gamepad-2 first);
  - `defaultIcon(id) → { kind:"symbol", color, symbol:"gamepad-2", emoji:null }`, colour chosen by a stable string hash of id;
  - `iconOf(game)`, which returns `game.icon` or `defaultIcon(game.id)`.
- `games.js` exports:
  - `resolveActive(games, id) → string|null`
  - `useGames() → { games, activeId, active, setActive(id|null), refresh(), running: Set<string> }`
  - Implementation: a module-level store with `useSyncExternalStore`. It loads `rm.games.list()` and `rm.games.getActive()` once, then listens to `games:changed`, `games:active` and `agent:event`. `running` is refreshed from `rm.agent.list()`, debounced 300 ms.
- `GameIcon({ game, size = 28 })`:
  - for `game == null`, a neutral "No game" tile (lucide `Layers`);
  - for an image icon, `romaker://game/<id>/icon.png?v=<v>`, falling back to `defaultIcon` on error;
  - for a symbol icon, a rounded tile with the colour gradient and the symbol or emoji.
- `games.css`: switcher, popover, modal, icon picker and GameIcon styles.

- [ ] **Step 1: Write the failing test** `resolveActive returns null for an unknown id and the id for a known one`. Also `defaultIcon is stable for the same id`.
- [ ] **Step 2: Run** `node --test src/lib/games.test.js`. Expected: FAIL.
- [ ] **Step 3: Implement.** Keep the pure functions free of `window`, so node can import them.
- [ ] **Step 4: Run** the test. Expected: pass.

### Task 7: Switcher, new game modal, icon picker

**Files:**
- Create: `src/components/GameSwitcher.jsx`, `src/components/NewGameModal.jsx`, `src/components/IconPicker.jsx`
- Modify: `src/components/Sidebar.jsx` (render `<GameSwitcher onNavigate={onNavigate} />` between `.brand` and `nav`)

**Interfaces:**
- `IconPicker({ game, value, onChange(icon), onUpload(filePath) })`:
  - "Upload picture" calls `rm.dialog.open` with image filters, or takes a file dropped on the preview (`rm.library.pathForFile`).
  - The palette sets `color`, a symbol click sets `symbol` and clears `emoji`, and the emoji input sets `emoji`.
  - When an image is present it shows "Remove picture" (sets a symbol icon).
- `NewGameModal({ onClose, onCreated(game) })`:
  - Fields: name (required, autofocus), IconPicker. Create button.
  - On create: `rm.games.save({ name, status: "idea", icon })`. If a picture was picked, it then calls `rm.games.setIcon(id, path)` and then `setActive(id)`.
- `GameSwitcher({ onNavigate })`:
  - The row shows GameIcon, the name (or "No game") and a chevron.
  - The popover lists the games (GameIcon 22, name, status pill, a running dot when `running.has(id)`), then "No game", a divider, "New game" and "Manage games" (`onNavigate("games")`).
  - Arrow keys, Enter and Esc work; a click outside closes it.

- [ ] **Step 1: Implement.**
- [ ] **Step 2: Run** `npm run build`. Expected: success.

### Task 8: Games page

**Files:**
- Modify: `src/screens/Games.jsx`

**Interfaces:**
- Consumes: `useGames`, `GameIcon`, `IconPicker`.
- Changes:
  - Cards use `<GameIcon size={44}>`. The active card gets the class `is-active` and an "Active" pill.
  - The editor's top section shows the icon and the IconPicker; changes are saved with Save, and an upload calls `rm.games.setIcon` right away.
  - A "Switch to this game" button.
  - Build and Brainstorm call `setActive(game.id)` before navigating.
  - Remove: the confirm text says the game's chats, animations and playtests are kept in `games/.removed/`; it calls `rm.games.remove`.
  - The page refreshes on `games:changed` through `useGames().games`, replacing its own list state.

- [ ] **Step 1: Implement.** **Step 2:** `npm run build`. Expected: success.

### Task 9: Pages follow the active game

**Files:**
- Modify:
  - `src/App.jsx`
  - `src/components/ChatShell.jsx`, `src/components/Chat.jsx`
  - `src/screens/Brainstorm.jsx`, `Build.jsx`, `Animate.jsx`, `Playtests.jsx`, `Publish.jsx`, `Analytics.jsx`, `Overview.jsx`

**Interfaces and changes:**
- **App.jsx:**
  - The page motion key becomes `${page}|${activeId}|${params…}`.
  - The SOLO branch renders `<Animate solo key={activeId || "none"} />`, using `useGames`.
- **ChatShell:**
  - Lists with `rm.agent.list(mode, { gameId })`. The default new chat is `{ mode, gameId }`.
  - Each item gets a "Move to game…" button (lucide `FolderInput`) that opens a small menu of games plus "No game", then calls `rm.agent.move(id, target)` and reloads.
  - New prop `briefLabel(brief) → string`, passed to `Chat`, then to `Blocks`. Default: `Create game “${brief.name}”`.
- **Brainstorm:**
  - `gameId = activeId`.
  - With no game: `onBrief` creates the game, moves the current chat into it (`rm.agent.move`) and calls `setActive(new id)`. The toast reads "Created <name> and moved this chat into it."
  - With a game:
    - `briefLabel` returns `Update ${active.name}'s brief`.
    - `onBrief` confirms if `active.brief` is non-empty ("Replace <name>'s brief with this one?"), then saves `{ id, pitch, genre, brief }`.
    - A checkbox in the confirm dialog "Also rename to <brief.name>" adds `name`. Use a small inline dialog component rather than `window.confirm`.
  - Brainstorm needs the open chat id for the move; ChatShell passes it as the second argument: `onBrief(brief, chatId)`.
- **Build:** remove the Game select and its state; use `activeId`. Chat titles use the active game's name.
- **Animate:**
  - `const { activeId } = useGames()`.
  - `DIR = activeId ? \`games/${activeId}/animations\` : "animations/RoMaker"`.
  - `rm.anim.list(activeId)`, and `readClip` and the `onChange` reload go through `rm.anim.read`.
  - Scene key: `${SCENE}.${activeId || "none"}`.
  - Animate chats are created with `gameId: activeId`.
  - `writeSheet(a.rel, …)`.
  - Each "Your animations" row gets a small "…" button with "Move to game" and "Copy to game" submenus (games plus "No game", the current space disabled), calling `rm.anim.move` or `rm.anim.copy`. After a move, if the clip is open in the scene, replace its `rel`, then `loadFiles()`.
- **Playtests:** `rm.playtest.list(activeId)`, `run({ …, gameId: activeId })`. The heading shows the game's name.
- **Publish:** use `active`. With no game, show the empty state from the spec with a "Switch" button per game.
- **Analytics:** use `active.universeId` when set. Otherwise keep today's picker.
- **Overview:**
  - With an active game, the hero/top card shows `GameIcon` (56), name, status, pitch, and buttons Brainstorm, Build and Animate.
  - Activity is filtered to `entry.gameId === activeId`.
  - With no game, today's dashboard; activity entries without a game are shown there.

- [ ] **Step 1: Implement** page by page, using small edits in the shared files.
- [ ] **Step 2: Run** `npm run build`. Expected: success.

### Task 10: Check it in the app

**Files:**
- Create (scratchpad, not in the repo): `games-e2e.js` exec script.

- [ ] **Step 1: Run the exec script** with `npx electron . --shot=shots/games-switcher.png --page=overview --exec=<script> --delay=25000`. The script:
  1. creates "RoMaker Test Game" with `rm.games.save` and a symbol icon;
  2. calls `setActive`, opens the switcher popover, and returns the popover text;
  3. creates a brainstorm chat (no message sent) and checks that `games/<id>/chats/<chatId>.json` exists via `rm.agent.list("brainstorm", { gameId })`;
  4. writes an animation with `rm.anim.write("games/<id>/animations/Test.anim.json", …)` and checks `rm.anim.list(id)`.
- [ ] **Step 2: Screenshots:** take `shots/games-page.png` (`--page=games`) and `shots/games-animate.png` (`--page=animate`) with the test game active.
- [ ] **Step 3: Clean up:** `rm.games.remove(id)` must move the folder to `games/.removed/`; confirm on disk. Then delete only that test game's folder under `.removed`, and set the active game back to null.
- [ ] **Step 4: Run every test and the build:**
  - `node --test electron/gamePaths.test.cjs electron/store.test.cjs electron/agentChats.test.cjs electron/animations.test.cjs electron/studioMeshes.test.cjs src/lib/games.test.js src/lib/roblox/roblox.test.js src/lib/anim/anim.test.js`
  - `npm run build`
  
  Expected: all pass.
