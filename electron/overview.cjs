// The Overview's data for the active game, as pure functions (tested in overview.test.cjs):
//   - the Director run at a glance, from games/<id>/pipeline.json;
//   - the morning report, from games/<id>/report/report.json (written by the Director; optional);
//   - what waits for the owner: the run's stop points and failures, the report's waitingForOwner list,
//     and the Doctor's fixes that only the owner can do.
// Every reader degrades quietly: a missing or broken file is simply not shown.
const fs = require("node:fs");
const path = require("node:path");

const str = (v, n = 400) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const strings = (list, n = 300) => (Array.isArray(list) ? list.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, n)).slice(0, 30) : []);

/* ---------- The run at a glance ---------- */

function summarizeRun(s) {
  if (!s || typeof s !== "object" || !Array.isArray(s.phases)) return null;
  const phases = s.phases
    .filter((p) => p && typeof p === "object" && p.id)
    .map((p) => ({
      id: String(p.id),
      label: str(p.label, 40) || String(p.id),
      status: str(p.status, 20) || "todo",
      score: Number.isFinite(Number(p.score)) && p.score !== null ? Number(p.score) : null,
      attempts: Number(p.attempts) || 0,
      accepted: Boolean(p.accepted),
    }));
  const scored = phases.filter((p) => p.score !== null);
  const active = phases.find((p) => ["running", "review", "fixing"].includes(p.status));
  const next = s.status === "running" ? phases.find((p) => p.status === "todo") : null;
  const current = active || next || null;
  const cost = s.phases.reduce((a, p) => a + (Number(p?.cost) || 0), 0);
  return {
    status: str(s.status, 20) || "ready",
    waiting: s.waiting || null,
    prompt: str(s.prompt, 600),
    stopAt: s.stopAt || null,
    phases,
    done: phases.filter((p) => p.status === "done").length,
    total: phases.length,
    current: current ? { id: current.id, label: current.label, status: current.status } : null,
    cost: Math.round(cost * 10000) / 10000,
    avgScore: scored.length ? Math.round((scored.reduce((a, p) => a + p.score, 0) / scored.length) * 10) / 10 : null,
    updatedAt: Number(s.updatedAt) || null,
    hold: s.hold && typeof s.hold === "object" ? { kind: str(s.hold.kind, 30), text: str(s.hold.text, 300), since: Number(s.hold.since) || null } : null,
    stopReason: s.stopReason && typeof s.stopReason === "object" ? { kind: str(s.stopReason.kind, 30), text: str(s.stopReason.text, 300) } : null,
  };
}

/* ---------- The morning report ---------- */

// The Director's report (report.cjs) lists what waits for the owner as plain sentences; the kind and the page
// that can do it are read from the words ("(Animate page)", "Upload …", "Game Settings › …").
const PAGES = [
  [/\bAnimate page\b/i, "animate"],
  [/\bModeling page\b/i, "modeling"],
  [/\bDirector page\b/i, "director"],
  [/\bPublish page\b/i, "publish"],
  [/\bPlaytests? page\b/i, "playtests"],
];
function guessKind(t) {
  if (/\bupload\b/i.test(t)) return "upload";
  if (/^(approve|decide on|resume the run|continue the run)\b/i.test(t)) return "approval";
  if (/game settings|save the place|ctrl\+s|toolbar/i.test(t)) return "setting";
  if (/\bfailed\b|\berrors?\b/i.test(t)) return "error";
  return "todo";
}

function normalizeWaitItem(x) {
  if (typeof x === "string") {
    const t = x.trim();
    if (!t) return null;
    return { title: t.slice(0, 300), detail: "", kind: guessKind(t), page: PAGES.find(([re]) => re.test(t))?.[1] || null };
  }
  if (!x || typeof x !== "object") return null;
  const title = str(x.title) || str(x.text) || str(x.label) || str(x.what) || str(x.task);
  if (!title) return null;
  return {
    title: title.slice(0, 300),
    detail: str(x.detail) || str(x.why) || str(x.hint) || str(x.how) || str(x.note) || "",
    kind: str(x.kind, 30) || str(x.type, 30) || str(x.category, 30) || "todo",
    page: str(x.page, 30) || null,
  };
}

