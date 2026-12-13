// Run: node --test electron/studioLease.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const L = require("./studioLease.cjs");

const MIN = 60 * 1000;
const call = (tool, agent = null, extra = {}) => ({ tool_name: tool, tool_input: {}, ...(agent ? { agent_id: agent, agent_type: `team-${agent}` } : {}), ...extra });
const luau = "mcp__Roblox_Studio__execute_luau";

describe("the Studio lease: who may use Studio now", () => {
  it("the lead Chat is never blocked, even while a helper holds Studio", () => {
    const lease = { holder: { agentId: "ui", agentType: "team-ui", since: 0, last: 0 }, waiting: [] };
    assert.equal(L.decide({ input: call(luau), lease, now: 1000 }).action, "allow");
    assert.equal(L.decide({ input: call("mcp__Roblox_Studio__start_stop_play"), lease, now: 1000 }).action, "allow");
  });

  it("helpers may not play, save, snapshot, restore or run the bot", () => {
    for (const t of ["mcp__Roblox_Studio__start_stop_play", "mcp__Roblox_Studio__save_place", "mcp__romaker__snapshot_place", "mcp__romaker__restore_snapshot", "mcp__romaker__run_playtest_bot"]) {
      const r = L.decide({ input: call(t, "modeler"), lease: null, now: 0 });
      assert.equal(r.action, "deny", t);
      assert.match(r.reason, /lead/i);
    }
  });

  it("a helper's Studio write takes a free lease; its next calls keep it", () => {
    const r = L.decide({ input: call(luau, "modeler"), lease: null, now: 5000, chatId: "c1" });
    assert.equal(r.action, "allow");
    assert.equal(r.lease.holder.agentId, "modeler");
    assert.equal(r.lease.holder.agentType, "team-modeler");
    assert.equal(r.lease.chatId, "c1");
    const again = L.decide({ input: call(luau, "modeler"), lease: r.lease, now: 9000 });
    assert.equal(again.action, "allow");
    assert.equal(again.lease.holder.last, 9000);
  });

  it("another helper's write waits while Studio is held, and is listed as waiting", () => {
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: 1000 }, waiting: [] };
    const r = L.decide({ input: call(luau, "ui"), lease, now: 2000 });
    assert.equal(r.action, "wait");
    assert.deepEqual(r.lease.waiting.map((w) => w.agentId), ["ui"]);
    assert.match(r.reason, /team-modeler/);
    // Asking again does not list it twice.
    assert.equal(L.decide({ input: call(luau, "ui"), lease: r.lease, now: 3000 }).lease.waiting.length, 1);
  });

  it("reads never wait (screenshots, the tree, scripts, the console, find_asset)", () => {
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: 1000 }, waiting: [] };
    for (const t of ["mcp__Roblox_Studio__screen_capture", "mcp__Roblox_Studio__search_game_tree", "mcp__Roblox_Studio__script_read", "mcp__Roblox_Studio__get_console_output", "mcp__romaker__find_asset", "mcp__romaker__compare_with_reference"]) {
      assert.equal(L.decide({ input: call(t, "ui"), lease, now: 2000 }).action, "allow", t);
    }
  });

  it("insert_library_model is a Studio write", () => {
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: 1000 }, waiting: [] };
    assert.equal(L.decide({ input: call("mcp__romaker__insert_library_model", "world"), lease, now: 2000 }).action, "wait");
  });

  it("a lease unused for STALE_MS is free again", () => {
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: 0 }, waiting: [] };
    const r = L.decide({ input: call(luau, "ui"), lease, now: L.STALE_MS + 1 });
    assert.equal(r.action, "allow");
    assert.equal(r.lease.holder.agentId, "ui");
  });

  it("the holder's stop frees Studio and takes it off the waiting list", () => {
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: 0 }, waiting: [{ agentId: "ui", agentType: "team-ui", since: 1 }] };
    assert.equal(L.release(lease, "modeler").holder, null);
    assert.deepEqual(L.release(lease, "ui").waiting, []);
    assert.equal(L.release(lease, "ui").holder.agentId, "modeler");
  });

  it("the waiting helper gets Studio once it is free, and leaves the waiting list", () => {
    const lease = { holder: null, waiting: [{ agentId: "ui", agentType: "team-ui", since: 1 }] };
    const r = L.decide({ input: call(luau, "ui"), lease, now: 2000 });
    assert.equal(r.action, "allow");
    assert.deepEqual(r.lease.waiting, []);
  });
});

