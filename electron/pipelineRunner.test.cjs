// The one-prompt runner with a fake agent hub: phases run in order, the Critic gates them, fixes go back to
// the same chat, the plan names the game, and stopping really stops.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { EventEmitter } = require("node:events");
const { createRunner } = require("./pipelineRunner.cjs");

const GAME = "egg-rush-a1b2c3";

class FakeHub {
  constructor(reply) {
    this.events = new EventEmitter();
    this.chats = new Map();
    this.reply = reply;
    this.stopped = [];
  }
  createChat({ mode, gameId, title, member = null }) {
    const chat = { id: `c${this.chats.size + 1}`, mode, gameId, title, member, messages: [] };
    this.chats.set(chat.id, chat);
    return chat;
  }
  // reply() returns the text, null (busy until stopped), or { text, error, limits, crash, cost, durationMs }.
  sendMessage(id, text) {
    const chat = this.chats.get(id);
    chat.messages.push({ role: "user", blocks: [{ type: "text", text }] });
    const out = this.reply(chat, text, this);
    if (out === null) return chat; // stays busy until stopped
    const o = typeof out === "string" ? { text: out } : out;
    setImmediate(() => {
      if (o.limits) this.events.emit("event", { chatId: id, kind: "limits", info: o.limits });
      if (o.text != null) chat.messages.push({ role: "assistant", blocks: [{ type: "text", text: o.text }] });
      if (o.error) this.events.emit("event", { chatId: id, kind: "error", message: o.error });
      this.events.emit("event", { chatId: id, kind: "done", cost: o.cost ?? 0.25, durationMs: o.durationMs, ...(o.crash ? { stopped: true } : {}) });
    });
    return chat;
  }
  getChat(id) {
    return this.chats.get(id);
  }
  stop(id) {
    this.stopped.push(id);
    setImmediate(() => this.events.emit("event", { chatId: id, kind: "done", stopped: true }));
    return true;
  }
}

// Roblox Studio over MCP, faked: the open Studios, the console, screenshots and saves (nothing real is touched).
class FakeStudio {
  constructor({ list = [{ id: "s1", name: "Studio" }], console = () => "" } = {}) {
    this.list = list;
    this.console = console;
    this.calls = [];
    this.consoleCalls = 0;
  }
  async studios() {
    return typeof this.list === "function" ? this.list() : this.list;
  }
  async call(tool, args) {
    this.calls.push([tool, args]);
    if (tool === "get_console_output") return { text: this.console(++this.consoleCalls), json: null, images: [] };
    if (tool === "save_place") return { text: '{"status":"Saved"}', json: { status: "Saved" }, images: [] };
    if (tool === "screen_capture") return { text: "", json: null, images: [{ data: Buffer.from("png-bytes").toString("base64"), mimeType: "image/png" }] };
    return { text: "", json: null, images: [] };
  }
}

function setup(reply, game = {}, deps = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-run-"));
  const dir = path.join(root, "games", GAME);
  fs.mkdirSync(dir, { recursive: true });
  let saved = { id: GAME, name: "New game", genre: "", pitch: "", brief: "", placeFile: "", ...(typeof game === "function" ? game(root) : game) };
  const store = { getGame: () => saved, saveGame: (g) => (saved = { ...saved, ...g }) };
  const hub = new FakeHub(reply);
  const events = [];
  const notes = [];
  const sleeps = [];
  const runner = createRunner({
    hub,
    store,
    root,
    send: (ch, payload) => events.push([ch, payload]),
    notify: (n) => notes.push(n),
    sleep: async (ms) => {
      sleeps.push(ms);
    },
    ...deps,
  });
  return { root, dir, hub, runner, store: () => saved, events, notes, sleeps };
}

// Writes the plan when the Director works; the Critic passes everything at 9.
const happy = (chat, text) => {
  if (chat.member === "critic") return 'Fine.\n```review\n{"score": 9, "summary": "ok", "fixes": []}\n```';
  if (chat.member === "director") {
    const dir = text.match(/Write the plan: (.+?)[\\/]plan\.json/)[1];
    fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify({ name: "Egg Rush", genre: "Pet simulator", pitch: "Hatch eggs, collect pets.", coreLoop: ["coins", "eggs"], phases: { map: { brief: "Three zones." } } }));
    return "Plan written.";
  }
  return `Report from ${chat.member || chat.mode}.`;
};

