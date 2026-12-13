# Chat focus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Chat works with a fresh, small context, checks every visible result against the references, asks with a sample before mass production, and uploads in one call.

**Architecture:** Pure helpers in two new files (`electron/freshStart.cjs`, `electron/romakerMcp.cjs`) with node tests; `agent.cjs` wires them into the turn cycle (context measure, fresh start, skills once, compare gate); `romakerMcp.cjs` also runs as a stdio MCP server named `romaker` for build chats; the Chat shows a context meter and a Fresh start button.

**Tech Stack:** Node (CommonJS), Electron 45 (`ELECTRON_RUN_AS_NODE`), sharp 0.35 (already installed), React 19, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-chat-focus-design.md`

## Global Constraints

- Fresh start above **300K** context tokens (limit shown as 1M); handoff: last 60 work-log lines, job file, plan, owner's last 3 messages, last reply ≤3K chars, attached image paths.
- Critic pass mark **8/10**; compare pictures at **720 px** height, captions REFERENCE | NOW, saved to `games/<id>/shots/compare/<date-time>-<label>.jpg`.
- Sample first from **5+** models of one kind, a whole area/world, or a full set of UI windows.
- Uploads **4** at a time; poll 1 s growing to 5 s, at most 3 min per file; results appended to `games/<id>/upload/uploaded.json`.
- App UI text in English; the agent replies in the owner's language. Never write into the vault. No new npm downloads (sharp is already in node_modules; declare it in package.json).

## Review Focus

- A chat with no game (no `games/<id>`): compare and upload must still work (save under `data/compare`, `data/uploads`) and the gate must not fire (no references). → Task 3 and 4 tests.
- Studio closed or two Studios open: `compare_with_reference` without `screenshot` returns a clear error / uses `studio_id`; never hangs. → Task 3 test with a fake studio.
- A fresh start while a long job runs: the "continue" message must carry the handoff note too. → Task 2 test.
- `execute_luau` that only reads (no changes) must not trigger the compare gate. → Task 4 test.
- Reference path given as a bare file name that exists in a subfolder of `references` (e.g. `v6_owner_screens/ref6_20.png` or `ref6_20.png`). → Task 3 test.

---

### Task 1: Fresh-start helpers

**Files:** Create `electron/freshStart.cjs`, `electron/freshStart.test.cjs`

**Produces:**
- `FRESH_AT = 300000`, `CONTEXT_LIMIT = 1000000`
- `contextTokens(usage) -> number` (input + cache read + cache write; 0 for missing)
- `shouldStartFresh({ tokens, forced }) -> boolean`
- `remainingSkills(required: string[], sessionSkills: string[]) -> string[]`
- `handoffNote({ tokens, worklog, jobFile, todos, owner, lastReply, images }) -> string` (starts with `[RoMaker: fresh start`)
- `latestJobFile(gameDir) -> string|null` (newest .md in `<gameDir>/jobs`)

- [ ] Tests: `contextTokens({input_tokens:10,cache_read_input_tokens:200,cache_creation_input_tokens:5}) === 215`; `shouldStartFresh({tokens:299999}) === false`, `({tokens:300001}) === true`, `({tokens:0, forced:true}) === true`; `remainingSkills(["a","b"],["b"])` → `["a"]`; handoff note contains the work-log path, "last 60 lines", each owner message, the job file when given, image paths, and cuts lastReply to 3000 chars.
- [ ] Run `node --test electron/freshStart.test.cjs` → fails, implement, passes.

### Task 2: Wire the clean head into `agent.cjs`

**Files:** Modify `electron/agent.cjs` (handle(), sendMessage(), new `startFresh(id)`), `electron/main.cjs` (IPC `agent:fresh`), `electron/preload.cjs` (`agent.fresh`), test in `electron/agentChats.test.cjs` or new `electron/agentFresh.test.cjs`.

**Consumes:** Task 1.

- [ ] `handle`: top-level `assistant` with `message.usage` → `entry.context = contextTokens(usage)`, emit `{ kind: "context", tokens, limit: CONTEXT_LIMIT }`. `system`/`compact_boundary` → `chat.sessionSkills = []`, context = post tokens if given.
- [ ] `result`: `chat.context = { tokens: entry.context, at }`; `chat.sessionSkills` ∪= `skillsOpened(turn blocks)`.
- [ ] `sendMessage`: `required = remainingSkills(required, chat.sessionSkills)`. When `shouldStartFresh({ tokens: chat.context?.tokens, forced: chat.freshNext })` and the process is idle: kill it, `chat.sessionId = null`, `sessionSkills = []`, `context = { tokens: 0 }`, `freshNext = false`, put `handoffNote(...)` first in the content, mark the saved user message `fresh: <old tokens>`, emit `{ kind: "fresh", tokens }`. Required skills are recomputed in full for the new session.
- [ ] `startFresh(id)`: sets `chat.freshNext = true` (idle: also resets the meter at once). IPC `agent:fresh`.
- [ ] Test (fake spawn as in existing agent tests): a chat with `context.tokens = 350000` sends a message → the spawned args lack `--resume`, the first content block starts with `[RoMaker: fresh start`; a chat at 1000 tokens keeps `--resume`; required skills already in `sessionSkills` are not in the turn note.

### Task 3: RoMaker MCP server (`compare_with_reference`, `upload_assets`)

**Files:** Create `electron/romakerMcp.cjs`, `electron/romakerMcp.test.cjs`; modify `electron/mcp.cjs` (`writeSessionConfig(file, enabled, extra = {})`), `electron/agent.cjs` args() (build mode: per-chat MCP file `mcp/build-<chatId>.json` with the `romaker` server; `mcp__romaker` allowed), `package.json` (declare `"sharp": "^0.35.4"`).

**Produces:**
- `sideBySide(refBuf, nowBuf, { height = 720 }) -> Promise<Buffer>` (JPEG, captions REFERENCE | NOW)
- `resolveReference(ref, gameDir) -> string` (absolute path; bare names searched under `references/**`)
- `assetTypeFor(file) -> "Model"|"Decal"|"Audio"` (throws for others)
- `uploadAll({ files, invoke, creator, concurrency = 4, sleep, timeoutMs = 180000 }) -> Promise<{ name, path, assetId, error }[]>` where `invoke(args)` is Studio's `open_cloud_invoke`
- `createServer({ gameDir, dataDir, studio }) -> { handle(msg) }` (JSON-RPC: initialize, tools/list, tools/call); run as `ELECTRON_RUN_AS_NODE=1 electron romakerMcp.cjs` with env `ROMAKER_GAME_DIR`, `ROMAKER_DATA_DIR`.

- [ ] Tests: sideBySide of a 100×50 and a 40×40 PNG → JPEG 720 px high (plus caption band), width = scaled sum; resolveReference finds `ref6_20.png` in `references/v6_owner_screens`; assetTypeFor `.glb` Model, `.png` Decal, `.wav` Audio, `.exe` throws; uploadAll with a fake invoke (POST → operation, 2 polls → `done` with `response.assetId`) returns the id, a failing POST gives `error` and the others still finish, at most 4 POSTs in flight; tools/list names both tools; compare without `screenshot` and with a fake studio returning an image writes the JPEG under `shots/compare`; without a game it writes under `data/compare`.
- [ ] Manual: `node -e` StdioClient against the real script: tools/list works under Electron-as-node.

### Task 4: Compare gate and prompts

**Files:** Modify `electron/skillRouter.cjs` (`changedVisuals(blocks)`, `compareCheck({ blocks, hasRefs })`, `followUpNote(missing, { compare })`), `electron/agent.cjs` (result: one combined follow-up; `hasReferences(gameDir)`; `MODES.build` prompt lines), `electron/longJob.cjs` (`longJobNote`), tests in `electron/skillRouter.test.cjs`.

- [ ] `changedVisuals`: true for `insert_asset`, `generate_*`, `multi_edit`, `execute_blender_code`, and `execute_luau` whose code matches `Instance.new|:Clone(|.Parent =|:Destroy(|.(Color|Size|Position|CFrame|Transparency|Material|Text|Image) =`; false for read-only `execute_luau`.
- [ ] `compareCheck`: `needsCompare = hasRefs && changedVisuals && !called(mcp__romaker__compare_with_reference)`.
- [ ] Result handling: follow-up when skills are missing (owner turn only, as now) or `needsCompare` (any turn that was not itself a compare follow-up: `entry.turn.gate !== "compare"`); one message carrying both asks.
- [ ] Prompt (build + long job): compare with `compare_with_reference` and give the pair to `team-critic`, under 8/10 fix; show the pairs with scores in the reply; sample first (the 5+ rule, [WAIT]); list brief-vs-reference conflicts with images; upload with `upload_assets`, never file by file.
- [ ] Tests: the read-only luau case, the building luau case, no refs → no gate, compare called → no gate; the note text names compare_with_reference and team-critic.

### Task 5: Chat UI

**Files:** Modify `src/lib/api.js` (live.context from `context` events, chat.context on load, `fresh()`), `src/components/Chat.jsx` (meter + button in `composer-meta`, "Started fresh" line on a user message with `fresh`), `src/styles.css`.

- [ ] Meter "Context 34%" (tokens / 1M), amber class over 30%; title shows tokens. Button "Fresh start" (disabled while busy) calls `rm.agent.fresh(chatId)`.
- [ ] A user message with `fresh` shows a quiet line: "Started fresh (context was 312K) and picked up from the work log."
- [ ] `npm run build` passes.

### Task 6: Verify in the real app

- [ ] All tests: `node --test electron/*.test.cjs` (Windows: list the files) → all pass.
- [ ] Start RoMaker (`--exec` script): open the old big chat, check the meter shows ~87%, press Fresh start, confirm the flag; check the MCP config of a build chat contains `romaker`.
- [ ] MCP server live: tools/list; compare with the owner's `ref6_20.png` and the old v8 screenshot (no Studio needed) → picture saved and returned.
- [ ] Upload live test only after the owner's OK (it creates real assets).
