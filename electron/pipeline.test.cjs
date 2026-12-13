// The one-prompt pipeline's state: phases in order, the Critic's gate, fix rounds, stop points, re-runs.
const test = require("node:test");
const assert = require("node:assert");
const P = require("./pipeline.cjs");

const fresh = (stopAt = "never") => P.createPipeline({ prompt: "A pet simulator with eggs", stopAt, now: 1000 });
const phase = (s, id) => s.phases.find((p) => p.id === id);
// Runs one phase through work and a passing review.
function pass(s, id, score = 9) {
  s = P.startPhase(s, id, { chatId: `chat-${id}`, now: 2000 });
  s = P.finishWork(s, id, { cost: 0.5, summary: `${id} done`, now: 3000 });
  return P.applyReview(s, id, { score, fixes: [], summary: "ok", now: 4000 });
}

test("a new pipeline lists the phases in order, all to do", () => {
  const s = fresh();
  assert.deepEqual(
    s.phases.map((p) => p.id),
    ["design", "map", "systems", "ui", "models", "animation", "sound", "playtest", "polish"],
  );
  assert.equal(s.status, "ready");
  assert.equal(phase(s, "models").mode, "model");
  assert.equal(phase(s, "design").member, "director");
  assert.ok(s.phases.every((p) => p.status === "todo" && p.attempts === 0));
  assert.equal(P.nextPhase(s).id, "design");
});

test("rejects an empty prompt and an unknown stop point", () => {
  assert.throws(() => P.createPipeline({ prompt: "  " }), /Say what game/);
  assert.throws(() => P.createPipeline({ prompt: "x", stopAt: "later" }), /stop/);
});

test("work goes to review, a score of 8 or more passes and the next phase is up", () => {
  let s = fresh();
  s = P.startPhase(s, "design", { chatId: "c1", now: 2000 });
  assert.equal(s.status, "running");
  assert.equal(phase(s, "design").status, "running");
  assert.equal(phase(s, "design").attempts, 1);
  s = P.finishWork(s, "design", { cost: 0.4, summary: "plan written", now: 3000 });
  assert.equal(phase(s, "design").status, "review");
  s = P.applyReview(s, "design", { score: 8, fixes: [], summary: "clear plan", cost: 0.1, now: 4000 });
  assert.equal(phase(s, "design").status, "done");
  assert.equal(phase(s, "design").score, 8);
  assert.equal(phase(s, "design").cost, 0.5);
  assert.equal(phase(s, "design").endedAt, 4000);
  assert.equal(P.nextPhase(s).id, "map");
  assert.equal(s.status, "running");
});

test("a low score sends the Critic's fixes back, up to three rounds, then waits for the owner", () => {
  let s = fresh();
  s = P.startPhase(s, "design", { chatId: "c1", now: 2000 });
  s = P.finishWork(s, "design", { summary: "plan", now: 3000 });
  s = P.applyReview(s, "design", { score: 5, fixes: ["name the core loop"], now: 4000 });
  assert.equal(phase(s, "design").status, "fixing");
  assert.deepEqual(phase(s, "design").fixes, ["name the core loop"]);
  for (const n of [2, 3]) {
    s = P.startFix(s, "design", { now: 5000 });
    assert.equal(phase(s, "design").attempts, n);
    s = P.finishWork(s, "design", { summary: "plan v" + n, now: 6000 });
    s = P.applyReview(s, "design", { score: 6, fixes: ["still vague"], now: 7000 });
  }
  assert.equal(phase(s, "design").status, "review");
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "below-bar");
  assert.equal(P.nextPhase(s), null);
  // The owner accepts it as it is: the phase is done and the run goes on.
  s = P.approve(s, { now: 8000 });
  assert.equal(phase(s, "design").status, "done");
  assert.equal(phase(s, "design").accepted, true);
  assert.equal(s.status, "running");
  assert.equal(P.nextPhase(s).id, "map");
});

test("stops for approval after the design when asked to", () => {
  let s = pass(fresh("design"), "design");
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "approval");
  assert.equal(P.nextPhase(s), null);
  s = P.approve(s, { now: 5000 });
  assert.equal(s.status, "running");
  assert.equal(P.nextPhase(s).id, "map");
});

