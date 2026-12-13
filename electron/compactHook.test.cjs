// Run: node --test electron/compactHook.test.cjs
const { it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { snapshotFromTranscript, formatSnapshot, lastSnapshot, afterCompactText, runHook } = require("./compactHook.cjs");

const line = (o) => JSON.stringify(o);
const transcript = [
  line({ type: "user", message: { role: "user", content: [{ type: "text", text: "[RoMaker: before you answer…]" }, { type: "text", text: "Udělej shop menu" }] } }),
  line({ type: "assistant", message: { content: [{ type: "tool_use", name: "Skill", input: { skill: "romaker-library:vault-ui" } }] } }),
  line({ type: "assistant", message: { content: [{ type: "tool_use", name: "TodoWrite", input: { todos: [{ content: "Read the rules", status: "completed" }, { content: "Build the shop", status: "in_progress" }, { content: "Test clicks", status: "pending" }] } }] } }),
  "not json",
  line({ type: "assistant", message: { content: [{ type: "tool_use", name: "Skill", input: { skill: "folk-stud-ui" } }] } }),
].join("\n");

it("snapshotFromTranscript finds the plan, the skills opened and the owner's last words", () => {
  const s = snapshotFromTranscript(transcript);
  assert.deepEqual(s.skills, ["vault-ui", "folk-stud-ui"]);
  assert.equal(s.todos.length, 3);
  assert.equal(s.ask, "Udělej shop menu");
});

it("formatSnapshot writes a block the agent can continue from, and lastSnapshot reads it back", () => {
  const block = formatSnapshot(snapshotFromTranscript(transcript), new Date("2026-12-03T15:00:00Z"));
  assert.match(block, /before forgetting/);
  assert.match(block, /\[x\] Read the rules/);
  assert.match(block, /\[>\] Build the shop/);
  assert.match(block, /vault-ui, folk-stud-ui/);
  assert.equal(lastSnapshot(`# Work log\n- step one\n${block}`), block.trim());
});

it("afterCompactText asks to re-open every skill (required and opened) and to read the work log", () => {
  const t = afterCompactText({ required: ["romaker-atlas", "vault-ui"], topics: ["ui"], worklog: "C:/g/worklog.md" }, "## x — before forgetting (auto)\n- Skills opened so far: folk-stud-ui");
  assert.match(t, /romaker-atlas, vault-ui, folk-stud-ui/);
  assert.match(t, /topics\/ui\.md/);
  assert.match(t, /C:\/g\/worklog\.md/);
  assert.match(t, /continue/i);
});

it("runHook pre appends a snapshot to the work log; post prints the re-open text", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-hook-"));
  const tr = path.join(dir, "t.jsonl");
  fs.writeFileSync(tr, transcript);
  const state = path.join(dir, "state.json");
  const worklog = path.join(dir, "games", "a", "worklog.md");
  fs.writeFileSync(state, JSON.stringify({ required: ["vault-ui"], topics: ["ui"], worklog }));
  runHook("pre", state, JSON.stringify({ transcript_path: tr }));
  assert.match(fs.readFileSync(worklog, "utf8"), /Build the shop/);
  const out = runHook("post", state, "{}");
  assert.match(out, /vault-ui/);
  assert.match(out, /Build the shop/);
  // A broken state file never breaks the agent: the hook prints nothing.
  assert.equal(runHook("post", path.join(dir, "missing.json"), "{}"), "");
});
