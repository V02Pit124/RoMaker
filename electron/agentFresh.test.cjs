// The Chat's clean head: context measured per model call, a fresh session above 200K, skills once per session.
// Run: node --test electron/agentFresh.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { AgentHub } = require("./agent.cjs");
const { projectDirName } = require("./freshStart.cjs");

let root;
let hub;
let writes;
let events;
let spawned;

const skill = (name) => {
  fs.mkdirSync(path.join(root, "library", "skills", name), { recursive: true });
  fs.writeFileSync(path.join(root, "library", "skills", name, "SKILL.md"), `---\nname: ${name}\n---\n`);
};

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-fresh-"));
  fs.mkdirSync(path.join(root, "games", "shark-1"), { recursive: true });
  fs.writeFileSync(path.join(root, "games", "shark-1", "game.json"), JSON.stringify({ id: "shark-1", name: "shark-1" }));
  for (const s of ["vaultmax", "vault-ui", "folk-stud-ui"]) skill(s);
  hub = new AgentHub({
    root,
    libraryRoot: path.join(root, "library"),
    dataDir: path.join(root, "data"),
    settings: { get: () => ({ ai: {}, mcp: { enabled: {} } }) },
    library: { state: () => ({ skills: {} }) },
    send: () => {},
    claudeProjects: path.join(root, "claude-projects"),
  });
  writes = [];
  events = [];
  spawned = [];
  hub.events.on("event", (e) => events.push(e));
  // No real Claude: a new process records the arguments it would start with.
  hub.ensureProcess = (chat) => {
    const existing = hub.procs.get(chat.id);
    if (existing) return existing;
    spawned.push(hub.args(chat));
    const entry = { proc: { exitCode: null, kill() {}, stdin: { write: (s) => writes.push(JSON.parse(s)) } }, busy: false, chatId: chat.id, buffer: "", stderr: "" };
    hub.procs.set(chat.id, entry);
    return entry;
  };
});

const firstText = (i) => writes[i].message.content.find((c) => c.type === "text")?.text || "";
const allText = (i) => writes[i].message.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
const setChat = (id, fields) => {
  const chat = hub.getChat(id);
  Object.assign(chat, fields);
  hub.saveChat(chat);
};

describe("context", () => {
  it("each model call's input is the context; the chat keeps it after the turn", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "čau" }], usage: { input_tokens: 5, cache_read_input_tokens: 41000, cache_creation_input_tokens: 2000 } } });
    assert.deepEqual(events.filter((e) => e.kind === "context").map((e) => e.tokens), [43005]);
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(hub.getChat(c.id).contextSize.tokens, 43005);
  });
});

