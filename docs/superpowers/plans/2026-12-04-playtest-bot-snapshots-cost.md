# Playtest bot, snapshots and task cost Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Chat proves the game loop works with a per-game test bot, keeps snapshots of the place on disk with a Restore, and shows what the current task costs.

**Architecture:**
- The new tools live in the existing romaker MCP server (`electron/romakerMcp.cjs`, which talks to Studio through StudioLink). Their pure parts go in two new modules:
  - `electron/snapshots.cjs`: the file layout, meta, chunks, retention and the Luau builders.
  - `electron/playtestBot.cjs`: the bot result, the playtest record and the Luau wrapper.
- The gate and the task cost sit in `electron/agent.cjs` next to the compare gate (`skillRouter.cjs` gets a `botCheck`).
- The UI adds:
  - "This task $X" beside the context meter.
  - A cost-warning note.
  - A Restore list on the Games page.

**Tech Stack:** Node 22 CommonJS, node:test, Electron 45, React 19, Roblox Studio MCP (`execute_luau`, `start_stop_play`, `screen_capture`, `get_console_output`).

**Spec:** docs/superpowers/specs/2026-12-04-playtest-bot-snapshots-cost-design.md

## Global Constraints

- Never write to the vault. Never touch <projects>\RoAutomation.
- Commit only when the owner asks. List test files explicitly (`node --test <files>`).
- **Spend:** a warning only, with no default limit. The setting is `ai.taskWarnUsd`, empty or 0 means off. The warning shows once per task and never stops work.
- **Snapshots:**
  - They go to `games/<id>/snapshots/<YYYYMMDD-HHMMSS>-<slug>/<Container>.rbxm` plus `meta.json`. Chats without a game use `data/snapshots/`.
  - The default containers are Workspace, ReplicatedStorage, ServerScriptService, ServerStorage, StarterGui, StarterPlayer and Lighting.
  - Keep 20. RoMaker never deletes snapshots by itself; it only lists the extra ones.
- **Restore:**
  - It always takes a "before restore" snapshot first.
  - The agent must ask the owner first, but the owner's own button counts as the yes.
- **Bot:**
  - The file is `games/<id>/test/bot.luau`, run with `execute_luau` datamodel_type "Server" while Play runs.
  - It returns JSON `{ steps: [{ name, ok, detail }], stats: { before, after } }`.
  - The result is appended to the game's `playtests.jsonl`, with `kind: "bot"`.
- **Gate:** it applies to a build-mode turn in a game with `test/bot.luau` that changed scripts or the world without a passing `run_playtest_bot` after the last change. That turn is sent back once.

## Review Focus

- **Studio closed or in Play already:** run_playtest_bot and snapshot_place return a clear error and never leave Play running. → Task 3 test (a fake studio that throws mid-run still gets `is_start:false`).
- **A bot that errors or returns non-JSON:** this is a failed result with the Luau error text, not a crash. → Task 3 test.
- **A huge container:** the serialized base64 comes back in chunks and is joined in order. → Task 2 test (chunk join + size).
- **Restore with a missing container file:** that container is left untouched and reported. → Task 2 test.
- **The task cost across follow-ups and long-job turns:** it resets only on an owner (non-auto) message. → Task 1 test.

---

### Task 1: Task cost and the optional warning

**Files:** Modify `electron/agent.cjs`, `electron/settings.cjs` (no default needed), `electron/main.cjs` (notify on `cost-warning`), `src/lib/api.js`, `src/components/Chat.jsx`, `src/screens/Settings.jsx`. Test: `electron/agentFresh.test.cjs` (new describe "task cost").

**Interfaces:**
- **Produces:**
  - `chat.taskCost: number` (USD), saved on the chat and reset to 0 in `sendMessage` when `!auto`. The `result` handler adds `ev.total_cost_usd` to it.
  - The event `{ kind: "task-cost", cost, warnAt }` after each result.
  - The event `{ kind: "cost-warning", cost, warnAt }` once per task, when `cost >= warnAt > 0`. The flag is `chat.taskWarned`, reset with `taskCost`.

- [ ] **Step 1: Write the tests**

  Test "the task cost adds follow-ups and resets on the owner's next message":
  1. Send "ahoj", then send a result with `total_cost_usd: 1.5`. A skill follow-up result adds 0.5, so `taskCost === 2`.
  2. A new owner message makes `taskCost === 0`.

  Test "warns once when a task passes the owner's warning, never stops": the settings stub returns `ai.taskWarnUsd: 2`. Two results of 1.5 give exactly one `cost-warning` event, and no stop.

- [ ] **Step 2: Run** `node --test electron/agentFresh.test.cjs`. Expected: the 2 new tests fail.
- [ ] **Step 3: Implement** in agent.cjs, the main.cjs listener that calls `notifier.show`, Settings field "Warn me when one task costs more than $", and "This task $X" in `composer-meta` (amber after a warning).
- [ ] **Step 4: Run** the test file and `npm run build`. Expected: all pass, and the build passes.

### Task 2: Snapshot and restore

**Files:**
- Create `electron/snapshots.cjs` and `electron/snapshots.test.cjs`.
- Modify `electron/romakerMcp.cjs` (tools `snapshot_place`, `restore_snapshot`, `list_snapshots`) and `electron/romakerMcp.test.cjs`.

**Interfaces:**
- **Produces** (snapshots.cjs):
  - `DEFAULT_CONTAINERS`
  - `snapshotDir({ gameDir, dataDir, label, now }) -> string`
  - `serializeLuau(container, chunkIndex, chunkSize) -> string`: returns `{ total, chunk }` base64 for one chunk, caching the buffer in `_G.__romakerSnap[container]` on chunk 0.
  - `deserializeLuau(container, chunks)`: built per call as a series of codes. The first call starts the buffer, the next ones append, and the last one swaps the container's children.
  - `joinChunks(chunks: string[]) -> Buffer`
  - `writeSnapshot(dir, { files: { [container]: Buffer }, meta }) -> meta`
  - `listSnapshots(root) -> [{ id, dir, label, at, sizes }]`, newest first.
  - `extraSnapshots(list, keep = 20) -> list`
