// The per-game playtest bot (spec 2026-12-04-playtest-bot-snapshots-cost).
// Run: node --test electron/playtestBot.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const B = require("./playtestBot.cjs");
const { createServer } = require("./romakerMcp.cjs");

describe("the bot's answer", () => {
  it("passes only when every step passed and there is at least one", () => {
    const all = B.parseBotResult(JSON.stringify({ steps: [{ name: "buy", ok: true }, { name: "throw", ok: true }], stats: { before: { cash: 0 }, after: { cash: 50 } } }));
    assert.equal(all.ok, true);
    assert.equal(all.steps.length, 2);
    assert.deepEqual(all.stats.after, { cash: 50 });
    assert.equal(B.parseBotResult(JSON.stringify({ steps: [{ name: "buy", ok: true }, { name: "throw", ok: false, detail: "no cash" }] })).ok, false);
    assert.equal(B.parseBotResult(JSON.stringify({ steps: [] })).ok, false);
  });
  it("a Luau error or non-JSON answer is a failed run with the text", () => {
    const e = B.parseBotResult(JSON.stringify({ error: "ServerScriptService.Bot:3: attempt to index nil" }));
    assert.equal(e.ok, false);
    assert.match(e.error, /attempt to index nil/);
    const t = B.parseBotResult("hello");
    assert.equal(t.ok, false);
    assert.match(t.error, /hello/);
  });
  it("finds the JSON inside Studio's answer text", () => {
    assert.equal(B.parseBotResult(`Output:\n${JSON.stringify({ steps: [{ name: "a", ok: true }] })}\n`).ok, true);
  });
  it("wraps the bot so its errors come back as JSON", () => {
    const w = B.wrapBot("return { steps = {} }");
    assert.match(w, /^-- romaker:bot\n/);
    assert.match(w, /pcall/);
    assert.match(w, /JSONEncode/);
    assert.ok(w.includes("return { steps = {} }"));
  });
  it("a report lists each step and ends with PASS or FAIL", () => {
    const r = B.report({ ok: false, steps: [{ name: "buy", ok: true }, { name: "throw", ok: false, detail: "no spear" }], stats: {}, error: null }, { errors: 2 });
    assert.match(r, /✓ buy/);
    assert.match(r, /✗ throw: no spear/);
    assert.match(r, /2 console errors/);
    assert.match(r.trim().split("\n").at(-1), /^FAIL/);
  });
});

