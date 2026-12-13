// The fix loop (roadmap 73): Studio console errors and failed checks from the playtest go back to the Scripter
// with the log, at most three rounds.
const test = require("node:test");
const assert = require("node:assert");
const F = require("./fixLoop.cjs");

const CONSOLE = [
  "12:01:02.100  Loading place...",
  "12:01:04.200  ServerScriptService.Shop:12: attempt to index nil with 'Coins'",
  "12:01:04.201  Stack Begin",
  "12:01:04.300  Warning: Infinite yield possible on 'ReplicatedStorage:WaitForChild(\"Remotes\")'",
  "12:01:05.000  ServerScriptService.Shop:12: attempt to index nil with 'Coins'",
  "12:01:06.000  Players.Tester.PlayerGui.Hud.LocalScript:3: Hud is not a valid member of PlayerGui",
].join("\n");

test("picks the errors out of the console, once each, without warnings or timestamps", () => {
  const errs = F.consoleErrors(CONSOLE);
  assert.deepEqual(errs, ["ServerScriptService.Shop:12: attempt to index nil with 'Coins'", "Players.Tester.PlayerGui.Hud.LocalScript:3: Hud is not a valid member of PlayerGui"]);
  assert.deepEqual(F.consoleErrors(""), []);
  assert.deepEqual(F.consoleErrors(null), []);
});

test("only the console lines that are new since the last look count", () => {
  assert.equal(F.newOutput("a\nb", "a\nb\nc"), "c");
  assert.equal(F.newOutput("a\nb", "a\nb"), "");
  // The log was cleared (a new play session): everything is new.
  assert.equal(F.newOutput("a\nb", "x\ny"), "x\ny");
  assert.equal(F.newOutput("", "x"), "x");
});

test("reads failed checks from a ```checks``` block or from ✗ / FAILED lines", () => {
  const block = 'Report.\n```checks\n[{"check": "Buy the first pet", "passed": false, "note": "button does nothing"}, {"check": "Coins go up", "passed": true}]\n```';
  assert.deepEqual(F.failedChecks(block), ["Buy the first pet: button does nothing"]);
  const lines = "| Step | Result |\n- ✗ Hatch an egg (no egg model)\n- ❌ Leaderboard shows coins\nFAILED: Rebirth resets coins\n- ✓ Spawn";
  assert.deepEqual(F.failedChecks(lines), ["Hatch an egg (no egg model)", "Leaderboard shows coins", "Rebirth resets coins"]);
  assert.deepEqual(F.failedChecks("All checks passed."), []);
});

test("the Scripter's brief carries the errors, the failed checks, the log tail and the round", () => {
  const text = F.fixBrief({
    phase: { label: "Playtest", id: "playtest" },
    round: 1,
    max: 3,
    errors: ["ServerScriptService.Shop:12: attempt to index nil"],
    checks: ["Buy the first pet: button does nothing"],
    log: "line 1\nline 2",
    plan: "C:/games/x/plan.md",
  });
  assert.match(text, /round 1 of 3/i);
  assert.match(text, /Shop:12: attempt to index nil/);
  assert.match(text, /Buy the first pet/);
  assert.match(text, /line 2/);
  assert.match(text, /plan\.md/);
  assert.match(text, /```checks/);
  assert.ok(F.FIX_PHASES.includes("playtest") && F.FIX_PHASES.includes("polish"));
  assert.equal(F.MAX_ROUNDS, 3);
});

test("the note for the Critic says what was fixed and what is left", () => {
  assert.match(F.loopNote({ rounds: 2, resolved: true, remaining: [] }), /2 rounds?.*fixed/i);
  const left = F.loopNote({ rounds: 3, resolved: false, remaining: ["Shop:12: attempt to index nil"] });
  assert.match(left, /3 rounds/);
  assert.match(left, /Shop:12/);
  assert.equal(F.loopNote(null), "");
});
