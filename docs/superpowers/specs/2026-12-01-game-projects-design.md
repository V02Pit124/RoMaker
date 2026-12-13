# Games as projects — design

Date: 2026-12-01. Owner request (Czech): "Split all sessions and the rest into games. When I create a game, everything about it is saved there, so I can work on several projects at once. I want to set its name, a thumbnail icon and so on."

## Intent

RoMaker today keeps every chat in one pile (`data/chats`), every RoMaker animation in one folder (`library/animations/RoMaker`) and every playtest in one log. Only Build can tag a chat with a game. The owner works on several Roblox games in parallel and wants each game to be its own project. Pick a game, and everything made while it is picked belongs to it and is stored with it. Switch, and the app shows the other game's work.

Success means three things.
- With a game picked, Brainstorming, Build, Animate, Playtests, Publish and Analytics show only that game's things, and new things land in it.
- Chats in other games keep running after a switch.
- A game has a name and an icon that are visible wherever the game is shown.

## Owner's decisions (2026-12-01)

| Question | Answer |
|---|---|
| How to switch | **Switcher in the left menu.** Pick a game there; the whole app follows it. |
| What belongs to a game | **Chats** (Brainstorming, Build, Animate), **animations**, and **playtests and shipping** (Playtests, Publish, Analytics). |
| What stays shared | The **asset library** (the owner already said so) and **Reference** (not picked as per-game). |
| Icon | **Upload a picture** and **colour + symbol**. No AI generation, no library picker. |
| Where files live | **In RoMaker**: `games/<id>/` holds everything of that game. |

## Goals, non-goals, anti-goals

Goals:
- One place per game on disk (`games/<id>/`): game.json, icon, chats, animations, playtests.
- An always-visible active game in the menu, switchable in one click; RoMaker remembers it across restarts.
- A "No game" space for general chats and existing work.
- Several games running chats at the same time, with a visible "working" mark per game.

Non-goals:
- Per-game asset library or per-game skills.
- Per-game Reference breakdowns.
- AI-generated icons, or picking an icon from the library.
- Moving Roblox's own analytics history out of `data/analytics` (it is keyed by universe ID, which already belongs to one game).

Anti-goals (failure even if it "works"):
- A chat that cannot be resumed after it was moved to a game. Claude Code finds sessions by working folder.
- A switch that stops or loses a running chat.
- Removing a game destroying its chats or animations without a way back.
- Existing chats, games or animations disappearing after the update.

## Approaches considered

1. **Workspace model (chosen).** There is one active game. Each game gets its own folder: `games/<id>/chats`, `games/<id>/animations` and `games/<id>/playtests.jsonl`. Pages ask for the active game's data. This matches "everything saved there" and the switcher answer.
2. **Tags only.** Keep every file where it is, add `gameId` everywhere and filter. Cheaper, but nothing is "saved in the game", and a game cannot be copied, backed up or removed as one folder. Rejected.
3. **A separate data root per game.** Switching swaps RoMaker's whole data folder. It breaks chats running in other games and the shared library and settings. Rejected.

## Design

### Disk layout

```
games/<id>/game.json            (existing) + new field "icon"
games/<id>/icon.png             uploaded icon, 256×256 PNG (only when icon.kind = "image")
games/<id>/chats/<chatId>.json  this game's chats (same format as data/chats)
games/<id>/animations/*.anim.json  (+ .rbxmx exports)
games/<id>/animations/.sheets/<name>.png + <name>.check.txt   frame sheets for Claude
games/<id>/playtests.jsonl      this game's playtest runs
games/<id>/playtests/<time>.png playtest screenshots
games/.removed/<id>-<yyyymmdd-hhmm>/   a removed game, kept whole (recoverable by hand)
```

"No game" keeps today's places: `data/chats`, `library/animations/RoMaker`, `data/playtests.jsonl`, `data/playtests/`.

### The game's icon

`game.icon` takes one of two shapes:
- `{ kind: "image", v: <mtime ms> }`. The picture is `games/<id>/icon.png`.
- `{ kind: "symbol", color: <palette key>, symbol: <symbol name> | null, emoji: <string> | null }`.

Upload:
- The owner chooses a file (png, jpg, webp, gif) or drops it on the icon box.
- The main process crops it to the centre square, resizes it to 256×256 with Electron `nativeImage`, and writes `icon.png`.
- New IPC: `games:setIcon(id, path)` returns the saved game.
- Served as `romaker://game/<id>/icon.png?v=<v>`. The protocol host `game` serves only `games/<id>/icon.png` for an id that matches `^[a-z0-9-]+$`.

Colour + symbol:
- A palette of 10 colours that match the app's existing tile colours (`c-violet`, `c-amber`, …), plus about 30 lucide symbols that fit games (gamepad, sword, shield, crown, fish, car, rocket, ghost, skull, gem, tree, flame, zap, heart, star, coins, castle, dice and so on).
- An optional emoji field (one character) takes the place of the symbol.

Default for games without an icon: colour picked from a hash of the id, gamepad symbol. This is computed when the icon is drawn and is not written to disk.

