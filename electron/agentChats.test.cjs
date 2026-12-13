// Tests for chats stored per game (no Claude process is started).
// Run: node --test electron/agentChats.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { AgentHub, memoryStale, spawnEnv } = require("./agent.cjs");
const { addMemory, readMemory } = require("./memory.cjs");

let root;
let hub;
const game = (id) => {
  fs.mkdirSync(path.join(root, "games", id), { recursive: true });
  fs.writeFileSync(path.join(root, "games", id, "game.json"), JSON.stringify({ id, name: id }));
};
const make = () =>
  new AgentHub({
    root,
    libraryRoot: path.join(root, "library"),
    dataDir: path.join(root, "data"),
    settings: { get: () => ({ ai: {}, mcp: { enabled: {} } }) },
    library: {},
    send: () => {},
  });

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-chats-"));
  game("shark-1");
  game("bees-2");
  hub = make();
});

describe("chats per game", () => {
  it("createChat with a game writes into the game's chats folder", () => {
    const c = hub.createChat({ mode: "brainstorm", gameId: "shark-1" });
    assert.ok(fs.existsSync(path.join(root, "games", "shark-1", "chats", `${c.id}.json`)));
    assert.ok(!fs.existsSync(path.join(root, "data", "chats", `${c.id}.json`)));
  });

  it("listChats with a scope shows only that space", () => {
    const a = hub.createChat({ mode: "brainstorm", gameId: "shark-1" });
    const b = hub.createChat({ mode: "brainstorm" });
    assert.deepEqual(hub.listChats("brainstorm", { gameId: null }).map((c) => c.id), [b.id]);
    assert.deepEqual(hub.listChats("brainstorm", { gameId: "shark-1" }).map((c) => c.id), [a.id]);
    assert.equal(hub.listChats("brainstorm").length, 2);
  });

  it("moveChat moves the file and getChat still finds it", () => {
    const c = hub.createChat({ mode: "build" });
    hub.moveChat(c.id, "bees-2");
    assert.ok(!fs.existsSync(path.join(root, "data", "chats", `${c.id}.json`)));
    assert.ok(fs.existsSync(path.join(root, "games", "bees-2", "chats", `${c.id}.json`)));
    assert.equal(hub.getChat(c.id).gameId, "bees-2");
    assert.equal(make().getChat(c.id).gameId, "bees-2");
  });

  it("moveChat refuses a game that does not exist", () => {
    const c = hub.createChat({ mode: "build" });
    assert.throws(() => hub.moveChat(c.id, "nope-9"));
  });

  it("a chat keeps its working folder after a move, so its Claude session still resumes", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const first = hub.prepareWorkDir(hub.getChat(c.id));
    assert.equal(first, path.join(root, "workspace", "shark-1"));
    hub.moveChat(c.id, "bees-2");
    assert.equal(hub.prepareWorkDir(hub.getChat(c.id)), first);
  });

  it("an older chat with a session but no working folder keeps the old one when moved", () => {
    const c = hub.createChat({ mode: "brainstorm" });
    const raw = hub.getChat(c.id);
    raw.sessionId = "abc";
    hub.saveChat(raw);
    hub.moveChat(c.id, "shark-1");
    assert.equal(hub.prepareWorkDir(hub.getChat(c.id)), path.join(root, "workspace", "general"));
  });

  it("migrate moves an old data/chats file whose game exists", () => {
    fs.mkdirSync(path.join(root, "data", "chats"), { recursive: true });
    const old = { id: "11111111-1111-1111-1111-111111111111", mode: "build", gameId: "shark-1", title: "Old", messages: [], updatedAt: 1 };
    const orphan = { ...old, id: "22222222-2222-2222-2222-222222222222", gameId: "gone-3" };
    fs.writeFileSync(path.join(root, "data", "chats", `${old.id}.json`), JSON.stringify(old));
    fs.writeFileSync(path.join(root, "data", "chats", `${orphan.id}.json`), JSON.stringify(orphan));
    const h = make();
    h.migrate();
    assert.ok(fs.existsSync(path.join(root, "games", "shark-1", "chats", `${old.id}.json`)));
    assert.ok(fs.existsSync(path.join(root, "data", "chats", `${orphan.id}.json`)));
    assert.equal(h.getChat(old.id).title, "Old");
  });

  it("retargetReference rewrites an animate chat's clip and moves it", () => {
    const c = hub.createChat({ mode: "animate", reference: "animations/RoMaker/Punch.anim.json" });
    const n = hub.retargetReference("animations/RoMaker/Punch.anim.json", "games/shark-1/animations/Punch.anim.json", "shark-1");
    assert.equal(n, 1);
    const moved = hub.getChat(c.id);
    assert.equal(moved.reference, "games/shark-1/animations/Punch.anim.json");
    assert.equal(moved.gameId, "shark-1");
  });

  it("a chat in a game gets that game in its prompt and access to its folder", () => {
    fs.mkdirSync(path.join(root, "library", "skills"), { recursive: true });
    hub.library = { state: () => ({ skills: {} }) };
    const c = hub.createChat({ mode: "brainstorm", gameId: "shark-1" });
    const a = hub.args(hub.getChat(c.id));
    const prompt = a[a.indexOf("--append-system-prompt") + 1];
    assert.match(prompt, /Current game: shark-1/);
    const dirs = a.flatMap((x, i) => (x === "--add-dir" ? [a[i + 1]] : []));
    assert.ok(dirs.includes(path.join(root, "games", "shark-1")));
  });

  it("an animate chat on a game clip points Claude at the game's file and sheet", () => {
    fs.mkdirSync(path.join(root, "library", "skills"), { recursive: true });
    hub.library = { state: () => ({ skills: {} }) };
    const c = hub.createChat({ mode: "animate", gameId: "shark-1", reference: "games/shark-1/animations/Idle.anim.json" });
    const a = hub.args(hub.getChat(c.id));
    const prompt = a[a.indexOf("--append-system-prompt") + 1];
    assert.ok(prompt.includes(path.join(root, "games", "shark-1", "animations", "Idle.anim.json")));
    assert.ok(prompt.includes(path.join(root, "games", "shark-1", "animations", ".sheets", "Idle.png")));
  });

  it("moving a chat ends its idle Claude process, so the next message starts with the new game", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    let killed = false;
    hub.procs.set(c.id, { proc: { exitCode: null, kill: () => (killed = true) }, busy: false, chatId: c.id });
    hub.moveChat(c.id, "bees-2");
    assert.equal(killed, true);
    assert.equal(hub.procs.has(c.id), false);
  });

  it("moving a chat while Claude answers ends the process after that answer", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    let killed = false;
    const entry = { proc: { exitCode: null, kill: () => (killed = true) }, busy: true, chatId: c.id, turn: { blocks: [] } };
    hub.procs.set(c.id, entry);
    hub.moveChat(c.id, "bees-2");
    assert.equal(killed, false);
    hub.emit = () => {};
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(killed, true);
    assert.equal(hub.procs.has(c.id), false);
    assert.equal(hub.getChat(c.id).gameId, "bees-2");
  });

  it("moving a clip ends the process of its animate chat too", () => {
    const c = hub.createChat({ mode: "animate", reference: "animations/RoMaker/Punch.anim.json" });
    let killed = false;
    hub.procs.set(c.id, { proc: { exitCode: null, kill: () => (killed = true) }, busy: false, chatId: c.id });
    hub.retargetReference("animations/RoMaker/Punch.anim.json", "games/shark-1/animations/Punch.anim.json", "shark-1");
    assert.equal(killed, true);
  });

  it("animation and VFX chats think harder and build chats load installed plugins", () => {
    fs.mkdirSync(path.join(root, "library", "skills"), { recursive: true });
    fs.mkdirSync(path.join(root, "library", "plugins", "vfxmith", ".claude-plugin"), { recursive: true });
    fs.writeFileSync(path.join(root, "library", "plugins", "vfxmith", ".claude-plugin", "plugin.json"), "{}");
    hub.library = { state: () => ({ skills: {} }) };
    const flag = (a, name) => (a.includes(name) ? a[a.indexOf(name) + 1] : null);
    const plugins = (a) => a.flatMap((x, i) => (x === "--plugin-dir" ? [a[i + 1]] : []));
    const animate = hub.args(hub.getChat(hub.createChat({ mode: "animate", reference: "animations/RoMaker/x.anim.json" }).id));
    const build = hub.args(hub.getChat(hub.createChat({ mode: "build" }).id));
    const brainstorm = hub.args(hub.getChat(hub.createChat({ mode: "brainstorm" }).id));
    assert.equal(flag(animate, "--effort"), "xhigh");
    assert.equal(flag(build, "--effort"), "high");
    assert.equal(flag(brainstorm, "--effort"), null);
    assert.ok(plugins(build).includes(path.join(root, "library", "plugins", "vfxmith")));
    assert.ok(!plugins(brainstorm).includes(path.join(root, "library", "plugins", "vfxmith")));
    const prompt = build[build.indexOf("--append-system-prompt") + 1];
    assert.match(prompt, /romaker-animator/);
    assert.match(prompt, /romaker-vfx/);
  });

  it("deleteChat removes a game chat", () => {
    const c = hub.createChat({ mode: "brainstorm", gameId: "shark-1" });
    hub.deleteChat(c.id);
    assert.ok(!fs.existsSync(path.join(root, "games", "shark-1", "chats", `${c.id}.json`)));
    assert.equal(hub.listChats().length, 0);
  });
});

