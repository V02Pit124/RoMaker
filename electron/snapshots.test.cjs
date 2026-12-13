// Snapshots of the Studio place on disk (spec 2026-12-04-playtest-bot-snapshots-cost).
// Run: node --test electron/snapshots.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const S = require("./snapshots.cjs");

// A fake Studio: each builder's first line says what it is ("-- romaker:<op> <container> [start size]").
function fakeStudio(places) {
  const cache = {};
  const restored = {};
  const calls = [];
  const call = async (code) => {
    const [op, name, a, b] = code.split("\n")[0].replace("-- romaker:", "").split(" ");
    calls.push(`${op} ${name}`);
    if (op === "encode") {
      const bytes = places[name];
      if (!bytes) return "EMPTY";
      cache[name] = bytes.toString("base64");
      return String(cache[name].length);
    }
    if (op === "chunk") return `@@B64@@${cache[name].slice(Number(a), Number(a) + Number(b))}@@END@@`;
    if (op === "release") return "ok";
    if (op === "rbegin") return (restored[name] = []), "ok";
    if (op === "rappend") return restored[name].push(code.match(/, "([A-Za-z0-9+/=]*)"\)/)[1]), "ok";
    if (op === "rapply") {
      const bytes = Buffer.from((restored[name] || []).join(""), "base64");
      if (bytes.length) places[name] = bytes;
      else delete places[name];
      return `RESTORED ${bytes.length ? 3 : 0}`;
    }
    throw new Error(`unknown ${op}`);
  };
  return { call, calls, places };
}

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "rm-snap-"));

describe("snapshot files", () => {
  it("names the folder by time and label, under the game or data", () => {
    const now = new Date(2026, 11, 4, 9, 5, 7);
    assert.equal(S.snapshotDir({ base: "G", label: "Před přestavbou lobby!", now }), path.join("G", "snapshots", "20261204-090507-pred-prestavbou-lobby"));
    assert.equal(S.snapshotDir({ base: "G", label: "", now }), path.join("G", "snapshots", "20261204-090507-snapshot"));
  });

  it("lists snapshots newest first and names the ones above 20", () => {
    const root = tmp();
    for (let i = 0; i < 23; i++) {
      const dir = path.join(root, "snapshots", `2026120${Math.floor(i / 10)}-0000${String(i % 10).padStart(2, "0")}-s${i}`);
      S.writeSnapshot(dir, { files: { Workspace: Buffer.from("x") }, meta: { label: `s${i}`, at: 1000 + i } });
    }
    const list = S.listSnapshots(root);
    assert.equal(list.length, 23);
    assert.equal(list[0].label, "s22");
    assert.deepEqual(S.extraSnapshots(list).map((s) => s.label), ["s2", "s1", "s0"]);
  });
});

describe("taking and restoring", () => {
  it("takes each container in chunks, skips empty ones and writes meta", async () => {
    const big = Buffer.alloc(250000, 7);
    const studio = fakeStudio({ Workspace: Buffer.from("world"), ServerStorage: big });
    const dir = path.join(tmp(), "snapshots", "a");
    const meta = await S.takeSnapshot({ call: studio.call, dir, label: "test", containers: ["Workspace", "ServerStorage", "StarterGui"], chunkSize: 90000 });
    assert.deepEqual(fs.readFileSync(path.join(dir, "ServerStorage.rbxm")), big);
    assert.equal(fs.readFileSync(path.join(dir, "Workspace.rbxm"), "utf8"), "world");
    assert.equal(fs.existsSync(path.join(dir, "StarterGui.rbxm")), false);
    assert.deepEqual(meta.empty, ["StarterGui"]);
    assert.equal(meta.sizes.ServerStorage, 250000);
    // 250000 bytes = 333336 base64 characters = 4 chunks of 90000.
    assert.equal(studio.calls.filter((c) => c === "chunk ServerStorage").length, 4);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8")).label, "test");
  });

  it("a chunk that comes back cut short fails the snapshot instead of saving a broken file", async () => {
    const studio = fakeStudio({ Workspace: Buffer.alloc(1000, 1) });
    const call = async (code) => (code.startsWith("-- romaker:chunk") ? "@@B64@@AAAA@@END@@" : studio.call(code));
    const dir = path.join(tmp(), "snapshots", "b");
    await assert.rejects(S.takeSnapshot({ call, dir, label: "x", containers: ["Workspace"] }), /Workspace.*expected/);
    assert.equal(fs.existsSync(path.join(dir, "Workspace.rbxm")), false);
  });

  it("restores the saved containers in pieces and reports the ones with no file", async () => {
    const studio = fakeStudio({ Workspace: Buffer.from("new world") });
    const dir = path.join(tmp(), "snapshots", "c");
    S.writeSnapshot(dir, { files: { Workspace: Buffer.alloc(3000000, 9) }, meta: { label: "old", at: 1 } });
    const res = await S.restoreSnapshot({ call: studio.call, dir, containers: ["Workspace", "Lighting"], pieceSize: 1000000 });
    assert.ok(studio.places.Workspace.equals(Buffer.alloc(3000000, 9)), "Workspace holds the saved bytes");
    assert.deepEqual(res.restored, ["Workspace"]);
    assert.deepEqual(res.skipped, ["Lighting"]);
    assert.equal(studio.calls.filter((c) => c === "rappend Workspace").length, 4);
  });
});