One shared component `GameIcon({ game, size })` draws the icon everywhere: menu, switcher list, Games cards, Overview and the Publish/Analytics headers.

### Active game

- Stored in settings as `activeGameId` (string or null). It survives restarts.
- New IPC: `games:setActive(id|null)` saves the value and broadcasts `games:active {id}` to every window, including the solo animator window.
- `games:save`, `games:delete` and `games:setIcon` broadcast `games:changed`.
- Renderer module `src/lib/games.js` is a small shared store, like `src/lib/preload.js`. It exposes:
  - `useGames()` returning `{ games, active, activeId, setActive, refresh, running }`;
  - `running`, a Set of game ids with a chat running, kept current from `agent:event`.
- If the active id points to a game that no longer exists, the active game falls back to null.

### The switcher (left menu)

- **Where:** under the brand, above the nav. A row shows the active game's `GameIcon` (28 px), its name, a status dot and a chevron. With no game picked it reads "No game".
- **What it opens:** a popover with:
  - every game (icon, name, status pill, and a pulsing dot while one of its chats runs), newest first;
  - "No game" (general chats and work);
  - a divider, then **New game** and **Manage games** (which opens the Games page).
- **Keyboard:** arrow keys and Enter work in the list; Esc closes it.
- **New game:** opens a compact modal with the name, an icon (upload or colour + symbol) and Create.
  - The game is created and becomes active right away.
  - Genre, pitch, brief, place file and IDs stay in the Games page editor.

### Chats

The AgentHub (electron/agent.cjs):
- **Where a chat is stored:** `chatPath(chat)` uses `games/<gameId>/chats/` when `gameId` is set, otherwise `data/chats/`.
- **Finding a chat:** an index `id → file` is built at start by scanning both places, and kept up to date on create, move and delete. `getChat(id)` reads through the index.
- **Listing:** `listChats(mode, scope)`. When `scope` is given as `{ gameId }`, it returns only chats whose `(gameId || null)` equals it. Without `scope` it returns every chat (old behaviour).
- **Moving:** `moveChat(id, gameId|null)` moves the file and sets `chat.gameId`. A running chat may be moved; later saves go to the new place.
- **Resuming must keep working.** The working folder becomes `chat.workDir`.
  - It is set on the first send, from today's rule `workspace/<gameId || "general">`, and saved in the chat.
  - It is always reused afterwards, so a chat moved between games still resumes its Claude session.
  - Chats that have a `sessionId` but no `workDir` get today's derived folder, computed from their current `gameId`, on their next send.
- **Game context for Claude:**
  - Today's game context (name, genre, place file, pitch, brief) is built only for Build. It now goes to every mode: brainstorm, build and animate.
  - Brainstorm gets the line "Current game: …" and is told to keep ideas within that game.
  - `--add-dir games/<id>` is added for a chat with a game, so Claude can read and write that game's folder (for example its animations).
- **New IPC:**
  - `agent:list(mode, scope)` (scope is optional; existing callers keep working);
  - `agent:move(id, gameId|null)`.
- **One-time migration on start:** chats in `data/chats` whose `gameId` names an existing game move into that game's `chats/`. All 4 current chats have no game, so they stay in "No game".

Pages:
- **ChatShell** takes the active game (prop `gameId`). It lists with `{ gameId }` and creates new chats with that `gameId`.
  - Each chat in the list gets **Move to game…** (a small menu of games plus "No game").
  - A chat moved out of the current game leaves the list.
- **Brainstorming:** chats belong to the active game. What Claude's brief block does depends on where the chat is (builder's call, made 2026-12-01).
  - **Chat in "No game":** the button reads **Create game**. The game is created, the chat moves into it, and the new game becomes active. The toast says so.
  - **Chat in game X:** the button reads **Update <X>'s brief**.
    - It writes the brief's pitch, genre and body into X's `pitch`, `genre` and `brief` fields.
    - The name changes only if the owner ticks "also rename".
    - It asks before overwriting a non-empty brief.
    - The chat stays in X; it never creates a second game or leaves X silently.
  - The brainstorm prompt for a chat in a game says to refine that game and that a brief block updates that game.
- **Build:** the "Game" select is removed; Build uses the active game. The Studio pill and refresh stay.
- **Reference:** unchanged and shared. Its "Recreate" chats are created with no game.

### Animations

- With a game active, Animate shows that game's animations (`games/<id>/animations`), and new or copied clips are written there.
- The 25 skill examples and the library's Roblox animation packs stay available in every game; they are shared library content.
- "No game" behaves exactly as today (`library/animations/RoMaker`).
- **Paths:**
  - Animation paths (`rel`) become root-qualified. Library ones stay `animations/...`, as today. Game ones are `games/<id>/animations/<name>.anim.json`.
  - One resolver in electron/animations.cjs turns `rel` into a full path and accepts only these two shapes.
  - `write()` keeps its rule (.anim.json or .rbxmx only) for both shapes.
