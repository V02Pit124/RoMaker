// Run: node --test electron/freshStart.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { FRESH_AT, CONTEXT_LIMIT, contextTokens, shouldStartFresh, remainingSkills, handoffNote, latestJobFile, projectDirName, sessionContext } = require("./freshStart.cjs");

describe("the agent's context", () => {
  it("counts input, cache reads and cache writes of one model call", () => {
    assert.equal(contextTokens({ input_tokens: 10, cache_read_input_tokens: 200, cache_creation_input_tokens: 5, output_tokens: 99 }), 215);
    assert.equal(contextTokens(null), 0);
    assert.equal(contextTokens({}), 0);
  });
  it("starts fresh above 200K tokens, or when the owner asked", () => {
    assert.equal(FRESH_AT, 200000);
    assert.equal(CONTEXT_LIMIT, 1000000);
    assert.equal(shouldStartFresh({ tokens: 199999 }), false);
    assert.equal(shouldStartFresh({ tokens: 200001 }), true);
    assert.equal(shouldStartFresh({ tokens: 0, forced: true }), true);
    assert.equal(shouldStartFresh({}), false);
  });
});

describe("skills once per session", () => {
  it("asks only for the skills this session has not opened", () => {
    assert.deepEqual(remainingSkills(["a", "b"], ["b"]), ["a"]);
    assert.deepEqual(remainingSkills(["a"], undefined), ["a"]);
    assert.deepEqual(remainingSkills([], ["a"]), []);
  });
});

describe("the handoff note", () => {
  const base = {
    tokens: 312000,
    worklog: "C:\\games\\x\\worklog.md",
    todos: [
      { content: "Build the pen", status: "completed" },
      { content: "Rebuild the shop UI", status: "in_progress" },
    ],
    owner: ["první zpráva", "druhá zpráva", "třetí zpráva"],
    lastReply: "x".repeat(5000),
    images: ["C:\\data\\attachments\\c1\\1\\ref6_20.png"],
  };
  it("says where the work stands and what to read", () => {
    const n = handoffNote({ ...base, jobFile: "C:\\games\\x\\jobs\\2026-12-04-redo.md" });
    assert.ok(n.startsWith("[RoMaker: fresh start"));
    assert.match(n, /312K/);
    assert.ok(n.includes(base.worklog));
    assert.match(n, /last 60 lines/);
    assert.ok(n.includes("2026-12-04-redo.md"));
    for (const m of base.owner) assert.ok(n.includes(m));
    assert.ok(n.includes("Rebuild the shop UI"));
    assert.ok(n.includes("ref6_20.png"));
    assert.ok(n.includes("x".repeat(3000)));
    assert.ok(!n.includes("x".repeat(3001)));
  });
  it("leaves out what does not exist", () => {
    const n = handoffNote({ tokens: 0, worklog: "w.md", owner: [], images: [] });
    assert.ok(!/job file/i.test(n));
    assert.ok(!/attached/i.test(n));
  });
});

describe("the job file", () => {
  it("is the newest .md in the game's jobs folder", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-fresh-"));
    assert.equal(latestJobFile(dir), null);
    fs.mkdirSync(path.join(dir, "jobs"));
    fs.writeFileSync(path.join(dir, "jobs", "a.md"), "a");
    fs.writeFileSync(path.join(dir, "jobs", "b.md"), "b");
    fs.writeFileSync(path.join(dir, "jobs", "c.txt"), "c");
    const old = new Date(Date.now() - 60000);
    fs.utimesSync(path.join(dir, "jobs", "a.md"), old, old);
    assert.equal(latestJobFile(dir), path.join(dir, "jobs", "b.md"));
    assert.equal(latestJobFile(null), null);
  });
});

describe("a chat saved before RoMaker measured its context", () => {
  const line = (o) => JSON.stringify(o);
  it("reads the size from the session's transcript: the last main-thread model call", () => {
    const projects = fs.mkdtempSync(path.join(os.tmpdir(), "rm-proj-"));
    const cwd = "<romaker>\\workspace\\throw-spear-for-animals-a6b6ac";
    assert.equal(projectDirName(cwd), "C--FIVEMDATA-RoMaker-workspace-throw-spear-for-animals-a6b6ac");
    fs.mkdirSync(path.join(projects, projectDirName(cwd)));
    const file = path.join(projects, projectDirName(cwd), "s-1.jsonl");
    fs.writeFileSync(
      file,
      [
        line({ type: "user", message: { content: "ahoj" } }),
        line({ type: "assistant", message: { usage: { input_tokens: 2, cache_read_input_tokens: 865942, cache_creation_input_tokens: 1576 } } }),
        line({ type: "assistant", isSidechain: true, message: { usage: { input_tokens: 9, cache_read_input_tokens: 1000 } } }),
        "not json",
        "",
      ].join("\n"),
    );
    assert.equal(sessionContext({ sessionId: "s-1", cwd, projectsDir: projects }), 867520);
  });
  it("is 0 when there is no transcript or no model call in it", () => {
    const projects = fs.mkdtempSync(path.join(os.tmpdir(), "rm-proj-"));
    assert.equal(sessionContext({ sessionId: "nope", cwd: "C:\\x", projectsDir: projects }), 0);
    assert.equal(sessionContext({ sessionId: "../evil", cwd: "C:\\x", projectsDir: projects }), 0);
    assert.equal(sessionContext({ sessionId: null, cwd: "C:\\x", projectsDir: projects }), 0);
  });
});

describe("a transcript that ends with an error", () => {
  it("skips a zero-usage line (an API error such as Prompt is too long) and reads the call before it", () => {
    const projects = fs.mkdtempSync(path.join(os.tmpdir(), "rm-proj-"));
    const cwd = path.join(os.tmpdir(), "rm-work");
    fs.mkdirSync(path.join(projects, projectDirName(cwd)));
    fs.writeFileSync(
      path.join(projects, projectDirName(cwd), "s-9.jsonl"),
      [
        JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 3, cache_read_input_tokens: 950000 } } }),
        JSON.stringify({ type: "assistant", message: { model: "<synthetic>", usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }),
      ].join("\n"),
    );
    assert.equal(sessionContext({ sessionId: "s-9", cwd, projectsDir: projects }), 950003);
  });
});
