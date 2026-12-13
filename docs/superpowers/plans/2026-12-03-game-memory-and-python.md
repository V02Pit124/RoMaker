# Game memory and Python Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every agent working on a game knows the owner's instructions for that game on every turn and records new ones itself; every agent can use the real Python.

**Architecture:** A plain file per game (`games/<id>/memory.md`) owned by a small module (`electron/memory.cjs`). `agent.cjs` puts it into the system prompt of every game chat (Director phases are chats too), parses ```` ```remember ```` blocks out of finished turns and appends them, and restarts a live chat process with `--resume` when the file changed from outside. A Memory panel in the Games editor shows and edits it. `electron/python.cjs` finds the real Python (never the `WindowsApps` alias); Doctor reports it and every spawned `claude` gets it first on `PATH`.

**Tech Stack:** Node (CommonJS, `node:test`), Electron 45 IPC, React 19.

**Spec:** `docs/superpowers/specs/2026-12-03-romaker-redesign-design.md` (pieces 2 and the Python part of 3).

## Global Constraints
- Memory file: `games/<id>/memory.md`, sections `## Owner said` and `## Agent's calls (check these)`, lines `- YYYY-MM-DD: <one sentence>`, UTF-8.
- Prompt cap: about 8,000 characters of memory; past the cap keep the newest lines and name the file path.
- The newest owner line wins over plans, role pages and taste. In a chat: ask when unsure. At night: decide and record a `call:`.
- Never use `C:\Users\…\AppData\Local\Microsoft\WindowsApps\python*.exe`.
- Tests: `node --test electron/*.test.cjs src/lib/*.test.js` (no `npm test`). Build: `npm run build`.
- No commits per task: the owner said "commit only when asked". Offer one commit when the plan is done.
- `games/throw-spear-for-animals-a6b6ac/memory.md` is already seeded (done before this plan).

