// The morning report (roadmap 67): every phase's status, Critic score and rounds, screenshots and videos,
// time and cost, known errors, and what waits for the owner.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const P = require("./pipeline.cjs");
const R = require("./report.cjs");

const GAME = "egg-rush-a1b2c3";

function run() {
  let s = P.createPipeline({ prompt: "A pet simulator", stopAt: "never", now: 1000 });
  const pass = (id, score, at) => {
    s = P.startPhase(s, id, { chatId: `c-${id}`, now: at });
    s = P.finishWork(s, id, { cost: 0.5, summary: `${id} ok`, now: at + 60_000 });
    s = P.addUsage(s, id, { ms: 60_000 });
    s = P.applyReview(s, id, { score, summary: "fine", now: at + 120_000 });
  };
  pass("design", 9, 10_000);
  pass("map", 8, 200_000);
  s = P.startPhase(s, "systems", { chatId: "c-sys", now: 400_000 });
  s = P.finishWork(s, "systems", { error: "Studio is not open", now: 460_000 });
  return s;
}

test("the report lists each phase with status, score, rounds, time and cost", () => {
  const r = R.buildReport({ state: run(), game: { id: GAME, name: "Egg Rush" }, media: [], now: 500_000 });
  assert.equal(r.game, "Egg Rush");
  assert.equal(r.status, "failed");
  const design = r.phases.find((p) => p.id === "design");
  assert.equal(design.status, "done");
  assert.equal(design.score, 9);
  assert.equal(design.rounds, 1);
  assert.equal(design.cost, 0.5);
  assert.equal(r.totals.done, 2);
  assert.equal(r.totals.cost, 1);
  assert.ok(r.totals.minutes > 0);
  assert.ok(r.errors.some((e) => /Systems.*Studio is not open/.test(e)));
});

test("what waits for the owner: R15, uploads, saving, and the failed phase", () => {
  let s = run();
  const r = R.buildReport({ state: s, game: { id: GAME, name: "Egg Rush" }, media: [], options: { savePlace: false }, now: 500_000 });
  const todo = r.owner.join("\n");
  assert.match(todo, /Game Settings › Avatar.*R15/);
  assert.match(todo, /Ctrl\+S/);
  assert.match(todo, /Systems/);
  // Animations and models were built: they wait for the owner's upload.
  for (const id of ["systems", "ui", "models", "animation"]) {
    s = P.rerun(s, id, { now: 600_000 });
    s = P.startPhase(s, id, { chatId: `c-${id}`, now: 600_000 });
    s = P.finishWork(s, id, { summary: "ok", now: 600_100 });
    s = P.applyReview(s, id, { score: 9, now: 600_200 });
  }
  const r2 = R.buildReport({ state: s, game: { id: GAME, name: "Egg Rush" }, media: [], options: { savePlace: true }, now: 700_000 });
  const todo2 = r2.owner.join("\n");
  assert.match(todo2, /Save to Roblox.*animation/i);
  assert.match(todo2, /Save to Roblox.*model/i);
  assert.doesNotMatch(todo2, /Ctrl\+S/);
});

test("a waiting or budget-stopped run says what the owner has to decide", () => {
  let s = P.createPipeline({ prompt: "x", stopAt: "design", now: 1 });
  s = P.startPhase(s, "design", { chatId: "c", now: 2 });
  s = P.finishWork(s, "design", { summary: "plan", now: 3 });
  s = P.applyReview(s, "design", { score: 9, now: 4 });
  assert.match(R.buildReport({ state: s, game: { id: GAME, name: "X" }, media: [], now: 5 }).owner.join("\n"), /Approve.*plan/i);
  let b = P.createPipeline({ prompt: "x", stopAt: "never", budget: { runUsd: 1 }, now: 1 });
  b = P.stopFor(b, { kind: "budget", text: "The run reached its cost cap ($1.20 of $1.00).", now: 9 });
  const rb = R.buildReport({ state: b, game: { id: GAME, name: "X" }, media: [], now: 10 });
  assert.equal(rb.stopReason.kind, "budget");
  assert.match(rb.owner.join("\n"), /budget/i);
  assert.match(rb.markdown, /cost cap/);
});

test("the markdown has a phase table, the media, the errors and the to-do list", () => {
  const media = [
    { path: `games/${GAME}/report/media/02-map.png`, kind: "image", phase: "map" },
    { path: `games/${GAME}/playtests/run.mp4`, kind: "video", phase: null },
  ];
  const r = R.buildReport({ state: run(), game: { id: GAME, name: "Egg Rush" }, media, now: 500_000 });
  assert.match(r.markdown, /^# Egg Rush/m);
  assert.match(r.markdown, /\| Phase \| Status \| Score \| Rounds \| Time \| Cost \|/);
  assert.match(r.markdown, /\| Design \| done \| 9\/10 \| 1 \|/);
  // Links are relative to the report folder.
  assert.match(r.markdown, /!\[Map\]\(media\/02-map\.png\)/);
  assert.match(r.markdown, /\[run\.mp4\]\(\.\.\/playtests\/run\.mp4\)/);
  assert.match(r.markdown, /## Known errors/);
  assert.match(r.markdown, /## Waiting for you/);
});

test("collects screenshots and videos made during the run, and writes index.md and report.json", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-report-"));
  const dir = path.join(root, "games", GAME);
  fs.mkdirSync(path.join(dir, "playtests"), { recursive: true });
  fs.mkdirSync(path.join(dir, "report", "media"), { recursive: true });
  fs.writeFileSync(path.join(dir, "playtests", "old.png"), "x");
  const old = new Date(Date.now() - 3 * 86400_000);
  fs.utimesSync(path.join(dir, "playtests", "old.png"), old, old);
  fs.writeFileSync(path.join(dir, "playtests", "new.png"), "x");
  fs.writeFileSync(path.join(dir, "report", "media", "08-playtest.png"), "x");
  fs.writeFileSync(path.join(dir, "report", "media", "08-playtest.mp4"), "x");
  fs.writeFileSync(path.join(dir, "report", "media", "notes.txt"), "x");
  const media = R.collectMedia(root, GAME, Date.now() - 86400_000);
  assert.deepEqual(media.map((m) => m.path).sort(), [`games/${GAME}/playtests/new.png`, `games/${GAME}/report/media/08-playtest.mp4`, `games/${GAME}/report/media/08-playtest.png`]);
  assert.equal(media.find((m) => m.path.endsWith(".mp4")).kind, "video");
  assert.equal(media.find((m) => m.path.endsWith("08-playtest.png")).phase, "playtest");

  const report = R.buildReport({ state: run(), game: { id: GAME, name: "Egg Rush" }, media, now: 500_000 });
  const out = R.writeReport(root, GAME, report);
  assert.equal(out.markdown, `games/${GAME}/report/index.md`);
  assert.ok(fs.readFileSync(path.join(dir, "report", "index.md"), "utf8").startsWith("# Egg Rush"));
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, "report", "report.json"), "utf8")).game, "Egg Rush");
  assert.equal(R.readReport(root, GAME).game, "Egg Rush");
  assert.equal(R.readReport(root, "no-such-game"), null);
});