describe("the Studio lease: review fixes (2026-12-04)", () => {
  const held = (extra = {}) => ({ holder: { agentId: "modeler", agentType: "team-modeler", chatId: "c1", since: 0, last: 1000 }, waiting: [], ...extra });

  it("only team helpers take turns; other subagents (lookups, Explore) are not held up", () => {
    const r = L.decide({ input: { tool_name: luau, agent_id: "x", agent_type: "Explore" }, lease: held(), now: 2000 });
    assert.equal(r.action, "allow");
    assert.equal(r.lease, null);
    assert.equal(L.decide({ input: { tool_name: luau, agent_id: "y", agent_type: "romaker-library:team-ui-designer" }, lease: held(), now: 2000 }).action, "wait");
  });

  it("the holder's reads keep its lease alive (long Blender or screenshot work)", () => {
    const r = L.decide({ input: call("mcp__Roblox_Studio__screen_capture", "modeler"), lease: held(), now: 9000 });
    assert.equal(r.action, "allow");
    assert.equal(r.lease.holder.last, 9000);
  });

  it("helpers get Studio in the order they asked for it", () => {
    const lease = { holder: null, waiting: [{ agentId: "ui", agentType: "team-ui", since: 1 }, { agentId: "world", agentType: "team-world", since: 2 }] };
    assert.equal(L.decide({ input: call(luau, "world"), lease, now: 3000 }).action, "wait");
    assert.equal(L.decide({ input: call(luau, "ui"), lease, now: 3000 }).action, "allow");
  });

  it("waiting entries older than the wait limit are dropped", () => {
    const now = L.WAIT_MS + 2 * MIN;
    const lease = { holder: { agentId: "modeler", agentType: "team-modeler", since: 0, last: now }, waiting: [{ agentId: "ghost", agentType: "team-ui", since: 0 }] };
    const r = L.decide({ input: call(luau, "world"), lease, now });
    assert.deepEqual(r.lease.waiting.map((w) => w.agentId), ["world"]);
  });

  it("clearing a chat frees its holder and waiters and cancels its hooks still waiting", () => {
    const lease = held({ waiting: [{ agentId: "ui", agentType: "team-ui", chatId: "c1", since: 5 }, { agentId: "o", agentType: "team-ui", chatId: "c2", since: 6 }] });
    const after = L.clearChat(lease, "c1", 7000);
    assert.equal(after.holder, null);
    assert.deepEqual(after.waiting.map((w) => w.agentId), ["o"]);
    assert.equal(after.cancelled.c1, 7000);
    assert.equal(L.cancelledFor(after, "c1", 6000), true);
    assert.equal(L.cancelledFor(after, "c1", 8000), false);
  });

  it("entries carry their chat", () => {
    const r = L.decide({ input: call(luau, "modeler"), lease: null, now: 5, chatId: "c9" });
    assert.equal(r.lease.holder.chatId, "c9");
    const w = L.decide({ input: call(luau, "ui"), lease: r.lease, now: 6, chatId: "c9" });
    assert.equal(w.lease.waiting[0].chatId, "c9");
  });
});

describe("the Studio lease as a Claude Code hook", () => {
  const run = (kind, file, input, env = {}) =>
    spawnSync(process.execPath, [path.join(__dirname, "studioLease.cjs"), kind, file, "chat-1"], { input: JSON.stringify(input), encoding: "utf8", env: { ...process.env, ...env } });

  it("pre: a helper's write is allowed and recorded; a helper's Play is denied with JSON the CLI reads", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lease-"));
    const file = path.join(dir, "studio-lease.json");
    let r = run("pre", file, call(luau, "modeler"));
    assert.equal(r.status, 0);
    assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).holder.agentId, "modeler");
    r = run("pre", file, call("mcp__Roblox_Studio__start_stop_play", "modeler"));
    assert.equal(r.status, 0);
    const out = JSON.parse(r.stdout);
    assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
    assert.equal(out.hookSpecificOutput.hookEventName, "PreToolUse");
  });

  it("pre: a write that waits too long is denied with the reason", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lease-"));
    const file = path.join(dir, "studio-lease.json");
    fs.writeFileSync(file, JSON.stringify({ holder: { agentId: "modeler", agentType: "team-modeler", since: Date.now(), last: Date.now() }, waiting: [] }));
    const r = run("pre", file, call(luau, "ui"), { ROMAKER_LEASE_WAIT_MS: "300", ROMAKER_LEASE_POLL_MS: "50" });
    const out = JSON.parse(r.stdout);
    assert.equal(out.hookSpecificOutput.permissionDecision, "deny");
    assert.match(out.hookSpecificOutput.permissionDecisionReason, /outside Studio/);
    assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")).waiting, []);
  });

  it("pre: a hook still waiting when RoMaker clears the chat (Stop) gives up at once", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lease-"));
    const file = path.join(dir, "studio-lease.json");
    fs.writeFileSync(file, JSON.stringify({ holder: { agentId: "modeler", agentType: "team-modeler", chatId: "chat-1", since: Date.now(), last: Date.now() }, waiting: [], cancelled: { "chat-1": Date.now() + 60000 } }));
    const t0 = Date.now();
    const r = run("pre", file, call(luau, "ui"), { ROMAKER_LEASE_WAIT_MS: "5000", ROMAKER_LEASE_POLL_MS: "50" });
    assert.ok(Date.now() - t0 < 4000);
    assert.equal(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, "deny");
  });

  it("stop frees the holder's lease; start tells a helper the rules", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-lease-"));
    const file = path.join(dir, "studio-lease.json");
    run("pre", file, call(luau, "modeler"));
    run("stop", file, { agent_id: "modeler", agent_type: "team-modeler" });
    assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).holder, null);
    const r = run("start", file, { agent_id: "x", agent_type: "team-ui" });
    const out = JSON.parse(r.stdout);
    assert.match(out.hookSpecificOutput.additionalContext, /folder/);
  });
});