## Review Focus
1. A game with no `memory.md` yet: the prompt still carries the rules (so the agent starts recording) and says memory is empty. (Task 1 test `memoryPrompt without a file`.)
2. The same instruction remembered twice, or with different case or spacing: stored once. (Task 1 test `addMemory skips duplicates`.)
3. Czech text with diacritics and quotes survives the round trip unchanged. (Task 1 test `keeps Czech text`.)
4. Windows env has `Path`, not `PATH`: the child must not get two path keys. (Task 3 test `spawnEnv keeps one path key`.)
5. A ```` ```remember ```` block in a chat with no game writes nothing anywhere. (Task 2 test `remember without a game`.)

---

### Task 1: The memory module

**Files:**
- Create: `electron/memory.cjs`
- Test: `electron/memory.test.cjs`

**Interfaces:**
- Produces:
  - `memoryPath(root: string, gameId: string) -> string`
  - `readMemory(root, gameId) -> { owner: Line[], calls: Line[], version: number }`, where `Line = { date: "YYYY-MM-DD", text: string }` and `version` is the file's `mtimeMs` (0 if missing).
  - `addMemory(root, gameId, items: {kind: "owner"|"call", text: string}[], now = new Date()) -> { added: Line[], version: number }`
  - `saveMemory(root, gameId, { owner: Line[], calls: Line[] }) -> { version: number }`
  - `parseRemember(text: string) -> {kind, text}[]`
  - `memoryPrompt(root, gameId, cap = 8000) -> string`
  - `MEMORY_RULES: string`

- [ ] **Step 1: Write the failing tests** (temp dir as root, `games/g1/` created, like `agentChats.test.cjs`)

```js
it("parseRemember reads owner and call lines", () => {
  const t = "Done.\n```remember\nowner: No signs anywhere\ncall: Kept the leaderboards\nPlain line\n```";
  assert.deepEqual(parseRemember(t), [
    { kind: "owner", text: "No signs anywhere" },
    { kind: "call", text: "Kept the leaderboards" },
    { kind: "owner", text: "Plain line" }, // no prefix = owner
  ]);
});
it("addMemory creates the file with both sections", () => {
  const r = addMemory(root, "g1", [{ kind: "owner", text: "R6 only" }], new Date("2026-12-03T10:00:00Z"));
  const md = fs.readFileSync(memoryPath(root, "g1"), "utf8");
  assert.match(md, /## Owner said\n- 2026-12-03: R6 only/);
  assert.match(md, /## Agent's calls \(check these\)/);
  assert.equal(r.added.length, 1);
});
it("addMemory skips duplicates", () => {
  addMemory(root, "g1", [{ kind: "owner", text: "No egg" }]);
  const r = addMemory(root, "g1", [{ kind: "owner", text: "  no EGG " }]);
  assert.equal(r.added.length, 0);
  assert.equal(readMemory(root, "g1").owner.length, 1);
});
it("keeps Czech text", () => {
  addMemory(root, "g1", [{ kind: "owner", text: 'Žádné vajíčko ("to vajicko nepridavej")' }]);
  assert.equal(readMemory(root, "g1").owner[0].text, 'Žádné vajíčko ("to vajicko nepridavej")');
});
it("saveMemory rewrites from lists and readMemory reads them back", () => {
  saveMemory(root, "g1", { owner: [{ date: "2026-12-01", text: "A" }], calls: [{ date: "2026-12-02", text: "B" }] });
  const m = readMemory(root, "g1");
  assert.deepEqual([m.owner, m.calls], [[{ date: "2026-12-01", text: "A" }], [{ date: "2026-12-02", text: "B" }]]);
});
it("memoryPrompt without a file", () => {
  const p = memoryPrompt(root, "g1");
  assert.ok(p.includes(MEMORY_RULES));
  assert.match(p, /empty/i);
});
it("memoryPrompt over the cap keeps the newest lines and names the file", () => {
  const items = Array.from({ length: 400 }, (_, i) => ({ kind: "owner", text: `Rule number ${i} with some words` }));
  addMemory(root, "g1", items);
  const p = memoryPrompt(root, "g1", 2000);
  assert.ok(p.includes("Rule number 399"));
  assert.ok(!p.includes("Rule number 0 "));
  assert.ok(p.includes(memoryPath(root, "g1")));
});
```

- [ ] **Step 2: Run** `node --test electron/memory.test.cjs` — Expected: FAIL (`Cannot find module './memory.cjs'`).

- [ ] **Step 3: Implement `electron/memory.cjs`.** The file layout is the one in Global Constraints, with a `# Memory: <game name>` title (from `game.json`, else the id) and one intro line. Parse lines with `/^- (\d{4}-\d{2}-\d{2}): (.+)$/` under each heading; anything else is ignored. Duplicates compare `text.trim().replace(/\s+/g," ").toLowerCase()` within the same section. Write atomically (`.part` then rename, like `pipelineRunner.cjs:60-70`). `memoryPrompt` = `MEMORY_RULES` + `Memory file: <path>` + the owner lines then the calls, newest first, cut at `cap` characters, or `Memory is empty so far.` `MEMORY_RULES` is exactly:

```
## This game's memory (the owner's instructions; read before anything else)
- These lines are what the owner told us about THIS game. The newest owner line wins over plans, role pages, examples and your own taste.
- The moment the owner gives an instruction, a preference or a decision about this game, record it: end your reply with a block
  ```remember
  owner: <the instruction in one sentence, the owner's own words in quotes when they matter>
  ```
  When you decide something the owner never said, record it as `call: <what you decided and why>` so the owner can check it.
- In a chat, when something isn't covered here or in the brief, ask instead of guessing. In an unattended run, decide, record a call, and carry on.
```

- [ ] **Step 4: Run** `node --test electron/memory.test.cjs` — Expected: PASS (7 tests).

### Task 2: Memory in every game chat

**Files:**
- Modify: `electron/agent.cjs` (`systemPrompt` :160, `args()` :558-581, `ensureProcess` :629-644, `sendMessage` before :715, the `result` handler :836-865)
- Test: `electron/agentChats.test.cjs`

**Interfaces:**
- Consumes: Task 1 `readMemory`, `addMemory`, `parseRemember`, `memoryPrompt`.
- Produces: chat event `{ kind: "remembered", items: Line[] }`; hub option `onMemory(gameId)` (called after RoMaker writes memory, so `main.cjs` can broadcast); exported pure helper `memoryStale(entryVersion: number, currentVersion: number) -> boolean`.

- [ ] **Step 1: Write the failing tests** (in `agentChats.test.cjs`, no process started; `hub.args(chat)` builds the CLI args)

```js
const promptOf = (args) => args[args.indexOf("--append-system-prompt") + 1];
it("a game chat's system prompt carries the game's memory", () => {
  addMemory(root, "shark-1", [{ kind: "owner", text: "Sharks are blue" }]);
  const c = hub.createChat({ mode: "build", gameId: "shark-1" });
  const p = promptOf(hub.args(hub.getChat(c.id)));
  assert.ok(p.includes("Sharks are blue"));
  assert.ok(p.includes("```remember"));
});
it("another game's memory never leaks in", () => {
  addMemory(root, "bees-2", [{ kind: "owner", text: "Bees are pink" }]);
  const c = hub.createChat({ mode: "build", gameId: "shark-1" });
  assert.ok(!promptOf(hub.args(hub.getChat(c.id))).includes("Bees are pink"));
});
it("remember without a game", () => {
  const c = hub.createChat({ mode: "brainstorm" });
  hub.applyRemember(hub.getChat(c.id), "```remember\nowner: Nothing\n```");
  assert.ok(!fs.readdirSync(path.join(root, "games")).some((g) => fs.existsSync(path.join(root, "games", g, "memory.md"))));
});
it("applyRemember appends and reports what it added", () => {
  const c = hub.createChat({ mode: "build", gameId: "shark-1" });
  const added = hub.applyRemember(hub.getChat(c.id), "ok\n```remember\nowner: No egg\n```");
  assert.equal(added.length, 1);
  assert.equal(readMemory(root, "shark-1").owner[0].text, "No egg");
});
it("memoryStale", () => {
  assert.equal(memoryStale(100, 100), false);
  assert.equal(memoryStale(100, 250), true);
  assert.equal(memoryStale(0, 0), false);
});
```

- [ ] **Step 2: Run** `node --test electron/agentChats.test.cjs` — Expected: FAIL (memory not in the prompt; `applyRemember` and `memoryStale` undefined).

- [ ] **Step 3: Implement in `agent.cjs`:**
  - `systemPrompt(modeName, ctx)` appends `ctx.python` line (Task 3) and `\n\n${ctx.memory}` when present.
  - `args()` sets `ctx.memory = memoryPrompt(this.root, chat.gameId)` only when the chat has a game whose `game.json` was read (same condition as `game`).
  - `ensureProcess` stores `entry.memoryVersion = readMemory(root, gameId).version` for game chats.
  - `sendMessage`: before `ensureProcess`, if a live idle entry has `memoryStale(entry.memoryVersion, current)`, call `restartProcess(id)` (the next spawn uses `--resume`, so the conversation stays).
  - `applyRemember(chat, text) -> Line[]`: no game → `[]`; else `addMemory`, refresh the live entry's `memoryVersion` (its own write must not restart it), call `this.onMemory?.(chat.gameId)` when something was added.
  - In the `result` handler, before saving: `applyRemember` on the turn's joined text blocks; when it added lines, `emit(id, { kind: "remembered", items })`.

- [ ] **Step 4: Run** `node --test electron/agentChats.test.cjs` — Expected: PASS.

### Task 3: Find the real Python; Doctor and PATH

**Files:**
- Create: `electron/python.cjs`
- Test: `electron/python.test.cjs`
- Modify: `electron/doctor.cjs` (ORDER, LABELS, `checkPython`, `runDoctor` "others", `createProbes`), `electron/doctor.test.cjs`, `electron/agent.cjs` (`spawnEnv` :166, `ensureProcess` :634, `args()` ctx)

**Interfaces:**
- Produces:
  - `parsePyList(output: string) -> string[]`
  - `findPythonSync({ execSync?, exists?, env? } = {}) -> { path: string, version: string } | null` (cached after the first call unless options are passed)
  - `checkPython(found: {path, version} | null) -> DoctorResult` (id `python`, label `Python`)
  - `spawnEnv(base = process.env, { pythonDir } = {})`

- [ ] **Step 1: Write the failing tests**

```js
// python.test.cjs
const OUT = " -V:3.13 *        C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe\n" +
  " -V:3.12          C:\\Users\\me\\AppData\\Local\\Microsoft\\WindowsApps\\python.exe\n" +
  " -V:Astral/CPython3.12.15 C:\\uv\\python\\cpython-3.12.15-windows-x86_64-none\\python.exe\n";