describe("game memory in chats", () => {
  beforeEach(() => {
    fs.mkdirSync(path.join(root, "library", "skills"), { recursive: true });
    hub.library = { state: () => ({ skills: {} }) };
  });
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

  it("a chat without a game gets no memory block", () => {
    const c = hub.createChat({ mode: "brainstorm" });
    assert.ok(!promptOf(hub.args(hub.getChat(c.id))).includes("This game's memory"));
  });

  it("remember without a game", () => {
    const c = hub.createChat({ mode: "brainstorm" });
    assert.deepEqual(hub.applyRemember(hub.getChat(c.id), "```remember\nowner: Nothing\n```"), []);
    assert.ok(!fs.readdirSync(path.join(root, "games")).some((g) => fs.existsSync(path.join(root, "games", g, "memory.md"))));
  });

  it("applyRemember appends and reports what it added", () => {
    let told = null;
    hub.onMemory = (gameId) => (told = gameId);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const added = hub.applyRemember(hub.getChat(c.id), "ok\n```remember\nowner: No egg\n```");
    assert.equal(added.length, 1);
    assert.equal(readMemory(root, "shark-1").owner[0].text, "No egg");
    assert.equal(told, "shark-1");
  });

  it("memoryStale", () => {
    assert.equal(memoryStale(100, 100), false);
    assert.equal(memoryStale(100, 250), true);
    assert.equal(memoryStale(0, 0), false);
    assert.equal(memoryStale(undefined, 0), false);
  });

  it("spawnEnv keeps one path key", () => {
    const env = spawnEnv({ Path: "C:\\x" }, { pythonDir: "C:\\py" });
    assert.equal(env.Path, "C:\\py;C:\\x");
    assert.equal(Object.keys(env).filter((k) => k.toLowerCase() === "path").length, 1);
  });
});

