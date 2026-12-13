// Tests for what agent.cjs keeps from Claude Code's stream so the chat can show the agent's work:
// the plan tool, thinking, the turn's stats and errors, the running turn, and file previews.
// No Claude process is started. Run: node --test electron/agentStream.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { AgentHub, MODES, PLAN_NOTE, systemPrompt, spawnEnv, cliFlags } = require("./agent.cjs");

let root;
let hub;
let sent;
const make = () =>
  new AgentHub({
    root,
    libraryRoot: path.join(root, "library"),
    dataDir: path.join(root, "data"),
    settings: { get: () => ({ ai: {}, mcp: { enabled: {} } }) },
    library: { state: () => ({ skills: {} }) },
    send: (_channel, ev) => sent.push(ev),
  });

// A chat with a fake running process, so handle() and sendMessage() can be driven by hand.
function running(mode = "build") {
  const chat = hub.createChat({ mode });
  const entry = { proc: { exitCode: null, stdin: { write() {} }, kill() {} }, buffer: "", busy: false, chatId: chat.id, stderr: "" };
  hub.procs.set(chat.id, entry);
  hub.ensureProcess = () => entry;
  return { chat, entry };
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-stream-"));
  fs.mkdirSync(path.join(root, "library", "skills", "vaultmax"), { recursive: true });
  fs.writeFileSync(path.join(root, "library", "skills", "vaultmax", "SKILL.md"), "# vaultmax\nRules.");
  sent = [];
  hub = make();
});

describe("planning with TodoWrite", () => {
  it("every mode can use TodoWrite", () => {
    for (const [name, mode] of Object.entries(MODES)) assert.ok(mode.tools.includes("TodoWrite"), name);
  });
  it("every mode's prompt asks for a plan first on multi-step work", () => {
    assert.match(PLAN_NOTE, /TodoWrite/);
    for (const name of Object.keys(MODES)) {
      const p = systemPrompt(name, { library: "L", root: "R", game: null, gameFolder: "", reference: "", sheet: "", extra: "", page: "" });
      assert.ok(p.includes(PLAN_NOTE), name);
    }
  });
  it("Claude starts with the todo tools switched on", () => {
    const env = spawnEnv({ PATH: "x" });
    assert.equal(env.PATH, "x");
    assert.equal(env.CLAUDE_CODE_ENABLE_TODO_TOOLS, "1");
    assert.equal(env.CLAUDE_CODE_ENABLE_TASKS, "0");
    assert.equal(env.FORCE_COLOR, "0");
  });
});

describe("thinking display", () => {
  it("reads the CLI's flags from its help", () => {
    const flags = cliFlags("  --thinking-display <display>  How thinking appears\n  -p, --print  Print\n  --effort <level>");
    assert.ok(flags.has("--thinking-display"));
    assert.ok(flags.has("--print"));
    assert.ok(flags.has("--effort"));
  });
  it("asks for thinking summaries only when the CLI knows the flag", () => {
    const chat = hub.createChat({ mode: "brainstorm" });
    hub.cliFlags = new Set();
    assert.ok(!hub.args(chat).includes("--thinking-display"));
    hub.cliFlags = new Set(["--thinking-display"]);
    const a = hub.args(chat);
    assert.equal(a[a.indexOf("--thinking-display") + 1], "summarized");
  });
});