it("parsePyList puts the default first and drops the Store alias", () => {
  assert.deepEqual(parsePyList(OUT), [
    "C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe",
    "C:\\uv\\python\\cpython-3.12.15-windows-x86_64-none\\python.exe",
  ]);
});
it("findPythonSync uses py -0p and checks the file exists", () => {
  const r = findPythonSync({ execSync: () => OUT, exists: (p) => p.includes("Python313"), env: {} });
  assert.equal(r.path, "C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe");
  assert.equal(r.version, "3.13");
});
it("findPythonSync returns null when only the Store alias exists", () => {
  assert.equal(findPythonSync({ execSync: () => { throw new Error("no py"); }, exists: () => false, env: { LOCALAPPDATA: "C:\\none" } }), null);
});
// doctor.test.cjs
it("checkPython", () => {
  assert.equal(checkPython({ path: "C:\\py\\python.exe", version: "3.13" }).status, "pass");
  const miss = checkPython(null);
  assert.equal(miss.status, "warn");
  assert.match(miss.detail, /Microsoft Store/);
});
// agentChats.test.cjs
it("spawnEnv keeps one path key", () => {
  const env = spawnEnv({ Path: "C:\\x" }, { pythonDir: "C:\\py" });
  assert.equal(env.Path, "C:\\py;C:\\x");
  assert.equal(Object.keys(env).filter((k) => k.toLowerCase() === "path").length, 1);
});
```

- [ ] **Step 2: Run** `node --test electron/python.test.cjs electron/doctor.test.cjs electron/agentChats.test.cjs` — Expected: FAIL (module missing; `checkPython` undefined; no path change).

- [ ] **Step 3: Implement.**
  - `parsePyList`: path = text after the version token on each line. The line with `*` goes first. Drop any path containing `\WindowsApps\`.
  - `findPythonSync`: `py -0p` first (5 s timeout, `windowsHide`), then the newest `%LOCALAPPDATA%\Programs\Python\Python3*\python.exe`. Version is `3.13` from the `-V:` token or the folder name.
  - `checkPython`:
    - found → pass, `Python 3.13 at <path>`;
    - missing → warn, detail `Python wasn't found. The "python" command may only open the Microsoft Store.`, fix `Install Python from python.org (tick "Add python.exe to PATH"), then run the Doctor again.`
  - `ensureProcess` passes `{ pythonDir: path.dirname(found.path) }`.
  - `args()` sets `ctx.python = found?.path`. The prompt line is `- Python is installed at <path>; call it by that full path (the bare "python" command may open the Microsoft Store).`

