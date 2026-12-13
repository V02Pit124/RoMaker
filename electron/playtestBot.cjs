// The per-game playtest bot (spec docs/superpowers/specs/2026-12-04-playtest-bot-snapshots-cost-design.md).
// The 2026-12-03 job reported "done" on a game whose loop did not work, with a clean console. Each game now keeps
// games/<id>/test/bot.luau: the Chat writes it from the game's core loop, and it plays that loop on the server in Play
// (buy, train, throw, collect…), checking that something real changed at each step. run_playtest_bot (romakerMcp.cjs)
// starts Play, waits for the client, runs it, captures the screen and the console, stops Play and records the run in
// the game's playtests.jsonl (the Playtests page lists it).
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { CLIENT_LOADED_LUAU } = require("./bake.cjs");
// Before the screenshot: wait (at most ~12 s) until nothing is left to download, then a few rendered frames.
const SETTLE_LUAU = `local cp = game:GetService("ContentProvider")
local t = os.clock()
while cp.RequestQueueSize > 0 and os.clock() - t < 10 do task.wait(0.25) end
for _ = 1, 30 do game:GetService("RunService").RenderStepped:Wait() end
task.wait(1)
return "settled"`;

const botFile = (gameDir) => path.join(gameDir, "test", "bot.luau");

/** The bot's path; throws what to write when the game has none yet. */
function requireBot(gameDir) {
  const file = botFile(gameDir);
  if (!fs.existsSync(file)) throw new Error(`This game has no ${path.join("test", "bot.luau")} yet. Write it first in ${file}: a Luau body that plays the core loop on the server in Play and returns { steps = { { name, ok, detail } }, stats = { before, after } }.`);
  return file;
}

/** The bot inside a pcall, its answer (a table) as JSON; an error comes back as { error }. */
function wrapBot(source) {
  return `-- romaker:bot
local HttpService = game:GetService("HttpService")
local function run()
${source}
end
local ok, res = pcall(run)
if not ok then return HttpService:JSONEncode({ error = tostring(res) }) end
if type(res) == "table" then return HttpService:JSONEncode(res) end
return tostring(res)`;
}

/** { ok, steps, stats, error } from the text Studio returned. */
function parseBotResult(text) {
  const raw = String(text ?? "");
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  let data = null;
  if (start >= 0 && end > start) {
    try {
      data = JSON.parse(raw.slice(start, end + 1));
    } catch {}
  }
  if (!data || typeof data !== "object") return { ok: false, steps: [], stats: {}, error: `The bot did not return its result table: ${raw.slice(0, 300) || "(nothing)"}` };
  if (data.error) return { ok: false, steps: [], stats: {}, error: String(data.error) };
  const steps = (Array.isArray(data.steps) ? data.steps : []).map((s) => ({ name: String(s?.name || "step"), ok: s?.ok === true, detail: s?.detail == null ? "" : String(s.detail) }));
  const ok = steps.length > 0 && steps.every((s) => s.ok);
  return { ok, steps, stats: data.stats && typeof data.stats === "object" ? data.stats : {}, error: steps.length ? null : "The bot returned no steps." };
}

const ERROR = /error|exception|attempt to|infinite yield/i;

/** Console lines → { errors, warnings, errorLines, tail } (like the Playtests page's runs). */
function summarizeConsole(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim());
  // Studio prints a runtime error as its message (often without the word "error", e.g. "X is not a valid member of")
  // followed by "Stack Begin", the stack and "Stack End": that block is one error, message + where it happened.
  const errorLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^stack (begin|end)$/i.test(l.trim()) || /^Script '.*', Line \d+/.test(l.trim())) continue;
    if (/^stack begin$/i.test((lines[i + 1] || "").trim())) {
      errorLines.push(`${l.trim()}${lines[i + 2] && /^Script '/.test(lines[i + 2].trim()) ? ` (${lines[i + 2].trim()})` : ""}`);
    } else if (ERROR.test(l)) errorLines.push(l);
  }
  return { errors: errorLines.length, warnings: lines.filter((l) => /warn/i.test(l)).length, errorLines: errorLines.slice(0, 20), tail: lines.slice(-80) };
}

