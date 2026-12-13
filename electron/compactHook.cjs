// "Write it down before you forget, then pick up where you stopped" (owner, 2026-12-03).
// Claude Code compacts a long conversation and the agent loses detail: skills it read, the plan, the owner's words.
// RoMaker runs this file as two hooks (set in each chat's settings file, agent.cjs):
//   pre  <state>  PreCompact: append a snapshot (plan, skills opened, the owner's last words) to the work log.
//   post <state>  SessionStart "compact": print what to re-open and read, which Claude adds to the agent's context.
// <state> is data/chat-state/<chat>.json: { required, topics, worklog } for the chat's current turn.
const fs = require("node:fs");
const path = require("node:path");

const bare = (name) => String(name || "").split(":").pop().trim();
const MARK = "— before forgetting (auto)";

/** The latest plan (TodoWrite), every skill opened, and the owner's last words, from a transcript (JSON lines). */
function snapshotFromTranscript(text) {
  const out = { todos: [], skills: [], ask: "" };
  for (const raw of String(text || "").split(/\r?\n/)) {
    let ev;
    try {
      ev = JSON.parse(raw);
    } catch {
      continue;
    }
    const content = Array.isArray(ev?.message?.content) ? ev.message.content : [];
    if (ev.type === "user") {
      // RoMaker's own notes start with "[" — the owner's words are the last plain text block.
      const said = content.filter((c) => c.type === "text" && c.text && !c.text.startsWith("[")).map((c) => c.text);
      if (said.length) out.ask = said.join("\n").trim();
    }
    if (ev.type !== "assistant") continue;
    for (const c of content) {
      if (c.type !== "tool_use") continue;
      if (c.name === "TodoWrite" && Array.isArray(c.input?.todos)) out.todos = c.input.todos;
      if (c.name === "Skill") {
        const s = bare(c.input?.skill || c.input?.name);
        if (s && !out.skills.includes(s)) out.skills.push(s);
      }
    }
  }
  return out;
}

const box = (status) => (status === "completed" ? "[x]" : status === "in_progress" ? "[>]" : "[ ]");

/** The block appended to the work log. */
function formatSnapshot(snap, now = new Date()) {
  const lines = [`\n## ${now.toISOString().slice(0, 16).replace("T", " ")} ${MARK}`];
  if (snap.ask) lines.push(`- Owner's last request: ${snap.ask.replace(/\s+/g, " ").slice(0, 600)}`);
  if (snap.todos.length) {
    lines.push("- Plan:");
    for (const t of snap.todos) lines.push(`  - ${box(t.status)} ${t.content || t.activeForm || ""}`);
  }
  lines.push(`- Skills opened so far: ${snap.skills.length ? snap.skills.join(", ") : "none"}`);
  return `${lines.join("\n")}\n`;
}

/** The newest automatic snapshot in a work log, or "". */
function lastSnapshot(log) {
  const text = String(log || "");
  const at = text.lastIndexOf(`## `, text.lastIndexOf(MARK));
  return text.lastIndexOf(MARK) < 0 || at < 0 ? "" : text.slice(at).trim();
}

/** What the agent reads right after it forgot. */
function afterCompactText(state, snapshot) {
  const opened = ((snapshot.match(/Skills opened so far: (.+)/) || [])[1] || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && s !== "none");
  const skills = [...new Set([...(state.required || []), ...opened])];
  const pages = (state.topics || []).map((t) => `topics/${t}.md`).join(", ");
  return [
    "[RoMaker: your context was just compacted, so you have lost details. Before you do anything else:",
    skills.length ? `1. Open these skills again with the Skill tool: ${skills.join(", ")}.` : "1. Open romaker-atlas again with the Skill tool.",
    pages ? `2. In romaker-atlas, read ${pages} again.` : "2. Re-read the romaker-atlas pages for this task.",
    `3. Read your work log ${state.worklog || "(none yet)"}; the last block says where you were. Continue from that step, don't start over, and keep adding a line after every finished step.]`,
    snapshot ? `\n${snapshot}` : "",
  ].join("\n");
}

/** Runs one hook; returns what to print. Never throws: a broken hook must not break the agent. */
function runHook(kind, stateFile, stdin) {
  try {
    const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
    if (kind === "pre") {
      const input = JSON.parse(stdin || "{}");
      const transcript = input.transcript_path && fs.existsSync(input.transcript_path) ? fs.readFileSync(input.transcript_path, "utf8") : "";
      if (!state.worklog) return "";
      fs.mkdirSync(path.dirname(state.worklog), { recursive: true });
      if (!fs.existsSync(state.worklog)) fs.writeFileSync(state.worklog, "# Work log\n\nOne line per finished step (done / next / files or Studio objects touched).\n");
      fs.appendFileSync(state.worklog, formatSnapshot(snapshotFromTranscript(transcript)));
      return "";
    }
    if (kind === "post") {
      const log = state.worklog && fs.existsSync(state.worklog) ? fs.readFileSync(state.worklog, "utf8") : "";
      return afterCompactText(state, lastSnapshot(log));
    }
  } catch {}
  return "";
}

if (require.main === module) {
  const [kind, stateFile] = process.argv.slice(2);
  let input = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (d) => (input += d));
  process.stdin.on("end", () => {
    const out = runHook(kind, stateFile, input);
    if (out) process.stdout.write(out);
  });
  // No stdin at all (run by hand): finish anyway.
  setTimeout(() => process.stdin.destroy(), 3000).unref();
}

module.exports = { snapshotFromTranscript, formatSnapshot, lastSnapshot, afterCompactText, runHook, MARK };
