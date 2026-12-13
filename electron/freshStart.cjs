// A clean head for the Chat (owner, 2026-12-04: "udělal horrible job"). The failed job ran one Claude session for
// 11 turns: it reached 968K tokens, was compacted, and its last turn worked with ~867K, mostly skill text re-opened
// every turn, screenshots and upload calls. RoMaker now measures the context after every model call and, at the next
// turn boundary above FRESH_AT, starts a new session with a short handoff instead of resuming the full one.
const fs = require("node:fs");
const path = require("node:path");

// 200K, not 300K (owner, 2026-12-07: fewer tokens): every step re-reads the whole context, and the handoff (work log,
// job file, plan, the owner's last messages, the last reply) carries the work on. Lower would lose too much mid-task.
const FRESH_AT = 200000;
const CONTEXT_LIMIT = 1000000;
const LOG_LINES = 60;
const REPLY_CHARS = 3000;

/** The context one model call saw: fresh input plus cached input (read and written). */
function contextTokens(usage) {
  if (!usage) return 0;
  return (Number(usage.input_tokens) || 0) + (Number(usage.cache_read_input_tokens) || 0) + (Number(usage.cache_creation_input_tokens) || 0);
}

function shouldStartFresh({ tokens = 0, forced = false } = {}) {
  return Boolean(forced) || (Number(tokens) || 0) > FRESH_AT;
}

/** The required skills this session has not opened yet. */
function remainingSkills(required = [], sessionSkills = []) {
  const seen = new Set(sessionSkills || []);
  return (required || []).filter((s) => !seen.has(s));
}

const kilo = (n) => `${Math.round((Number(n) || 0) / 1000)}K`;

/** What a new session reads first, so it picks up where the old one stopped. */
function handoffNote({ tokens = 0, worklog, jobFile = null, todos = null, owner = [], lastReply = "", images = [] }) {
  const lines = [
    `[RoMaker: fresh start. This chat's earlier session filled its context${tokens ? ` (${kilo(tokens)} tokens)` : ""}, so you continue in a new one with a clean head. Before you answer, pick up the work:`,
    `- Read the last ${LOG_LINES} lines of the work log ${worklog}.`,
  ];
  if (jobFile) lines.push(`- A job is running: read its job file ${jobFile} (request, plan, decisions, Needs you).`);
  const plan = (todos || []).filter((t) => t && t.content);
  if (plan.length) lines.push(`- Your plan so far:\n${plan.map((t) => `  [${t.status === "completed" ? "x" : t.status === "in_progress" ? ">" : " "}] ${t.content}`).join("\n")}`);
  if (images.length) lines.push(`- Pictures the owner attached in this chat (Read the ones this task needs, e.g. the references):\n${images.map((p) => `  ${p}`).join("\n")}`);
  const said = (owner || []).filter(Boolean);
  if (said.length) lines.push(`- The owner's last messages, oldest first:\n${said.map((m) => `  > ${String(m).replace(/\n/g, "\n    ")}`).join("\n")}`);
  const reply = String(lastReply || "").trim();
  if (reply) lines.push(`- Your last reply (where you stopped):\n${reply.slice(0, REPLY_CHARS)}`);
  lines.push("Open the skills the task needs once, then continue. The game's memory is in your instructions as before.]");
  return lines.join("\n");
}

/** The newest job file of a game (games/<id>/jobs/*.md), or null. */
function latestJobFile(gameDir) {
  if (!gameDir) return null;
  const dir = path.join(gameDir, "jobs");
  let best = null;
  try {
    for (const n of fs.readdirSync(dir)) {
      if (!n.toLowerCase().endsWith(".md")) continue;
      const p = path.join(dir, n);
      const t = fs.statSync(p).mtimeMs;
      if (!best || t > best.t) best = { p, t };
    }
  } catch {
    return null;
  }
  return best ? best.p : null;
}

// Claude Code keeps each session's transcript in ~/.claude/projects/<the working folder, every other character as "-">.
function projectDirName(cwd) {
  return String(cwd || "").replace(/[^a-zA-Z0-9]/g, "-");
}

const TAIL_BYTES = 4 * 1024 * 1024;

/** The session's transcript file, or null for a missing or unsafe session id. */
function transcriptFile({ sessionId, cwd, projectsDir }) {
  if (!sessionId || !/^[a-z0-9-]+$/i.test(sessionId) || !cwd || !projectsDir) return null;
  return path.join(projectsDir, projectDirName(cwd), `${sessionId}.jsonl`);
}

/**
 * A chat's context size from its session's transcript (for chats saved before RoMaker measured it, or a turn the app
 * never saw end): the last main-thread model call that used tokens. An API error ("Prompt is too long") is written as
 * a call with zero usage, so those are skipped. Reads only the file's end (a long session's transcript is 100+ MB).
 * 0 if unknown.
 */
function sessionContext({ sessionId, cwd, projectsDir }) {
  const file = transcriptFile({ sessionId, cwd, projectsDir });
  if (!file) return 0;
  let text = "";
  try {
    const fd = fs.openSync(file, "r");
    try {
      const size = fs.fstatSync(fd).size;
      const len = Math.min(size, TAIL_BYTES);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, size - len);
      text = buf.toString("utf8");
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return 0;
  }
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes('"assistant"') || !lines[i].includes('"usage"')) continue;
    try {
      const ev = JSON.parse(lines[i]);
      const tokens = ev.type === "assistant" && !ev.isSidechain && ev.message?.usage ? contextTokens(ev.message.usage) : 0;
      if (tokens) return tokens;
    } catch {}
  }
  return 0;
}

module.exports = { FRESH_AT, CONTEXT_LIMIT, contextTokens, shouldStartFresh, remainingSkills, handoffNote, latestJobFile, projectDirName, transcriptFile, sessionContext };
