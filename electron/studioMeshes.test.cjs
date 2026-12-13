// Tests for loading meshes through Roblox Studio: the cache record format and the
// matching of Studio's answers to cached files. Run: node --test electron/studioMeshes.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { parseEntry } = require("./studioCache.cjs");
const { createStudioMeshSource } = require("./studioMeshes.cjs");
const { sameSize, looksLikeMesh } = require("./meshInfo.cjs");

// An RBXH record as Studio writes it.
function record({ url = "", status = 200, headers = "", body = Buffer.alloc(0) }) {
  const head = Buffer.alloc(12);
  head.write("RBXH", 0, "latin1");
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(url.length, 8);
  const mid = Buffer.alloc(25);
  mid.writeUInt32LE(status, 1);
  mid.writeUInt32LE(headers.length, 5);
  mid.writeUInt32LE(body.length, 13);
  return Buffer.concat([head, Buffer.from(url, "latin1"), mid, Buffer.from(headers, "latin1"), body]);
}

describe("Studio cache records", () => {
  it("reads the body, status and URL of an RBXH record", () => {
    const body = Buffer.from("version 4.01\nrest of the mesh");
    const e = parseEntry(record({ url: "https://example.rbxcdn.com/abc", headers: "x: 1\r\n", body }));
    assert.equal(e.status, 200);
    assert.equal(e.url, "https://example.rbxcdn.com/abc");
    assert.equal(e.headers, "x: 1\r\n");
    assert.deepEqual(Buffer.from(e.body), body);
  });

  it("reads a redirect with no body", () => {
    const e = parseEntry(record({ url: "https://fts.rbxcdn.com/x", status: 302, headers: "roblox-assettypeid: 4\r\n" }));
    assert.equal(e.status, 302);
    assert.equal(e.body.length, 0);
  });

  it("rejects anything else and truncated records", () => {
    assert.equal(parseEntry(Buffer.from("not a record at all, really not")), null);
    const full = record({ body: Buffer.from("version 2.00\n0123456789") });
    assert.equal(parseEntry(full.subarray(0, full.length - 4)), null);
  });

  it("recognises mesh files and compares sizes like Studio reports them", () => {
    assert.ok(looksLikeMesh(Buffer.from("version 7.00\nCOREMESH")));
    assert.ok(!looksLikeMesh(Buffer.from("\x89PNG\r\n\x1a\n0000")));
    assert.ok(sameSize([3.380615234375, 1.505120873451233, 0.43419191241264343], [3.3806, 1.5051, 0.4342]));
    assert.ok(!sameSize([3.38, 1.5, 0.43], [3.38, 1.5, 0.53]));
  });
});

const idsIn = (call) => [...call.args.code.matchAll(/"(\d+)"/g)].map((m) => m[1]);

// before(n): awaited before Studio answers its n-th call (to hold a batch "in Studio").
function setup({ studios = [{ id: "s1", mode: "Edit" }], answer, recent = [], everything = [], before } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-studio-"));
  const calls = [];
  const studio = {
    studios: async () => studios,
    call: async (tool, args) => {
      calls.push({ tool, args });
      await before?.(calls.length);
      const ids = idsIn({ args });
      return { text: JSON.stringify(answer(ids)) };
    },
  };
  const cache = {
    available: () => true,
    meshesSince: async () => recent,
    meshesWithSize: async (size) => everything.filter((m) => sameSize(m.size, size)),
  };
  return { dir, calls, source: createStudioMeshSource({ studio, cache, saveDir: dir }) };
}