describe("skills in every turn", () => {
  let writes;
  let events;
  const skill = (name) => {
    fs.mkdirSync(path.join(root, "library", "skills", name), { recursive: true });
    fs.writeFileSync(path.join(root, "library", "skills", name, "SKILL.md"), `---\nname: ${name}\n---\n`);
  };
  beforeEach(() => {
    for (const s of ["vaultmax", "vault-ui", "roblox-ui-builder", "folk-stud-ui", "vault-games"]) skill(s);
    hub.library = { state: () => ({ skills: { "roblox-ui-builder": { enabled: false } } }) };
    writes = [];
    events = [];
    hub.events.on("event", (e) => events.push(e));
    // An older CLI without --replay-user-messages, unless a test says otherwise.
    hub.cliFlags = new Set();
  });
  const fakeProc = (chatId) => {
    const entry = { proc: { exitCode: null, kill() {}, stdin: { write: (s) => writes.push(JSON.parse(s)) } }, busy: false, chatId, buffer: "", stderr: "" };
    hub.procs.set(chatId, entry);
    return entry;
  };
  const sentText = (i) => writes[i].message.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
  const reply = (entry, content) => hub.handle(entry, { type: "assistant", message: { content } });
  const finish = (entry, extra = {}) => hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.5, duration_ms: 1000, ...extra });

  it("the owner's message carries the skills RoMaker requires (only installed, switched-on ones)", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    fakeProc(c.id);
    hub.sendMessage(c.id, "Udělej shop menu");
    const t = sentText(0);
    assert.match(t, /open these skills with the Skill tool: vaultmax, vault-ui, folk-stud-ui\./);
    assert.ok(!t.includes("roblox-ui-builder"));
    // The chat shows only what the owner wrote.
    assert.deepEqual(hub.getChat(c.id).messages[0].blocks, [{ type: "text", text: "Udělej shop menu" }]);
  });

  it("a turn that built without a required skill is sent back once, and done comes after the follow-up", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Udělej shop menu");
    reply(entry, [{ type: "tool_use", id: "t1", name: "Skill", input: { skill: "romaker-library:vaultmax" } }, { type: "tool_use", id: "t2", name: "Edit", input: { file_path: "x" } }, { type: "text", text: "Hotovo." }]);
    finish(entry);
    assert.equal(writes.length, 2);
    assert.match(sentText(1), /RoMaker check: you worked without opening vault-ui, folk-stud-ui/);
    assert.ok(!events.some((e) => e.kind === "done"));
    const saved = hub.getChat(c.id).messages;
    assert.deepEqual(saved[1].skills, { required: ["vaultmax", "vault-ui", "folk-stud-ui"], opened: ["vaultmax"], missing: ["vault-ui", "folk-stud-ui"] });
    assert.equal(saved[2].role, "user");
    assert.equal(saved[2].auto, true);
    // The follow-up skips them again: no second follow-up, and the owner's turn ends with both costs.
    reply(entry, [{ type: "tool_use", id: "t3", name: "Edit", input: { file_path: "x" } }]);
    finish(entry, { total_cost_usd: 1 }); // the process's running total: this turn cost 0.5
    assert.equal(writes.length, 2);
    const done = events.filter((e) => e.kind === "done");
    assert.equal(done.length, 1);
    assert.equal(done[0].cost, 1);
    assert.equal(done[0].durationMs, 2000);
  });

  it("a turn that opened every required skill ends normally", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Udělej shop menu");
    reply(entry, ["vaultmax", "vault-ui", "folk-stud-ui"].map((s, i) => ({ type: "tool_use", id: `s${i}`, name: "Skill", input: { skill: s } })).concat([{ type: "tool_use", id: "e", name: "Edit", input: {} }]));
    finish(entry);
    assert.equal(writes.length, 1);
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
    assert.deepEqual(hub.getChat(c.id).messages[1].skills.missing, []);
  });

  it("a stopped turn is never sent back", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Udělej shop menu");
    reply(entry, [{ type: "tool_use", id: "e", name: "Edit", input: {} }]);
    entry.stopping = true;
    finish(entry, { subtype: "error_during_execution", is_error: true });
    assert.equal(writes.length, 1);
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });

  it("every mode's system prompt names the owner's vault as read-only, Brainstorm included", () => {
    const vault = path.join(root, "vault");
    fs.mkdirSync(vault);
    hub.vaultDir = vault;
    const c = hub.createChat({ mode: "brainstorm" });
    const a = hub.args(hub.getChat(c.id));
    const p = a[a.indexOf("--append-system-prompt") + 1];
    assert.ok(p.includes(vault));
    assert.match(p, /read-only/);
    assert.ok(p.includes("romaker-stud-ui"), "Brainstorm gets the skill routing table too");
    assert.equal(a[a.indexOf(vault) - 1], "--add-dir");
    // Writes into the vault are denied through a settings file (a rule with spaces survives there).
    const settings = JSON.parse(fs.readFileSync(a[a.indexOf("--settings") + 1], "utf8"));
    const deny = settings.permissions.deny;
    const rule = `/${vault.replace(/^([A-Za-z]):/, (m, d) => `/${d.toLowerCase()}`).replace(/\\/g, "/")}/**`;
    for (const tool of ["Edit", "Write", "MultiEdit", "NotebookEdit"]) assert.ok(deny.includes(`${tool}(${rule})`), `${tool} ${deny}`);
  });
});

