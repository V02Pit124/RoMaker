// The morning report (roadmap 67): when a run ends, stops or waits, RoMaker writes games/<id>/report/index.md
// and report.json: each phase's status, the Critic's score and the rounds, screenshots and videos from the run,
// time and cost, known errors, and the list of what waits for the owner (uploads, the R15 avatar setting, saving, approvals).
const fs = require("node:fs");
const path = require("node:path");
const { gameDir, isGameId } = require("./gamePaths.cjs");
const { loopNote } = require("./fixLoop.cjs");

const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
const VIDEO = /\.(mp4|webm|mov)$/i;
const MEDIA_DIRS = ["report/media", "playtests", "screenshots"];

const STATUS_WORDS = {
  done: "Finished",
  stopped: "Stopped",
  failed: "Failed",
  interrupted: "Interrupted",
  running: "Running",
  ready: "Ready",
};

function statusWords(s) {
  if (s.status === "paused") return s.waiting === "approval" ? "Waiting for your approval" : "Waiting for your decision";
  return STATUS_WORDS[s.status] || s.status;
}

const usd = (n) => `$${(Number(n) || 0).toFixed(2)}`;
function minutesText(min) {
  if (!min) return "<1 min";
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}
const phaseMs = (p) => p.ms || (p.startedAt && p.endedAt ? p.endedAt - p.startedAt : 0);