test("stops after the first playable version (the playtest) when asked to", () => {
  let s = fresh("playable");
  for (const id of ["design", "map", "systems", "ui", "models", "animation", "sound"]) {
    s = pass(s, id);
    assert.equal(s.status, "running", `still running after ${id}`);
  }
  s = pass(s, "playtest");
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "approval");
});

test("on autopilot it runs to the end and adds up time and cost", () => {
  let s = fresh();
  for (const p of P.PHASES) s = pass(s, p.id);
  assert.equal(s.status, "done");
  assert.equal(P.nextPhase(s), null);
  const t = P.totals(s);
  assert.equal(t.done, 9);
  assert.equal(t.cost, 4.5);
});

test("a failed phase stops the run; re-running one phase resets only that phase", () => {
  let s = pass(fresh(), "design");
  s = pass(s, "map");
  s = P.startPhase(s, "systems", { chatId: "c3", now: 5000 });
  s = P.finishWork(s, "systems", { error: "Studio is not open", now: 6000 });
  assert.equal(phase(s, "systems").status, "failed");
  assert.equal(phase(s, "systems").error, "Studio is not open");
  assert.equal(s.status, "failed");
  s = P.rerun(s, "map", { now: 7000 });
  assert.equal(phase(s, "map").status, "todo");
  assert.equal(phase(s, "map").attempts, 0);
  assert.equal(phase(s, "map").score, null);
  assert.equal(phase(s, "design").status, "done");
  assert.equal(phase(s, "systems").status, "failed");
  assert.equal(s.status, "ready");
  assert.equal(P.nextPhase(s).id, "map");
});

test("stopping keeps finished phases and puts the running one back to do", () => {
  let s = pass(fresh(), "design");
  s = P.startPhase(s, "map", { chatId: "c2", now: 5000 });
  s = P.stop(s, { now: 6000 });
  assert.equal(s.status, "stopped");
  assert.equal(phase(s, "map").status, "todo");
  assert.equal(phase(s, "design").status, "done");
  assert.equal(P.nextPhase(s), null, "a stopped run does not go on by itself");
  assert.equal(P.nextPhase(P.approve(s, { now: 7000 })).id, "map");
});

test("the functions never change the state they are given", () => {
  const s = fresh();
  const before = JSON.stringify(s);
  P.startPhase(s, "design", { chatId: "c", now: 1 });
  assert.equal(JSON.stringify(s), before);
});

test("reads the Critic's review block, with a plain 'Score: n/10' as a fallback", () => {
  const text = 'Looks fine.\n```review\n{"score": 7, "summary": "map is empty in the north", "fixes": ["add trees north", 5]}\n```\nBye';
  assert.deepEqual(P.parseReview(text), { score: 7, summary: "map is empty in the north", fixes: ["add trees north"] });
  assert.deepEqual(P.parseReview("Overall. Score: 9/10 — great."), { score: 9, summary: "", fixes: [] });
  assert.equal(P.parseReview("no score here"), null);
  assert.equal(P.parseReview('```review\n{"score": 42}\n```'), null);
});

test("holding a phase for the owner pauses the run with the reason", () => {
  let s = fresh();
  s = P.startPhase(s, "design", { chatId: "c1", checkpoint: "games/x/checkpoints/01-design.rbxl", now: 2000 });
  assert.equal(phase(s, "design").checkpoint, "games/x/checkpoints/01-design.rbxl");
  s = P.finishWork(s, "design", { summary: "plan", now: 3000 });
  s = P.holdForOwner(s, "design", { reason: "The Critic gave no score.", now: 4000 });
  assert.equal(s.status, "paused");
  assert.equal(s.waiting, "below-bar");
  assert.equal(phase(s, "design").status, "review");
  assert.equal(phase(s, "design").review, "The Critic gave no score.");
  s = P.approve(s, { now: 5000 });
  assert.equal(phase(s, "design").status, "done");
  assert.equal(P.nextPhase(s).id, "map");
});

