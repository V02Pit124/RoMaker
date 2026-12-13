// The Overview's data: the Director run at a glance, the morning report, and what waits for the owner.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const O = require("./overview.cjs");
const P = require("./pipeline.cjs");

const run = (stopAt = "never") => P.createPipeline({ prompt: "A pet simulator", stopAt, now: 1000 });
function pass(s, id, score = 9) {
  s = P.startPhase(s, id, { now: 2000 });
  s = P.finishWork(s, id, { cost: 0.25, now: 3000 });
  return P.applyReview(s, id, { score, now: 4000 });
}

/* ---------- The run at a glance ---------- */

test("summarizeRun: no pipeline gives null", () => {
  assert.equal(O.summarizeRun(null), null);
  assert.equal(O.summarizeRun({}), null);
});

test("summarizeRun lists the nine phases with state and Critic score", () => {
  let s = pass(run(), "design", 9);
  s = P.startPhase(s, "map", { now: 5000 });
  const r = O.summarizeRun(s);
  assert.equal(r.phases.length, 9);
  assert.deepEqual(r.phases[0], { id: "design", label: "Design", status: "done", score: 9, attempts: 1, accepted: false });
  assert.equal(r.phases[1].status, "running");
  assert.equal(r.done, 1);
  assert.equal(r.total, 9);
  assert.equal(r.current.id, "map");
  assert.equal(r.cost, 0.25);
  assert.equal(r.prompt, "A pet simulator");
});

test("summarizeRun: the average score counts scored phases only", () => {
  let s = pass(run(), "design", 9);
  s = pass(s, "map", 8);
  assert.equal(O.summarizeRun(s).avgScore, 8.5);
  assert.equal(O.summarizeRun(run()).avgScore, null);
});

test("summarizeRun survives a hand-edited file with odd phases", () => {
  const r = O.summarizeRun({ status: "running", phases: [{ id: "design" }, null, "x"] });
  assert.equal(r.phases.length, 1);
  assert.equal(r.phases[0].status, "todo");
});

/* ---------- The morning report ---------- */

test("normalizeReport keeps the known fields as short strings and drops junk", () => {
  const r = O.normalizeReport({
    title: "Night 1",
    summary: "Map and systems done.",
    score: 8,
    done: ["Map", 5, "Systems"],
    missing: "not a list",
    waitingForOwner: ["Upload 3 animations", { title: "Set R15", detail: "Game Settings › Avatar", kind: "setting" }, { nothing: true }],
  });
  assert.equal(r.title, "Night 1");
  assert.deepEqual(r.done, ["Map", "Systems"]);
  assert.deepEqual(r.missing, []);
  assert.equal(r.waitingForOwner.length, 2);
  assert.equal(r.waitingForOwner[0].title, "Upload 3 animations");
  assert.equal(r.waitingForOwner[1].kind, "setting");
  assert.equal(O.normalizeReport(null), null);
  assert.equal(O.normalizeReport("text"), null);
});

test("normalizeWaitItem reads the usual names for title, detail and kind", () => {
  assert.deepEqual(O.normalizeWaitItem({ text: "Approve the map", why: "Critic gave 7", type: "approval", page: "director" }), {
    title: "Approve the map",
    detail: "Critic gave 7",
    kind: "approval",
    page: "director",
  });
  assert.equal(O.normalizeWaitItem({ label: "Upload", hint: "x" }).kind, "todo");
  assert.equal(O.normalizeWaitItem({}), null);
  assert.equal(O.normalizeWaitItem("  "), null);
});