- [ ] **Step 4: Run** the full suite `node --test electron/*.test.cjs src/lib/*.test.js` — Expected: all pass. (If a Doctor test pins `ORDER` or the result count, update it to include `python`.)

### Task 4: Memory in the app (IPC, Games editor panel, chat chip)

**Files:**
- Modify: `electron/main.cjs` (next to `games:*` IPC :604-642; pass `onMemory` when creating the AgentHub), `electron/preload.cjs`, `src/lib/api.js`
- Create: `src/lib/memory.js`, `src/lib/memory.test.js`, `src/components/MemoryPanel.jsx`
- Modify: `src/screens/Games.jsx` (Editor drawer, under the Brief field :111), `src/components/ChatTurn.jsx` (render remember blocks as a chip)

**Interfaces:**
- Consumes: Task 1 `readMemory`, `saveMemory`; Task 2 `onMemory` and the `remembered` event.
- Produces:
  - IPC `memory:get(gameId) -> {owner, calls, version}` and `memory:save(gameId, {owner, calls}) -> {version}`;
  - event `memory:changed(gameId)`;
  - preload `window.romaker.memory.{get, save, onChanged}`;
  - renderer helpers `parseRemember(text)` and `stripRemember(text)` in `src/lib/memory.js`.

- [ ] **Step 1: Write the failing test** (`src/lib/memory.test.js`, `node:test`, same cases as Task 1's `parseRemember`, plus:)

```js
it("stripRemember removes the block and keeps the rest", () => {
  assert.equal(stripRemember("Hi\n```remember\nowner: X\n```\nBye").trim(), "Hi\n\nBye");
});
```

- [ ] **Step 2: Run** `node --test src/lib/memory.test.js` — Expected: FAIL (module missing).

- [ ] **Step 3: Implement.**
  - **`src/lib/memory.js`:** ESM, the same parsing rules as `memory.cjs`.
  - **IPC:** `memory:get` and `memory:save`, with `isGameId` checks as the other game IPCs do.
  - **Broadcast:** `memory:save` and the hub's `onMemory` both broadcast `memory:changed`.
  - **`MemoryPanel` (`{ gameId }`):**
    - two lists, "Owner said" and "Agent's calls (check these)";
    - each line is an editable input with a delete button;
    - an "Add a line" input per list;
    - a **Save memory** button;
    - it reloads on `memory:changed`.
    - Use the drawer's existing field styles.
  - **`ChatTurn`:** text blocks go through `stripRemember` before Markdown; the parsed items render under the reply as a quiet chip `Remembered: <text>` (one per item).

- [ ] **Step 4: Run** the full suite and `npm run build` — Expected: all tests pass, build OK.

- [ ] **Step 5: Look at it:**
  - Run the app (`npm start`).
  - Open Games › Throw Spear: the Memory panel shows the seeded lines.
  - Edit one line and save, then check that `memory.md` changed.
  - In a Build chat for that game, say "Remember: shop on the left". The reply should end with a chip "Remembered: …" and the line should appear in the panel.

### Task 5: Hand-off

- [ ] Update `docs/roadmap.md` (Seznam 1) with "Game memory" and "Python found" as done, linking the spec.
- [ ] Offer the owner one commit of this plan's files.