/* ---------- Overnight runs: resume after a crash (63) and the budget (64) ---------- */

test("a crash interrupts the run but keeps each phase where it was", () => {
  let s = pass(fresh(), "design");
  s = P.startPhase(s, "map", { chatId: "c2", now: 5000 });
  s = P.interrupt(s, { reason: "RoMaker closed while Map was running.", now: 6000 });
  assert.equal(s.status, "interrupted");
  assert.equal(s.stopReason.kind, "crash");
  assert.match(s.stopReason.text, /RoMaker closed/);
  assert.equal(phase(s, "map").status, "running");
  assert.equal(P.nextPhase(s), null, "an interrupted run waits for Resume");
});

test("resuming picks up the unfinished phase in its own chat without spending a Critic round", () => {
  let s = pass(fresh(), "design");
  s = P.startPhase(s, "map", { chatId: "c2", now: 5000 });
  s = P.interrupt(s, { reason: "crash", now: 6000 });
  s = P.resume(s, { now: 7000 });
  assert.equal(s.status, "running");
  assert.equal(s.stopReason, null);
  assert.equal(phase(s, "map").status, "todo");
  assert.equal(phase(s, "map").resume, true);
  assert.equal(phase(s, "map").chatId, "c2");
  assert.equal(P.nextPhase(s).id, "map");
  s = P.startPhase(s, "map", { chatId: "c2", now: 8000 });
  assert.equal(phase(s, "map").attempts, 1, "the crash does not count as a round");
  assert.equal(phase(s, "map").resume, undefined);
  assert.equal(phase(s, "map").startedAt, 5000);
});

test("a phase the Critic was reviewing or that was being fixed resumes right there", () => {
  let s = P.startPhase(fresh(), "design", { chatId: "c1", now: 2000 });
  s = P.finishWork(s, "design", { summary: "plan", now: 3000 });
  s = P.interrupt(s, { reason: "crash", now: 4000 });
  s = P.resume(s, { now: 5000 });
  assert.equal(phase(s, "design").status, "review");
  // approve() is what the Resume button calls; it resumes an interrupted run the same way.
  let f = P.startPhase(fresh(), "design", { chatId: "c1", now: 2000 });
  f = P.finishWork(f, "design", { summary: "plan", now: 3000 });
  f = P.applyReview(f, "design", { score: 4, fixes: ["more"], now: 3500 });
  f = P.interrupt(f, { reason: "crash", now: 4000 });
  f = P.approve(f, { now: 5000 });
  assert.equal(f.status, "running");
  assert.equal(phase(f, "design").status, "fixing");
});

test("usage adds up per phase: cost, working time and waiting time", () => {
  let s = P.startPhase(fresh(), "design", { chatId: "c1", now: 2000 });
  s = P.addUsage(s, "design", { cost: 0.3, ms: 60_000 });
  s = P.addUsage(s, "design", { ms: 30_000, waitMs: 120_000 });
  assert.equal(phase(s, "design").cost, 0.3);
  assert.equal(phase(s, "design").ms, 90_000);
  assert.equal(phase(s, "design").waitMs, 120_000);
  const t = P.totals(s);
  assert.equal(t.workMs, 90_000);
  assert.equal(t.runMs, 210_000);
});

test("the budget: run and phase caps on cost and time, with the reason in words", () => {
  let s = P.createPipeline({ prompt: "x", stopAt: "never", budget: { runUsd: 2, runMinutes: 60, phaseUsd: 1, phaseMinutes: 10 }, now: 1 });
  assert.deepEqual(s.budget, { runUsd: 2, runMinutes: 60, phaseUsd: 1, phaseMinutes: 10 });
  s = P.startPhase(s, "design", { chatId: "c1", now: 2 });
  assert.equal(P.budgetCheck(s, "design"), null);
  s = P.addUsage(s, "design", { cost: 1.1 });
  let over = P.budgetCheck(s, "design");
  assert.equal(over.scope, "phase");
  assert.match(over.text, /Design.*cost cap.*\$1\.10 of \$1\.00/);
  s = P.setBudget(s, { phaseUsd: null, phaseMinutes: 10, runUsd: 2, runMinutes: 60 });
  assert.equal(P.budgetCheck(s, "design"), null);
  s = P.addUsage(s, "design", { ms: 11 * 60_000 });
  assert.match(P.budgetCheck(s, "design").text, /Design.*time cap.*11 min of 10 min/);
  s = P.setBudget(s, { runUsd: 1, runMinutes: 60 });
  over = P.budgetCheck(s, "design");
  assert.equal(over.scope, "run");
  assert.match(over.text, /run.*cost cap/i);
  s = P.setBudget(s, { runMinutes: 5 });
  assert.match(P.budgetCheck(s, null).text, /run.*time cap/i);
  // Without a budget nothing is ever over.
  assert.equal(P.budgetCheck(fresh(), "design"), null);
});