test("normalizeReport reads the Director's report.cjs shape (owner list, totals, phases, errors, media)", () => {
  const r = O.normalizeReport({
    version: 1,
    game: "Sky Pets",
    status: "paused",
    statusText: "Waiting for your approval",
    writtenAt: 5000,
    totals: { done: 2, total: 9, cost: 1.5, minutes: 95 },
    phases: [
      { id: "design", label: "Design", status: "done", score: 9 },
      { id: "map", label: "Map", status: "done", score: 8, accepted: false },
      { id: "systems", label: "Systems", status: "todo", score: null },
    ],
    errors: ["Map: a part fell through the floor"],
    owner: ["Approve Map on the Director page to go on.", "In Studio, check Game Settings › Avatar › Avatar Type is R15 (only you can set it there)."],
    media: [{ kind: "image" }, { kind: "image" }, { kind: "video" }],
  });
  assert.equal(r.title, "Waiting for your approval");
  assert.equal(r.at, 5000);
  assert.equal(r.score, 8.5);
  assert.deepEqual(r.done, ["Design 9/10", "Map 8/10"]);
  assert.deepEqual(r.missing, ["Systems"]);
  assert.deepEqual(r.bugs, ["Map: a part fell through the floor"]);
  assert.match(r.summary, /2 of 9 phases/);
  assert.equal(r.waitingForOwner.length, 2);
  assert.deepEqual(r.media, { images: 2, videos: 1 });
});

test("normalizeWaitItem guesses the kind and the page from a plain sentence", () => {
  const up = O.normalizeWaitItem("Upload the animations with Save to Roblox (Animate page) so the game uses your own IDs.");
  assert.equal(up.kind, "upload");
  assert.equal(up.page, "animate");
  assert.equal(O.normalizeWaitItem("Upload the models with Save to Roblox (Modeling page).").page, "modeling");
  const r6 = O.normalizeWaitItem("In Studio, check Game Settings › Avatar › Avatar Type is R15.");
  assert.equal(r6.kind, "setting");
  assert.equal(r6.page, null);
  const ok = O.normalizeWaitItem("Approve the plan on the Director page (read plan.md first).");
  assert.equal(ok.kind, "approval");
  assert.equal(ok.page, "director");
});

/* ---------- What waits for the owner ---------- */

test("waiting: with a live run, the report's run-state lines give way to the live state", () => {
  const report = O.normalizeReport({
    owner: ["Resume the run on the Director page (it was cut off: the app closed).", "Approve UI on the Director page to go on.", "Upload the models with Save to Roblox (Modeling page) and check them in Studio."],
  });
  const pipeline = { ...run(), status: "interrupted", stopReason: { kind: "crash", text: "The app closed." } };
  const w = O.waitingForOwner({ pipeline, report });
  assert.deepEqual(
    w.map((x) => x.title),
    ["Resume the run", "Upload the models with Save to Roblox (Modeling page) and check them in Studio."],
  );
});

test("waiting: the R15 avatar setting shows once, and not at all when the Doctor saw R15", () => {
  const report = O.normalizeReport({ owner: ["In Studio, check Game Settings › Avatar › Avatar Type is R15 (only you can set it there)."] });
  const warn = { results: [{ id: "avatar", status: "warn", owner: true, detail: "Players spawn as R6.", fix: "In Studio: File › Game Settings › Avatar › Avatar type: R15, then save." }] };
  const w = O.waitingForOwner({ report, doctor: warn });
  assert.equal(w.length, 1);
  assert.equal(w[0].source, "doctor");
  const pass = { results: [{ id: "avatar", status: "pass", owner: false, detail: "Players spawn as R15.", fix: "" }] };
  assert.deepEqual(O.waitingForOwner({ report, doctor: pass }), []);
});

test("waiting: a run stopped at its stop point asks for the owner's go", () => {
  const s = pass(run("design"), "design");
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w.length, 1);
  assert.equal(w[0].kind, "approval");
  assert.match(w[0].title, /Design/);
  assert.equal(w[0].page, "director");
});

test("waiting: a phase under the bar after three rounds asks to accept or rerun", () => {
  let s = run();
  for (let i = 0; i < 3; i++) {
    s = i === 0 ? P.startPhase(s, "design", { now: 1 }) : P.startFix(s, "design", { now: 1 });
    s = P.finishWork(s, "design", { now: 2 });
    s = P.applyReview(s, "design", { score: 6, now: 3 });
  }
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w.length, 1);
  assert.match(w[0].title, /6\/10/);
});

test("waiting: a failed phase shows its error", () => {
  let s = P.startPhase(run(), "design", { now: 1 });
  s = P.finishWork(s, "design", { error: "Studio closed", now: 2 });
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w[0].kind, "error");
  assert.match(w[0].detail, /Studio closed/);
});