describe("fresh start", () => {
  it("above 200K the next message starts a new session with a handoff note first", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, {
      sessionId: "old-session",
      contextSize: { tokens: 350000, at: 1 },
      sessionSkills: ["vaultmax"],
      messages: [
        { role: "user", at: 1, blocks: [{ type: "text", text: "Předělej obchod" }], files: [{ kind: "image", name: "ref.png", path: "C:\\att\\ref.png" }] },
        { role: "assistant", at: 2, blocks: [{ type: "text", text: "Obchod je v půlce." }] },
      ],
    });
    let killed = false;
    hub.procs.set(c.id, { proc: { exitCode: null, kill: () => (killed = true), stdin: { write() {} } }, busy: false, chatId: c.id });
    hub.sendMessage(c.id, "pokračuj");
    assert.equal(killed, true);
    assert.equal(spawned.length, 1);
    assert.ok(!spawned[0].includes("--resume"));
    assert.ok(firstText(0).startsWith("[RoMaker: fresh start"));
    assert.match(firstText(0), /350K/);
    assert.match(firstText(0), /Předělej obchod/);
    assert.match(firstText(0), /Obchod je v půlce\./);
    assert.match(firstText(0), /C:\\att\\ref\.png/);
    // A new session opens its skills again.
    assert.match(allText(0), /open these skills with the Skill tool: vaultmax/);
    const chat = hub.getChat(c.id);
    assert.equal(chat.sessionId, null);
    assert.equal(chat.contextSize.tokens, 0);
    assert.equal(chat.messages.at(-1).fresh, 350000);
    assert.ok(events.some((e) => e.kind === "fresh" && e.tokens === 350000));
  });

  it("a chat saved before RoMaker measured it reads its size from the session transcript", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "old-1" });
    const dir = path.join(hub.claudeProjects, projectDirName(hub.workDirFor(hub.getChat(c.id))));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "old-1.jsonl"), JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 2, cache_read_input_tokens: 865942, cache_creation_input_tokens: 1576 } } }) + "\n");
    assert.equal(hub.getChat(c.id).contextSize.tokens, 867520);
    hub.sendMessage(c.id, "pokračuj");
    assert.ok(!spawned[0].includes("--resume"));
    assert.match(firstText(0), /868K/);
  });

  it("below 200K the chat resumes its session", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s1", contextSize: { tokens: 1000, at: 1 } });
    hub.sendMessage(c.id, "pokračuj");
    assert.ok(spawned[0].includes("--resume"));
    assert.ok(!firstText(0).startsWith("[RoMaker: fresh start"));
  });

  it("a long job's continue message gets the handoff too", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s1", contextSize: { tokens: 400000, at: 1 } });
    hub.sendMessage(c.id, "[RoMaker: long job, step 3 of 9]", [], { auto: true, job: true, required: [] });
    assert.ok(firstText(0).startsWith("[RoMaker: fresh start"));
    assert.ok(!spawned[0].includes("--resume"));
  });

  it("the owner's Fresh start button applies to the next message", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s1", contextSize: { tokens: 1000, at: 1 } });
    hub.startFresh(c.id);
    assert.equal(hub.getChat(c.id).freshNext, true);
    hub.sendMessage(c.id, "znovu");
    assert.ok(!spawned[0].includes("--resume"));
    assert.ok(firstText(0).startsWith("[RoMaker: fresh start"));
    assert.equal(hub.getChat(c.id).freshNext, false);
  });
});

describe("RoMaker's own tools", () => {
  it("a build chat gets the romaker MCP server with its game folder, and may use it", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    const a = hub.args(hub.getChat(c.id));
    const cfg = JSON.parse(fs.readFileSync(a[a.indexOf("--mcp-config") + 1], "utf8"));
    const own = cfg.mcpServers.romaker;
    assert.ok(own, "romaker server in the MCP config");
    assert.ok(own.args[0].endsWith("romakerMcp.cjs"));
    assert.equal(own.env.ELECTRON_RUN_AS_NODE, "1");
    assert.equal(own.env.ROMAKER_GAME_DIR, path.join(root, "games", "shark-1"));
    assert.ok(a[a.indexOf("--allowedTools") + 1].split(",").includes("mcp__romaker"));
  });
  it("other modes do not get it", () => {
    const c = hub.createChat({ mode: "animate", reference: "animations/RoMaker/x.anim.json" });
    const a = hub.args(hub.getChat(c.id));
    const cfg = JSON.parse(fs.readFileSync(a[a.indexOf("--mcp-config") + 1], "utf8"));
    assert.equal(cfg.mcpServers.romaker, undefined);
  });
});