test("runs the design, adopts the plan's name and stops for approval", async () => {
  const { runner, hub, store, dir } = setup(happy);
  runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await runner.idle(GAME);
  const s = runner.get(GAME);
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "approval");
  const design = s.phases[0];
  assert.equal(design.status, "done");
  assert.equal(design.score, 9);
  assert.equal(design.cost, 0.5);
  assert.equal(design.summary, "Plan written.");
  assert.equal(store().name, "Egg Rush");
  assert.equal(store().genre, "Pet simulator");
  assert.equal(store().pitch, "Hatch eggs, collect pets.");
  assert.ok(fs.existsSync(path.join(dir, "pipeline.json")));
  const members = [...hub.chats.values()].map((c) => c.member);
  assert.deepEqual(members, ["director", "critic"]);
});

test("after approval it hands each phase its brief, and the Models phase goes to the Modeler mode", async () => {
  const { runner, hub } = setup(happy);
  runner.start(GAME, { prompt: "A pet simulator", stopAt: "never" });
  await runner.idle(GAME);
  const s = runner.get(GAME);
  assert.equal(s.status, "done");
  assert.ok(s.phases.every((p) => p.status === "done"));
  const mapChat = hub.getChat(s.phases[1].chatId);
  assert.match(mapChat.messages[0].blocks[0].text, /Three zones\./);
  assert.match(mapChat.messages[0].blocks[0].text, /A pet simulator/);
  assert.equal(hub.getChat(s.phases[4].chatId).mode, "model");
  assert.equal(hub.getChat(s.phases[4].chatId).member, null);
});

test("a low score sends the fixes back to the same chat and passes on the second round", async () => {
  let reviews = 0;
  const { runner, hub } = setup((chat, text) => {
    if (chat.member === "critic") {
      reviews++;
      return reviews === 1 ? '```review\n{"score": 5, "summary": "Too vague", "fixes": ["Name the core loop"]}\n```' : '```review\n{"score": 8, "summary": "ok", "fixes": []}\n```';
    }
    return "Plan.";
  });
  runner.start(GAME, { prompt: "A tycoon", stopAt: "design" });
  await runner.idle(GAME);
  const design = runner.get(GAME).phases[0];
  assert.equal(design.status, "done");
  assert.equal(design.attempts, 2);
  const work = hub.getChat(design.chatId);
  assert.equal(work.messages.filter((m) => m.role === "user").length, 2);
  assert.match(work.messages[2].blocks[0].text, /5\/10/);
  assert.match(work.messages[2].blocks[0].text, /Name the core loop/);
});

test("no score from the Critic, even when asked again, waits for the owner", async () => {
  const { runner } = setup((chat) => (chat.member === "critic" ? "I think it is fine." : "Plan."));
  runner.start(GAME, { prompt: "An obby", stopAt: "never" });
  await runner.idle(GAME);
  const s = runner.get(GAME);
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "below-bar");
  assert.match(s.phases[0].review, /no score/i);
});

test("stop ends the running chat and the run", async () => {
  const { runner, hub } = setup((chat) => (chat.member === "director" ? null : "x"));
  runner.start(GAME, { prompt: "A pet simulator", stopAt: "never" });
  await new Promise((r) => setImmediate(r));
  const s = runner.stop(GAME);
  assert.equal(s.status, "stopped");
  await runner.idle(GAME);
  assert.deepEqual(hub.stopped, ["c1"]);
  assert.equal(runner.get(GAME).status, "stopped");
  assert.equal(runner.get(GAME).phases[0].status, "todo");
});

test("a run left 'running' by a closed app reads as interrupted, with the phase where it was", () => {
  const { runner, dir } = setup(happy);
  fs.writeFileSync(path.join(dir, "pipeline.json"), JSON.stringify({ version: 1, prompt: "x", stopAt: "never", status: "running", waiting: null, phases: [{ id: "design", label: "Design", status: "running", attempts: 1 }], log: [] }));
  const s = runner.get(GAME);
  assert.equal(s.status, "interrupted");
  assert.equal(s.stopReason.kind, "crash");
  assert.match(s.stopReason.text, /Design/);
  assert.equal(s.phases[0].status, "running");
});