test("waiting: report items and the Doctor's owner-only fixes join in, without duplicates", () => {
  const report = O.normalizeReport({ waitingForOwner: ["Upload 3 animations", "upload 3 animations"] });
  const doctor = {
    results: [
      { id: "moon", status: "warn", owner: true, detail: "Moon is not activated.", fix: "Click Moon Animator 2 on the toolbar." },
      { id: "disk", status: "warn", detail: "5 GB free", fix: "Free space" },
      { id: "avatar", status: "pass", owner: true, detail: "R15", fix: "" },
    ],
  };
  const w = O.waitingForOwner({ pipeline: null, report, doctor });
  assert.deepEqual(
    w.map((x) => x.title),
    ["Upload 3 animations", "Click Moon Animator 2 on the toolbar."],
  );
  assert.equal(w[1].source, "doctor");
});

test("waiting: a run cut off by a crash asks to resume it", () => {
  const s = { ...run(), status: "interrupted", stopReason: { kind: "crash", text: "RoMaker closed." } };
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w.length, 1);
  assert.match(w[0].title, /Resume/);
  assert.match(w[0].detail, /RoMaker closed/);
  assert.equal(w[0].page, "director");
});

test("waiting: a run stopped for a reason (the budget) shows the reason; a plain stop shows nothing", () => {
  const s = { ...run(), status: "stopped", stopReason: { kind: "budget", text: "Spent the $5 for this run." } };
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w.length, 1);
  assert.match(w[0].detail, /\$5/);
  assert.deepEqual(O.waitingForOwner({ pipeline: { ...run(), status: "stopped" } }), []);
});

test("waiting: a hold the runner is in (Studio not open) is the owner's to clear", () => {
  const s = { ...run(), status: "running", hold: { kind: "studio", text: "Open the place in Roblox Studio.", since: 5 } };
  const w = O.waitingForOwner({ pipeline: s });
  assert.equal(w.length, 1);
  assert.equal(w[0].title, "Open the place in Roblox Studio.");
  assert.equal(O.summarizeRun(s).hold.text, "Open the place in Roblox Studio.");
});

test("waiting: nothing to do gives an empty list", () => {
  assert.deepEqual(O.waitingForOwner({}), []);
  assert.deepEqual(O.waitingForOwner({ pipeline: run() }), []);
});

/* ---------- Reading a game's files ---------- */

function tmpGames() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-overview-"));
  fs.mkdirSync(path.join(dir, "g1", "report"), { recursive: true });
  return dir;
}

test("overviewFor reads pipeline.json and report/report.json of the game", () => {
  const dir = tmpGames();
  fs.writeFileSync(path.join(dir, "g1", "pipeline.json"), JSON.stringify(pass(run("design"), "design")));
  fs.writeFileSync(path.join(dir, "g1", "report", "report.json"), JSON.stringify({ summary: "ok", waitingForOwner: ["Upload the map"] }));
  const o = O.overviewFor({ gamesDir: dir, gameId: "g1" });
  assert.equal(o.run.done, 1);
  assert.equal(o.report.summary, "ok");
  assert.equal(o.waiting.length, 2);
});

test("overviewFor degrades quietly: no files, broken JSON, a bad id, no game", () => {
  const dir = tmpGames();
  fs.writeFileSync(path.join(dir, "g1", "pipeline.json"), "{ not json");
  assert.deepEqual(O.overviewFor({ gamesDir: dir, gameId: "g1" }), { run: null, report: null, waiting: [] });
  assert.deepEqual(O.overviewFor({ gamesDir: dir, gameId: "../etc" }), { run: null, report: null, waiting: [] });
  assert.deepEqual(O.overviewFor({ gamesDir: dir, gameId: null }), { run: null, report: null, waiting: [] });
});

test("overviewFor without a game still lists the Doctor's owner-only fixes from a run without a game", () => {
  const dir = tmpGames();
  const doctor = { game: null, results: [{ id: "moon", status: "warn", owner: true, detail: "Not activated", fix: "Click Moon Animator 2." }] };
  assert.equal(O.overviewFor({ gamesDir: dir, gameId: null, doctor }).waiting.length, 1);
  // A Doctor run for another game says nothing about this one.
  assert.equal(O.overviewFor({ gamesDir: dir, gameId: "g1", doctor: { ...doctor, game: { id: "g2" } } }).waiting.length, 0);
});