describe("the reference gate", () => {
  const build = { type: "tool_use", id: "l1", name: "mcp__Roblox_Studio__execute_luau", input: { code: 'Instance.new("Part").Parent = workspace' } };
  const skills = ["vaultmax"].map((s, i) => ({ type: "tool_use", id: `s${i}`, name: "Skill", input: { skill: s } }));
  it("a turn that changed the place without a compare is sent back once to compare and score it", () => {
    fs.mkdirSync(path.join(root, "games", "shark-1", "references"), { recursive: true });
    fs.writeFileSync(path.join(root, "games", "shark-1", "references", "lobby.png"), "x");
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav výběh");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, build, { type: "text", text: "Hotovo." }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2);
    assert.match(allText(1), /compare_with_reference/);
    assert.match(allText(1), /team-critic/);
    assert.ok(!events.some((e) => e.kind === "done"));
    // The follow-up builds again without comparing: no second round, the turn ends.
    hub.handle(entry, { type: "assistant", message: { content: [build] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2);
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });
  const turn = (entry, content) => {
    hub.handle(entry, { type: "assistant", message: { content } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
  };
  const withRefs = () => {
    fs.mkdirSync(path.join(root, "games", "shark-1", "references"), { recursive: true });
    fs.writeFileSync(path.join(root, "games", "shark-1", "references", "lobby.png"), "x");
  };
  it("the follow-up carries the Critic's pass score and send-back cap from Settings", () => {
    withRefs();
    hub.settings = { get: () => ({ ai: { critic: { level: "lenient", maxRounds: 2 } }, mcp: { enabled: {} } }) };
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav výběh");
    turn(hub.procs.get(c.id), [...skills, build]);
    assert.match(allText(1), /under 6 at most 2 times/);
    assert.match(spawned[0][spawned[0].indexOf("--append-system-prompt") + 1] || spawned[0].join(" "), /passes at 6\/10/);
  });
  it("Critic off in Settings: no compare-and-score follow-up, and the prompt forbids team-critic", () => {
    withRefs();
    hub.settings = { get: () => ({ ai: { critic: { level: "off" } }, mcp: { enabled: {} } }) };
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav výběh");
    turn(hub.procs.get(c.id), [...skills, build]);
    assert.equal(writes.length, 1);
    assert.match(spawned[0].join(" "), /Critic: OFF/);
  });
  it("the owner's 'kritika vypni' turns it off for the chat; 'líbí se mi' stops it for this task", () => {
    withRefs();
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.queueMessage(c.id, "kritika vypni a jeď dál");
    assert.match(allText(0), /turned the Critic off/);
    assert.equal(hub.getChat(c.id).critic.level, "off");
    turn(hub.procs.get(c.id), [...skills, build]);
    assert.equal(writes.length, 1);
    const d = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.queueMessage(d.id, "ta druhá se mi líbí, udělej zbytek");
    assert.match(allText(1), /likes this version/);
    turn(hub.procs.get(d.id), [...skills, build]);
    assert.equal(writes.length, 2);
  });
  it("the compare follow-up goes once per owner message, not after every long-job step", () => {
    withRefs();
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav výběh");
    const entry = hub.procs.get(c.id);
    turn(entry, [...skills, build]);
    assert.equal(writes.length, 2);
    turn(entry, [build]);
    hub.sendMessage(c.id, "[RoMaker: long job, step 2 of 5]", [], { auto: true, job: true, required: [] });
    turn(entry, [build]);
    assert.ok(!writes.slice(2).some((w) => /compare_with_reference/.test(JSON.stringify(w))));
  });
  it("a game without references is not gated", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav výběh");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, build] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 1);
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });
});

describe("the library-first gate", () => {
  const skills = [{ type: "tool_use", id: "s0", name: "Skill", input: { skill: "vaultmax" } }];
  const palm = { type: "tool_use", id: "p1", name: "mcp__Roblox_Studio__execute_luau", input: { code: 'for i = 1, 8 do\n  local leaf = Instance.new("Part")\n  leaf.Parent = workspace\nend' } };
  it("a palm built from Parts without find_asset is sent back once to use the library", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "uprav to");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, palm] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2);
    assert.match(allText(1), /find_asset/);
    assert.ok(events.some((e) => e.kind === "skill-check" && e.asset));
    hub.handle(entry, { type: "assistant", message: { content: [palm] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2, "sent back only once");
  });
  it("a turn that searched the library is not sent back", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "uprav to");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, { type: "tool_use", id: "f1", name: "mcp__romaker__find_asset", input: { query: "palm" } }, palm] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 1);
  });
});

