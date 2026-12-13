// The Doctor (roadmap 62): pure checks turn what a probe saw into pass / warn / fail with a short fix.
// Probes here are fakes; the live ones (Studio MCP, Blender MCP, the Claude CLI…) are thin wrappers in doctor.cjs.
const test = require("node:test");
const assert = require("node:assert");
const D = require("./doctor.cjs");

const studio = (over = {}) => ({ id: "s1", name: "Place1", mode: "Edit", placeId: "", file: "", ...over });

/* ---------- Roblox Studio MCP ---------- */

test("studio MCP: not set up in Claude Code fails with how to switch it on", () => {
  const r = D.checkStudioMcp({ configured: false, enabled: true, studios: [] });
  assert.equal(r.status, "fail");
  assert.match(r.fix, /Assistant/);
});

test("studio MCP: switched off in RoMaker's settings fails and points at Settings", () => {
  const r = D.checkStudioMcp({ configured: true, enabled: false, studios: [] });
  assert.equal(r.status, "fail");
  assert.match(r.fix, /Settings/);
});

test("studio MCP: an error from the server fails and keeps the message short", () => {
  const r = D.checkStudioMcp({ configured: true, enabled: true, error: "x".repeat(500) });
  assert.equal(r.status, "fail");
  assert.ok(r.detail.length < 260);
});

test("studio MCP: no Studio open fails; one open passes and names it", () => {
  assert.equal(D.checkStudioMcp({ configured: true, enabled: true, studios: [] }).status, "fail");
  const r = D.checkStudioMcp({ configured: true, enabled: true, studios: [studio({ name: "Arena" })] });
  assert.equal(r.status, "pass");
  assert.match(r.detail, /Arena/);
});

/* ---------- The right place ---------- */

test("place: no active game warns to pick one", () => {
  const r = D.checkStudioPlace({ game: null, studios: [studio()] });
  assert.equal(r.status, "warn");
  assert.match(r.fix, /Pick a game/);
});

test("place: nothing to compare when Studio is not open (skip)", () => {
  assert.equal(D.checkStudioPlace({ game: { name: "G", placeId: "1" }, studios: [] }).status, "skip");
});

test("place: matching place id passes, a different one fails naming both", () => {
  const game = { name: "Arena", placeId: "123" };
  assert.equal(D.checkStudioPlace({ game, studios: [studio({ placeId: 123 })] }).status, "pass");
  const r = D.checkStudioPlace({ game, studios: [studio({ placeId: "999", name: "Other" })] });
  assert.equal(r.status, "fail");
  assert.match(r.detail, /Other/);
  assert.match(r.detail, /123/);
});

test("place: a place file matches by file name, ignoring folders and case", () => {
  const game = { name: "Arena", placeFile: "C:\\Games\\Arena.rbxl" };
  assert.equal(D.checkStudioPlace({ game, studios: [studio({ file: "D:/copies/arena.RBXL" })] }).status, "pass");
});

test("place: a game with no place linked warns and says how to link it", () => {
  const r = D.checkStudioPlace({ game: { name: "New game", placeId: "", placeFile: "" }, studios: [studio()] });
  assert.equal(r.status, "warn");
  assert.match(r.fix, /Place ID/);
});

test("place: several Studios open passes when one is the game's, fails when none is", () => {
  const game = { name: "Arena", placeId: "5" };
  assert.equal(D.checkStudioPlace({ game, studios: [studio({ id: "a", placeId: "1" }), studio({ id: "b", placeId: "5" })] }).status, "pass");
  assert.equal(D.checkStudioPlace({ game, studios: [studio({ id: "a", placeId: "1" }), studio({ id: "b", placeId: "2" })] }).status, "fail");
});

test("place: the right place in a playtest warns to stop the playtest", () => {
  const r = D.checkStudioPlace({ game: { name: "Arena", placeId: "5" }, studios: [studio({ placeId: "5", mode: "Play" })] });
  assert.equal(r.status, "warn");
  assert.match(r.fix, /Stop/);
});

test("pickStudio prefers the game's place, then a Studio in Edit mode", () => {
  const list = [studio({ id: "a", mode: "Play" }), studio({ id: "b" }), studio({ id: "c", placeId: "7" })];
  assert.equal(D.pickStudio(list, { placeId: "7" }).id, "c");
  assert.equal(D.pickStudio(list, null).id, "b");
  assert.equal(D.pickStudio([], null), null);
});

/* ---------- Studio plugins ---------- */

