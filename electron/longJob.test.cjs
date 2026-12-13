const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const J = require("./longJob.cjs");

const todo = (n, done) => Array.from({ length: n }, (_, i) => ({ content: `Step ${i + 1}`, status: i < done ? "completed" : i === done ? "in_progress" : "pending" }));
const H = 3600 * 1000;

describe("long jobs: reading the plan", () => {
  it("takes the last TodoWrite of the turn, or keeps the previous plan", () => {
    const blocks = [
      { type: "tool", name: "TodoWrite", input: { todos: todo(3, 0) } },
      { type: "text", text: "ok" },
      { type: "tool", name: "TodoWrite", input: { todos: todo(3, 1) } },
    ];
    assert.equal(J.latestTodos(blocks, null).filter((t) => t.status === "completed").length, 1);
    const prev = todo(2, 2);
    assert.equal(J.latestTodos([{ type: "text", text: "hi" }], prev), prev);
  });

  it("counts done and total", () => {
    assert.deepEqual(J.progress(todo(7, 3)), { total: 7, done: 3 });
    assert.deepEqual(J.progress(null), { total: 0, done: 0 });
  });

  it("knows when the agent waits for the owner", () => {
    assert.equal(J.wantsOwner("Here is the plan. [WAIT]"), true);
    assert.equal(J.wantsOwner('```questions\n{"questions":[]}\n```'), true);
    assert.equal(J.wantsOwner("Done with step 3, going on."), false);
  });

  it("hears a short stop", () => {
    for (const w of ["stop", "Stop!", " zastav ", "stůj", "přestaň."]) assert.equal(J.isStopWord(w), true, w);
    for (const w of ["stop the music in the lobby", "zastavení času", "ok"]) assert.equal(J.isStopWord(w), false, w);
  });
});

describe("long jobs: what happens after a turn", () => {
  const base = { now: 10 * H, capMs: 10 * H, stopped: false, error: null, waiting: false };

  it("a plan of one or two steps stays a quick chat", () => {
    const r = J.nextStep({ ...base, job: null, todos: todo(2, 1) });
    assert.equal(r.action, "none");
    assert.equal(r.job, null);
  });

  it("a plan of 3+ steps with work left keeps going (owner, 2026-12-04: it stopped after an hour with work left)", () => {
    const r = J.nextStep({ ...base, job: null, todos: todo(4, 3) });
    assert.equal(r.action, "continue");
    assert.equal(J.nextStep({ ...base, job: null, todos: todo(4, 4) }).action, "none");
  });

  it("a plan of 6+ open steps starts a long job by itself and continues", () => {
    const r = J.nextStep({ ...base, job: null, todos: todo(8, 1) });
    assert.equal(r.action, "continue");
    assert.equal(r.job.total, 8);
    assert.equal(r.job.done, 1);
    assert.equal(r.job.startedAt, base.now);
  });

  it("a job counts its time from the start of the turn that made the plan (it showed '1 min so far' after 40 min)", () => {
    const r = J.nextStep({ ...base, job: null, todos: todo(8, 1), startedAt: base.now - 40 * 60 * 1000 });
    assert.equal(r.job.startedAt, base.now - 40 * 60 * 1000);
    assert.match(J.continueText(r.job, todo(8, 1), base.now), /40 min so far/);
  });

  it("knows when a turn left helpers working in the background", () => {
    assert.equal(J.backgroundHelpers([{ type: "tool", name: "Agent", input: { subagent_type: "team-critic", run_in_background: true } }]), 1);
    assert.equal(J.backgroundHelpers([{ type: "tool", name: "Task", input: { run_in_background: true } }, { type: "tool", name: "Agent", input: {} }]), 1);
    assert.equal(J.backgroundHelpers([{ type: "text", text: "hi" }]), 0);
  });

  it("knows the usage-limit error and when it resets", () => {
    const now = new Date(2026, 11, 6, 17, 23).getTime();
    const at = J.limitResetAt("You've hit your 5-hour limit · resets 6:50pm (Europe/Prague)", now);
    assert.equal(new Date(at).getHours(), 18);
    assert.equal(new Date(at).getMinutes(), 50);
    const next = J.limitResetAt("You've hit your limit · resets 1am", now);
    assert.ok(next > now && new Date(next).getHours() === 1);
    assert.equal(J.limitResetAt("Claude stopped (code 1)", now), null);
    assert.equal(J.isLimitError("You've hit your weekly limit · resets Dec 9"), true);
    assert.equal(J.isLimitError("Claude stopped (code 1)"), false);
  });

  it("a plan that waits for the owner's yes does not start yet", () => {
    const r = J.nextStep({ ...base, waiting: true, job: null, todos: todo(8, 0) });
    assert.equal(r.action, "none");
    assert.equal(r.job, null);
  });

  it("a running job pauses (stays) while the agent waits for the owner", () => {
    const job = { startedAt: base.now - H, total: 8, done: 2, stalls: 0 };
    const r = J.nextStep({ ...base, waiting: true, job, todos: todo(8, 3) });
    assert.equal(r.action, "none");
    assert.ok(r.job);
  });

  it("progress resets the stall count; no progress three times ends it as stuck", () => {
    let job = { startedAt: base.now - H, total: 8, done: 2, stalls: 2 };
    let r = J.nextStep({ ...base, job, todos: todo(8, 3) });
    assert.equal(r.action, "continue");
    assert.equal(r.job.stalls, 0);
    job = r.job;
    r = J.nextStep({ ...base, job, todos: todo(8, 3) });
    r = J.nextStep({ ...base, job: r.job, todos: todo(8, 3) });
    assert.equal(r.action, "continue");
    r = J.nextStep({ ...base, job: r.job, todos: todo(8, 3) });
    assert.equal(r.action, "end");
    assert.equal(r.reason, "stuck");
  });

  it("ends when every step is done, on Stop, on an error and at the time cap", () => {
    const job = { startedAt: base.now - H, total: 8, done: 7, stalls: 0 };
    assert.equal(J.nextStep({ ...base, job, todos: todo(8, 8) }).reason, "done");
    assert.equal(J.nextStep({ ...base, job, stopped: true, todos: todo(8, 7) }).reason, "stopped");
    assert.equal(J.nextStep({ ...base, job, error: "boom", todos: todo(8, 7) }).reason, "error");
    const old = { ...job, startedAt: base.now - 11 * H };
    assert.equal(J.nextStep({ ...base, job: old, todos: todo(8, 7) }).reason, "cap");
    for (const reason of ["done", "stopped", "error", "cap"]) {
      const r = J.nextStep({ ...base, job, todos: todo(8, 8), stopped: reason === "stopped", error: reason === "error" ? "x" : null });
      assert.equal(r.job, null);
    }
  });

  it("Stop or an error with no job changes nothing", () => {
    assert.equal(J.nextStep({ ...base, job: null, stopped: true, todos: todo(8, 1) }).action, "none");
  });
});

