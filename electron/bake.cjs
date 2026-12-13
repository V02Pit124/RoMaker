// Overnight runs (roadmap 63–66, 80), the pure parts: telling a usage or rate limit of the Claude CLI apart
// from other errors and how long to wait, the budget the owner typed, which place RoMaker may save (only its
// own, under games/<id>/), which Studio has that place open, and the rules for an unattended Studio.
const path = require("node:path");

/** Phases whose agents and Critic look at Studio's viewport (a minimized Studio gives black screenshots). */
const VISUAL_PHASES = ["map", "ui", "models", "animation", "playtest", "polish"];

const DEFAULT_BUDGET = { runMinutes: 8 * 60, runUsd: 25, phaseMinutes: 90, phaseUsd: 6 };

const MINUTE = 60_000;
const MAX_BACKOFF = 30 * MINUTE;
const MAX_RESET_WAIT = 6 * 60 * MINUTE;

// What the CLI says when the account or the API is out of room: usage limits, 429s, overloads (529).
const LIMIT = /usage limit|rate.?limit|\b429\b|\b529\b|overloaded|too many requests|limit reached|hit your limit/i;

function isLimitError(message) {
  return Boolean(message) && LIMIT.test(String(message));
}

/** The CLI's rate_limit_event says the turn was refused. */
function limitRejected(info) {
  return Boolean(info && typeof info === "object" && info.status === "rejected");
}

/** When the limit lifts (ms since 1970), from "…limit reached|<epoch>" or the rate-limit event; else null. */
function limitResetAt(message, info) {
  const toMs = (n) => (n < 1e12 ? n * 1000 : n);
  const m = String(message || "").match(/\|(\d{9,13})\b/);
  if (m) return toMs(Number(m[1]));
  const at = Number(info?.resetsAt);
  return Number.isFinite(at) && at > 0 ? toMs(at) : null;
}

/** How long to wait before retry number `attempt` (1, 2, …): base·2^(n−1) up to 30 min, or until the reset. */
function backoffMs(attempt, { now = Date.now(), resetAt = null, base = MINUTE } = {}) {
  const plain = Math.min(MAX_BACKOFF, base * 2 ** Math.max(0, attempt - 1));
  if (resetAt && resetAt > now) return Math.min(MAX_RESET_WAIT, resetAt - now + MINUTE);
  return plain;
}

const cap = (v) => {
  const n = typeof v === "string" ? (v.trim() ? Number(v) : NaN) : Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Caps the owner typed: positive numbers, anything else is "no cap". */
function normalizeBudget(b) {
  const x = b && typeof b === "object" ? b : {};
  return { runMinutes: cap(x.runMinutes), runUsd: cap(x.runUsd), phaseMinutes: cap(x.phaseMinutes), phaseUsd: cap(x.phaseUsd) };
}

/** The "Bake overnight" options: autopilot with resume, notifications and the morning report, and a budget. */
function normalizeBake(b = {}) {
  const budget = normalizeBudget({ ...DEFAULT_BUDGET, ...(b.budget || {}) });
  return { on: true, resume: b.resume !== false, notify: b.notify !== false, report: true, budget };
}

const norm = (p) => {
  const r = path.resolve(p);
  return process.platform === "win32" ? r.toLowerCase() : r;
};

/** True only for a .rbxl/.rbxlx file inside games/<id>/ (RoMaker's own place for the game). */
function placeIsOwn(root, gameId, placeFile) {
  if (!placeFile || !/\.rbxlx?$/i.test(placeFile)) return false;
  const full = path.isAbsolute(placeFile) ? placeFile : path.join(root, placeFile);
  const dir = norm(path.join(root, "games", gameId)) + path.sep;
  return norm(full).startsWith(dir);
}

/** The open Studio whose place is exactly this file, or null (never a guess: saving the wrong place is the risk). */
function studioForPlace(studios, placeFile) {
  if (!placeFile || !Array.isArray(studios)) return null;
  const want = norm(placeFile);
  return studios.find((s) => typeof s?.file === "string" && s.file && norm(s.file) === want) || null;
}

// Checks, in the play client, that the game finished loading and the character exists (run before video).
const CLIENT_LOADED_LUAU = "return game:IsLoaded() and game:GetService(\"Players\").LocalPlayer ~= nil and game:GetService(\"Players\").LocalPlayer.Character ~= nil";

/** Rules the runner adds to the brief of a visual phase: Studio may be minimized and nobody is watching. */
function unattendedRules(phaseId) {
  if (!VISUAL_PHASES.includes(phaseId)) return "";
  const lines = [
    "Unattended Studio rules (nobody is watching this run):",
    "- RoMaker restores Studio's window without focus before this phase. If a screenshot still comes back black, say so in your report; do not click or focus Studio.",
  ];
  if (["playtest", "polish"].includes(phaseId)) {
    lines.push(
      `- Start video_capture only after the client has loaded: in Play mode, poll execute_luau (datamodel_type "Client") with \`${CLIENT_LOADED_LUAU}\` once a second until it returns true (give up after 60 s and report it). Recording earlier captures only the loading screen.`,
      "- Copy every screenshot and video you want the owner to see into the game folder's report/media/ (name them <phase>-<what>.png / .mp4).",
    );
  }
  return lines.join("\n");
}

module.exports = {
  VISUAL_PHASES,
  DEFAULT_BUDGET,
  CLIENT_LOADED_LUAU,
  isLimitError,
  limitRejected,
  limitResetAt,
  backoffMs,
  normalizeBudget,
  normalizeBake,
  placeIsOwn,
  studioForPlace,
  unattendedRules,
};