function normalizeReport(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const phases = Array.isArray(raw.phases) ? raw.phases.filter((p) => p && typeof p === "object" && (p.label || p.id)) : [];
  const scores = phases.map((p) => p.score).filter((v) => v !== null && v !== undefined && Number.isFinite(Number(v))).map(Number);
  const given = Number(raw.score ?? raw.criticScore);
  const score = raw.score != null || raw.criticScore != null ? (Number.isFinite(given) ? given : null) : scores.length ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 10) / 10 : null;
  const label = (p) => str(p.label, 40) || String(p.id);
  const t = raw.totals && typeof raw.totals === "object" ? raw.totals : null;
  const fromTotals = t && Number.isFinite(Number(t.total))
    ? [`${Number(t.done) || 0} of ${Number(t.total)} phases done`, Number(t.minutes) ? `${Number(t.minutes)} min` : "", Number.isFinite(Number(t.cost)) ? `$${Number(t.cost).toFixed(2)}` : ""].filter(Boolean).join(", ") + "."
    : "";
  const media = Array.isArray(raw.media) ? { images: raw.media.filter((m) => m?.kind === "image").length, videos: raw.media.filter((m) => m?.kind === "video").length } : null;
  return {
    title: str(raw.title, 120) || str(raw.headline, 120) || str(raw.statusText, 120),
    summary: str(raw.summary, 1200) || str(raw.text, 1200) || fromTotals,
    at: Number(raw.at || raw.writtenAt || raw.createdAt || raw.updatedAt) || Date.parse(raw.date || "") || null,
    score,
    done: strings(raw.done).length ? strings(raw.done) : phases.filter((p) => p.status === "done").map((p) => (p.score != null && Number.isFinite(Number(p.score)) ? `${label(p)} ${p.score}/10` : label(p))),
    missing: strings(raw.missing).length ? strings(raw.missing) : phases.filter((p) => p.status !== "done").map(label),
    bugs: strings(raw.bugs || raw.knownBugs || raw.errors),
    next: strings(raw.next || raw.nextSteps),
    media,
    waitingForOwner: (Array.isArray(raw.waitingForOwner) ? raw.waitingForOwner : Array.isArray(raw.owner) ? raw.owner : []).map(normalizeWaitItem).filter(Boolean).slice(0, 30),
  };
}

/* ---------- What waits for the owner ---------- */

function runItems(s) {
  if (!s || !Array.isArray(s.phases)) return [];
  const phases = s.phases.filter((p) => p && typeof p === "object");
  const reason = str(s.stopReason?.text, 300);
  if (s.status === "interrupted") {
    return [{ title: "Resume the run", detail: reason || "The run was cut off. It goes on from the last finished phase.", kind: "approval", page: "director", source: "run" }];
  }
  if (s.status === "stopped" && reason) {
    return [{ title: "The run stopped", detail: reason, kind: "error", page: "director", source: "run" }];
  }
  if (s.hold && typeof s.hold === "object" && str(s.hold.text)) {
    return [{ title: str(s.hold.text, 300), detail: "The run waits until this is done.", kind: "setting", page: "director", source: "run" }];
  }
  if (s.status === "failed") {
    const p = phases.find((x) => x.status === "failed");
    return [{ title: `${p?.label || "A phase"} failed`, detail: str(p?.error, 300) || "Open the Director to see why.", kind: "error", page: "director", source: "run" }];
  }
  if (s.status !== "paused") return [];
  if (s.waiting === "below-bar") {
    const p = phases.find((x) => x.status === "review");
    const score = Number.isFinite(Number(p?.score)) && p?.score !== null ? ` at ${p.score}/10` : "";
    return [{ title: `${p?.label || "A phase"} stayed${score}`, detail: "The Critic still wants fixes. Accept it or run the phase again.", kind: "approval", page: "director", source: "run" }];
  }
  if (s.waiting === "approval") {
    const last = [...phases].reverse().find((x) => x.status === "done");
    return [{ title: `Approve the run after ${last?.label || "this phase"}`, detail: "The Director stopped where you asked. Look at it, then press Go on.", kind: "approval", page: "director", source: "run" }];
  }
  return [];
}

