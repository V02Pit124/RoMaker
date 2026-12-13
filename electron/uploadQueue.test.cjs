// Run with: node --test electron/uploadQueue.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { UploadQueue, keyInvoke, contentTypeFor } = require("./uploadQueue.cjs");
const { uploadAll } = require("./romakerMcp.cjs");

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-queue-"));
  const file = (name) => {
    const p = path.join(dir, name);
    fs.writeFileSync(p, "x");
    return p;
  };
  return { dir, file, q: new UploadQueue({ file: path.join(dir, "data", "upload-queue.json") }) };
}

// A fake Open Cloud: every create finishes on the first poll with the next id.
function fakeCloud() {
  let n = 100;
  const calls = [];
  return {
    calls,
    invoke: async (a) => {
      calls.push(a);
      if (a.method === "POST") return { json: { path: `operations/op${n}` } };
      const id = a.endpoint.split("/").pop();
      if (id === "opfail") return { json: { done: true, error: { message: "moderated" } } };
      return { json: { done: true, response: { assetId: String(n++) } } };
    },
  };
}

describe("upload queue", () => {
  it("adds files once, with a type from the extension or chosen", () => {
    const { q, file } = setup();
    const png = file("tex.png");
    const anim = file("Run.rbxm");
    const { added } = q.add([{ path: png }, { path: anim, type: "Animation", name: "Run" }]);
    assert.deepEqual(
      added.map((i) => [i.name, i.type, i.status]),
      [
        ["tex", "Decal", "waiting"],
        ["Run", "Animation", "waiting"],
      ],
    );
    assert.equal(q.add([{ path: png }]).added.length, 0, "a waiting file is not queued twice");
    assert.equal(q.list().length, 2);
    assert.throws(() => q.add([{ path: path.join(os.tmpdir(), "nope.png") }]), /no file/);
    assert.throws(() => q.add([{ path: png, type: "Hat" }]), /Unknown asset type/);
    assert.throws(() => q.add([{ path: file("a.exe") }]), /does not take/);
  });

  it("uploads waiting files, keeps their ids and records them for the game", async () => {
    const { q, file, dir } = setup();
    const gameDir = path.join(dir, "game");
    q.add([{ path: file("a.png"), gameDir }, { path: file("Run.rbxm"), type: "Animation" }]);
    const cloud = fakeCloud();
    const changes = [];
    const items = await q.run({ invoke: cloud.invoke, creator: { userId: "1" }, onChange: (i) => changes.push(i.length), upload: (a) => uploadAll({ ...a, sleep: async () => {} }) });
    assert.deepEqual(
      items.map((i) => [i.status, Boolean(i.assetId)]),
      [
        ["done", true],
        ["done", true],
      ],
    );
    const posted = cloud.calls.filter((c) => c.method === "POST").map((c) => JSON.parse(c.body).request.assetType).sort();
    assert.deepEqual(posted, ["Animation", "Decal"], "the chosen type is what Roblox gets");
    const manifest = JSON.parse(fs.readFileSync(path.join(gameDir, "upload", "uploaded.json"), "utf8"));
    assert.equal(manifest.length, 1);
    assert.ok(changes.length >= 3);
    assert.equal(q.clearDone().length, 0);
  });

  it("marks a refused file failed and tries it again next run", async () => {
    const { q, file } = setup();
    q.add([{ path: file("bad.wav") }]);
    const fail = async (a) => (a.method === "POST" ? { json: { path: "operations/opfail" } } : { json: { done: true, error: { message: "moderated" } } });
    let items = await q.run({ invoke: fail, creator: { userId: "1" }, upload: (a) => uploadAll({ ...a, sleep: async () => {} }) });
    assert.equal(items[0].status, "failed");
    assert.match(items[0].error, /moderated/);
    items = await q.run({ invoke: fakeCloud().invoke, creator: { userId: "1" }, upload: (a) => uploadAll({ ...a, sleep: async () => {} }) });
    assert.equal(items[0].status, "done");
  });
});

describe("Open Cloud with the key", () => {
  it("sends the file as multipart with the key, and the poll as a plain GET", async () => {
    const { file } = setup();
    const seen = [];
    const fakeFetch = async (url, init) => {
      seen.push({ url, init });
      return { ok: true, status: 200, text: async () => JSON.stringify({ path: "operations/x" }) };
    };
    const invoke = keyInvoke(() => "KEY", fakeFetch);
    const res = await invoke({ method: "POST", endpoint: "/assets/v1/assets", body: JSON.stringify({ request: { assetType: "Audio" } }), files: [{ name: "fileContent", path: file("s.ogg") }] });
    assert.equal(res.json.path, "operations/x");
    assert.equal(seen[0].url, "https://apis.roblox.com/assets/v1/assets");
    assert.equal(seen[0].init.headers["x-api-key"], "KEY");
    assert.ok(seen[0].init.body instanceof FormData);
    assert.equal(JSON.parse(seen[0].init.body.get("request")).assetType, "Audio");
    assert.equal(seen[0].init.body.get("fileContent").type, "audio/ogg");
    await invoke({ method: "GET", endpoint: "/assets/v1/operations/x" });
    assert.equal(seen[1].init.body, undefined);
  });

  it("refuses without a key and explains Roblox's errors", async () => {
    await assert.rejects(keyInvoke(() => null)({ method: "GET", endpoint: "/x" }), (e) => e.code === "NO_KEY");
    const bad = keyInvoke(() => "K", async () => ({ ok: false, status: 403, text: async () => '{"message":"Insufficient scope"}' }));
    await assert.rejects(bad({ method: "GET", endpoint: "/x" }), /403: Insufficient scope/);
  });

  it("names content types Roblox expects", () => {
    assert.equal(contentTypeFor("a.rbxmx"), "model/x-rbxm");
    assert.equal(contentTypeFor("a.mp3"), "audio/mpeg");
  });
});
