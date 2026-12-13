# Chat focus: a clean head, a reference check, a sample first, batch uploads (design)

Status: proposed 2026-12-04, waiting for the owner's OK.

## Why

The owner, 2026-12-04: "na poslední práci udělal horrible job, idk proč, dal jsem mu vše co potřeboval a stejně to pokazil".
The job was the chat "Build · Throw spear for animals" (11 turns, $224, 2026-12-03 21:22–00:21). What the transcript shows:

1. **A full head.** The chat resumes one Claude session forever (`--resume`). It hit 968K tokens and was compacted once,
   and the last turn ran at ~867K. Into that went 565 KB of skill text, because RoMaker makes the agent re-open the same
   skills every turn (21 skills, 32 loads), plus ~185 images and 768 single upload calls (`open_cloud_invoke`).
2. **No look at the references.** The last turn ("build it from my 20 screenshots") never opened a reference again. Its
   checks were functional ("navigation works"). Its own final screenshots show overlapping animal labels, three empty
   black leaderboards, a flat empty plain around the pit and a thin canyon, and it still reported "done".
3. **Whole worlds before a sample.** Four versions in one evening (v5 → v6 dark → v7 realistic animals → v8), each
   with all 40 animals or the whole world, each rejected afterwards. The brief said "muted colours, no neon green"
   while the references are bright neon green, and the agent never put that conflict to the owner.

The owner picked all four fixes (2026-12-04): clean head, reference check, sample first, batch uploads.

## Goals

- The Chat works with a small, fresh context: under ~300K tokens, each skill loaded once per session.
- Nothing visible is reported as done without a side-by-side with the reference and a Critic score of 8/10 or more.
- Mass production (many models, a whole area, a full UI set) starts only after the owner approved one sample.
- Uploading 50 files is one tool call.

Not goals: new agents, roles or pipeline phases (the owner wants one strong agent); rewriting the skills themselves;
copying another game 1:1 (our own models, names and icons stay, as before).

## Approaches

1. **Fix it inside the one Chat (chosen).** Fresh sessions at turn boundaries, a RoMaker MCP server with two tools
   (compare, upload), and two light gates in `agent.cjs`. Works for quick chats and long jobs alike.
2. Put compare and Critic only into the long-job runner. Rejected: the failed job was an ordinary chat.
3. Shrink the skills first (84 KB `roblox-map-builder`, 79 KB `vault-ui`...). Later: loading each skill once per fresh
   session removes most of the waste without touching the owner's skills.

## Design

### 1. Clean head (`electron/agent.cjs`, new `electron/freshStart.cjs`)
- **Measure.** Each top-level `assistant` event carries `message.usage`; context = input + cache read + cache write.
  Keep it on the chat (`chat.context = { tokens, at }`) and emit `{ kind: "context", tokens }`.
- **Start fresh.** Before RoMaker sends the next message (the owner's, a queued one or a long job's "continue"), if the
  context is over **300K tokens**, it ends the process, clears `chat.sessionId` and sends the message with a handoff
  note on top: you start fresh; read the last 60 lines of the work log, the job file if a job runs, and the plan; here
  are the owner's last 3 messages, your last reply (≤3K chars) and the saved paths of every image the owner attached
  in this chat (Read the ones the task needs). The game memory is already in the system prompt.
  The chat shows one quiet line: "Started fresh (context was 312K) and picked up from the work log."
- **Owner's button.** "Fresh start" in the chat header does the same on demand.
- **Meter.** A small "Context 34%" next to the model picker (of 1M), amber over 30%.
- **Skills once per session.** `chat.sessionSkills` holds the skills opened since the session started; it resets on a
  fresh start and on a compaction (`system`/`compact_boundary`). A turn's required skills are `requiredSkills(...)`
  minus `sessionSkills`, so the follow-up asks only for skills this session has not seen.

### 2. Reference check (new `electron/romakerMcp.cjs`, a stdio MCP server named `romaker`)
- RoMaker adds it to every build chat's MCP config: command = Electron with `ELECTRON_RUN_AS_NODE=1`, env with the
  game folder; `mcp__romaker` joins the allowed tools.
- **`compare_with_reference({ reference, label, screenshot? })`.** `reference` is an image path (or a file name inside
  the game's `references`). Without `screenshot` the tool takes the Studio viewport itself through Studio's MCP
  `screen_capture`. It puts both at the same height (720 px) with captions REFERENCE | NOW (sharp), saves
  `games/<id>/shots/compare/<date-time>-<label>.jpg`, and returns the picture plus its path.
- **Critic.** The prompt says: give the pair's path to the `team-critic` subagent; it answers a score /10 and the
  differences. Under 8: fix and compare again (in a long job: one fix, then note what is left). The final reply shows
  the last pairs as images with their scores.
- **Gate.** When a build turn ends, the game has reference images, the turn changed the place or a model
  (`execute_luau`, `multi_edit`, `insert_asset`, `generate_*`, `execute_blender_code`) and it did not call
  `compare_with_reference`, RoMaker sends one follow-up: "Before you report, compare the result with the references
  (compare_with_reference + team-critic) and show the pairs." Once per owner turn, like the skills follow-up.

### 3. Sample first (prompt in `MODES.build` and `longJob.cjs`)
- Before making 5+ models of one kind, a whole area or world, or a full set of UI windows: build ONE sample, compare it
  with the reference, show the pair and ask (questions block, end with [WAIT]). Make the rest only after the yes.
- When the owner's words and the reference images disagree (e.g. "muted colours" vs bright neon references), list
  each conflict with its image in the first questions block. Never pick one silently.
- In a long job the sample round happens before the job starts, where it already asks.

### 4. Batch uploads (same MCP server)
- **`upload_assets({ files: [{ path, name? }], description? })`.** Type from the extension (.glb .fbx .obj → Model,
  .png .jpg → Decal, .wav .mp3 .ogg → Audio). The creator is the Studio user (`StudioService:GetUserId()`) unless given.
  Each file goes through Studio's `open_cloud_invoke` (POST `/assets/v1/assets` with the file), 4 at a time, and the
  tool polls each operation (1 s, growing to 5 s, at most 3 min). It returns one table name → asset id / error and
  appends it to `games/<id>/upload/uploaded.json`.
- The prompt says: upload with `upload_assets`, never file by file.

## Left to the builder

Exact wording of the notes, where the meter sits, how the compare caption looks, the Studio instance pick when several
are open (the tool takes `studio_id`, default: the only one or the one the chat used last).

## Testing

- Unit (node --test): the fresh-start decision and handoff note, `sessionSkills` subtraction and reset, the side-by-side
  image (two test PNGs → one JPEG of the right size), the upload loop with a fake `open_cloud_invoke` (done, slow, error),
  the gate's "changed visuals without a compare" detection.
- Live: one real chat turn in the app that changes something in Studio, to see the gate, the compare picture and the
  Critic score; one `upload_assets` run with 3 small test files (only with the owner's OK, it creates assets).