describe("the playtest bot gate", () => {
  const build = { type: "tool_use", id: "l1", name: "mcp__Roblox_Studio__execute_luau", input: { code: 'Instance.new("Part").Parent = workspace' } };
  const skills = [{ type: "tool_use", id: "s0", name: "Skill", input: { skill: "vaultmax" } }];
  const withBot = () => {
    fs.mkdirSync(path.join(root, "games", "shark-1", "test"), { recursive: true });
    fs.writeFileSync(path.join(root, "games", "shark-1", "test", "bot.luau"), "return { steps = {} }");
  };
  it("a change without a passing bot run is sent back once to run the bot", () => {
    withBot();
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "uprav to");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, build] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2);
    assert.match(allText(1), /run_playtest_bot/);
    hub.handle(entry, { type: "assistant", message: { content: [build] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2, "sent back only once");
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });
  it("a turn whose bot passed after its change is not sent back", () => {
    withBot();
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "uprav to");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [...skills, build, { type: "tool_use", id: "b1", name: "mcp__romaker__run_playtest_bot", input: {} }] } });
    hub.handle(entry, { type: "user", message: { content: [{ type: "tool_result", tool_use_id: "b1", content: "✓ buy\nPASS: the loop works." }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 1);
  });
});

describe("skills once per session", () => {
  it("skills the session already opened are not required again", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "Udělej shop menu");
    assert.match(allText(0), /vaultmax, vault-ui, folk-stud-ui/);
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: ["vaultmax", "vault-ui", "folk-stud-ui"].map((s, i) => ({ type: "tool_use", id: `s${i}`, name: "Skill", input: { skill: s } })) } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.deepEqual(hub.getChat(c.id).sessionSkills, ["vaultmax", "vault-ui", "folk-stud-ui"]);
    hub.sendMessage(c.id, "A ještě menu pro inventář");
    assert.ok(!/open these skills/.test(allText(1)));
  });

  it("a compaction forgets them", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s1", sessionSkills: ["vaultmax", "vault-ui", "folk-stud-ui"] });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "system", subtype: "compact_boundary", compact_metadata: { trigger: "auto", pre_tokens: 900000, post_tokens: 40000 } });
    const chat = hub.getChat(c.id);
    assert.deepEqual(chat.sessionSkills, []);
  });

  it("skills opened before a compaction in the same turn do not count for the session", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "s0", name: "Skill", input: { skill: "vaultmax" } }] } });
    hub.handle(entry, { type: "system", subtype: "compact_boundary", compact_metadata: { trigger: "auto", pre_tokens: 900000, post_tokens: 40000 } });
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Hotovo." }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.deepEqual(hub.getChat(c.id).sessionSkills, []);
  });
});