describe("long jobs: messages", () => {
  it("the continue message names the step and says not to ask", () => {
    const text = J.continueText({ startedAt: 0, total: 12, done: 4 }, todo(12, 4), 2 * H + 10 * 60 * 1000);
    assert.match(text, /step 5 of 12/);
    assert.match(text, /2 h 10 min/);
    assert.match(text, /Step 5/);
    assert.match(text, /without asking/i);
  });

  it("elapsed time reads like a person would say it", () => {
    assert.equal(J.formatElapsed(45 * 1000), "1 min");
    assert.equal(J.formatElapsed(59 * 60 * 1000), "59 min");
    assert.equal(J.formatElapsed(3 * H), "3 h");
    assert.equal(J.formatElapsed(3 * H + 5 * 60 * 1000), "3 h 5 min");
  });

  it("the note for a message written during a job asks for a one-line answer", () => {
    assert.match(J.DURING_JOB_NOTE, /one line/);
    assert.match(J.DURING_JOB_NOTE, /continue/);
  });
});

describe("team members as subagents", () => {
  it("turns a team page into a plugin agent file", () => {
    const f = J.teamAgentFile({ id: "modeler", title: "Modeler", role: "3D models in Blender" }, "# Modeler\n\nI build models.");
    assert.equal(f.name, "team-modeler.md");
    assert.match(f.content, /^---\nname: team-modeler\n/);
    assert.match(f.content, /description: '.*Modeler.*3D models in Blender.*'/);
    assert.match(f.content, /I build models\./);
    assert.doesNotMatch(f.content, /\ntools:/);
    // A helper keeps to its own Studio folder and leaves Play, saving and restoring to the lead.
    assert.match(f.content, /only inside the folder/);
    assert.match(f.content, /Never Play, save/);
  });

  it("escapes quotes in the description", () => {
    const f = J.teamAgentFile({ id: "qa", title: "QA", role: "the owner's tester" }, "x");
    assert.match(f.content, /owner''s tester/);
  });

  it("runs the Critic on Sonnet to save tokens; builders inherit the chat's model", () => {
    assert.match(J.teamAgentFile({ id: "critic", title: "Critic" }, "x").content, /\nmodel: sonnet\n/);
    assert.match(J.teamAgentFile({ id: "modeler", title: "Modeler" }, "x").content, /\nmodel: inherit\n/);
    // Settings → Helpers model: Sonnet for the builders when the owner picks it; the Critic stays on Sonnet.
    assert.match(J.teamAgentFile({ id: "modeler", title: "Modeler" }, "x", { helperModel: "sonnet" }).content, /\nmodel: sonnet\n/);
    assert.match(J.teamAgentFile({ id: "modeler", title: "Modeler" }, "x", { helperModel: "junk" }).content, /\nmodel: inherit\n/);
  });
});