describe("meshes through Studio", () => {
  const a = { key: "aa", atime: 1, body: Buffer.from("version 4.01\nA"), size: [1, 2, 3] };
  const b = { key: "bb", atime: 2, body: Buffer.from("version 4.01\nB"), size: [4, 5, 6] };

  it("asks Studio once for meshes requested together and matches them by size", async () => {
    const { dir, calls, source } = setup({
      recent: [a, b],
      answer: (ids) => ids.map((id) => ({ id, ok: true, size: id === "111" ? [4, 5, 6] : [1, 2, 3] })),
    });
    const [m1, m2] = await Promise.all([source.fetchMesh("rbxassetid://111"), source.fetchMesh("222")]);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].tool, "execute_luau");
    assert.equal(calls[0].args.studio_id, "s1");
    assert.equal(m1.toString(), "version 4.01\nB");
    assert.equal(m2.toString(), "version 4.01\nA");
    assert.equal(fs.readFileSync(path.join(dir, "111"), "utf8"), "version 4.01\nB");
  });

  it("looks through everything cached, without waiting, when Studio already had the mesh in memory", async () => {
    const { source } = setup({ recent: [], everything: [a, b], answer: (ids) => ids.map((id) => ({ id, ok: true, size: [4, 5, 6], ms: 3 })) });
    const t = Date.now();
    assert.equal((await source.fetchMesh("333")).toString(), "version 4.01\nB");
    assert.ok(Date.now() - t < 1000, "a memory hit should not wait for new cache entries");
  });

  it("waits for the cache entry of a mesh Studio had to download", async () => {
    const late = { key: "cc", atime: 3, body: Buffer.from("version 4.01\nC"), size: [7, 8, 9] };
    const recent = [];
    setTimeout(() => recent.push(late), 200);
    const { source } = setup({ recent, answer: (ids) => ids.map((id) => ({ id, ok: true, size: [7, 8, 9], ms: 450 })) });
    assert.equal((await source.fetchMesh("777")).toString(), "version 4.01\nC");
  });

  it("reports a mesh Studio may not load as NOT_FOUND", async () => {
    const { source } = setup({ answer: (ids) => ids.map((id) => ({ id, ok: false, err: "AssetService: no permission to load asset" })) });
    await assert.rejects(source.fetchMesh("444"), (e) => e.code === "NOT_FOUND" && /no permission/.test(e.message));
  });

  it("reports NOT_FOUND when the file cannot be found in Studio's cache", async () => {
    const { source } = setup({ answer: (ids) => ids.map((id) => ({ id, ok: true, size: [9, 9, 9] })) });
    await assert.rejects(source.fetchMesh("555"), (e) => e.code === "NOT_FOUND");
  });

  it("sends at most 16 meshes per call, one call at a time", async () => {
    let open = 0;
    let most = 0;
    const { calls, source } = setup({
      everything: [a],
      answer: (ids) => ids.map((id) => ({ id, ok: true, size: [1, 2, 3], ms: 3 })),
      before: async () => {
        most = Math.max(most, ++open);
        await new Promise((r) => setTimeout(r, 20));
        open--;
      },
    });
    const ids = Array.from({ length: 40 }, (_, i) => String(1000 + i));
    await Promise.all(ids.map((id) => source.fetchMesh(id)));
    assert.deepEqual(calls.map((c) => idsIn(c).length), [16, 16, 8]);
    assert.equal(most, 1);
  });

  it("loads meshes on screen before background ones", async () => {
    let release;
    const held = new Promise((r) => (release = r));
    const { calls, source } = setup({
      everything: [a],
      answer: (ids) => ids.map((id) => ({ id, ok: true, size: [1, 2, 3], ms: 3 })),
      before: (n) => (n === 1 ? held : null),
    });
    const background = Array.from({ length: 40 }, (_, i) => source.fetchMesh(String(2000 + i), { background: true }));
    while (calls.length === 0) await new Promise((r) => setTimeout(r, 5));
    // Asked for while the first background batch is with Studio: a new mesh, and one
    // that was already waiting in the background.
    const urgent = source.fetchMesh("9999");
    const promoted = source.fetchMesh("2039");
    assert.deepEqual(source.pending(), { urgent: 2, background: 23, busy: true });
    release();
    await Promise.all([...background, urgent, promoted]);
    const batches = calls.map(idsIn);
    assert.deepEqual(batches[0], Array.from({ length: 16 }, (_, i) => String(2000 + i)));
    assert.deepEqual(batches[1].slice(0, 2).sort(), ["2039", "9999"]);
    assert.equal(batches.flat().length, 41);
  });

  it("fails every waiting mesh at once when Studio goes away", async () => {
    const { calls, source } = setup({ studios: [], answer: () => [] });
    const all = Array.from({ length: 40 }, (_, i) => source.fetchMesh(String(3000 + i), { background: true }).catch((e) => e.code));
    assert.deepEqual(new Set(await Promise.all(all)), new Set(["NO_STUDIO"]));
    assert.equal(calls.length, 0);
    assert.deepEqual(source.pending(), { urgent: 0, background: 0, busy: false });
  });

  it("says NO_STUDIO when no Studio is open", async () => {
    const { source, calls } = setup({ studios: [], answer: () => [] });
    await assert.rejects(source.fetchMesh("666"), (e) => e.code === "NO_STUDIO");
    assert.equal(calls.length, 0);
    assert.equal(await source.ready(), false);
  });
});