test("parsePluginReply reads the plugins' JSON text, a table, and junk", () => {
  assert.deepEqual(D.parsePluginReply('{"ok":true,"result":{"activated":true}}'), { ok: true, result: { activated: true } });
  assert.deepEqual(D.parsePluginReply({ ok: true, value: 1 }), { ok: true, value: 1 });
  assert.equal(D.parsePluginReply("not json").ok, false);
  assert.equal(D.parsePluginReply(null).ok, false);
});

test("eclipse: skipped without Studio, warns when not loaded (optional), passes when the editor is ready", () => {
  assert.equal(D.checkEclipse(null).status, "skip");
  const missing = D.checkEclipse({ found: false });
  assert.equal(missing.status, "warn");
  assert.match(missing.fix, /Plugins/);
  const ok = D.checkEclipse({ found: true, reply: '{"ok":true,"result":{"release":"v1.0988","editorReady":true}}' });
  assert.equal(ok.status, "pass");
  assert.match(ok.detail, /v1\.0988/);
});

test("eclipse: an error reply fails with the plugin's words, a hang warns", () => {
  const bad = D.checkEclipse({ found: true, reply: '{"ok":false,"error":"boom"}' });
  assert.equal(bad.status, "fail");
  assert.match(bad.detail, /boom/);
  assert.equal(D.checkEclipse({ found: true, timeout: true }).status, "warn");
});

test("moon: not activated waits for the owner's toolbar click", () => {
  const r = D.checkMoon({ found: true, reply: '{"ok":true,"result":{"activated":false,"version":"36000"}}' });
  assert.equal(r.status, "warn");
  assert.equal(r.owner, true);
  assert.match(r.fix, /toolbar/);
});

test("moon: activated passes; not loaded only warns (Eclipse can do the work)", () => {
  assert.equal(D.checkMoon({ found: true, reply: '{"ok":true,"result":{"activated":true}}' }).status, "pass");
  assert.equal(D.checkMoon({ found: false }).status, "warn");
  assert.equal(D.checkMoon(null).status, "skip");
});

test("avatar: R15 passes; R6 or player choice waits for the owner's Game Settings change", () => {
  assert.equal(D.checkAvatar("R15").status, "pass");
  const r = D.checkAvatar("R6");
  assert.equal(r.status, "warn");
  assert.equal(r.owner, true);
  assert.match(r.fix, /Game Settings/);
  assert.equal(D.checkAvatar("PlayerChoice").status, "warn");
  assert.equal(D.checkAvatar(null).status, "skip");
});

/* ---------- Blender ---------- */

test("blender: not set up fails; switched off in RoMaker warns", () => {
  assert.equal(D.checkBlender({ configured: false }).status, "fail");
  const off = D.checkBlender({ configured: true, enabled: false });
  assert.equal(off.status, "warn");
  assert.match(off.fix, /Settings/);
});

test("blender: add-on not connected fails with the Connect step", () => {
  const r = D.checkBlender({ configured: true, enabled: true, text: "Error checking addon status: Could not connect to Blender at localhost:9876. Make sure Blender is open" });
  assert.equal(r.status, "fail");
  assert.match(r.fix, /Connect/);
});

test("blender: connected but outdated add-on warns; a clean answer passes", () => {
  assert.equal(D.checkBlender({ configured: true, enabled: true, text: "Blender 5.3 connected. MCP for Blender addon on disk is outdated (expected protocol 17)" }).status, "warn");
  const ok = D.checkBlender({ configured: true, enabled: true, text: '{"blender_version":"5.3.0","addon_matches":true}' });
  assert.equal(ok.status, "pass");
});

test("blender: a server that would not start fails", () => {
  assert.equal(D.checkBlender({ configured: true, enabled: true, error: "spawn uvx ENOENT" }).status, "fail");
});

/* ---------- Claude CLI, Node, disk, keys ---------- */

test("claude: missing fails with install; signed out fails with the login command", () => {
  assert.match(D.checkClaude({ version: null }).fix, /Install/);
  const out = D.checkClaude({ version: "2.1.3 (Claude Code)", auth: { loggedIn: false } });
  assert.equal(out.status, "fail");
  assert.match(out.fix, /claude auth login/);
});

test("claude: a login that ends within a day warns, a good one passes", () => {
  const now = Date.parse("2026-12-02T12:00:00Z");
  assert.equal(D.checkClaude({ version: "2.1.3", auth: { loggedIn: true, expiresAt: "2026-12-02T20:00:00Z" } }, now).status, "warn");
  const ok = D.checkClaude({ version: "2.1.3", auth: { loggedIn: true, authMethod: "claude.ai", expiresAt: "2026-12-07T00:00:00Z" } }, now);
  assert.equal(ok.status, "pass");
  assert.match(ok.detail, /2\.1\.3/);
});

