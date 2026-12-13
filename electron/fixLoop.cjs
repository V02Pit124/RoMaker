// The fix loop (roadmap 73), the pure parts: in the Playtest and Polish phases the runner reads Studio's console
// (get_console_output) and the failed checks of the report, and sends them with the log to the Scripter, at
// most three rounds. These functions find the errors, the new console lines, the failed checks, and write the
// Scripter's brief and the note the Critic gets.

const FIX_PHASES = ["playtest", "polish"];
const MAX_ROUNDS = 3;

const ERROR = /error|exception|attempt to|is not a valid member|stack begin|infinite yield/i;
const NOISE = /^(stack begin|stack end|script '.*', line \d+)/i;
// Studio prefixes output with a time ("12:01:04.200  "); the same error at another time is the same error.
const stamp = (l) => l.replace(/^\s*\d{1,2}:\d{2}:\d{2}(\.\d+)?\s+(-\s+)?/, "").trim();

/** Error lines from Studio's output, without warnings or stack markers, each once (up to 20). */
function consoleErrors(text) {
  const seen = new Set();
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = stamp(raw);
    if (!line || /^warn(ing)?\b/i.test(line) || /infinite yield/i.test(line) || NOISE.test(line)) continue;
    if (ERROR.test(line)) seen.add(line.slice(0, 400));
    if (seen.size >= 20) break;
  }
  return [...seen];
}

/** The console text added since the last look (all of it when the log was cleared in between). */
function newOutput(before, after) {
  const a = String(before || "");
  const b = String(after || "");
  if (a && b.startsWith(a)) return b.slice(a.length).replace(/^\r?\n/, "");
  return b;
}

/** Failed checks from a report: a ```checks [{check, passed, note}]``` block, else ✗ / ❌ / FAILED lines. */
function failedChecks(report) {
  const t = String(report || "");
  const block = t.match(/```checks\s*([\s\S]*?)```/i);
  if (block) {
    try {
      const list = JSON.parse(block[1]);
      if (Array.isArray(list)) {
        return list
          .filter((c) => c && typeof c === "object" && (c.passed === false || c.ok === false))
          .map((c) => [c.check || c.name || "Check", c.note].filter(Boolean).join(": ").slice(0, 300));
      }
    } catch {}
  }
  const out = [];
  for (const raw of t.split(/\r?\n/)) {
    const m = raw.match(/^\s*(?:[-*]\s*)?(?:✗|❌|✘|FAILED:?|FAIL:?)\s*(.+)$/u);
    if (m && m[1].trim()) out.push(m[1].trim().slice(0, 300));
  }
  return out.slice(0, 20);
}

/** What the Scripter gets each round: the errors and failed checks, the console tail, and how to answer. */
function fixBrief({ phase, round, max = MAX_ROUNDS, errors = [], checks = [], log = "", plan = "" }) {
  const tail = String(log || "")
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(-60)
    .join("\n");
  return [
    `Fix loop for the "${phase.label}" phase, round ${round} of ${max}. The ${phase.id === "playtest" ? "playtest" : "polish pass"} found problems in the game's scripts.`,
    plan ? `The plan: ${plan}` : "",
    errors.length ? `Studio console errors:\n${errors.map((e, i) => `${i + 1}. ${e}`).join("\n")}` : "",
    checks.length ? `Checks that failed:\n${checks.map((c, i) => `${i + 1}. ${c}`).join("\n")}` : "",
    tail ? `The console log (last lines):\n"""\n${tail}\n"""` : "",
    [
      "Find the cause of each one in the scripts and fix it. Then play the failing steps again in Play mode, stop Play mode, and read get_console_output.",
      "Never save or publish the place.",
      'End your report with a ```checks``` block: a JSON list of {"check", "passed", "note"} for every item above.',
    ].join(" "),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** One line for the Critic and the morning report about the fix loop. */
function loopNote(loop) {
  if (!loop || !loop.rounds) return "";
  const r = `${loop.rounds} round${loop.rounds === 1 ? "" : "s"}`;
  if (loop.resolved) return `Fix loop: ${r}; the Scripter fixed the console errors and failed checks.`;
  return `Fix loop: after ${r} these are still open:\n${(loop.remaining || []).map((x) => `- ${x}`).join("\n")}`;
}

module.exports = { FIX_PHASES, MAX_ROUNDS, consoleErrors, newOutput, failedChecks, fixBrief, loopNote };