describe("remembering across compaction", () => {
  beforeEach(() => {
    fs.mkdirSync(path.join(root, "library", "skills", "vaultmax"), { recursive: true });
    fs.writeFileSync(path.join(root, "library", "skills", "vaultmax", "SKILL.md"), "---\nname: vaultmax\n---\n");
    hub.library = { state: () => ({ skills: {} }) };
  });

  it("each chat's settings file runs RoMaker's hooks before and after a compaction", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const a = hub.args(hub.getChat(c.id));
    const s = JSON.parse(fs.readFileSync(a[a.indexOf("--settings") + 1], "utf8"));
    const pre = s.hooks.PreCompact[0].hooks[0].command;
    const post = s.hooks.SessionStart.find((h) => h.matcher === "compact").hooks[0].command;
    assert.match(pre, /compactHook\.cjs" pre "/);
    assert.match(post, /compactHook\.cjs" post "/);
    assert.ok(pre.includes(`chat-state/${c.id}.json`));
  });

  it("each chat's settings guard Studio with the helpers' lease (owner, 2026-12-04: helpers must not cross)", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const a = hub.args(hub.getChat(c.id));
    const s = JSON.parse(fs.readFileSync(a[a.indexOf("--settings") + 1], "utf8"));
    const lease = path.join(root, "data", "studio-lease.json").replace(/\\/g, "/");
    const pre = s.hooks.PreToolUse.find((h) => /Roblox_Studio/.test(h.matcher));
    assert.ok(new RegExp(pre.matcher).test("mcp__Roblox_Studio__execute_luau"));
    assert.ok(new RegExp(pre.matcher).test("mcp__romaker__insert_library_model"));
    assert.match(pre.hooks[0].command, /studioLease\.cjs" pre "/);
    assert.ok(pre.hooks[0].command.includes(`"${lease}" ${c.id}`));
    assert.ok(pre.hooks[0].timeout >= 1200);
    assert.match(s.hooks.SubagentStart[0].hooks[0].command, /studioLease\.cjs" start /);
    assert.match(s.hooks.SubagentStop[0].hooks[0].command, /studioLease\.cjs" stop /);
  });

  it("the chat shows which helper holds Studio and which wait", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const events = [];
    hub.events.on("event", (e) => events.push(e));
    fs.mkdirSync(path.join(root, "data"), { recursive: true });
    const file = path.join(root, "data", "studio-lease.json");
    fs.writeFileSync(file, JSON.stringify({ chatId: c.id, holder: { agentId: "m", agentType: "team-modeler", since: 1, last: 2 }, waiting: [{ agentId: "u", agentType: "team-ui-designer", since: 3 }] }));
    hub.pollStudio();
    hub.pollStudio();
    const st = events.filter((e) => e.kind === "studio");
    assert.equal(st.length, 1);
    assert.equal(st[0].chatId, c.id);
    assert.equal(st[0].holder, "team-modeler");
    assert.deepEqual(st[0].waiting, ["team-ui-designer"]);
    fs.writeFileSync(file, JSON.stringify({ chatId: c.id, holder: null, waiting: [] }));
    hub.pollStudio();
    assert.equal(events.filter((e) => e.kind === "studio").at(-1).holder, null);
  });

  it("a chat's helpers leave Studio when its turn ends, on Stop and when its process exits (review, 2026-12-04)", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const file = path.join(root, "data", "studio-lease.json");
    const held = () => fs.writeFileSync(file, JSON.stringify({ chatId: c.id, holder: { agentId: "m", agentType: "team-modeler", chatId: c.id, since: 1, last: Date.now() }, waiting: [] }));
    const lease = () => JSON.parse(fs.readFileSync(file, "utf8"));
    const entry = { proc: { exitCode: null, kill() {}, stdin: { write() {} } }, busy: false, chatId: c.id, buffer: "", stderr: "" };
    hub.procs.set(c.id, entry);
    hub.cliFlags = new Set();
    fs.mkdirSync(path.join(root, "data"), { recursive: true });
    hub.sendMessage(c.id, "Postav pláž");
    held();
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Hotovo." }] } });
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.1, duration_ms: 100 });
    assert.equal(lease().holder, null);
    assert.ok(lease().cancelled[c.id]);
    held();
    hub.sendMessage(c.id, "Další");
    hub.stop(c.id);
    assert.equal(lease().holder, null);
    held();
    hub.onExit(entry, 1);
    assert.equal(lease().holder, null);
  });

  it("RoMaker starts with Studio free (a lease left from before is gone)", () => {
    fs.mkdirSync(path.join(root, "data"), { recursive: true });
    const file = path.join(root, "data", "studio-lease.json");
    fs.writeFileSync(file, JSON.stringify({ chatId: "old", holder: { agentId: "m", agentType: "team-modeler", chatId: "old", since: 1, last: Date.now() }, waiting: [] }));
    make();
    assert.ok(!fs.existsSync(file));
  });

  it("a message writes the chat's state for the hooks: skills, atlas pages and the game's work log", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.procs.set(c.id, { proc: { exitCode: null, kill() {}, stdin: { write() {} } }, busy: false, chatId: c.id });
    hub.sendMessage(c.id, "Udělej shop menu");
    const st = JSON.parse(fs.readFileSync(path.join(root, "data", "chat-state", `${c.id}.json`), "utf8"));
    assert.deepEqual(st.required, ["vaultmax"]);
    assert.deepEqual(st.topics, ["ui"]);
    assert.equal(st.worklog, path.join(root, "games", "shark-1", "worklog.md"));
  });

  it("the system prompt names the work log", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const a = hub.args(hub.getChat(c.id));
    assert.ok(a[a.indexOf("--append-system-prompt") + 1].includes(path.join(root, "games", "shark-1", "worklog.md")));
  });
});

