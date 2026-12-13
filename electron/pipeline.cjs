// The one-prompt pipeline (roadmap wave B): one prompt → a plan → phases run by RoMaker's agent team → the
// Critic scores each phase (8/10 to pass, up to three fix rounds) → a game. This file is the state alone, as
// pure functions that return a new state (tested in pipeline.test.cjs); pipelineRunner.cjs drives the chats.
// Overnight runs (roadmap 63–64, 80): a run can be interrupted by a crash and resumed where it was, carries a
// budget (cost and time caps per run and per phase) and its bake options (resume, notify, report).
const { normalizeBudget } = require("./bake.cjs");

/** The phases in order. member = the team page (library/team/<member>.md); mode = the chat mode that runs it. */
const PHASES = [
  { id: "design", label: "Design", member: "director", mode: "crew" },
  { id: "map", label: "Map", member: "world-builder", mode: "crew" },
  { id: "systems", label: "Systems", member: "scripter", mode: "crew" },
  { id: "ui", label: "UI", member: "ui-designer", mode: "crew" },
  { id: "models", label: "Models", member: "modeler", mode: "model" },
  { id: "animation", label: "Animation", member: "animator", mode: "crew" },
  { id: "sound", label: "Sound", member: "sound", mode: "crew" },
  { id: "playtest", label: "Playtest", member: "qa", mode: "crew" },
  { id: "polish", label: "Polish", member: "designer", mode: "crew" },
];
const PASS = 8;
const MAX_ATTEMPTS = 3;
// Where the run waits for the owner: never (autopilot), after the design, after the first playable version.
const STOPS = { never: null, design: "design", playable: "playtest" };

