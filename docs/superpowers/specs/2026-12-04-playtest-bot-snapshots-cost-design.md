# Playtest bot, Studio snapshots and the cost display: design

Date: 2026-12-04. Status: waiting for the owner's yes.

## Why

The last long job (Spear for animals) reported "done" on a game that the owner found broken. It cost about $224, and nobody could go back to the state before the bad changes. Out of a list of 20 gaps, the owner picked three, and answered the questions on 2026-12-04:

1. **Playtest:** a test bot per game.
2. **Undo:** a snapshot file on disk.
3. **Spend:** a warning only, with no default limit ("nemám limit").

## Goals

- "Done" means the core loop really works in Play, not only that the console is clean.
- Before a big change there is a copy on disk that one click brings back.
- The owner always sees what the current task costs, and gets a warning only if they set a limit.

## Non-goals

- No hard stop for money, and no default cap.
- No saving or publishing of the place itself. Saving still needs the owner's yes.
- No general QA framework. The bot only tests the one game it belongs to.

## Approaches

The owner picked one option for each part (multiple choice, 2026-12-04).

**Playtest.** Options:
- A test bot per game (picked). It catches a broken loop even when the console shows no errors.
- Extending the current 8-second playtest. It misses a broken loop that raises no error.
- An owner-written checklist. It is slow and depends on the agent.

**Snapshot.** Options:
- A `.rbxm` file on disk (picked). Nothing is added to the game, and the copy survives closing Studio.
- A copy in ServerStorage. The game grows, and the copy is lost without a save.
- A `save_place` copy. That is a save, which needs the owner's yes every time.

**Spend.** Options:
- A warning only (picked).
- Pause and ask.
- A hard stop.

## Design

### 1. Playtest bot

**The bot file.** Each game gets `games/<id>/test/bot.luau`.
- The Chat agent writes it from the game's brief and core loop, and updates it whenever the loop changes. This rule goes in the Chat prompt.
- The bot runs inside Play as a server script, using a fake action of the player or the remotes the game's own client uses.
- It does the loop: buy, train, throw, collect, and so on.
- It returns JSON: `{ steps: [{ name, ok, detail }], stats: { before, after } }`. Each step checks that something real changed, such as money going up or the pet count going up.

**The new tool.** RoMaker gets a romaker MCP tool, `run_playtest_bot`:
1. Start Play with `start_stop_play`.
2. Wait until the server and client have loaded. This uses the existing `CLIENT_LOADED_LUAU` poll from bake.cjs.
3. Run `bot.luau` with `execute_luau` (datamodel_type "Server").
4. Take a screenshot and read the console.
5. Stop Play.
6. Save the result to `games/<id>/playtests/<time>-bot.json`, where the Playtests page shows it.

**The gate.** It works like the compare gate: a build turn in a game that has `test/bot.luau` must not report finished work without a passing `run_playtest_bot` after its last change.
- A long job runs the bot after every step that touches scripts or the world.
- A failed step is sent back once with the failing steps.
- A game without a bot gets one follow-up asking the agent to write it. This happens the first time the game's loop exists, so a new game is not blocked.

### 2. Snapshots on disk

**Taking a snapshot.** A romaker MCP tool, `snapshot_place({ label, containers? })`:
- It serializes the chosen top-level containers. The default set is Workspace, ReplicatedStorage, ServerScriptService, ServerStorage, StarterGui, StarterPlayer and Lighting.
- It uses `SerializationService:SerializeInstancesAsync` in Edit mode. This is the route the vault recipe already uses for KeyframeSequences.
- It writes `games/<id>/snapshots/<time>-<label>/<Container>.rbxm` plus `meta.json`, which records the label, the chat, the size and the Studio place.
- Large buffers come back in base64 chunks.

**Restoring.** `restore_snapshot({ id })`, and a **Restore** button on the game's page.
- Restoring replaces those containers in the open place with the saved ones (`DeserializeInstancesAsync`).
- It first takes a snapshot named "before restore", so a restore can be undone too.
- Restoring deletes Studio content, so the agent asks the owner first. The owner's own button click counts as the yes.

**When a snapshot is taken:**
- RoMaker takes one automatically before every long job.
- The prompt tells the agent to take one before deleting or rebuilding big parts.
- The last 20 snapshots per game are kept. Older ones are listed for deletion, and RoMaker asks before deleting them.

### 3. What a task costs

- Under the message box, next to the context meter, the chat shows **"This task $X"**. This covers the owner's message plus its follow-ups and long-job turns. The chat's running total stays next to it.
- `chat.taskCost` resets on every non-auto owner message.
- Settings › Claude gets an optional field, "Warn me when one task costs more than $…". It is empty by default.
- When the task cost crosses the warning, the chat shows one amber note and sends one notification (`notify.cjs`). Work continues.

## Risks and calls left to the builder

- **Serialized size.** A big Workspace may be several MB in base64 through the MCP transcript. The first build must measure a real place (Spear for animals). If one container is above about 10 MB, RoMaker snapshots its children one by one.
- **Restoring large buffers.** Restore needs the bytes back in Studio. The likely route is chunks sent as `buffer.fromstring` in several `execute_luau` calls, and the builder must verify the code-size limit.
- **Remotes without a player.** The bot cannot fire remotes as a real player. Where a game's server code needs a player, the bot uses the test player that Play mode creates.

## Testing

- **Node tests** cover the gate, the snapshot file layout and meta, chunk joining, the 20-snapshot rule, the task cost reset and the warning firing once.
- **Live checks with the owner's Studio:**
  - a snapshot and a restore on a copy of Spear for animals;
  - the bot written for it, run once.