describe("restore safety", () => {
  it("clears a container that was empty in the snapshot", async () => {
    const studio = fakeStudio({ Workspace: Buffer.from("w") });
    const dir = path.join(tmp(), "snapshots", "e");
    await S.takeSnapshot({ call: studio.call, dir: dir, label: "x", containers: ["Workspace", "StarterGui"] });
    studio.places.StarterGui = Buffer.from("added after the snapshot");
    const res = await S.restoreSnapshot({ call: studio.call, dir });
    assert.equal(studio.places.StarterGui, undefined);
    assert.deepEqual(res.restored, ["Workspace", "StarterGui"]);
  });

  it("a container Studio did not restore fails the restore instead of reporting it done", async () => {
    const studio = fakeStudio({});
    const dir = path.join(tmp(), "snapshots", "f");
    S.writeSnapshot(dir, { files: { Workspace: Buffer.from("w") }, meta: { label: "x", at: 1, containers: ["Workspace"] } });
    const call = async (code) => (code.startsWith("-- romaker:rapply") ? "nil" : studio.call(code));
    await assert.rejects(S.restoreSnapshot({ call, dir }), /Workspace/);
  });

  it("a second restore of the same game waits its turn instead of mixing with the first", async () => {
    const base = tmp();
    const studio = fakeStudio({ Workspace: Buffer.from("w") });
    await S.takeSnapshot({ call: studio.call, dir: S.snapshotDir({ base, label: "a" }), label: "a", containers: ["Workspace"] });
    const id = S.listSnapshots(base)[0].id;
    let running = 0;
    let most = 0;
    const call = async (code) => {
      running++;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, 5));
      running--;
      return studio.call(code);
    };
    await Promise.all([S.restoreWithBackup({ call, base, id, containers: ["Workspace"] }), S.restoreWithBackup({ call, base, id, containers: ["Workspace"] })]);
    assert.equal(most, 1);
    assert.equal(fs.existsSync(path.join(base, "snapshots", ".busy")), false);
  });

  it("the Luau keeps each run's data under its own key and puts the old content back when parenting fails", () => {
    assert.ok(S.encodeLuau("Workspace", "ab12").includes('__romakerSnap["ab12:Workspace"]'));
    assert.ok(S.restoreAppendLuau("Workspace", "QQ==", "ab12").includes('["ab12:Workspace"], "QQ==")'));
    const apply = S.restoreApplyLuau("Workspace", "ab12");
    assert.match(apply, /pcall/);
    assert.match(apply, /Parent = nil/);
    assert.ok(apply.indexOf("DeserializeInstancesAsync") < apply.indexOf(":Destroy()"), "the new items are made before anything is destroyed");
    assert.match(S.encodeLuau("StarterPlayerScripts"), /FindFirstChildOfClass\("StarterPlayerScripts"\)/);
    assert.match(S.encodeLuau("StarterPlayer"), /StarterCharacterScripts/);
    assert.ok(S.DEFAULT_CONTAINERS.includes("StarterPlayerScripts") && S.DEFAULT_CONTAINERS.includes("StarterCharacterScripts"));
    assert.throws(() => S.encodeLuau("Workspace", "a\"b"), /token/);
  });
});

describe("the Luau", () => {
  it("each builder starts with its op line and uses SerializationService", () => {
    assert.match(S.encodeLuau("Workspace"), /^-- romaker:encode Workspace\n/);
    assert.match(S.encodeLuau("Workspace"), /SerializeInstancesAsync/);
    assert.match(S.chunkLuau("Workspace", 0, 90000), /^-- romaker:chunk Workspace 0 90000\n/);
    assert.match(S.restoreApplyLuau("Workspace"), /DeserializeInstancesAsync/);
    assert.match(S.restoreApplyLuau("Workspace"), /Terrain/);
    assert.throws(() => S.encodeLuau("Workspace; os.exit()"), /container/);
  });
});
