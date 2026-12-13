// Overnight runs (roadmap 63–66, 80): usage limits and backoff, the budget the owner sets, which place RoMaker
// may save, which Studio holds the game's place, and the rules for unattended Studio.
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const B = require("./bake.cjs");

const NOW = Date.UTC(2026, 11, 2, 22, 0, 0);

test("spots the Claude CLI's usage and rate limits, and nothing else", () => {
  for (const msg of [
    "Claude AI usage limit reached|1764730800",
    "API Error: 429 {\"type\":\"error\",\"error\":{\"type\":\"rate_limit_error\"}}",
    "API Error: 529 overloaded_error",
    "5-hour limit reached ∙ resets 3am",
    "You've hit your limit · resets 4am (Europe/Prague)",
  ])
    assert.ok(B.isLimitError(msg), msg);
  for (const msg of ["Studio is not open", "Claude stopped (code 1)", "", null]) assert.equal(B.isLimitError(msg), false, String(msg));
  assert.ok(B.limitRejected({ status: "rejected", resetsAt: 1764730800 }));
  assert.equal(B.limitRejected({ status: "allowed_warning" }), false);
  assert.equal(B.limitRejected(null), false);
});

test("reads when the limit resets, from the message or the CLI's rate-limit event", () => {
  assert.equal(B.limitResetAt("Claude AI usage limit reached|1764730800", null), 1764730800 * 1000);
  assert.equal(B.limitResetAt("rate limit", { status: "rejected", resetsAt: 1764730800 }), 1764730800 * 1000);
  assert.equal(B.limitResetAt("rate limit", { status: "rejected", resetsAt: 1764730800123 }), 1764730800123);
  assert.equal(B.limitResetAt("rate limit", null), null);
});

test("backs off 1, 2, 4… minutes up to 30, or waits for the reset plus a minute", () => {
  assert.equal(B.backoffMs(1, { now: NOW }), 60_000);
  assert.equal(B.backoffMs(2, { now: NOW }), 120_000);
  assert.equal(B.backoffMs(3, { now: NOW }), 240_000);
  assert.equal(B.backoffMs(9, { now: NOW }), 30 * 60_000);
  assert.equal(B.backoffMs(1, { now: NOW, resetAt: NOW + 2 * 3600_000 }), 2 * 3600_000 + 60_000);
  // A reset in the past still waits the plain backoff, a reset far away is capped at six hours.
  assert.equal(B.backoffMs(1, { now: NOW, resetAt: NOW - 5000 }), 60_000);
  assert.equal(B.backoffMs(1, { now: NOW, resetAt: NOW + 48 * 3600_000 }), 6 * 3600_000);
  assert.equal(B.backoffMs(2, { now: NOW, base: 15_000 }), 30_000);
});

test("cleans the budget the owner typed: numbers above zero, anything else means no cap", () => {
  assert.deepEqual(B.normalizeBudget({ runMinutes: "480", runUsd: "25", phaseMinutes: 90, phaseUsd: "6.5" }), { runMinutes: 480, runUsd: 25, phaseMinutes: 90, phaseUsd: 6.5 });
  assert.deepEqual(B.normalizeBudget({ runMinutes: "", runUsd: -1, phaseMinutes: "abc" }), { runMinutes: null, runUsd: null, phaseMinutes: null, phaseUsd: null });
  assert.deepEqual(B.normalizeBudget(null), { runMinutes: null, runUsd: null, phaseMinutes: null, phaseUsd: null });
});

test("the overnight bake: never stops, resumes, notifies, writes the report, with a budget", () => {
  const b = B.normalizeBake({ budget: { runUsd: 12 } });
  assert.equal(b.on, true);
  assert.equal(b.resume, true);
  assert.equal(b.notify, true);
  assert.equal(b.report, true);
  assert.equal(b.budget.runUsd, 12);
  assert.equal(b.budget.runMinutes, B.DEFAULT_BUDGET.runMinutes);
  assert.ok(B.DEFAULT_BUDGET.runMinutes > 0 && B.DEFAULT_BUDGET.runUsd > 0 && B.DEFAULT_BUDGET.phaseMinutes > 0 && B.DEFAULT_BUDGET.phaseUsd > 0);
});

test("only a place under the game's own folder counts as RoMaker's place", () => {
  const root = path.resolve("/romaker");
  const own = path.join(root, "games", "egg-rush", "place", "Egg Rush.rbxl");
  assert.equal(B.placeIsOwn(root, "egg-rush", own), true);
  assert.equal(B.placeIsOwn(root, "egg-rush", "games/egg-rush/Egg Rush.rbxlx"), true);
  assert.equal(B.placeIsOwn(root, "egg-rush", path.join(root, "games", "other", "x.rbxl")), false);
  assert.equal(B.placeIsOwn(root, "egg-rush", path.join(root, "games", "egg-rush", "..", "other", "x.rbxl")), false);
  assert.equal(B.placeIsOwn(root, "egg-rush", path.resolve("/Users/owner/Desktop/My Game.rbxl")), false);
  assert.equal(B.placeIsOwn(root, "egg-rush", path.join(root, "games", "egg-rush", "notes.txt")), false);
  assert.equal(B.placeIsOwn(root, "egg-rush", ""), false);
});

test("finds the Studio that has the game's place file open, and only that one", () => {
  const file = path.resolve("/romaker/games/egg-rush/Egg Rush.rbxl");
  const studios = [
    { id: "a", name: "Owner place", file: path.resolve("/Users/owner/Desktop/My Game.rbxl") },
    // Windows paths compare without case.
    { id: "b", name: "Egg Rush", file: process.platform === "win32" ? file.toUpperCase() : file },
    { id: "c", name: "Cloud place", placeId: 123 },
  ];
  assert.equal(B.studioForPlace(studios, file)?.id, "b");
  assert.equal(B.studioForPlace(studios.slice(0, 1), file), null);
  assert.equal(B.studioForPlace([], file), null);
  assert.equal(B.studioForPlace(studios, ""), null);
});

test("unattended Studio rules name the window restore and the load check before video", () => {
  const rules = B.unattendedRules("playtest");
  assert.match(rules, /game:IsLoaded\(\)/);
  assert.match(rules, /Character/);
  assert.match(rules, /video_capture/);
  assert.equal(B.unattendedRules("design"), "");
  assert.ok(B.VISUAL_PHASES.includes("playtest") && B.VISUAL_PHASES.includes("map") && !B.VISUAL_PHASES.includes("design"));
});