describe("model and effort per chat (redesign piece 4)", () => {
  const flag = (a, name) => (a.includes(name) ? a[a.indexOf(name) + 1] : null);

  it("a chat's own model and effort win over Settings and the mode", () => {
    hub.settings = { get: () => ({ ai: { model: "sonnet", effort: "medium" }, mcp: { enabled: {} } }) };
    const c = hub.createChat({ mode: "build" });
    hub.setChatOptions(c.id, { model: "opus", effort: "max" });
    const a = hub.args(hub.getChat(c.id));
    assert.equal(flag(a, "--model"), "opus");
    assert.equal(flag(a, "--effort"), "max");
    assert.equal(make().getChat(c.id).model, "opus");
  });

  it("'default' clears the chat's choice, so Settings and the mode decide again", () => {
    const c = hub.createChat({ mode: "build" });
    hub.setChatOptions(c.id, { model: "haiku", effort: "low" });
    hub.setChatOptions(c.id, { model: "default", effort: "default" });
    const chat = hub.getChat(c.id);
    assert.equal(chat.model, undefined);
    assert.equal(chat.effort, undefined);
    const a = hub.args(chat);
    assert.equal(flag(a, "--model"), null);
    assert.equal(flag(a, "--effort"), "high");
  });

  it("refuses a model or effort it does not know", () => {
    const c = hub.createChat({ mode: "build" });
    assert.throws(() => hub.setChatOptions(c.id, { model: "gpt-9" }));
    assert.throws(() => hub.setChatOptions(c.id, { effort: "turbo" }));
    assert.equal(hub.getChat(c.id).model, undefined);
  });

  it("an idle process restarts at once, a busy one only after its turn", () => {
    const c = hub.createChat({ mode: "build" });
    let killed = 0;
    hub.procs.set(c.id, { proc: { exitCode: null, kill: () => killed++ }, busy: true, chatId: c.id });
    hub.setChatOptions(c.id, { model: "opus" });
    assert.equal(killed, 0);
    assert.equal(hub.procs.get(c.id).restart, true);
    const d = hub.createChat({ mode: "build" });
    hub.procs.set(d.id, { proc: { exitCode: null, kill: () => killed++ }, busy: false, chatId: d.id });
    hub.setChatOptions(d.id, { effort: "xhigh" });
    assert.equal(killed, 1);
    assert.equal(hub.procs.has(d.id), false);
  });

  it("the chat list says which model each chat uses", () => {
    const c = hub.createChat({ mode: "build" });
    hub.setChatOptions(c.id, { model: "sonnet" });
    assert.equal(hub.listChats("build").find((x) => x.id === c.id).model, "sonnet");
  });
});

describe("questions and pictures in the prompt (redesign piece 4)", () => {
  const promptOf = (a) => a[a.indexOf("--append-system-prompt") + 1];

  it("chats the owner talks to explain the questions block and how to show pictures", () => {
    const p = promptOf(hub.args(hub.getChat(hub.createChat({ mode: "build", gameId: "shark-1" }).id)));
    assert.match(p, /```questions/);
    assert.match(p, /"options"/);
    assert.match(p, /screen_capture/);
    assert.ok(p.includes(path.join(root, "games", "shark-1", "shots")));
  });

  it("an unattended team member is never told to stop and ask", () => {
    const p = promptOf(hub.args(hub.getChat(hub.createChat({ mode: "crew", member: "builder", gameId: "shark-1" }).id)));
    assert.doesNotMatch(p, /```questions/);
  });
});

