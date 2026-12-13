// Long jobs in the Chat (docs/superpowers/specs/2026-12-03-chat-long-jobs-design.md). The owner clicks nothing:
// when the agent's plan (TodoWrite) has 3 or more steps with some still open, RoMaker keeps sending it "continue" after every turn
// until the plan is done, the owner stops it, the time cap is reached or it gets stuck. Pure functions only: the
// AgentHub in agent.cjs calls them after each turn.

// A plan this long keeps going after a turn while steps are open (owner, 2026-12-04: a 58-minute turn ended with work
// left because its plan had fewer than 6 steps).
const START_STEPS = 3;
const MAX_STALLS = 3; // turns in a row without a finished step
const DEFAULT_CAP_MS = 10 * 3600 * 1000;

/** The plan after these turn blocks: the last TodoWrite in them, else the plan from before. */
function latestTodos(blocks, prev) {
  let todos = prev || null;
  for (const b of blocks || []) {
    if (b?.type === "tool" && b.name === "TodoWrite" && Array.isArray(b.input?.todos)) {
      todos = b.input.todos.map((t) => ({ content: String(t.content || t.activeForm || ""), status: String(t.status || "pending") }));
    }
  }
  return todos;
}

function progress(todos) {
  const list = Array.isArray(todos) ? todos : [];
  return { total: list.length, done: list.filter((t) => t.status === "completed").length };
}