describe("the stream", () => {
  it("turn-start carries when the turn began, and getChat returns the running turn", () => {
    const { chat, entry } = running();
    const before = Date.now();
    hub.sendMessage(chat.id, "Build a lobby");
    const start = sent.find((e) => e.kind === "turn-start");
    assert.ok(start.at >= before);
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "t1", name: "Read", input: { file_path: "a.md" } }] } });
    const live = hub.getChat(chat.id).liveTurn;
    assert.equal(live.startedAt, start.at);
    assert.equal(live.blocks.length, 1);
    assert.equal(live.blocks[0].name, "Read");
  });

  it("keeps thinking blocks with their estimated tokens and reports thinking live", () => {
    const { chat, entry } = running();
    hub.sendMessage(chat.id, "Plan it");
    hub.handle(entry, { type: "system", subtype: "thinking_tokens", estimated_tokens: 50 });
    hub.handle(entry, { type: "system", subtype: "thinking_tokens", estimated_tokens: 198 });
    hub.handle(entry, { type: "stream_event", event: { type: "content_block_delta", delta: { type: "thinking_delta", thinking: "Arena first." } } });
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "thinking", thinking: "Arena first.", signature: "x" }, { type: "text", text: "Ok" }] } });
    assert.deepEqual(entry.turn.blocks[0], { type: "thinking", text: "Arena first.", tokens: 198 });
    const live = sent.filter((e) => e.kind === "thinking");
    assert.deepEqual(live.map((e) => e.tokens ?? e.text), [50, 198, "Arena first."]);
    // The next thinking block counts from zero again.
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "redacted_thinking", data: "zz" }] } });
    assert.deepEqual(entry.turn.blocks[2], { type: "thinking", text: "", tokens: 0 });
  });

  it("saves the result's time, cost and tokens on the reply", () => {
    const { chat, entry } = running();
    hub.sendMessage(chat.id, "Hi");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Hello" }] } });
    hub.handle(entry, {
      type: "result",
      subtype: "success",
      is_error: false,
      duration_ms: 19799,
      duration_api_ms: 16203,
      num_turns: 8,
      total_cost_usd: 0.1325,
      usage: { input_tokens: 10, cache_creation_input_tokens: 11181, cache_read_input_tokens: 36034, output_tokens: 1212 },
    });
    const reply = hub.getChat(chat.id).messages.at(-1);
    assert.equal(reply.role, "assistant");
    assert.deepEqual(reply.stats, { durationMs: 19799, apiMs: 16203, turns: 8, cost: 0.1325, inputTokens: 10, cacheWriteTokens: 11181, cacheReadTokens: 36034, outputTokens: 1212 });
    const done = sent.find((e) => e.kind === "done");
    assert.equal(done.stats.outputTokens, 1212);
    assert.equal(hub.getChat(chat.id).liveTurn, undefined);
  });

  it("keeps a failed turn in the chat with its error, even without blocks", () => {
    const { chat, entry } = running();
    hub.sendMessage(chat.id, "Hi");
    hub.handle(entry, { type: "result", subtype: "error_during_execution", is_error: true, errors: ["API overloaded"], duration_ms: 900 });
    const reply = hub.getChat(chat.id).messages.at(-1);
    assert.equal(reply.role, "assistant");
    assert.deepEqual(reply.blocks, []);
    assert.equal(reply.error, "API overloaded");
    assert.ok(sent.some((e) => e.kind === "error" && e.message === "API overloaded"));
  });
});

describe("stops and crashes", () => {
  it("a turn the owner stopped is saved as stopped, not as an error", () => {
    const { chat, entry } = running();
    hub.sendMessage(chat.id, "Hi");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "text", text: "Working" }] } });
    hub.stop(chat.id);
    hub.handle(entry, { type: "result", subtype: "error_during_execution", is_error: true, errors: [] });
    const reply = hub.getChat(chat.id).messages.at(-1);
    assert.equal(reply.stopped, true);
    assert.equal(reply.error, undefined);
    assert.ok(!sent.some((e) => e.kind === "error"));
    assert.equal(sent.find((e) => e.kind === "done").stopped, true);
  });

  it("work done before Claude crashed is kept with the error", () => {
    const { chat, entry } = running();
    hub.sendMessage(chat.id, "Hi");
    hub.handle(entry, { type: "assistant", message: { content: [{ type: "tool_use", id: "t1", name: "Read", input: { file_path: "a.md" } }] } });
    entry.stderr = "boom\nfatal: out of memory";
    hub.onExit(entry, 3);
    const reply = hub.getChat(chat.id).messages.at(-1);
    assert.equal(reply.blocks.length, 1);
    assert.match(reply.error, /code 3.*out of memory/);
    assert.ok(sent.some((e) => e.kind === "done" && e.stopped));
  });
});

describe("peekFile", () => {
  it("shows a library file as text or Markdown", () => {
    fs.writeFileSync(path.join(root, "library", "a.lua"), "print(1)");
    const lua = hub.peekFile({ path: path.join(root, "library", "a.lua") });
    assert.equal(lua.kind, "text");
    assert.equal(lua.name, "a.lua");
    assert.equal(lua.text, "print(1)");
    const md = hub.peekFile({ path: path.join(root, "library", "skills", "vaultmax", "SKILL.md") });
    assert.equal(md.kind, "markdown");
    assert.match(md.text, /Rules/);
  });
  it("finds a skill's SKILL.md by name, also with a plugin prefix and in plugins", () => {
    assert.match(hub.peekFile({ skill: "romaker-library:vaultmax" }).text, /vaultmax/);
    fs.mkdirSync(path.join(root, "library", "plugins", "vfxmith", "skills", "vfx-find"), { recursive: true });
    fs.writeFileSync(path.join(root, "library", "plugins", "vfxmith", "skills", "vfx-find", "SKILL.md"), "# find");
    assert.match(hub.peekFile({ skill: "vfxmith:vfx-find" }).text, /find/);
    assert.throws(() => hub.peekFile({ skill: "nope" }), /not found/i);
  });
  it("shows images as a data URL", () => {
    fs.writeFileSync(path.join(root, "library", "sheet.png"), Buffer.from([137, 80, 78, 71]));
    const img = hub.peekFile({ path: path.join(root, "library", "sheet.png") });
    assert.equal(img.kind, "image");
    assert.match(img.dataUrl, /^data:image\/png;base64,/);
  });
  it("cuts long text and refuses files outside RoMaker or secret-looking ones", () => {
    fs.writeFileSync(path.join(root, "library", "big.txt"), "x".repeat(600 * 1024));
    const big = hub.peekFile({ path: path.join(root, "library", "big.txt") });
    assert.ok(big.truncated);
    assert.ok(big.text.length <= 400 * 1024);
    assert.throws(() => hub.peekFile({ path: path.join(os.tmpdir(), "elsewhere.txt") }), /outside/i);
    fs.writeFileSync(path.join(root, "library", ".env"), "KEY=1");
    assert.throws(() => hub.peekFile({ path: path.join(root, "library", ".env") }), /not shown/i);
    fs.writeFileSync(path.join(root, "secrets.json"), "{}");
    assert.throws(() => hub.peekFile({ path: path.join(root, "secrets.json") }), /not shown/i);
  });
});