// Lines of the report that only repeat the run's state; with the live pipeline at hand they are left out.
const RUN_STATE = /^(resume the run|raise the budget|continue the run|approve |decide on |look at .+: it failed)/i;
const isAvatarType = (t) => /avatar/i.test(t) && /\bR(6|15)\b/.test(t);

function waitingForOwner({ pipeline = null, report = null, doctor = null } = {}) {
  const out = [...runItems(pipeline)];
  const avatar = (doctor?.results || []).find((r) => r?.id === "avatar");
  const doctorKnowsAvatar = avatar && (avatar.status === "pass" || ((avatar.status === "warn" || avatar.status === "fail") && avatar.owner));
  for (const item of report?.waitingForOwner || []) {
    if (pipeline && RUN_STATE.test(item.title)) continue;
    if (doctorKnowsAvatar && isAvatarType(item.title)) continue;
    out.push({ ...item, source: "report" });
  }
  for (const r of doctor?.results || []) {
    if (r?.owner && (r.status === "warn" || r.status === "fail")) out.push({ title: r.fix || r.detail, detail: r.detail || "", kind: "setting", page: null, source: "doctor", check: r.id });
  }
  const seen = new Set();
  return out.filter((x) => {
    const key = String(x.title).toLowerCase().replace(/\s+/g, " ").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* ---------- Reading a game's files ---------- */

function readGameJson(gamesDir, gameId, rel) {
  if (!gameId || !/^[a-z0-9-]+$/i.test(String(gameId))) return null;
  try {
    return JSON.parse(fs.readFileSync(path.join(gamesDir, String(gameId), rel), "utf8"));
  } catch {
    return null;
  }
}

/* ---------- The last job (the Chat's long jobs write games/<id>/jobs/<date>-<name>.md) ---------- */

// Sections of a job file, by their heading (English or Czech).
const SECTIONS = [
  ["done", /^(done|hotovo)\b/i],
  ["decided", /^(decided|decisions?|rozhodnut|rozhodl)/i],
  ["needs", /^(needs you|potřebuj|čeká na tebe)/i],
  ["missing", /^(missing|chybí|stuck|left|zbývá)/i],
];
const DONE_MARK = /^\(?\s*(done|hotovo)\b|^~~/i;

function jobSections(text) {
  const out = { title: "", done: [], decided: [], needs: [], missing: [] };
  let key = null;
  let para = [];
  const flush = () => {
    if (key && para.length) out[key].push(para.join(" ").trim().slice(0, 300));
    para = [];
  };
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    const h1 = /^#\s+(.+)/.exec(line);
    if (h1 && !out.title) {
      out.title = h1[1].trim().slice(0, 120);
      continue;
    }
    const h = /^#{2,4}\s+(.+)/.exec(line);
    if (h) {
      flush();
      key = (SECTIONS.find(([, re]) => re.test(h[1].trim())) || [null])[0];
      continue;
    }
    if (!key) continue;
    const bullet = /^(?:[-*+]|\d+[.)])\s+(.+)/.exec(line);
    if (bullet) {
      flush();
      out[key].push(bullet[1].trim().slice(0, 300));
    } else if (!line) flush();
    else if (!out[key].length || para.length) para.push(line);
  }
  flush();
  return out;
}

/** The newest job file as a report, with the Needs you items of the 3 newest job files; null without jobs. */
function jobReport(gamesDir, gameId) {
  if (!gameId || !/^[a-z0-9-]+$/i.test(String(gameId))) return null;
  const dir = path.join(gamesDir, String(gameId), "jobs");
  let files = [];
  try {
    files = fs
      .readdirSync(dir)
      .filter((f) => f.toLowerCase().endsWith(".md"))
      .map((f) => ({ f, at: fs.statSync(path.join(dir, f)).mtimeMs }))
      .sort((a, b) => b.at - a.at);
  } catch {
    return null;
  }
  if (!files.length) return null;
  const read = (f) => {
    try {
      return jobSections(fs.readFileSync(path.join(dir, f), "utf8"));
    } catch {
      return null;
    }
  };
  const newest = read(files[0].f);
  if (!newest) return null;
  const waiting = [];
  for (const { f } of files.slice(0, 3)) {
    for (const item of read(f)?.needs || []) {
      if (DONE_MARK.test(item)) continue;
      const w = normalizeWaitItem(item);
      if (w) waiting.push({ ...w, detail: w.detail || `From the job ${f.replace(/\.md$/i, "")}` });
    }
  }
  return {
    source: "job",
    title: newest.title || files[0].f.replace(/\.md$/i, ""),
    summary: "",
    at: Math.round(files[0].at),
    score: null,
    done: newest.done.slice(0, 30),
    decided: newest.decided.slice(0, 30),
    missing: newest.missing.slice(0, 30),
    bugs: [],
    next: [],
    media: null,
    file: `games/${gameId}/jobs/${files[0].f}`,
    waitingForOwner: waiting.slice(0, 30),
  };
}

function overviewFor({ gamesDir, gameId, doctor = null }) {
  const pipeline = readGameJson(gamesDir, gameId, "pipeline.json");
  const written = normalizeReport(readGameJson(gamesDir, gameId, path.join("report", "report.json")));
  const job = jobReport(gamesDir, gameId);
  const report = job && (!written || !written.at || job.at > written.at) ? job : written;
  const run = summarizeRun(pipeline);
  const doc = doctor && (doctor.game?.id || null) === (gameId || null) ? doctor : null;
  return { run, report, waiting: waitingForOwner({ pipeline: run ? pipeline : null, report, doctor: doc }) };
}

/** IPC: overview:get (gameId) → { run, report, waiting }. */
function register({ ipcMain, gamesDir, doctorLast }) {
  ipcMain.handle("overview:get", (_e, gameId) => overviewFor({ gamesDir, gameId: gameId || null, doctor: doctorLast?.() || null }));
  ipcMain.handle("overview:inbox", () => inboxFor({ gamesDir, doctor: doctorLast?.() || null }));
}

/**
 * Everything that waits for the owner, in every game (owner, 2026-12-07: "one Needs you inbox across games"):
 * [{ gameId, name, items: waiting[] }], games with something waiting first, the Doctor's items once at the top.
 */
function inboxFor({ gamesDir, doctor = null }) {
  let ids = [];
  try {
    ids = fs.readdirSync(gamesDir, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(gamesDir, d.name, "game.json"))).map((d) => d.name);
  } catch {}
  const out = [];
  const general = overviewFor({ gamesDir, gameId: null, doctor }).waiting || [];
  if (general.length) out.push({ gameId: null, name: "RoMaker", items: general });
  const seen = new Set(general.map((w) => w.title));
  for (const id of ids) {
    let o;
    try {
      o = overviewFor({ gamesDir, gameId: id, doctor });
    } catch {
      continue;
    }
    const items = (o.waiting || []).filter((w) => !seen.has(w.title));
    if (!items.length) continue;
    out.push({ gameId: id, name: readGameJson(gamesDir, id, "game.json")?.name || id, items });
  }
  return out;
}

module.exports = { summarizeRun, normalizeReport, normalizeWaitItem, waitingForOwner, readGameJson, jobReport, overviewFor, inboxFor, register };