const clone = (s) => JSON.parse(JSON.stringify(s));
const find = (s, id) => {
  const p = s.phases.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown phase: ${id}`);
  return p;
};
const log = (s, now, text) => {
  s.log.push({ at: now, text });
  if (s.log.length > 200) s.log.splice(0, s.log.length - 200);
};

const BAKE_OFF = { on: false, resume: false, notify: true, report: true };

function createPipeline({ prompt, stopAt = "design", budget = null, bake = null, now = Date.now() } = {}) {
  const words = String(prompt || "").trim();
  if (!words) throw new Error("Say what game to make.");
  if (!(stopAt in STOPS)) throw new Error(`Unknown stop point: ${stopAt}`);
  return {
    version: 1,
    prompt: words.slice(0, 4000),
    stopAt,
    status: "ready",
    waiting: null,
    stopReason: null,
    hold: null,
    budget: normalizeBudget(budget),
    bake: { ...BAKE_OFF, ...(bake || {}) },
    createdAt: now,
    updatedAt: now,
    phases: PHASES.map((p) => ({
      ...p,
      status: "todo",
      attempts: 0,
      chatId: null,
      criticChatId: null,
      startedAt: null,
      endedAt: null,
      cost: 0,
      ms: 0,
      waitMs: 0,
      score: null,
      fixes: [],
      summary: "",
      review: "",
      error: null,
      accepted: false,
    })),
    log: [],
  };
}

/** The phase to run next, or null while the run waits, is stopped, failed or finished. */
function nextPhase(s) {
  if (!["ready", "running"].includes(s.status)) return null;
  if (s.phases.some((p) => ["running", "review", "fixing"].includes(p.status))) return null;
  return s.phases.find((p) => p.status === "todo") || null;
}

function startPhase(s, id, { chatId = null, checkpoint = null, now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  // A phase picked up after a crash or a budget stop goes on in its round; it does not spend a new one.
  const attempts = p.resume && p.attempts ? p.attempts : p.attempts + 1;
  delete p.resume;
  Object.assign(p, { status: "running", attempts, chatId: chatId || p.chatId, startedAt: p.startedAt || now, endedAt: null, error: null });
  if (checkpoint) p.checkpoint = checkpoint;
  s.status = "running";
  s.waiting = null;
  s.updatedAt = now;
  log(s, now, `${p.label}: started`);
  return s;
}

/** The phase's agent finished a turn: its report goes to the Critic, or the phase failed. */
function finishWork(s, id, { cost = 0, summary = "", error = null, now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  p.cost = round(p.cost + (Number(cost) || 0));
  if (summary) p.summary = String(summary).slice(0, 4000);
  s.updatedAt = now;
  if (error) {
    Object.assign(p, { status: "failed", error: String(error).slice(0, 600), endedAt: now });
    s.status = "failed";
    log(s, now, `${p.label}: failed (${p.error})`);
    return s;
  }
  p.status = "review";
  log(s, now, `${p.label}: work done, Critic reviewing`);
  return s;
}

/** The Critic's verdict: pass at 8+, else fix (up to three rounds), else wait for the owner. */
function applyReview(s, id, { score, fixes = [], summary = "", cost = 0, criticChatId = null, now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  p.score = Number(score);
  p.fixes = (fixes || []).filter((f) => typeof f === "string").slice(0, 12);
  p.review = String(summary || "").slice(0, 1200);
  p.cost = round(p.cost + (Number(cost) || 0));
  if (criticChatId) p.criticChatId = criticChatId;
  s.updatedAt = now;
  if (p.score >= PASS) return complete(s, p, now, `${p.label}: passed ${p.score}/10`);
  if (p.attempts < MAX_ATTEMPTS) {
    p.status = "fixing";
    log(s, now, `${p.label}: ${p.score}/10, fixing (round ${p.attempts + 1} of ${MAX_ATTEMPTS})`);
    return s;
  }
  p.status = "review";
  s.status = "paused";
  s.waiting = "below-bar";
  log(s, now, `${p.label}: ${p.score}/10 after ${MAX_ATTEMPTS} rounds, waiting for you`);
  return s;
}

/** No usable verdict (the Critic gave no score, say): the phase waits for the owner to look and decide. */
function holdForOwner(s, id, { reason = "", now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  Object.assign(p, { status: "review", review: String(reason).slice(0, 1200) });
  s.status = "paused";
  s.waiting = "below-bar";
  s.updatedAt = now;
  log(s, now, `${p.label}: waiting for you (${p.review || "no verdict"})`);
  return s;
}

function startFix(s, id, { now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  Object.assign(p, { status: "running", attempts: p.attempts + 1 });
  s.status = "running";
  s.updatedAt = now;
  log(s, now, `${p.label}: fixing what the Critic found`);
  return s;
}

function complete(s, p, now, text) {
  Object.assign(p, { status: "done", endedAt: now });
  log(s, now, text);
  if (!s.phases.some((x) => x.status === "todo")) {
    s.status = "done";
    s.waiting = null;
    log(s, now, "Finished");
  } else if (STOPS[s.stopAt] === p.id) {
    s.status = "paused";
    s.waiting = "approval";
    log(s, now, `Waiting for your go after ${p.label}`);
  }
  return s;
}

/** The owner's go: after a stop point, or accepting a phase that stayed under the bar. */
function approve(s, { now = Date.now() } = {}) {
  s = clone(s);
  s.updatedAt = now;
  if (s.waiting === "below-bar") {
    const p = s.phases.find((x) => x.status === "review");
    if (p) {
      p.accepted = true;
      s.status = "running";
      s.waiting = null;
      return complete(s, p, now, `${p.label}: accepted by you at ${p.score}/10`);
    }
  }
  if (s.status === "interrupted" || (s.status === "stopped" && s.stopReason)) return resume(s, { now });
  if (["paused", "stopped", "ready"].includes(s.status)) {
    s.status = s.phases.some((x) => ["todo", "review", "fixing"].includes(x.status)) ? "running" : "done";
    s.waiting = null;
    log(s, now, "Going on");
  }
  return s;
}

/** Runs one phase again (and only that one); the run waits for Start. */
function rerun(s, id, { now = Date.now() } = {}) {
  s = clone(s);
  const p = find(s, id);
  Object.assign(p, { status: "todo", attempts: 0, score: null, fixes: [], review: "", error: null, startedAt: null, endedAt: null, accepted: false });
  if (!s.phases.some((x) => ["running", "review", "fixing"].includes(x.status))) {
    s.status = "ready";
    s.waiting = null;
  }
  s.updatedAt = now;
  log(s, now, `${p.label}: set to run again`);
  return s;
}

function stop(s, { now = Date.now() } = {}) {
  s = clone(s);
  for (const p of s.phases) if (["running", "review", "fixing"].includes(p.status)) p.status = "todo";
  s.status = "stopped";
  s.waiting = null;
  s.stopReason = null;
  s.hold = null;
  s.updatedAt = now;
  log(s, now, "Stopped");
  return s;
}

/* ---------- Overnight runs: crashes and resuming (63) ---------- */

// A phase cut off mid-work goes back to "todo" but keeps its chat, so the agent goes on where it was.
function park(s) {
  for (const p of s.phases) {
    if (p.status === "running") Object.assign(p, { status: "todo", resume: true });
  }
}

/** The app, Studio or the CLI died mid-run: every phase stays where it was until Resume. */
function interrupt(s, { reason = "", now = Date.now() } = {}) {
  s = clone(s);
  s.status = "interrupted";
  s.waiting = null;
  s.hold = null;
  s.stopReason = { kind: "crash", text: String(reason || "The run was cut off.").slice(0, 600), at: now };
  s.updatedAt = now;
  log(s, now, `Interrupted: ${s.stopReason.text}`);
  return s;
}

/** Goes on after a crash or a stop with a reason: the unfinished phase continues in its own chat. */
function resume(s, { now = Date.now() } = {}) {
  s = clone(s);
  park(s);
  // A phase stopped by its own cap gets a fresh allowance: the owner chose to let it go on.
  const capped = s.stopReason?.kind === "budget" && s.stopReason.scope === "phase" ? s.phases.find((p) => p.id === s.stopReason.phase) : null;
  if (capped) capped.capBase = { cost: capped.cost || 0, ms: capped.ms || 0 };
  s.status = s.phases.some((p) => ["todo", "review", "fixing"].includes(p.status)) ? "running" : "done";
  s.waiting = null;
  s.hold = null;
  s.stopReason = null;
  s.updatedAt = now;
  log(s, now, "Resumed");
  return s;
}

/** Stops the run with a reason the owner reads in the morning (a budget cap, Studio gone for good…). */
function stopFor(s, { kind = "stop", text = "", scope = null, phase = null, now = Date.now() } = {}) {
  s = clone(s);
  park(s);
  s.status = "stopped";
  s.waiting = null;
  s.hold = null;
  s.stopReason = { kind, text: String(text).slice(0, 600), scope, phase, at: now };
  s.updatedAt = now;
  log(s, now, `Stopped: ${s.stopReason.text}`);
  return s;
}

/** A wait the runner is in (a usage limit, Studio not open): shown on the page, cleared with null. */
function setHold(s, hold, { now = Date.now() } = {}) {
  s = clone(s);
  s.hold = hold ? { ...hold, since: now } : null;
  s.updatedAt = now;
  return s;
}

/* ---------- The budget (64) ---------- */

function addUsage(s, id, { cost = 0, ms = 0, waitMs = 0 } = {}) {
  s = clone(s);
  const p = find(s, id);
  p.cost = round((p.cost || 0) + (Number(cost) || 0));
  p.ms = Math.round((p.ms || 0) + (Number(ms) || 0));
  p.waitMs = Math.round((p.waitMs || 0) + (Number(waitMs) || 0));
  return s;
}

function setBudget(s, budget) {
  s = clone(s);
  s.budget = normalizeBudget(budget);
  return s;
}

function setBake(s, bake) {
  s = clone(s);
  s.bake = { ...BAKE_OFF, ...(s.bake || {}), ...(bake || {}) };
  return s;
}

const usd = (n) => `$${(Number(n) || 0).toFixed(2)}`;
const mins = (ms) => `${Math.round(ms / 60000)} min`;
const runMs = (s) => s.phases.reduce((a, p) => a + (p.ms || 0) + (p.waitMs || 0), 0);
// What a phase used since its last allowance (Continue after its cap gives it a fresh one).
const phaseUse = (p) => ({ cost: (p.cost || 0) - (p.capBase?.cost || 0), ms: (p.ms || 0) - (p.capBase?.ms || 0) });

/**
 * Over a cap? The phase's caps count its own work time; the run's time cap also counts waits (usage limits),
 * because the night is what the owner is budgeting. Returns { scope, phase, text } or null.
 */
function budgetCheck(s, phaseId) {
  const b = s.budget || {};
  const p = phaseId ? s.phases.find((x) => x.id === phaseId) : null;
  if (p) {
    const use = phaseUse(p);
    if (b.phaseUsd && use.cost >= b.phaseUsd) return { scope: "phase", phase: p.id, text: `${p.label} reached its cost cap (${usd(use.cost)} of ${usd(b.phaseUsd)}).` };
    if (b.phaseMinutes && use.ms >= b.phaseMinutes * 60000) return { scope: "phase", phase: p.id, text: `${p.label} reached its time cap (${mins(use.ms)} of ${b.phaseMinutes} min).` };
  }
  const cost = s.phases.reduce((a, x) => a + (x.cost || 0), 0);
  if (b.runUsd && cost >= b.runUsd) return { scope: "run", phase: phaseId || null, text: `The run reached its cost cap (${usd(cost)} of ${usd(b.runUsd)}).` };
  const ms = runMs(s);
  if (b.runMinutes && ms >= b.runMinutes * 60000) return { scope: "run", phase: phaseId || null, text: `The run reached its time cap (${mins(ms)} of ${b.runMinutes} min).` };
  return null;
}

/** Milliseconds before the next time cap for a turn in this phase (Infinity without one). */
function timeLeft(s, phaseId) {
  const b = s.budget || {};
  let left = Infinity;
  const p = phaseId ? s.phases.find((x) => x.id === phaseId) : null;
  if (p && b.phaseMinutes) left = Math.min(left, b.phaseMinutes * 60000 - phaseUse(p).ms);
  if (b.runMinutes) left = Math.min(left, b.runMinutes * 60000 - runMs(s));
  return left;
}

/* ---------- Small changes the runner records ---------- */

function note(s, text, { now = Date.now() } = {}) {
  s = clone(s);
  s.updatedAt = now;
  log(s, now, String(text).slice(0, 600));
  return s;
}

/** Extra facts on a phase (its fix loop, the place save…); never its id or status. */
function patchPhase(s, id, patch = {}) {
  s = clone(s);
  const p = find(s, id);
  const { id: _id, status: _status, ...rest } = patch;
  Object.assign(p, rest);
  return s;
}

function totals(s) {
  const done = s.phases.filter((p) => p.status === "done").length;
  const cost = round(s.phases.reduce((a, p) => a + (p.cost || 0), 0));
  const started = s.phases.map((p) => p.startedAt).filter(Boolean);
  const ended = s.phases.map((p) => p.endedAt).filter(Boolean);
  const workMs = s.phases.reduce((a, p) => a + (p.ms || 0), 0);
  return { done, total: s.phases.length, cost, ms: started.length && ended.length ? Math.max(...ended) - Math.min(...started) : 0, workMs, runMs: runMs(s) };
}

/** The Critic answers with a ```review {"score", "summary", "fixes"}``` block; "Score: n/10" is the fallback. */
function parseReview(text) {
  const t = String(text || "");
  const block = t.match(/```review\s*([\s\S]*?)```/i);
  if (block) {
    try {
      const j = JSON.parse(block[1]);
      const score = Number(j.score);
      if (!Number.isFinite(score) || score < 0 || score > 10) return null;
      return { score, summary: typeof j.summary === "string" ? j.summary : "", fixes: Array.isArray(j.fixes) ? j.fixes.filter((f) => typeof f === "string") : [] };
    } catch {
      return null;
    }
  }
  const m = t.match(/score\s*[:=]\s*(\d+(?:\.\d+)?)\s*\/\s*10/i);
  if (m && Number(m[1]) <= 10) return { score: Number(m[1]), summary: "", fixes: [] };
  return null;
}

function round(n) {
  return Math.round(n * 10000) / 10000;
}

module.exports = {
  PHASES,
  PASS,
  MAX_ATTEMPTS,
  STOPS,
  createPipeline,
  nextPhase,
  startPhase,
  finishWork,
  applyReview,
  holdForOwner,
  startFix,
  approve,
  rerun,
  stop,
  interrupt,
  resume,
  stopFor,
  setHold,
  addUsage,
  setBudget,
  setBake,
  budgetCheck,
  timeLeft,
  note,
  patchPhase,
  totals,
  parseReview,
};