test("claude: a CLI that cannot report its sign-in warns instead of passing", () => {
  const r = D.checkClaude({ version: "1.0.0", auth: null });
  assert.equal(r.status, "warn");
  assert.match(r.fix, /claude auth status/);
});

test("claude: the account's e-mail never reaches the result", () => {
  const r = D.checkClaude({ version: "2.1.3", auth: { loggedIn: true, email: "someone@example.com", orgName: "Org" } });
  assert.doesNotMatch(JSON.stringify(r), /someone@example\.com|Org/);
});

test("node: missing or too old fails, old-but-working warns, current passes", () => {
  assert.equal(D.checkNode({ version: null }).status, "fail");
  assert.equal(D.checkNode({ version: "v16.20.0" }).status, "fail");
  assert.equal(D.checkNode({ version: "v20.10.0" }).status, "warn");
  assert.equal(D.checkNode({ version: "v20.19.1" }).status, "pass");
  assert.equal(D.checkNode({ version: "v22.20.0" }).status, "pass");
});

test("disk: under 2 GB fails, under 10 GB warns, more passes; detail shows GB free", () => {
  const GB = 1024 ** 3;
  assert.equal(D.checkDisk({ free: 1 * GB, drive: "C:" }).status, "fail");
  assert.equal(D.checkDisk({ free: 5 * GB, drive: "C:" }).status, "warn");
  const ok = D.checkDisk({ free: 50 * GB, total: 500 * GB, drive: "C:" });
  assert.equal(ok.status, "pass");
  assert.match(ok.detail, /50 GB free on C:/);
});

test("keys: a readable key passes, a missing one warns, an unreadable one fails", () => {
  assert.equal(D.checkKeys({ openCloudKey: "ok" }).status, "pass");
  assert.equal(D.checkKeys({ openCloudKey: "none" }).status, "warn");
  const r = D.checkKeys({ openCloudKey: "unreadable" });
  assert.equal(r.status, "fail");
  assert.match(r.fix, /Settings/);
});

test("jsonFromOutput reads pretty-printed JSON and a JSON line after log lines", () => {
  assert.deepEqual(D.jsonFromOutput('{\n  "loggedIn": true,\n  "authMethod": "claude.ai"\n}\n'), { loggedIn: true, authMethod: "claude.ai" });
  assert.deepEqual(D.jsonFromOutput('log line\n{"ok":1}'), { ok: 1 });
  assert.equal(D.jsonFromOutput("no json here"), null);
  assert.equal(D.jsonFromOutput(""), null);
});

/* ---------- The whole run ---------- */

const GB = 1024 ** 3;
const goodProbes = (over = {}) => ({
  studio: async () => ({ configured: true, enabled: true, studios: [studio({ placeId: "5" })] }),
  plugins: async () => ({
    eclipse: { found: true, reply: '{"ok":true,"result":{"release":"v1","editorReady":true}}' },
    moon: { found: true, reply: '{"ok":true,"result":{"activated":true}}' },
    avatar: "R15",
  }),
  blender: async () => ({ configured: true, enabled: true, text: "Blender 5.3 ready" }),
  claude: async () => ({ version: "2.1.3", auth: { loggedIn: true } }),
  node: async () => ({ version: "v22.20.0" }),
  disk: async () => ({ free: 80 * GB, drive: "C:" }),
  keys: async () => ({ openCloudKey: "ok" }),
  python: async () => ({ path: "C:\\py\\python.exe", version: "3.13" }),
  ...over,
});

test("runDoctor runs every check in a fixed order and is ready when nothing fails", async () => {
  const out = await D.runDoctor(goodProbes(), { game: { name: "Arena", placeId: "5" }, now: 1 });
  assert.deepEqual(
    out.results.map((r) => r.id),
    ["studio", "place", "eclipse", "moon", "avatar", "blender", "claude", "python", "node", "disk", "keys"],
  );
  assert.ok(out.results.every((r) => r.status === "pass"));
  assert.equal(out.summary.ready, true);
  assert.equal(out.at, 1);
});