describe("attached files", () => {
  const { zipSync, strToU8 } = require("fflate");
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const upload = () => {
    const src = path.join(root, "upload");
    fs.mkdirSync(src, { recursive: true });
    const shot = path.join(src, "shot.png");
    fs.writeFileSync(shot, PNG);
    const zip = path.join(src, "refs.zip");
    fs.writeFileSync(zip, Buffer.from(zipSync({ "look/a.png": PNG, "notes.md": strToU8("# Notes") })));
    return { shot, zip };
  };

  it("sends the images, the ZIP's images and a list of every file, then the owner's text", () => {
    const { chat, entry } = running();
    const writes = [];
    entry.proc.stdin.write = (s) => writes.push(JSON.parse(s));
    const { shot, zip } = upload();
    hub.sendMessage(chat.id, "Look at these", [shot, zip]);
    const content = writes[0].message.content;
    // Images, the file list, RoMaker's note on the skills to open, then the owner's words.
    assert.deepEqual(content.map((c) => c.type), ["image", "image", "text", "text", "text"]);
    assert.match(content[2].text, /untrusted/i);
    assert.match(content[2].text, /notes\.md/);
    assert.match(content[3].text, /open these skills with the Skill tool: vaultmax/);
    assert.equal(content[4].text, "Look at these");
  });

  it("saves what was attached on the message, with paths the window can show", () => {
    const { chat } = running();
    const { shot, zip } = upload();
    hub.sendMessage(chat.id, "Look", [shot, zip]);
    const m = hub.getChat(chat.id).messages.at(-1);
    assert.deepEqual(m.images, ["shot.png"]);
    assert.deepEqual(m.files.map((f) => f.kind), ["image", "zip"]);
    const att = path.join(root, "data", "attachments", chat.id);
    assert.ok(m.files[0].path.startsWith(att));
    assert.ok(m.files[1].dir.startsWith(att));
    assert.match(m.files[0].rel, /^data\/attachments\/[\w-]+\/\d+\/shot\.png$/);
    assert.match(m.files[1].rel, /^data\/attachments\/.+\/refs$/);
    assert.deepEqual(m.files[1].images, ["look/a.png"]);
    assert.ok(fs.existsSync(path.join(m.files[1].dir, "notes.md")));
    // The originals stay where they were.
    assert.ok(fs.existsSync(zip) && fs.existsSync(shot));
  });

  it("a message without attachments stays as it was", () => {
    const { chat, entry } = running();
    const writes = [];
    entry.proc.stdin.write = (s) => writes.push(JSON.parse(s));
    hub.sendMessage(chat.id, "Hi");
    const sent = writes[0].message.content;
    assert.equal(sent.length, 2);
    assert.match(sent[0].text, /^\[RoMaker: before you answer/);
    assert.deepEqual(sent[1], { type: "text", text: "Hi" });
    const m = hub.getChat(chat.id).messages.at(-1);
    assert.deepEqual(m.images, []);
    assert.equal(m.files, undefined);
    assert.ok(!fs.existsSync(path.join(root, "data", "attachments", chat.id)));
  });

  it("Claude may read the attachments folder", () => {
    const chat = hub.createChat({ mode: "build" });
    hub.cliFlags = new Set();
    const a = hub.args(chat);
    const i = a.findIndex((x, n) => x === "--add-dir" && a[n + 1] === path.join(root, "data", "attachments"));
    assert.ok(i >= 0);
  });

  it("deleting a chat deletes its attachments", () => {
    const { chat } = running();
    const { shot } = upload();
    hub.sendMessage(chat.id, "Look", [shot]);
    const att = path.join(root, "data", "attachments", chat.id);
    assert.ok(fs.existsSync(att));
    hub.deleteChat(chat.id);
    assert.ok(!fs.existsSync(att));
    assert.ok(fs.existsSync(shot));
  });
});