test("copies the saved place file as a checkpoint before each phase", async () => {
  const root0 = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-place-"));
  const place = path.join(root0, "Egg Rush.rbxl");
  fs.writeFileSync(place, "place-bytes");
  const { runner, root } = setup(happy, { placeFile: place });
  runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await runner.idle(GAME);
  const cp = runner.get(GAME).phases[0].checkpoint;
  assert.match(cp, /^games\/egg-rush-a1b2c3\/checkpoints\/01-design-\d+\.rbxl$/);
  assert.equal(fs.readFileSync(path.join(root, cp), "utf8"), "place-bytes");
});

/* ---------- Overnight: resume (63), budget (64), place saves (65), Studio (66), report (67), fix loop (73), bake (80) ---------- */

const P = require("./pipeline.cjs");
const readState = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "pipeline.json"), "utf8"));
const activePhase = (dir) => readState(dir).phases.find((p) => ["running", "review", "fixing"].includes(p.status))?.id || null;
const userTexts = (chat) => chat.messages.filter((m) => m.role === "user").map((m) => m.blocks[0].text);
// A run with the design done and Map in the middle of its work in chat c1, as a crash leaves it.
function crashedInMap(dir, hub, extra = {}) {
  hub.createChat({ mode: "crew", gameId: GAME, title: "Map", member: "world-builder" });
  let s = P.createPipeline({ prompt: "A pet simulator", stopAt: "never", ...extra, now: 1 });
  s = P.startPhase(s, "design", { chatId: "old-design", now: 2 });
  s = P.finishWork(s, "design", { summary: "Plan written.", now: 3 });
  s = P.applyReview(s, "design", { score: 9, now: 4 });
  s = P.startPhase(s, "map", { chatId: "c1", now: 5 });
  fs.writeFileSync(path.join(dir, "pipeline.json"), JSON.stringify(s));
}

test("Resume picks up the interrupted phase in its own chat, without spending a round", async () => {
  const { runner, hub, dir } = setup(happy);
  crashedInMap(dir, hub);
  assert.equal(runner.get(GAME).status, "interrupted");
  runner.start(GAME, {});
  await runner.idle(GAME);
  const s = runner.get(GAME);
  assert.equal(s.status, "done");
  const map = s.phases.find((p) => p.id === "map");
  assert.equal(map.chatId, "c1");
  assert.equal(map.attempts, 1);
  assert.match(userTexts(hub.getChat("c1"))[0], /cut off/i);
});

test("with resume on (bake), resumeAll goes on by itself; without it the run waits for the button", async () => {
  const off = setup(happy);
  crashedInMap(off.dir, off.hub);
  assert.deepEqual(off.runner.resumeAll([GAME]), []);
  assert.equal(off.runner.get(GAME).status, "interrupted");

  const on = setup(happy);
  crashedInMap(on.dir, on.hub, { bake: { on: true, resume: true } });
  assert.deepEqual(on.runner.resumeAll([GAME, "not-a-game"]), [GAME]);
  await on.runner.idle(GAME);
  assert.equal(on.runner.get(GAME).status, "done");
});

test("a phase the Critic was reviewing when the app died resumes with the Critic, not the work", async () => {
  const { runner, hub, dir } = setup(happy);
  hub.createChat({ mode: "crew", gameId: GAME, title: "Design", member: "director" });
  let s = P.createPipeline({ prompt: "x", stopAt: "design", now: 1 });
  s = P.startPhase(s, "design", { chatId: "c1", now: 2 });
  s = P.finishWork(s, "design", { summary: "Plan written.", now: 3 });
  fs.writeFileSync(path.join(dir, "pipeline.json"), JSON.stringify({ ...s, status: "running" }));
  runner.start(GAME, {});
  await runner.idle(GAME);
  const after = runner.get(GAME);
  assert.equal(after.phases[0].status, "done");
  assert.equal(userTexts(hub.getChat("c1")).length, 0, "the work is not done again");
  assert.equal(hub.getChat(after.phases[0].criticChatId).member, "critic");
});