test("runDoctor: a probe that throws becomes that check's failure, the rest still run", async () => {
  const out = await D.runDoctor(goodProbes({ claude: async () => { throw new Error("spawn claude ENOENT"); } }), { game: { name: "A", placeId: "5" } });
  const claude = out.results.find((r) => r.id === "claude");
  assert.equal(claude.status, "fail");
  assert.match(claude.detail, /ENOENT/);
  assert.equal(out.results.find((r) => r.id === "node").status, "pass");
  assert.equal(out.summary.ready, false);
});

test("runDoctor: a probe that hangs fails as 'did not answer' after the timeout", async () => {
  const out = await D.runDoctor(goodProbes({ blender: () => new Promise(() => {}) }), { game: { name: "A", placeId: "5" }, timeoutMs: 30 });
  const b = out.results.find((r) => r.id === "blender");
  assert.equal(b.status, "fail");
  assert.match(b.detail, /did not answer/);
});

test("runDoctor: without Studio the plugin probe is not called and its checks are skipped", async () => {
  let asked = false;
  const out = await D.runDoctor(
    goodProbes({
      studio: async () => ({ configured: true, enabled: true, studios: [] }),
      plugins: async () => {
        asked = true;
        return {};
      },
    }),
    { game: null },
  );
  assert.equal(asked, false);
  for (const id of ["eclipse", "moon", "avatar"]) {
    const r = out.results.find((x) => x.id === id);
    assert.equal(r.status, "skip");
    assert.match(r.detail, /Needs Roblox Studio/);
  }
});

test("runDoctor asks the plugins in the Studio that has the game's place", async () => {
  let asked = null;
  await D.runDoctor(
    goodProbes({
      studio: async () => ({ configured: true, enabled: true, studios: [studio({ id: "a", placeId: "1" }), studio({ id: "b", placeId: "5" })] }),
      plugins: async (id) => {
        asked = id;
        return {};
      },
    }),
    { game: { name: "A", placeId: "5" } },
  );
  assert.equal(asked, "b");
});

const assertPlayModeState = (out) => {
  for (const id of ["eclipse", "moon"]) {
    const r = out.results.find((x) => x.id === id);
    assert.equal(r.status, "warn", id);
    assert.equal(r.owner, true, id);
    assert.match(r.detail, /Play mode/, id);
    assert.match(r.fix, /Stop/, id);
    assert.doesNotMatch(r.fix, /restart RoMaker/i, id);
  }
  const av = out.results.find((x) => x.id === "avatar");
  assert.equal(av.status, "skip");
  assert.match(av.detail, /Play mode/);
};

test("runDoctor: Studio in Play mode (the Edit datamodel error) is a clear 'stop Play' warning, not a failure", async () => {
  const out = await D.runDoctor(
    goodProbes({
      plugins: async () => {
        throw new Error("Edit datamodel is not available in Play mode");
      },
    }),
    { game: { name: "A", placeId: "5" } },
  );
  assertPlayModeState(out);
  assert.equal(out.summary.ready, true);
});

test("runDoctor: a Studio that reports Play mode is not asked for plugins and says to stop Play", async () => {
  let asked = false;
  const out = await D.runDoctor(
    goodProbes({
      studio: async () => ({ configured: true, enabled: true, studios: [studio({ placeId: "5", mode: "Play" })] }),
      plugins: async () => {
        asked = true;
        return {};
      },
    }),
    { game: { name: "A", placeId: "5" } },
  );
  assert.equal(asked, false);
  assertPlayModeState(out);
});

test("runDoctor: an unknown plugin-probe error still fails with a retry fix", async () => {
  const out = await D.runDoctor(goodProbes({ plugins: async () => { throw new Error("boom"); } }), { game: { name: "A", placeId: "5" } });
  assert.equal(out.results.find((r) => r.id === "eclipse").status, "fail");
});

test("summarize counts each status and takes the worst as the overall one", () => {
  const s = D.summarize([{ status: "pass" }, { status: "warn" }, { status: "skip" }, { status: "pass" }]);
  assert.deepEqual({ ...s }, { status: "warn", pass: 2, warn: 1, fail: 0, skip: 1, ready: true });
  assert.equal(D.summarize([{ status: "fail" }, { status: "warn" }]).status, "fail");
  assert.equal(D.summarize([]).status, "pass");
});

test("python: found passes and names the path; missing warns about the Store alias", () => {
  const ok = D.checkPython({ path: "C:\\py\\python.exe", version: "3.13" });
  assert.equal(ok.status, "pass");
  assert.match(ok.detail, /3.13/);
  const miss = D.checkPython(null);
  assert.equal(miss.status, "warn");
  assert.match(miss.detail, /Microsoft Store/);
});