describe("one Chat instead of Build and Brainstorming", () => {
  const promptOf = (a) => a[a.indexOf("--append-system-prompt") + 1];

  it("the Chat also shapes ideas into a brief and keeps a Gemini breakdown with the game", () => {
    const p = promptOf(hub.args(hub.getChat(hub.createChat({ mode: "build", gameId: "shark-1" }).id)));
    assert.match(p, /```brief/);
    assert.ok(p.includes(path.join(root, "games", "shark-1", "references")));
    assert.match(p, /own (name|names)/i);
  });

  it("the Chat is the lead: it splits big work between team helpers, one per folder, quality first", () => {
    const p = promptOf(hub.args(hub.getChat(hub.createChat({ mode: "build", gameId: "shark-1" }).id)));
    assert.match(p, /```helpers/);
    assert.match(p, /helper \| piece \| Studio folder/);
    assert.match(p, /one at a time/);
    assert.match(p, /until it passes \(the Critic rules below/);
    assert.match(p, /Critic \(owner's setting: Normal\): a piece passes at 7\/10\. Send a piece back at most 1 time;/);
  });

  it("a Chat outside any game turns a brief into a new game", () => {
    const p = promptOf(hub.args(hub.getChat(hub.createChat({ mode: "build" }).id)));
    assert.match(p, /```brief/);
    assert.match(p, /turns that block into a game/i);
  });
});

describe("long jobs and messages written while the agent works", () => {
  let writes;
  let events;
  beforeEach(() => {
    writes = [];
    events = [];
    hub.events.on("event", (e) => events.push(e));
    // An older CLI without --replay-user-messages, unless a test says otherwise.
    hub.cliFlags = new Set();
  });
  const fakeProc = (chatId) => {
    const entry = { proc: { exitCode: null, kill() {}, stdin: { write: (s) => writes.push(JSON.parse(s)) } }, busy: false, chatId, buffer: "", stderr: "" };
    hub.procs.set(chatId, entry);
    return entry;
  };
  const sentText = (i) => writes[i].message.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
  const plan = (n, done) => ({ type: "tool_use", id: `p${n}${done}`, name: "TodoWrite", input: { todos: Array.from({ length: n }, (_, i) => ({ content: `Krok ${i + 1}`, status: i < done ? "completed" : "pending" })) } });
  const turn = (entry, content) => {
    hub.handle(entry, { type: "assistant", message: { content } });
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.1, duration_ms: 100 });
  };

  it("a long plan keeps going by itself until every step is done", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(7, 1), { type: "text", text: "Beru to jako dlouhý úkol." }]);
    assert.equal(writes.length, 2);
    assert.match(sentText(1), /long job, step 2 of 7/);
    assert.ok(hub.getChat(c.id).job);
    assert.ok(!events.some((e) => e.kind === "done"));
    const saved = hub.getChat(c.id).messages;
    assert.equal(saved[2].auto, true);
    assert.equal(saved[2].job, true);
    turn(entry, [plan(7, 7), { type: "text", text: "Hotovo." }]);
    assert.equal(writes.length, 2);
    assert.equal(hub.getChat(c.id).job, null);
    assert.ok(events.some((e) => e.kind === "job" && e.ended === "done"));
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });

  it("a short plan, or a plan shown for a yes, does not run on", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Oprav obchod");
    turn(entry, [plan(2, 1), { type: "text", text: "ok" }]);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(9, 0), { type: "text", text: "Tady je plán. [WAIT]" }]);
    assert.equal(writes.length, 2);
    assert.equal(hub.getChat(c.id).job, null);
  });

  it("a message written mid-turn reaches the working agent at once (owner, 2026-12-04: no need to stop it)", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(8, 1)]);
    assert.equal(writes.length, 2);
    assert.equal(entry.busy, true);
    hub.queueMessage(c.id, "ten plot hnědý");
    // Written into the running turn now, not held for its end.
    assert.equal(writes.length, 3);
    assert.match(sentText(2), /while you work/);
    assert.match(sentText(2), /ten plot hnědý/);
    assert.equal(entry.busy, true);
    const last = hub.getChat(c.id).messages.at(-1);
    assert.equal(last.role, "user");
    assert.deepEqual(last.blocks, [{ type: "text", text: "ten plot hnědý" }]);
    assert.equal(last.during, true);
    assert.ok(!last.auto);
    assert.ok(events.some((e) => e.kind === "owner-note" && e.text === "ten plot hnědý"));
    // The turn ends with the note inside it: the job goes on with "continue", nothing is sent twice.
    turn(entry, [plan(8, 2)]);
    assert.equal(writes.length, 4);
    assert.doesNotMatch(sentText(3), /ten plot hnědý/);
  });

  it("if Claude answers the note in a turn of its own, RoMaker follows that turn", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Uprav plot");
    hub.queueMessage(c.id, "a natři ho hnědě");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Plot hotový." }] } });
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.1, duration_ms: 100 });
    assert.equal(entry.busy, false);
    // The note came too late for that turn: Claude starts another one by itself.
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Natřu ho hnědě." }] } });
    assert.equal(entry.busy, true);
    assert.ok(events.some((e) => e.kind === "turn-start" && e.owner));
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.2, duration_ms: 100 });
    const said = hub.getChat(c.id).messages.filter((m) => m.role === "assistant").map((m) => m.blocks.map((b) => b.text).join(""));
    assert.deepEqual(said, ["Plot hotový.", "Natřu ho hnědě."]);
    assert.equal(events.filter((e) => e.kind === "done").length, 2);
  });

  // Claude Code echoes a user message (--replay-user-messages) when it takes it into the conversation (measured
  // 2026-12-04), so RoMaker knows whether a note is still waiting when a turn ends.
  const echo = (entry, i) => hub.handle(entry, { type: "user", message: { role: "user", content: writes[i].message.content } });
  const say = (entry, content) => hub.handle(entry, { type: "assistant", message: { content } });
  const end = (entry, extra = {}) => hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.1, duration_ms: 100, ...extra });

  it("a note taken into the turn: the job goes on at once", () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(8, 1)]);
    hub.queueMessage(c.id, "ten plot hnědý");
    echo(entry, 2);
    turn(entry, [plan(8, 2)]);
    assert.equal(writes.length, 4);
    assert.match(sentText(3), /long job/);
  });

  it("a note still waiting when the turn ends: RoMaker waits for Claude's turn on it, then the job goes on (review, 2026-12-04)", () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(8, 1)]);
    hub.queueMessage(c.id, "ten plot hnědý");
    turn(entry, [plan(8, 2)]);
    // Nothing goes out yet: the continue would swallow the reply to the note.
    assert.equal(writes.length, 3);
    assert.ok(!events.some((e) => e.kind === "done"));
    echo(entry, 2);
    say(entry, [{ type: "text", text: "Plot bude hnědý." }]);
    assert.equal(entry.busy, true);
    end(entry, { total_cost_usd: 0.3 });
    assert.equal(writes.length, 4);
    assert.match(sentText(3), /long job/);
    const said = hub.getChat(c.id).messages.filter((m) => m.role === "assistant").map((m) => m.blocks.filter((b) => b.type === "text").map((b) => b.text).join(""));
    assert.equal(said.at(-1), "Plot bude hnědý.");
  });

  it("a pending note keeps the gate check of the turn before it (no second gate round)", () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Postav palmy");
    const blocky = { type: "tool_use", id: "b1", name: "mcp__Roblox_Studio__execute_luau", input: { code: 'for i=1,5 do local p = Instance.new("Part") end' } };
    hub.queueMessage(c.id, "a ať jsou vysoké");
    turn(entry, [blocky]);
    assert.equal(writes.length, 2);
    echo(entry, 1);
    say(entry, [{ type: "text", text: "Budou vysoké." }]);
    end(entry);
    // The library-first check of the first turn goes out once, after the note's turn.
    assert.equal(writes.length, 3);
    assert.match(sentText(2), /find_asset/);
  });

  it("a chat move waits for a pending note before the restart", () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    let killed = 0;
    entry.proc.kill = () => killed++;
    hub.sendMessage(c.id, "Uprav plot");
    hub.queueMessage(c.id, "a natři ho");
    entry.restart = true;
    turn(entry, [{ type: "text", text: "Plot hotový." }]);
    assert.equal(killed, 0);
    echo(entry, 1);
    turn(entry, [{ type: "text", text: "Natřeno." }]);
    assert.equal(killed, 1);
  });

  it("Stop also stops Claude's turn on a note sent before it", () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Uprav plot");
    hub.queueMessage(c.id, "a natři ho");
    hub.stop(c.id);
    end(entry, { subtype: "error_during_execution", is_error: true });
    const before = writes.length;
    say(entry, [{ type: "text", text: "Natřu ho." }]);
    assert.ok(writes.slice(before).some((w) => w.type === "control_request" && w.request?.subtype === "interrupt"));
    assert.equal(entry.stopping, true);
  });

  it("a note Claude never takes does not leave the chat hanging", async () => {
    hub.cliFlags = new Set(["--replay-user-messages"]);
    hub.noteWaitMs = 5;
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Uprav plot");
    hub.queueMessage(c.id, "a natři ho");
    turn(entry, [{ type: "text", text: "Plot hotový." }]);
    assert.ok(!events.some((e) => e.kind === "done"));
    await new Promise((r) => setTimeout(r, 40));
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });

  it("a voice note during the work keeps the voice instructions", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    fakeProc(c.id);
    hub.sendMessage(c.id, "Uprav plot");
    hub.queueMessage(c.id, "a natři ho", [], { voice: true });
    assert.match(sentText(1), /Voice message/);
  });

  it("a message when nothing runs is sent at once; 'stop' ends the job", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.queueMessage(c.id, "Předělej celou hru");
    assert.equal(writes.length, 1);
    turn(entry, [plan(8, 1)]);
    assert.ok(hub.getChat(c.id).job);
    hub.queueMessage(c.id, "stop");
    assert.equal(hub.getChat(c.id).job, null);
    assert.ok(events.some((e) => e.kind === "job" && e.ended === "stopped"));
  });

  it("a turn that left the Critic working in the background waits for it instead of sending 'continue' again and again", async () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.helperWaitMs = 30;
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(8, 1)]);
    assert.equal(writes.length, 2);
    const critic = { type: "tool_use", id: "a1", name: "Agent", input: { subagent_type: "team-critic", run_in_background: true, prompt: "score it" } };
    turn(entry, [plan(8, 2), critic, { type: "text", text: "Čekám na Critica." }]);
    assert.equal(writes.length, 2, "no continue while the helper works");
    assert.ok(hub.getChat(c.id).job, "the job stays");
    // Claude Code wakes the agent by itself when the Critic reports: RoMaker follows that turn.
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Critic dal 8/10." }] } });
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(writes.length, 2, "the fallback continue was cancelled by the agent's own turn");
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.2, duration_ms: 100 });
    assert.equal(writes.length, 3);
    assert.match(sentText(2), /long job/);
    // When no report comes, the job goes on after the wait.
    turn(entry, [plan(8, 4), critic]);
    assert.equal(writes.length, 3);
    await new Promise((r) => setTimeout(r, 60));
    assert.equal(writes.length, 4);
    assert.match(sentText(3), /long job/);
    hub.helperWaitMs = undefined;
  });

  it("the usage limit keeps the job and sends the work on after the reset (owner had to write 'pokračuj')", async () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Předělej celou hru");
    turn(entry, [plan(8, 1)]);
    hub.limitMarginMs = -Date.now() - 1e9; // the reset time is already over: resume at once
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Fotím ostrůvky." }] } });
    hub.handle(entry, { type: "result", subtype: "error_during_execution", is_error: true, errors: ["You've hit your 5-hour limit · resets 6:50pm (Europe/Prague)"], total_cost_usd: 0.3 });
    assert.ok(hub.getChat(c.id).job, "the limit does not end the job");
    assert.ok(events.some((e) => e.kind === "limit-wait" && e.resumeAt));
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(writes.length, 3);
    assert.match(sentText(2), /usage limit .* has reset/);
    hub.limitMarginMs = undefined;
  });

  it("the owner's own message cancels a waiting limit resume", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "Oprav obchod");
    hub.handle(entry, { type: "result", subtype: "error_during_execution", is_error: true, errors: ["You've hit your 5-hour limit · resets 6:50pm"], total_cost_usd: 0.1 });
    assert.ok(hub.limitTimers.has(c.id));
    hub.sendMessage(c.id, "pokračuj");
    assert.ok(!hub.limitTimers.has(c.id));
  });

  it("the library check stops for a chat after two follow-ups found nothing to swap in", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    const build = (n) => ({ type: "tool_use", id: `b${n}`, name: "mcp__Roblox_Studio__execute_luau", input: { code: 'for i=1,9 do local p = Instance.new("Part") p.Parent = workspace end' } });
    const search = (n) => ({ type: "tool_use", id: `s${n}`, name: "mcp__romaker__find_asset", input: { query: "wreath" } });
    const asks = () => writes.filter((w) => /searching the owner's model library/.test(w.message.content.map((x) => x.text || "").join(" "))).length;
    for (let round = 0; round < 3; round++) {
      hub.sendMessage(c.id, `postav věnec ${round}`);
      turn(entry, [build(round), { type: "text", text: "Věnec stojí." }]);
      if (asks() > round) turn(entry, [search(round), { type: "text", text: "Nic v knihovně nesedí." }]);
    }
    assert.equal(asks(), 2);
    assert.equal(hub.getChat(c.id).assetNoFit, 2);
  });

  it("screenshots from tools are saved as files and the chat keeps links (the chat file stays small)", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const entry = fakeProc(c.id);
    hub.sendMessage(c.id, "vyfoť lobby");
    const shot = Buffer.from("png-bytes").toString("base64");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "sc1", name: "mcp__Roblox_Studio__screen_capture", input: {} }] } });
    hub.handle(entry, { type: "user", message: { content: [{ type: "tool_result", tool_use_id: "sc1", content: [{ type: "image", source: { media_type: "image/png", data: shot } }] }] } });
    hub.handle(entry, { type: "result", subtype: "success", total_cost_usd: 0.1, duration_ms: 100 });
    const tool = hub.getChat(c.id).messages.at(-1).blocks.find((b) => b.type === "tool");
    assert.match(tool.images[0], /^romaker:\/\/root\/.*chat-media\/.+\.png$/);
    const file = path.join(hub.mediaFor(c.id).dir, path.basename(tool.images[0]));
    assert.equal(fs.readFileSync(file, "utf8"), "png-bytes");
    hub.deleteChat(c.id);
    assert.equal(fs.existsSync(file), false);
  });

  it("the Chat's prompt explains long jobs; other modes do not get it", () => {
    const { systemPrompt } = require("./agent.cjs");
    if (!systemPrompt) return;
    assert.match(systemPrompt("build", { gameFolder: "/g", root: "/r", library: "/lib" }), /Long jobs/);
    // How it works with the owner (Snap for Animals, 2026-12-06).
    const p = systemPrompt("build", { gameFolder: "/g", root: "/r", library: "/lib", shell: true });
    for (const re of [/still wrong, first reproduce it/, /3–4 clearly different directions/, /Build only what the owner asked/, /Studio is in Edit/, /never the only copy/, /Save the place\?/, /skill is unknown/, /PowerShell, not Bash/]) assert.match(p, re);
    assert.doesNotMatch(systemPrompt("build", { gameFolder: "/g", root: "/r", library: "/lib", shell: false }), /PowerShell, not Bash/);
    assert.doesNotMatch(systemPrompt("animate", { root: "/r", library: "/lib", libraryRoot: "/lib", gameFolder: "/g" }), /Long jobs/);
  });

  it("team members become subagents of the plugin (not the Director), and library/agents stays untouched", () => {
    const lib = path.join(root, "library");
    fs.mkdirSync(path.join(lib, "agents"), { recursive: true });
    fs.writeFileSync(path.join(lib, "agents", "lookup.md"), "---\nname: lookup\n---\nhi");
    fs.mkdirSync(path.join(lib, "team"), { recursive: true });
    fs.writeFileSync(path.join(lib, "team", "modeler.md"), "---\nrole: 3D models\n---\n\n# Modeler\n\nI model.");
    fs.writeFileSync(path.join(lib, "team", "director.md"), "---\nrole: boss\n---\n\n# Director\n");
    hub.library = { state: () => ({ skills: {} }) };
    const { dir } = hub.buildPlugin();
    const agents = fs.readdirSync(path.join(dir, "agents")).sort();
    assert.deepEqual(agents, ["lookup.md", "team-modeler.md"]);
    assert.deepEqual(fs.readdirSync(path.join(lib, "agents")), ["lookup.md"]);
  });
});