describe("run_playtest_bot", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-bot-"));
  const game = path.join(root, "games", "spear-1");
  const fakeStudio = ({ botAnswer, botThrows = false } = {}) => ({
    calls: [],
    async studios() {
      return [{ id: "s1", name: "Spear" }];
    },
    async call(tool, args) {
      this.calls.push(`${tool}${args.datamodel_type ? `:${args.datamodel_type}` : ""}${tool === "start_stop_play" ? `:${args.is_start}` : ""}`);
      const text = (t) => ({ text: t, json: null, images: [] });
      if (tool === "start_stop_play") return text("ok");
      if (tool === "execute_luau" && args.datamodel_type === "Client") return text("true");
      if (tool === "execute_luau" && args.datamodel_type === "Server") {
        if (botThrows) throw new Error("Studio lost the server");
        return text(botAnswer);
      }
      if (tool === "screen_capture") return { text: "", json: null, images: [{ data: Buffer.from("png").toString("base64"), mimeType: "image/png" }] };
      if (tool === "get_console_output") return text("12:00:01  Bot started\n12:00:02  Workspace.Spear:4: attempt to index nil with 'Parent'");
      throw new Error(`unexpected ${tool}`);
    },
  });
  const rpc = async (server, name, args = {}) => (await server.handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } })).result;

  it("asks for test/bot.luau when the game has none", async () => {
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio: fakeStudio() });
    const res = await rpc(server, "run_playtest_bot");
    assert.ok(res.isError);
    assert.match(res.content[0].text, /test[\\/]bot\.luau/);
  });

  it("starts Play, waits for the client, runs the bot on the server, captures, reads the console, stops, records", async () => {
    fs.mkdirSync(path.join(game, "test"), { recursive: true });
    fs.writeFileSync(path.join(game, "test", "bot.luau"), "return { steps = {} }");
    const studio = fakeStudio({ botAnswer: JSON.stringify({ steps: [{ name: "buy spear", ok: true }, { name: "throw", ok: true }] }) });
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio });
    const res = await rpc(server, "run_playtest_bot", { seconds_to_load: 5 });
    // The second Client call waits for the world to finish loading and render before the screenshot.
    assert.deepEqual(studio.calls, ["start_stop_play:true", "execute_luau:Client", "execute_luau:Server", "execute_luau:Client", "screen_capture", "get_console_output", "start_stop_play:false"]);
    assert.match(res.content[0].text, /✓ buy spear/);
    assert.match(res.content[0].text.trim().split("\n").at(-1), /^PASS/);
    const rec = fs.readFileSync(path.join(game, "playtests.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).at(-1);
    assert.equal(rec.kind, "bot");
    assert.equal(rec.ok, true);
    assert.equal(rec.gameId, "spear-1");
    assert.equal(rec.errors, 1);
    assert.match(rec.screenshot, /^games\/spear-1\/playtests\/.+\.png$/);
    assert.ok(fs.existsSync(path.join(root, rec.screenshot)));
  });

  it("stops Play even when the bot call fails, and reports FAIL", async () => {
    const studio = fakeStudio({ botThrows: true });
    const server = createServer({ gameDir: game, dataDir: path.join(root, "data"), studio });
    const res = await rpc(server, "run_playtest_bot", { seconds_to_load: 5 });
    assert.equal(studio.calls.at(-1), "start_stop_play:false");
    assert.match(res.content[0].text, /Studio lost the server/);
    assert.match(res.content[0].text.trim().split("\n").at(-1), /^FAIL/);
  });

  it("stops Play when starting it timed out (Play may have started anyway)", async () => {
    const studio = fakeStudio();
    const call = studio.call.bind(studio);
    studio.call = async (tool, args) => {
      if (tool === "start_stop_play" && args.is_start) {
        studio.calls.push("start_stop_play:true");
        throw new Error("timed out");
      }
      return call(tool, args);
    };
    await assert.rejects(B.runBot({ studio, s: { id: "s1" }, gameDir: game, sleep: async () => {} }), /timed out/);
    assert.equal(studio.calls.at(-1), "start_stop_play:false");
  });

  it("gives up waiting for the client by the clock, not by the number of tries", async () => {
    const studio = fakeStudio({ botAnswer: JSON.stringify({ steps: [{ name: "a", ok: true }] }) });
    const call = studio.call.bind(studio);
    let clock = 0;
    studio.call = async (tool, args) => {
      if (tool === "execute_luau" && args.datamodel_type === "Client" && /IsLoaded/.test(args.code)) {
        studio.calls.push("load-check");
        clock += 15000; // each check hangs until its 15 s timeout
        return { text: "false", json: null, images: [] };
      }
      return call(tool, args);
    };
    const { record } = await B.runBot({ studio, s: { id: "s1" }, gameDir: game, secondsToLoad: 60, sleep: async (ms) => (clock += ms), now: () => clock });
    assert.ok(studio.calls.filter((c) => c === "load-check").length <= 5);
    assert.match(record.botError, /did not finish loading/);
  });
});

describe("console errors from Studio", () => {
  it("takes the message before Stack Begin as the error, with where it happened", () => {
    const text = [
      "[SFA] DataStores unavailable in Studio",
      'PenFloor is not a valid member of Model "Workspace.Pen1"',
      "Stack Begin",
      "Script 'Players.Bob.PlayerScripts.Client', Line 200 - function scanWorld",
      "Script 'Players.Bob.PlayerScripts.Client', Line 213",
      "Stack End",
    ].join("\n");
    const s = B.summarizeConsole(text);
    assert.equal(s.errors, 1);
    assert.equal(s.errorLines.length, 1);
    assert.match(s.errorLines[0], /PenFloor is not a valid member/);
    assert.match(s.errorLines[0], /Line 200/);
  });
  it("does not count one error twice when its message already says error", () => {
    const s = B.summarizeConsole(["ServerScript:5: attempt to index nil", "Stack Begin", "Script 'ServerScript', Line 5", "Stack End"].join("\n"));
    assert.equal(s.errors, 1);
  });
});