/** The agent ended its turn to wait for the owner: a questions block, or the [WAIT] mark. */
function wantsOwner(text) {
  return /```questions\b/.test(String(text || "")) || /\[WAIT\]/.test(String(text || ""));
}

/** A message that only says stop. */
function isStopWord(text) {
  return /^\s*(stop|zastav|stůj|přestaň|stopni to)\s*[.!]*\s*$/i.test(String(text || ""));
}

/**
 * What happens after a turn. Returns { job, action: "continue" | "end" | "none", reason }.
 * job: { startedAt, total, done, stalls } or null.
 */
function nextStep({ job, todos, now, capMs = DEFAULT_CAP_MS, stopped = false, error = null, waiting = false, startedAt = null }) {
  const p = progress(todos);
  if (!job) {
    if (stopped || error || waiting) return { job: null, action: "none", reason: "" };
    if (p.total >= START_STEPS && p.done < p.total) {
      // The time counts from the turn that wrote the plan, not from the end of that turn.
      const start = Number.isFinite(startedAt) && startedAt <= now ? startedAt : now;
      return { job: { startedAt: start, total: p.total, done: p.done, stalls: 0 }, action: "continue", reason: "start" };
    }
    return { job: null, action: "none", reason: "" };
  }
  if (stopped) return { job: null, action: "end", reason: "stopped" };
  if (error) return { job: null, action: "end", reason: "error" };
  if (p.total && p.done >= p.total) return { job: null, action: "end", reason: "done" };
  if (now - job.startedAt >= capMs) return { job: null, action: "end", reason: "cap" };
  const moved = p.done > job.done || p.total !== job.total;
  const next = { ...job, total: p.total || job.total, done: Math.max(job.done, p.done), stalls: moved ? 0 : job.stalls + 1 };
  if (waiting) return { job: { ...next, stalls: job.stalls }, action: "none", reason: "waiting" };
  if (next.stalls >= MAX_STALLS) return { job: null, action: "end", reason: "stuck" };
  return { job: next, action: "continue", reason: "" };
}

/**
 * Helpers the turn started in the background (the Critic scoring a picture). Claude Code wakes the agent by itself when
 * they finish, so RoMaker waits for that instead of sending "continue" again and again (Snap for Animals, 2026-12-06:
 * five "continue" turns in a minute that only said "the Critic is still running").
 */
function backgroundHelpers(blocks = []) {
  return blocks.filter((b) => b?.type === "tool" && /^(Agent|Task)$/.test(b.name || "") && b.input?.run_in_background === true).length;
}

/** The plan's usage limit stopped the turn ("You've hit your 5-hour limit · resets 6:50pm (Europe/Prague)"). */
function isLimitError(text) {
  return /hit your .{0,40}limit/i.test(String(text || ""));
}

/** When the limit resets, as a time today or tomorrow from "resets 6:50pm" / "resets 1am"; null when it does not say. */
function limitResetAt(text, now = Date.now()) {
  if (!isLimitError(text)) return null;
  const m = /resets\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i.exec(String(text));
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  const d = new Date(now);
  d.setHours(h, Number(m[2] || 0), 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

const LIMIT_RESUME_TEXT = `[RoMaker: the usage limit that stopped your last turn has reset. Carry on with the work it interrupted: read the job file and your plan, check in Studio where you stopped, and go on without asking.]`;

function formatElapsed(ms) {
  const min = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
}

/** What RoMaker sends after a turn while the job runs (the chat shows it as a small note). */
function continueText(job, todos, now) {
  const p = progress(todos);
  const next = (todos || []).find((t) => t.status === "in_progress") || (todos || []).find((t) => t.status === "pending");
  const step = Math.min(p.done + 1, p.total || job.total);
  return `[RoMaker: long job, step ${step} of ${p.total || job.total}, ${formatElapsed(now - job.startedAt)} so far. Next: ${next ? next.content : "the next step of your plan"}. Go on without asking (job rules as before).]`;
}

const DURING_JOB_NOTE = `[RoMaker: the owner wrote this during your long job. Answer in one line, change the plan if it asks for that, then continue the job.]`;

/** What the Chat's system prompt says about long jobs. */
function longJobNote(ctx) {
  const jobs = ctx.gameFolder ? `${ctx.gameFolder}\\jobs` : `${ctx.root || ""}\\data\\jobs`;
  return `- Long jobs: when your plan has 3 or more steps (or the work will clearly take more than ~30 minutes), it is a long job: RoMaker keeps you going until every step is done, so never end with steps still open just because you worked a long time. Say so in one line ("Beru to jako dlouhý úkol: 12 kroků, asi 4 h. Stop zastaví."), then work through it without the owner: RoMaker sends you "continue" after each turn, so end a turn after every 2–3 finished steps (each turn start costs a fresh read of the whole conversation). Keep a job file ${jobs}\\<date>-<short-name>.md with the request, the plan, a log of what you did, every decision ("Rozhodl jsem: … protože …") and a "Needs you" list (saving or publishing, uploads you could not do, choices only the owner can make). During a job never ask questions: decide from the owner's words, the memory, the skills and the references, and write the decision down. Ask BEFORE the job instead (a questions block), and when you show a plan for the owner's yes, end that reply with [WAIT] so RoMaker waits. Before the first step of the job, call snapshot_place (romaker tool, label "before <job name>") so the owner can go back. After every step that changes scripts or the world, call run_playtest_bot and mark the step done only after a PASS. Before the job, do the sample round: one finished sample of each thing the job repeats, compared with the references, shown with the plan, then [WAIT]. After every visible step call compare_with_reference (romaker tool) and check it under the Critic rules (team-critic score, pass mark and send-back limit as set; when the Critic is off, compare yourself). When a team member fits the work (team-modeler, team-ui-designer, team-critic...), give it that part as a subagent. Messages the owner writes during the job come with a RoMaker note: answer in one line and go on. When the plan is done, finish the job file with Done / Decided / Needs you and say the same in short in the chat.`;
}

/** A team member's page as a plugin agent the Chat can call (library/team/<id>.md → team-<id>). */
// The Critic only looks and scores, so it runs on Sonnet (owner, 2026-12-07: fewer tokens); builders inherit the chat's model.
// Settings → AI → Helpers model ("inherit" = the chat's model, the default; "sonnet" = cheaper for the builders).
function teamAgentFile(member, page, { helperModel = "inherit" } = {}) {
  const model = member.id === "critic" ? "sonnet" : ["sonnet", "opus", "haiku"].includes(helperModel) ? helperModel : "inherit";
  const name = `team-${member.id}`;
  const desc = `${member.title}${member.role ? `: ${member.role}` : ""}. RoMaker's team member: give it one clear piece of the work (it builds in Studio and Blender and reports back).`.replace(/'/g, "''");
  const body = `You are the ${member.title} in RoMaker's team. The Chat (the lead) gives you one piece of a job. Do it to the quality bar on your page, check it (screenshots, console), and report what you did, where, how you checked it and what is missing.\n\nOther helpers may work at the same time. In Studio change things only inside the folder your brief names (create it if missing), never anything outside it. Never Play, save, snapshot or restore the place, and never run the test bot: the lead does that. Your Studio calls may wait while another helper works there, so do what you can outside Studio first.\n\n${page}`;
  return { name: `${name}.md`, content: `---\nname: ${name}\ndescription: '${desc}'\nmodel: ${model}\n---\n\n${body}\n` };
}

module.exports = { START_STEPS, MAX_STALLS, DEFAULT_CAP_MS, latestTodos, progress, wantsOwner, isStopWord, nextStep, backgroundHelpers, isLimitError, limitResetAt, LIMIT_RESUME_TEXT, formatElapsed, continueText, DURING_JOB_NOTE, longJobNote, teamAgentFile };