/* ---------- The last job (games/<id>/jobs/*.md) ---------- */

function jobsDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ov-jobs-"));
  fs.mkdirSync(path.join(dir, "g1", "jobs"), { recursive: true });
  return dir;
}
const JOB = [
  "# RANGE panel + stud island prompt (2026-12-06)",
  "",
  "## Request (owner, verbatim)",
  "- RANGE panel: yes",
  "",
  "## Done",
  "- RANGE panel opens from the Settings icon.",
  "- Prompt v2 saved.",
  "",
  "## Decided",
  "- Rozhodl jsem: RANGE starts at MAX, protože ...",
  "",
  "## Needs you",
  "- Save the place.",
  "- (done: place saved 2026-12-06, version 102)",
  "- Upload the island sheet.",
].join("\n");

test("jobReport reads the newest job file: title, Done, Decided and Needs you", () => {
  const dir = jobsDir();
  const old = path.join(dir, "g1", "jobs", "2026-12-05-map.md");
  fs.writeFileSync(old, "# Map\n\n## Done\nTen arenas built, every arena 8/10.\n\n## Needs you\n- Delete the backup folder.\n");
  fs.utimesSync(old, new Date(2026, 11, 5), new Date(2026, 11, 5));
  fs.writeFileSync(path.join(dir, "g1", "jobs", "2026-12-06-range.md"), JOB);
  const r = O.jobReport(dir, "g1");
  assert.equal(r.title, "RANGE panel + stud island prompt (2026-12-06)");
  assert.deepEqual(r.done, ["RANGE panel opens from the Settings icon.", "Prompt v2 saved."]);
  assert.deepEqual(r.decided, ["Rozhodl jsem: RANGE starts at MAX, protože ..."]);
  assert.equal(r.file, "games/g1/jobs/2026-12-06-range.md");
  // Needs you from the recent job files, without items marked done, newest first.
  assert.deepEqual(r.waitingForOwner.map((w) => w.title), ["Save the place.", "Upload the island sheet.", "Delete the backup folder."]);
  assert.equal(r.waitingForOwner[0].kind, "setting");
  assert.equal(r.waitingForOwner[1].kind, "upload");
});

test("jobReport: a Done paragraph without bullets is one item; no jobs gives null", () => {
  const dir = jobsDir();
  fs.writeFileSync(path.join(dir, "g1", "jobs", "a.md"), "# Map\n\n## Done\nTen arenas built,\nevery arena 8/10.\n");
  assert.deepEqual(O.jobReport(dir, "g1").done, ["Ten arenas built, every arena 8/10."]);
  assert.equal(O.jobReport(jobsDir(), "g2"), null);
  assert.equal(O.jobReport(dir, "../x"), null);
});

test("overviewFor shows the last job when it is newer than the report, and its Needs you waits for the owner", () => {
  const dir = jobsDir();
  fs.writeFileSync(path.join(dir, "g1", "jobs", "2026-12-06-range.md"), JOB);
  const o = O.overviewFor({ gamesDir: dir, gameId: "g1" });
  assert.equal(o.report.source, "job");
  assert.equal(o.report.title, "RANGE panel + stud island prompt (2026-12-06)");
  assert.ok(o.waiting.some((w) => w.title === "Upload the island sheet." && w.source === "report"));
});

test("inboxFor lists what waits for the owner in every game, with the game's name", () => {
  const dir = jobsDir();
  fs.writeFileSync(path.join(dir, "g1", "game.json"), JSON.stringify({ id: "g1", name: "Shark Tycoon" }));
  fs.writeFileSync(path.join(dir, "g1", "jobs", "2026-12-06-range.md"), JOB);
  fs.mkdirSync(path.join(dir, "g2"), { recursive: true });
  fs.writeFileSync(path.join(dir, "g2", "game.json"), JSON.stringify({ id: "g2", name: "Quiet game" }));
  const inbox = O.inboxFor({ gamesDir: dir });
  const shark = inbox.find((g) => g.gameId === "g1");
  assert.equal(shark.name, "Shark Tycoon");
  assert.ok(shark.items.some((w) => w.title === "Save the place."));
  assert.ok(!inbox.some((g) => g.gameId === "g2"), "a game with nothing waiting is left out");
});