test("a usage limit holds the run until the reset, then goes on in the same chat", async () => {
  let limited = false;
  const resetAt = Math.floor(Date.now() / 1000) + 3600;
  const holds = [];
  const t = setup((chat, text) => {
    if (chat.member === "director" && !limited) {
      limited = true;
      return { text: "Half a plan", error: `Claude AI usage limit reached|${resetAt}` };
    }
    // The second message is "go on", not the brief: the plan is finished there.
    return chat.member === "director" ? "Plan written." : happy(chat, text);
  });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  for (const [, p] of t.events) if (p.state?.hold) holds.push(p.state.hold);
  const s = t.runner.get(GAME);
  assert.equal(s.phases[0].status, "done");
  assert.equal(t.sleeps.length, 1);
  assert.ok(Math.abs(t.sleeps[0] - (resetAt * 1000 - Date.now() + 60_000)) < 5000, `waited ${t.sleeps[0]} ms`);
  assert.equal(holds[0].kind, "limit");
  assert.equal(s.hold, null);
  const work = userTexts(t.hub.getChat(s.phases[0].chatId));
  assert.equal(work.length, 2);
  assert.match(work[1], /usage limit/i);
});

test("after six limit retries the phase fails and says why", async () => {
  const t = setup((chat) => (chat.member === "director" ? { text: "", error: "API Error: 429 rate_limit_error" } : "x"));
  t.runner.start(GAME, { prompt: "x", stopAt: "never" });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  assert.equal(s.status, "failed");
  assert.match(s.phases[0].error, /429.*gave up after 6 retries/);
  assert.equal(t.sleeps.length, 6);
});

test("Claude Code dying mid-turn is retried in the same chat", async () => {
  let crashed = false;
  const t = setup((chat, text) => {
    if (chat.member === "director" && !crashed) {
      crashed = true;
      return { error: "Claude stopped (code 1)", crash: true };
    }
    return chat.member === "director" ? "Plan written." : happy(chat, text);
  });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  assert.equal(s.phases[0].status, "done");
  assert.match(userTexts(t.hub.getChat(s.phases[0].chatId))[1], /stopped/i);
});

test("the cost cap stops the run cleanly, writes why, the report and a notification", async () => {
  const t = setup(happy, { name: "Egg Rush" });
  t.runner.start(GAME, { prompt: "A pet simulator", bake: { budget: { runUsd: 0.6, runMinutes: null, phaseMinutes: null, phaseUsd: null } } });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  assert.equal(s.status, "stopped");
  assert.equal(s.stopReason.kind, "budget");
  assert.match(s.stopReason.text, /cost cap \(\$0\.75 of \$0\.60\)/);
  const map = s.phases.find((p) => p.id === "map");
  assert.equal(map.status, "todo");
  assert.equal(map.resume, true);
  const report = JSON.parse(fs.readFileSync(path.join(t.dir, "report", "report.json"), "utf8"));
  assert.equal(report.stopReason.kind, "budget");
  assert.ok(fs.readFileSync(path.join(t.dir, "report", "index.md"), "utf8").includes("cost cap"));
  assert.equal(t.notes.length, 1);
  assert.match(t.notes[0].title, /Egg Rush.*Stopped/);
  assert.match(t.notes[0].body, /cost cap/);
});

test("the time cap stops a turn that runs too long", async () => {
  const t = setup((chat) => (chat.member === "director" ? null : "x"));
  t.runner.start(GAME, { prompt: "x", bake: { budget: { phaseMinutes: 0.001, runMinutes: null, runUsd: null, phaseUsd: null } } });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  assert.equal(s.status, "stopped");
  assert.match(s.stopReason.text, /Design reached its time cap/);
  assert.deepEqual(t.hub.stopped, ["c1"]);
});