test("time left before a cap, for the timer that stops a long turn", () => {
  let s = P.createPipeline({ prompt: "x", stopAt: "never", budget: { runMinutes: 60, phaseMinutes: 10 }, now: 1 });
  s = P.addUsage(s, "design", { ms: 4 * 60_000 });
  assert.equal(P.timeLeft(s, "design"), 6 * 60_000);
  s = P.addUsage(s, "map", { waitMs: 55 * 60_000 });
  assert.equal(P.timeLeft(s, "design"), 1 * 60_000, "waits count for the run, not for the phase");
  assert.equal(P.timeLeft(fresh(), "design"), Infinity);
});

test("stopping for a reason keeps it; continuing gives the phase a fresh allowance", () => {
  let s = P.createPipeline({ prompt: "x", stopAt: "never", budget: { phaseUsd: 1 }, now: 1 });
  s = P.startPhase(s, "design", { chatId: "c1", now: 2 });
  s = P.addUsage(s, "design", { cost: 1.5 });
  const over = P.budgetCheck(s, "design");
  s = P.stopFor(s, { ...over, kind: "budget", now: 3 });
  assert.equal(s.status, "stopped");
  assert.equal(s.stopReason.kind, "budget");
  assert.equal(s.stopReason.phase, "design");
  assert.equal(phase(s, "design").status, "todo");
  assert.match(s.log.at(-1).text, /cost cap/);
  s = P.approve(s, { now: 4 });
  assert.equal(s.status, "running");
  assert.equal(s.stopReason, null);
  assert.equal(P.budgetCheck(s, "design"), null, "the owner's Continue grants the phase another allowance");
});

test("holds (a usage-limit wait) show on the state and clear", () => {
  let s = P.startPhase(fresh(), "design", { chatId: "c1", now: 2 });
  s = P.setHold(s, { kind: "limit", until: 99_000, text: "Claude usage limit" }, { now: 3 });
  assert.deepEqual(s.hold, { kind: "limit", until: 99_000, text: "Claude usage limit", since: 3 });
  s = P.setHold(s, null, { now: 4 });
  assert.equal(s.hold, null);
});

test("a bake run never stops for approval and carries its options", () => {
  const s = P.createPipeline({ prompt: "x", stopAt: "never", bake: { on: true, resume: true, notify: true, report: true }, now: 1 });
  assert.equal(s.bake.on, true);
  assert.equal(s.bake.resume, true);
  const plain = fresh();
  assert.equal(plain.bake.on, false);
  assert.equal(plain.bake.notify, true);
  assert.deepEqual(plain.budget, { runMinutes: null, runUsd: null, phaseMinutes: null, phaseUsd: null });
  const changed = P.setBake(plain, { on: true, resume: true });
  assert.equal(changed.bake.resume, true);
  assert.equal(changed.bake.notify, true);
});

test("notes and phase patches go through the state functions", () => {
  let s = P.note(fresh(), "Saved the place", { now: 5 });
  assert.equal(s.log.at(-1).text, "Saved the place");
  s = P.patchPhase(s, "playtest", { fixLoop: { rounds: 1, resolved: true, remaining: [] }, status: "done" });
  assert.equal(phase(s, "playtest").fixLoop.rounds, 1);
  assert.equal(phase(s, "playtest").status, "todo", "patchPhase never changes the status");
});