/** Screenshots and videos in the game folder made since `since` (ms), oldest first, as root-relative paths. */
function collectMedia(root, gameId, since = 0) {
  const dir = gameDir(root, gameId);
  const ids = require("./pipeline.cjs").PHASES.map((p) => p.id);
  const out = [];
  for (const sub of MEDIA_DIRS) {
    const full = path.join(dir, ...sub.split("/"));
    let names = [];
    try {
      names = fs.readdirSync(full);
    } catch {
      continue;
    }
    for (const name of names) {
      const kind = IMAGE.test(name) ? "image" : VIDEO.test(name) ? "video" : null;
      if (!kind) continue;
      let st;
      try {
        st = fs.statSync(path.join(full, name));
      } catch {
        continue;
      }
      if (!st.isFile() || st.mtimeMs < since) continue;
      const m = name.toLowerCase().match(/^(?:\d+-)?([a-z]+)/);
      out.push({ path: `games/${gameId}/${sub}/${name}`, kind, phase: m && ids.includes(m[1]) ? m[1] : null, at: Math.round(st.mtimeMs) });
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(-40);
}

function ownerList(s, options) {
  const list = [];
  const r = s.stopReason;
  if (s.status === "interrupted") list.push(`Resume the run on the Director page (it was cut off: ${r?.text || "the app or Studio closed"}).`);
  if (s.status === "stopped" && r?.kind === "budget") list.push(`Raise the budget on the Director page and press Continue, or leave the run here. ${r.text}`);
  else if (s.status === "stopped" && r) list.push(`Continue the run when the cause is fixed: ${r.text}`);
  if (s.status === "paused" && s.waiting === "approval") {
    const last = [...s.phases].reverse().find((p) => p.status === "done");
    list.push(last?.id === "design" ? "Approve the plan on the Director page (read plan.md first)." : `Approve ${last?.label || "the last phase"} on the Director page to go on.`);
  }
  if (s.status === "paused" && s.waiting === "below-bar") {
    const p = s.phases.find((x) => x.status === "review");
    list.push(`Decide on ${p?.label || "the phase"}${p?.score != null ? ` (${p.score}/10)` : ""}: accept it as it is or run it again.`);
  }
  for (const p of s.phases.filter((x) => x.status === "failed")) list.push(`Look at ${p.label}: it failed (${p.error || "no reason given"}), then run it again.`);
  const done = (id) => s.phases.some((p) => p.id === id && p.status === "done");
  if (done("animation")) list.push("Upload the animations with Save to Roblox (Animate page) so the game uses your own animation IDs.");
  if (done("models")) list.push("Upload the models with Save to Roblox (Modeling page) and check them in Studio.");
  list.push("In Studio, check Game Settings › Avatar › Avatar Type is R15 (only you can set it there).");
  if (!options?.savePlace) list.push("Save the place in Studio (Ctrl+S): RoMaker was not allowed to save it during the run.");
  if (s.phases.some((p) => p.fixLoop && !p.fixLoop.resolved)) list.push("Look at the errors the fix loop could not close (Known errors).");
  return list;
}

function errorList(s) {
  const out = [];
  if (s.stopReason && s.stopReason.kind !== "stop") out.push(`Run ${s.status === "interrupted" ? "interrupted" : "stopped"}: ${s.stopReason.text}`);
  for (const p of s.phases) {
    if (p.error) out.push(`${p.label}: ${p.error}`);
    if (p.fixLoop && !p.fixLoop.resolved) for (const e of p.fixLoop.remaining || []) out.push(`${p.label} (after the fix loop): ${e}`);
  }
  return out;
}

/** The report as data and as markdown. */
function buildReport({ state: s, game, media = [], options = {}, now = Date.now() }) {
  const labels = Object.fromEntries(s.phases.map((p) => [p.id, p.label]));
  const phases = s.phases.map((p) => ({
    id: p.id,
    label: p.label,
    member: p.member,
    status: p.status,
    score: p.score,
    rounds: p.attempts || 0,
    accepted: Boolean(p.accepted),
    cost: Math.round((p.cost || 0) * 100) / 100,
    minutes: Math.round(phaseMs(p) / 60000),
    waitMinutes: Math.round((p.waitMs || 0) / 60000),
    error: p.error || null,
    review: p.review || "",
    fixLoop: p.fixLoop || null,
    saved: p.saved || null,
  }));
  const cost = Math.round(s.phases.reduce((a, p) => a + (p.cost || 0), 0) * 100) / 100;
  const runMs = s.phases.reduce((a, p) => a + phaseMs(p) + (p.waitMs || 0), 0);
  const totals = { done: phases.filter((p) => p.status === "done").length, total: phases.length, cost, minutes: Math.round(runMs / 60000), budget: s.budget || null };
  const report = {
    version: 1,
    game: game?.name || "Game",
    gameId: game?.id || null,
    prompt: s.prompt,
    status: s.status,
    statusText: statusWords(s),
    waiting: s.waiting || null,
    stopReason: s.stopReason || null,
    bake: Boolean(s.bake?.on),
    writtenAt: now,
    totals,
    phases,
    media,
    errors: errorList(s),
    owner: ownerList(s, options),
  };
  report.markdown = markdown(report, labels);
  return report;
}

function markdown(r, labels) {
  const base = r.gameId ? `games/${r.gameId}/report` : "report";
  const rel = (p) => encodeURI(path.posix.relative(base, p));
  const lines = [
    `# ${r.game}`,
    "",
    `Morning report · ${new Date(r.writtenAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · **${r.statusText}**${r.bake ? " · baked overnight" : ""}`,
    "",
    `> ${String(r.prompt || "").replace(/\s+/g, " ").slice(0, 400)}`,
    "",
    `**Time:** ${minutesText(r.totals.minutes)} · **Cost:** ${usd(r.totals.cost)} · **Phases done:** ${r.totals.done}/${r.totals.total}`,
  ];
  if (r.stopReason) lines.push("", `**Why it ${r.status === "interrupted" ? "was cut off" : "stopped"}:** ${r.stopReason.text}`);
  lines.push("", "## Phases", "", "| Phase | Status | Score | Rounds | Time | Cost |", "|---|---|---|---|---|---|");
  for (const p of r.phases) {
    const status = p.accepted ? "done (accepted by you)" : p.status;
    lines.push(`| ${p.label} | ${status} | ${p.score != null ? `${p.score}/10` : "—"} | ${p.rounds || "—"} | ${p.rounds ? minutesText(p.minutes) : "—"} | ${p.cost ? usd(p.cost) : "—"} |`);
  }
  const notes = r.phases.filter((p) => p.fixLoop || p.saved);
  if (notes.length) {
    lines.push("");
    for (const p of notes) {
      if (p.fixLoop) lines.push(`- **${p.label}:** ${loopNote(p.fixLoop).replace(/\n/g, " ")}`);
      if (p.saved) lines.push(`- **${p.label}:** place save: ${p.saved}`);
    }
  }
  lines.push("", "## Screenshots and videos", "");
  if (!r.media.length) lines.push("None were saved during this run.");
  for (const m of r.media) {
    const name = m.path.split("/").pop();
    lines.push(m.kind === "image" ? `![${labels[m.phase] || name}](${rel(m.path)})` : `[${name}](${rel(m.path)})`);
  }
  lines.push("", "## Known errors", "");
  if (!r.errors.length) lines.push("None found.");
  for (const e of r.errors) lines.push(`- ${e.replace(/\n/g, " ")}`);
  lines.push("", "## Waiting for you", "");
  for (const o of r.owner) lines.push(`- [ ] ${o}`);
  return lines.join("\n") + "\n";
}

/** Writes report/index.md and report/report.json in the game folder; returns their root-relative paths. */
function writeReport(root, gameId, report) {
  const dir = path.join(gameDir(root, gameId), "report");
  fs.mkdirSync(dir, { recursive: true });
  const { markdown: md, ...json } = report;
  const put = (name, text) => {
    const tmp = path.join(dir, `${name}.${process.pid}.part`);
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, path.join(dir, name));
  };
  put("index.md", md);
  put("report.json", JSON.stringify({ ...json, markdown: md }, null, 1));
  return { markdown: `games/${gameId}/report/index.md`, json: `games/${gameId}/report/report.json` };
}

function readReport(root, gameId) {
  if (!isGameId(gameId)) return null;
  try {
    return JSON.parse(fs.readFileSync(path.join(gameDir(root, gameId), "report", "report.json"), "utf8"));
  } catch {
    return null;
  }
}

module.exports = { buildReport, collectMedia, writeReport, readReport, statusWords };