test("the Bake start: autopilot with a budget, resume and notifications; the budget can be edited later", () => {
  const t = setup((chat) => (chat.member === "director" ? null : "x"));
  const s = t.runner.start(GAME, { prompt: "A tycoon", stopAt: "design", bake: { budget: { runUsd: 10 } } });
  assert.equal(s.stopAt, "never");
  assert.equal(s.bake.on, true);
  assert.equal(s.bake.resume, true);
  assert.equal(s.bake.notify, true);
  assert.equal(s.budget.runUsd, 10);
  const edited = t.runner.setBake(GAME, { budget: { runUsd: 15, runMinutes: 300 }, resume: false });
  assert.equal(edited.budget.runUsd, 15);
  assert.equal(edited.budget.runMinutes, 300);
  assert.equal(edited.bake.resume, false);
  t.runner.stop(GAME);
});

test("saves only RoMaker's own place, only when allowed, and only in the Studio that has it open", async () => {
  const own = (root) => {
    const file = path.join(root, "games", GAME, "place", "Egg Rush.rbxl");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "x");
    return { placeFile: file };
  };
  // Allowed, own place, open in Studio s2: saved there after the phase passed.
  let studio = new FakeStudio();
  let t = setup(happy, own, { studio });
  studio.list = [{ id: "s1", name: "Owner", file: "C:/Users/owner/Desktop/Mine.rbxl" }, { id: "s2", name: "Egg Rush", file: t.store().placeFile }];
  assert.deepEqual(t.runner.options(GAME), { savePlace: false });
  t.runner.setOptions(GAME, { savePlace: true });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  assert.deepEqual(studio.calls.filter((c) => c[0] === "save_place"), [["save_place", { studio_id: "s2" }]]);
  assert.equal(t.runner.get(GAME).phases[0].saved, "Saved");

  // Not allowed (the default): never saved.
  studio = new FakeStudio();
  t = setup(happy, own, { studio });
  studio.list = [{ id: "s2", file: t.store().placeFile }];
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  assert.equal(studio.calls.filter((c) => c[0] === "save_place").length, 0);

  // Allowed, but the place is the owner's own file elsewhere: never saved, and the log says why.
  studio = new FakeStudio({ list: [{ id: "s1", file: path.join(os.tmpdir(), "Mine.rbxl") }] });
  t = setup(happy, { placeFile: path.join(os.tmpdir(), "Mine.rbxl") }, { studio });
  t.runner.setOptions(GAME, { savePlace: true });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  assert.equal(studio.calls.filter((c) => c[0] === "save_place").length, 0);
  assert.ok(t.runner.get(GAME).log.some((l) => /Not saved.*not RoMaker's own/.test(l.text)));

  // Allowed and own, but no Studio has it open: not saved.
  studio = new FakeStudio({ list: [{ id: "s1", file: "C:/Users/owner/Desktop/Mine.rbxl" }] });
  t = setup(happy, own, { studio });
  t.runner.setOptions(GAME, { savePlace: true });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  assert.equal(studio.calls.filter((c) => c[0] === "save_place").length, 0);
  assert.ok(t.runner.get(GAME).log.some((l) => /Not saved.*no open Studio/.test(l.text)));
});

test("visual phases: Studio restored without focus and minimized again, a screenshot for the report, the video rule in the brief", async () => {
  const studio = new FakeStudio();
  const calls = [];
  let dir;
  const window = {
    restore: async () => {
      calls.push(["restore", activePhase(dir)]);
      return { found: true, wasMinimized: true };
    },
    minimize: async () => {
      calls.push(["minimize", activePhase(dir)]);
      return { found: true, minimized: true };
    },
  };
  const t = setup(happy, {}, { studio, window });
  dir = t.dir;
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "playable" });
  await t.runner.idle(GAME);
  const restored = [...new Set(calls.filter((c) => c[0] === "restore").map((c) => c[1]))];
  assert.deepEqual(restored, ["map", "ui", "models", "animation", "playtest"]);
  assert.equal(calls.filter((c) => c[0] === "restore").length, calls.filter((c) => c[0] === "minimize").length);
  assert.ok(fs.existsSync(path.join(t.dir, "report", "media", "02-map.png")));
  assert.ok(fs.existsSync(path.join(t.dir, "report", "media", "08-playtest.png")));
  const s = t.runner.get(GAME);
  const brief = userTexts(t.hub.getChat(s.phases.find((p) => p.id === "playtest").chatId))[0];
  assert.match(brief, /game:IsLoaded\(\)/);
  assert.match(brief, /```checks/);
  assert.doesNotMatch(userTexts(t.hub.getChat(s.phases[0].chatId))[0], /IsLoaded/);
});

test("the fix loop sends console errors to the Scripter, three rounds at most, then the Critic hears what is left", async () => {
  const err = (n) => `ServerScriptService.Shop:${n}: attempt to index nil with 'Coins'`;
  // Every look at the console finds one more error than the last one.
  const studio = new FakeStudio({ console: (n) => ["boot", ...Array.from({ length: n - 1 }, (_, i) => err(i + 1))].join("\n") });
  const t = setup(happy, {}, { studio });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "playable" });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  const playtest = s.phases.find((p) => p.id === "playtest");
  assert.equal(playtest.status, "done");
  assert.equal(playtest.fixLoop.rounds, 3);
  assert.equal(playtest.fixLoop.resolved, false);
  assert.deepEqual(playtest.fixLoop.remaining, [err(4)]);
  const fix = t.hub.getChat(playtest.fixChatId);
  assert.equal(fix.member, "scripter");
  const sent = userTexts(fix);
  assert.equal(sent.length, 3);
  assert.match(sent[0], /round 1 of 3/);
  assert.match(sent[0], /Shop:1:/);
  assert.match(sent[2], /Shop:3:/);
  assert.match(userTexts(t.hub.getChat(playtest.criticChatId))[0], /Fix loop: after 3 rounds/);
});

test("the fix loop ends as soon as the Scripter's round leaves no new errors", async () => {
  const studio = new FakeStudio({ console: (n) => (n === 1 ? "boot" : "boot\nWorkspace.Egg:5: attempt to call a nil value") });
  const t = setup(happy, {}, { studio });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "playable" });
  await t.runner.idle(GAME);
  const playtest = t.runner.get(GAME).phases.find((p) => p.id === "playtest");
  assert.deepEqual(playtest.fixLoop, { rounds: 1, resolved: true, remaining: [] });
});

test("no Studio: a bake run waits for it, then stops with the reason; a normal run stops at once", async () => {
  const studio = new FakeStudio({ list: [] });
  const t = setup(happy, {}, { studio });
  t.runner.start(GAME, { prompt: "A pet simulator", bake: {} });
  await t.runner.idle(GAME);
  const s = t.runner.get(GAME);
  assert.equal(s.phases[0].status, "done", "the design needs no Studio");
  assert.equal(s.status, "stopped");
  assert.equal(s.stopReason.kind, "studio");
  assert.match(s.stopReason.text, /Studio was not open for 30 min/);
  assert.equal(t.sleeps.length, 30);

  const n = setup(happy, {}, { studio: new FakeStudio({ list: [] }) });
  n.runner.start(GAME, { prompt: "A pet simulator", stopAt: "never" });
  await n.runner.idle(GAME);
  assert.match(n.runner.get(GAME).stopReason.text, /Roblox Studio is not open/);
  assert.equal(n.sleeps.length, 0);
});

test("notifies when the run waits for approval and when it finishes, and writes the report each time", async () => {
  const t = setup(happy, { name: "Egg Rush" });
  t.runner.start(GAME, { prompt: "A pet simulator", stopAt: "design" });
  await t.runner.idle(GAME);
  assert.equal(t.notes.length, 1);
  assert.match(t.notes[0].title, /Waiting for your approval/);
  assert.equal(t.runner.report(GAME).status, "paused");
  t.runner.approve(GAME);
  await t.runner.idle(GAME);
  assert.equal(t.notes.length, 2);
  assert.match(t.notes[1].title, /Finished/);
  assert.match(t.notes[1].body, /9\/9 phases/);
  assert.equal(t.runner.report(GAME).status, "done");
  // The owner's own Stop is not news: no notification.
  t.runner.stop(GAME);
  assert.equal(t.notes.length, 2);
});