/** What the agent reads: a line per step, the console errors, then PASS or FAIL. */
function report(result, consoleSummary = {}) {
  const lines = result.steps.map((s) => `${s.ok ? "✓" : "✗"} ${s.name}${s.detail ? `: ${s.detail}` : ""}`);
  if (result.error) lines.push(`Bot error: ${result.error}`);
  if (Object.keys(result.stats || {}).length) lines.push(`Stats: ${JSON.stringify(result.stats).slice(0, 600)}`);
  if (consoleSummary.errors) lines.push(`${consoleSummary.errors} console errors, e.g. ${(consoleSummary.errorLines || []).slice(0, 3).join(" | ")}`);
  lines.push(result.ok ? "PASS: the loop works." : "FAIL: fix the failed steps (and the bot if the game changed), then run it again.");
  return lines.join("\n");
}

/**
 * Runs the bot in Studio. `studio` has call(tool, args, timeoutMs); `s` is the picked Studio.
 * Play is always stopped again. Returns { text, record }.
 */
async function runBot({ studio, s, gameDir, secondsToLoad = 60, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now }) {
  const source = fs.readFileSync(requireBot(gameDir), "utf8");
  let result;
  let shot = null;
  let consoleText = "";
  const gameId = path.basename(gameDir);
  const root = path.resolve(gameDir, "..", "..");
  try {
    // Inside the try: a start that times out may still have started Play, and the finally stops it.
    await studio.call("start_stop_play", { is_start: true, studio_id: s.id }, 60000);
    let loaded = false;
    const deadline = now() + Math.max(1, Number(secondsToLoad) || 60) * 1000;
    while (!loaded && now() < deadline) {
      try {
        const r = await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Client", code: CLIENT_LOADED_LUAU }, 15000);
        loaded = /true/i.test(String(r?.text || ""));
      } catch {}
      if (!loaded) await sleep(1000);
    }
    try {
      const r = await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Server", code: wrapBot(source) }, 180000);
      result = parseBotResult(r?.text);
    } catch (e) {
      result = { ok: false, steps: [], stats: {}, error: e?.message || String(e) };
    }
    if (!loaded) result.error = `${result.error ? `${result.error}; ` : ""}the client did not finish loading in ${secondsToLoad} s`;
    // The world streams and renders after the character exists: wait for it, or the screenshot is black.
    try {
      await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Client", code: SETTLE_LUAU }, 20000);
    } catch {}
    try {
      const cap = await studio.call("screen_capture", { capture_id: `RoMaker_bot_${Date.now()}`, studio_id: s.id }, 30000);
      if (cap?.images?.[0]?.data) {
        const dir = path.join(gameDir, "playtests");
        fs.mkdirSync(dir, { recursive: true });
        shot = path.join(dir, `${Date.now()}-bot.png`);
        fs.writeFileSync(shot, Buffer.from(cap.images[0].data, "base64"));
      }
    } catch {}
    try {
      consoleText = String((await studio.call("get_console_output", { studio_id: s.id }, 30000))?.text || "");
    } catch {}
  } finally {
    await Promise.resolve(studio.call("start_stop_play", { is_start: false, studio_id: s.id }, 60000)).catch(() => {});
  }
  const summary = summarizeConsole(consoleText);
  const record = {
    id: crypto.randomUUID(),
    at: Date.now(),
    kind: "bot",
    gameId,
    studio: s.name || s.id,
    ok: result.ok,
    steps: result.steps,
    stats: result.stats,
    botError: result.error || null,
    ...summary,
    screenshot: shot ? path.relative(root, shot).split(path.sep).join("/") : null,
  };
  fs.appendFileSync(path.join(gameDir, "playtests.jsonl"), `${JSON.stringify(record)}\n`);
  return { text: report(result, summary), record };
}

module.exports = { botFile, requireBot, wrapBot, parseBotResult, summarizeConsole, report, runBot };