describe("review fixes", () => {
  const tool = (id, name, input) => ({ type: "tool_use", id, name, input });
  const refs = () => {
    fs.mkdirSync(path.join(root, "games", "shark-1", "references"), { recursive: true });
    fs.writeFileSync(path.join(root, "games", "shark-1", "references", "lobby.png"), "x");
  };

  it("a chat's own prompt text (createChat context) survives a turn and never reaches the prompt as an object", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1", context: "EXTRA-RULES-42" });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "čau" }], usage: { input_tokens: 5, cache_read_input_tokens: 1000 } } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    const chat = hub.getChat(c.id);
    assert.equal(chat.context, "EXTRA-RULES-42");
    assert.equal(chat.contextSize.tokens, 1005);
    const prompt = hub.args(chat).join("\n");
    assert.match(prompt, /EXTRA-RULES-42/);
    assert.ok(!prompt.includes("[object Object]"));
  });

  it("a turn that waits for the owner still waits after the compare follow-up: no long job starts", () => {
    refs();
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "postav vzorek výběhu");
    const entry = hub.procs.get(c.id);
    const todos = Array.from({ length: 8 }, (_, i) => ({ content: `Krok ${i + 1}`, status: "pending" }));
    const build = tool("l1", "mcp__Roblox_Studio__execute_luau", { code: 'Instance.new("Part").Parent = workspace' });
    hub.handle(entry, { type: "assistant", message: { content: [tool("s0", "Skill", { skill: "vaultmax" }), tool("t1", "TodoWrite", { todos }), build, { type: "text", text: "Vzorek je hotový. Mám pokračovat? [WAIT]" }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2);
    assert.match(allText(1), /\[WAIT\]/);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Porovnal jsem: 8/10." }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1" });
    assert.equal(writes.length, 2, "no continue message");
    assert.ok(!events.some((e) => e.kind === "job" && e.job));
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });

  it("a turn killed mid-way keeps the context it reached", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s1", contextSize: { tokens: 250000, at: 1 } });
    hub.sendMessage(c.id, "pokračuj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "pracuju" }], usage: { input_tokens: 1, cache_read_input_tokens: 600000 } } });
    hub.onExit(entry, 1);
    assert.equal(hub.getChat(c.id).contextSize.tokens, 600001);
  });

  it("after the app closed mid-turn, a newer session transcript corrects the saved size", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    setChat(c.id, { sessionId: "s2", contextSize: { tokens: 250000, at: 1 } });
    const dir = path.join(hub.claudeProjects, projectDirName(hub.workDirFor(hub.getChat(c.id))));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "s2.jsonl"), JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 0, cache_read_input_tokens: 700000 } } }) + "\n");
    assert.equal(hub.getChat(c.id).contextSize.tokens, 700000);
  });
});

describe("task cost", () => {
  it("counts each turn's share of the process's running total, and starts over in a new process", () => {
    const c = hub.createChat({ mode: "brainstorm" });
    hub.sendMessage(c.id, "ahoj");
    let entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 1 });
    hub.sendMessage(c.id, "a dál");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "ok" }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 3 });
    let chat = hub.getChat(c.id);
    assert.equal(chat.taskCost, 2);
    assert.equal(chat.messages.filter((m) => m.stats).at(-1).stats.cost, 2);
    assert.equal(chat.usage.cost, 3);
    // The process restarts (resume): its running total starts again from zero.
    hub.procs.delete(c.id);
    hub.sendMessage(c.id, "znovu");
    entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 0.25 });
    chat = hub.getChat(c.id);
    assert.equal(chat.taskCost, 0.25);
    assert.equal(chat.usage.cost, 3.25);
  });

  it("adds the follow-ups and resets on the owner's next message", () => {
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    // The turn built without vaultmax: RoMaker sends it back once (an auto turn of the same task).
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "e1", name: "Edit", input: { file_path: "a.lua" } }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 1.5 });
    assert.equal(writes.length, 2);
    // Claude Code's total_cost_usd is the process's running total: 1.5 then 2.0 is 0.5 more.
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 2 });
    assert.equal(hub.getChat(c.id).taskCost, 2);
    assert.ok(events.some((e) => e.kind === "task-cost" && e.cost === 2));
    hub.sendMessage(c.id, "další věc");
    assert.equal(hub.getChat(c.id).taskCost, 0);
  });

  it("warns once when a task passes the owner's warning, and never stops it", () => {
    hub.settings = { get: () => ({ ai: { taskWarnUsd: 2 }, mcp: { enabled: {} } }) };
    const c = hub.createChat({ mode: "build", gameId: "shark-1" });
    hub.sendMessage(c.id, "ahoj");
    const entry = hub.procs.get(c.id);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "e1", name: "Edit", input: { file_path: "a.lua" } }] } });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 1.5 });
    hub.handle(entry, { type: "result", subtype: "success", session_id: "s1", total_cost_usd: 3 });
    const warns = events.filter((e) => e.kind === "cost-warning");
    assert.equal(warns.length, 1);
    assert.equal(warns[0].warnAt, 2);
    assert.equal(hub.getChat(c.id).taskWarnAt, 2); // kept with the chat for its tooltip after a reload
    assert.equal(events.filter((e) => e.kind === "done").length, 1);
  });
});