- **Produces** (MCP tools):
  - `snapshot_place({ label, containers?, studio_id? })`
  - `restore_snapshot({ id, containers?, studio_id? })`
  - `list_snapshots()`

- [ ] **Step 1: Write the tests**
  - joinChunks of 3 base64 parts equals the original bytes.
  - writeSnapshot writes `Workspace.rbxm` and `meta.json` (label, at, sizes).
  - listSnapshots orders the newest first.
  - extraSnapshots of 23 returns the 3 oldest.
  - The server: `snapshot_place` with a fake studio that answers chunk calls writes the files.
  - `restore_snapshot` first creates a "before restore" snapshot, then sends the deserialize calls.
  - A missing container file is reported as skipped.
- [ ] **Step 2: Run** them. Expected: they fail (no module).
- [ ] **Step 3: Implement.** The chunk size is 700 000 base64 characters per call. The Luau uses `game:GetService("SerializationService")`, `:SerializeInstancesAsync(children)`, `buffer.tostring` and base64 through `HttpService`-free encoding: a Luau base64 encoder and decoder in the builder string.
  - The restore clears the container's children (Terrain and Camera stay), then parents the deserialized instances.
- [ ] **Step 4: Run** the tests. Expected: they pass.
- [ ] **Step 5: Live check (Task 6)** on Spear for animals: measure the sizes, take a snapshot, and do a restore round-trip only after the owner's yes.

### Task 3: Playtest bot tool

**Files:**
- Create `electron/playtestBot.cjs` and `electron/playtestBot.test.cjs`.
- Modify `electron/romakerMcp.cjs` (tool `run_playtest_bot`).

**Interfaces:**
- **Produces:**
  - `botFile(gameDir) -> games/<id>/test/bot.luau`
  - `wrapBot(source) -> luau`: pcall around the bot, returns a JSON string, with an error reported as `{ error }`.
  - `parseBotResult(text) -> { ok, steps, stats, error }`: ok is true only when every step is ok and there is at least 1 step.
  - `playtestRecord({ result, console, screenshot, studio, gameId }) -> record` with `kind: "bot"`.
  - The tool `run_playtest_bot({ studio_id?, seconds_to_load? = 60 })`. Its text lists ✓/✗ per step and ends with PASS or FAIL.

- [ ] **Step 1: Write the tests**
  - parseBotResult covers all ok, one failed step, zero steps (FAIL), non-JSON (FAIL with the text) and `{error}`.
  - The tool with a fake studio follows the order start → loaded poll → execute_luau Server → screen_capture → console → stop, and appends a `kind:"bot"` record to `playtests.jsonl`.
  - If execute_luau throws, Play is still stopped.
  - With no bot.luau, the error tells the agent to write `test/bot.luau` first.
- [ ] **Step 2: Run** them. Expected: they fail.
- [ ] **Step 3: Implement.** Reuse `CLIENT_LOADED_LUAU` from bake.cjs. Poll it once a second, up to `seconds_to_load`.
- [ ] **Step 4: Run** them. Expected: they pass.

### Task 4: Bot gate, prompt rules and the Restore list

**Files:**
- Modify `electron/skillRouter.cjs` (+ test), `electron/agent.cjs` (gate, prompt, auto snapshot note in `longJobNote`), `electron/longJob.cjs`, `src/screens/Games.jsx`, `electron/main.cjs` and `electron/preload.cjs` (IPC `snapshots:list` and `snapshots:restore`, which go through StudioLink and the same snapshots.cjs).
- Test: `electron/agentFresh.test.cjs` and `electron/skillRouter.test.cjs`.

**Interfaces:**
- **Produces:** `botCheck({ blocks, hasBot }) -> { ran, passed, needsBot }`.
  - "Changed" means `changedVisuals(blocks)`, or an Edit/Write to a `.luau`/`.lua` file, or `multi_edit`.
  - "Passed" means the last `mcp__romaker__run_playtest_bot` result after the last change contains "PASS".
  - `followUpNote(missing, { compare, bot, waiting })` adds a part naming run_playtest_bot and fixing the failed steps.

- [ ] **Step 1: Write the tests**
  - In a game with `test/bot.luau`, a build turn that changes code without the bot is sent back once, with a note matching /run_playtest_bot/.
  - A turn that ran the bot with PASS after its change is not sent back.
  - A game without a bot is not gated.
- [ ] **Step 2: Run** them. Expected: they fail.
- [ ] **Step 3: Implement** the gate, combined in the same single follow-up as the compare gate (gate tag `"check"`).
  - **Prompt:** write and maintain `test/bot.luau` once the core loop exists; run the bot before reporting; call snapshot_place before deleting or rebuilding big parts; ask before restore_snapshot.
  - **longJobNote:** snapshot_place before the first step.
  - **Games page:** a "Snapshots" list with Restore, using `window.confirm` naming the containers and saying a "before restore" snapshot is made first.
- [ ] **Step 4: Run** all the touched tests and `npm run build`. Expected: they pass.

### Task 5: Verify

- [ ] Run every `electron/*.test.cjs` and `npm run build`.
- [ ] Live with Studio:
  - Run snapshot_place through the romaker server on the open place and report its sizes.
  - Restore only with the owner's yes.
  - Do one run_playtest_bot with a minimal bot.
- [ ] Final whole-branch review by a fresh reviewer, then fixes.