- **New IPC** `anim:read(rel)`. Animate reads clips through it instead of `library.readText`.
- `anim:list(gameId|null)` returns the active game's files (kind `"romaker"`) plus examples and Roblox packs.
- **Watching:** main.cjs also watches `games/` recursively and sends `anim:changed {rel}` for `.anim.json` changes, with the same per-file debounce as the library watcher. `.sheets` files are ignored.
- **Frame sheets:** `animations.sheetPath(rel)` gives `games/<id>/animations/.sheets/<name>.png` for game clips and `library/.romaker/sheets/<name>.png` for library clips.
  - `writeSheet` takes `rel` instead of a bare name.
  - The animate prompt in agent.cjs uses the same function, so Claude reads the right sheet and `.check.txt`.
- **Chats:** animate chats are created with the active game's `gameId`, so they live in the game too. They are still found by `reference === rel`.
- **Scene state:** the saved animator scene (localStorage `romaker.animate.scene`) becomes per game: `romaker.animate.scene.<gameId || "none">`.
- **Solo window:** the animator window follows `games:active` and reloads its file list when the game changes.
- **Move to game… and Copy to game…** on RoMaker clips (builder's call, made 2026-12-01). They work in every space, including "No game", so the 2 existing library clips (for example Punch Combo) can go into a game.
  - New IPC `anim:move(rel, gameId|null)` and `anim:copy(rel, gameId|null)`, using the same resolver.
  - On a name clash in the target, append " 2", " 3", and so on.
  - **Move** also does three things:
    1. moves the clip's `.rbxmx` export and its frame sheet plus `.check.txt` to the target's places;
    2. rewrites the animate chat whose `reference` is the old `rel` (new `reference`, then `moveChat` into the target game), so the clip keeps its chat history;
    3. updates the saved animator scene if it pointed at the old `rel`.
  - **Copy** creates a new file only, with no chat and no sheet; those are made the first time it is opened.
  - The menu goes on each clip in Animate's file list (the open/start menus), listing the games plus "No game".

### Playtests, Publish, Analytics, Overview

- **Playtests:**
  - The page shows and runs playtests of the active game.
  - `playtest:list(gameId|null)` reads `games/<id>/playtests.jsonl` (or `data/playtests.jsonl` for no game).
  - `playtest:run` gets `gameId`; screenshots go to `games/<id>/playtests/`.
  - The `romaker://root` protocol host also allows files under `games/`. Today it allows `data/` only.
- **Publish:** the game select is removed and the page uses the active game. With no game active it shows "Pick a game in the menu to publish it" and the game list, each with a switch button.
- **Analytics:** shows the active game's universe. With no game it keeps today's universe picker.
- **Overview:** stays the dashboard.
  - With a game active, its top card shows that game: icon, name, status, pitch, and quick actions Build, Brainstorm and Animate.
  - The activity feed shows only that game's entries; `activity.jsonl` already has `gameId`.
  - Players and KPIs use the active game where they make sense.

### Games page

- Cards show `GameIcon` (48 px) instead of the generic tile. The active game has a highlighted border and an "Active" pill.
- **Clicking a card** opens the editor as today. The editor gets:
  - an **Icon** section at the top: the current icon, "Upload picture" (also accepts a drop), "Colour and symbol" (palette, symbols, emoji field), and "Remove picture" (back to colour + symbol);
  - a **Switch to this game** button.
- The editor's Build and Brainstorm buttons switch to the game first, then navigate.
- **Remove:**
  - It confirms first, saying the game's chats, animations and playtests are kept in `games/.removed/`.
  - Then it moves the whole folder there and clears the active game if it was this one.
  - It never deletes files.

### Not changed

The asset library, Skills, Reference, Studio link, Settings, the loading screen and the library preloading.

## Left to the builder

- Exact palette values, the symbol list and the popover styling. Follow the existing look: dark glass, violet accent, motion with `EASE`.
- New styles go in their own file (e.g. `src/components/games.css`) imported by the new components, not into `src/styles.css`. Other sessions are editing `styles.css`.
- Whether `GameIcon` falls back to the default symbol when `icon.png` fails to load (recommended).
- Small empty states ("No chats in this game yet").
- Other details for the builder:
  - Removing a game while one of its chats runs: stop that chat first.
  - How widely to scope `--add-dir`: that game's folder only.
  - The Overview card's layout.
  - Which Studio a playtest uses: the same one as today.
  - Activity entries without a game: shown only under "No game".
- Tests:
  - node tests for the store: icon save, removal to `.removed`, playtest log per game;
  - node tests for the animation move and copy: chat reference rewrite, sheet move, name clash;
  - node tests for the AgentHub chat index and move, using temp folders;
  - node tests for the animation path resolver: both shapes accepted, `..` rejected, other folders rejected.

## Constraints

- RoMaker reads the vault only and never writes to it. It never uses anything from `<projects>\RoAutomation` and never reads `secrets.json`.
- Other Claude sessions may be editing `electron/agent.cjs`, `electron/main.cjs`, `electron/preload.cjs`, `src/components/ChatShell.jsx`, `src/screens/Brainstorm.jsx` (voice chat) and `src/styles.css` / `src/screens/Assets.jsx` (asset grid fix) at the same time.
  - Edit those files with small targeted edits, re-reading them right before each edit.
  - Never rewrite them whole.
