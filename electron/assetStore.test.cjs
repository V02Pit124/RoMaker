// Run with: node --test electron/assetStore.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { createAssetStore, unsafeEntry, targetPath } = require("./assetStore.cjs");

const TAR = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";

function fakeFetch(routes) {
  return async (url) => {
    const body = routes[url];
    if (body === undefined) return { ok: false, status: 404 };
    const bytes = Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body));
    let sent = false;
    return {
      ok: true,
      status: 200,
      json: async () => JSON.parse(bytes.toString("utf8")),
      body: { getReader: () => ({ read: async () => (sent ? { done: true } : ((sent = true), { done: false, value: new Uint8Array(bytes) })) }) },
    };
  };
}

describe("asset packs", () => {
  it("refuses zip entries that would land outside the library", () => {
    assert.equal(unsafeEntry("vfx/Aura Pack/a.rbxm"), false);
    assert.equal(unsafeEntry("../evil.exe"), true);
    assert.equal(unsafeEntry("vfx/../../evil"), true);
    assert.equal(unsafeEntry("C:/Windows/x"), true);
    assert.equal(unsafeEntry("/etc/passwd"), true);
  });

  it("downloads, checks and unpacks a pack into the library, then lists it as installed", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rm-assets-"));
    const src = path.join(tmp, "src");
    fs.mkdirSync(path.join(src, "vfx", "Test"), { recursive: true });
    fs.writeFileSync(path.join(src, "vfx", "Test", "a.txt"), "hello");
    const zip = path.join(tmp, "vfx.zip");
    assert.equal(spawnSync(TAR, ["-a", "-c", "-f", zip, "-C", src, "vfx"]).status, 0);
    const bytes = fs.readFileSync(zip);
    const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
    const manifest = { packs: [{ id: "vfx", title: "VFX", size: bytes.length, files: [{ name: "vfx.zip", url: "u://vfx.zip", size: bytes.length, sha256 }] }] };
    const lib = path.join(tmp, "library");
    const data = path.join(tmp, "data");
    fs.mkdirSync(data);
    const events = [];
    const store = createAssetStore({ libraryRoot: lib, dataDir: data, manifestUrl: "u://m", fetchFn: fakeFetch({ "u://m": manifest, "u://vfx.zip": bytes }), send: (_c, e) => events.push(e.step) });
    assert.deepEqual((await store.list()).map((p) => [p.id, p.installed]), [["vfx", false]]);
    await store.install(["vfx"]);
    assert.equal(fs.readFileSync(path.join(lib, "vfx", "Test", "a.txt"), "utf8"), "hello");
    assert.deepEqual((await store.list()).map((p) => [p.id, p.installed, p.upToDate]), [["vfx", true, true]]);
    assert.ok(events.includes("done"));
  });

  it("rejects a damaged download", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rm-assets-"));
    const manifest = { packs: [{ id: "x", size: 3, files: [{ name: "x.zip", url: "u://x", size: 3, sha256: "0".repeat(64) }] }] };
    const store = createAssetStore({ libraryRoot: path.join(tmp, "lib"), dataDir: tmp, manifestUrl: "u://m", fetchFn: fakeFetch({ "u://m": manifest, "u://x": Buffer.from("abc") }) });
    await assert.rejects(store.install(["x"]), /damaged/);
  });

  it("only places files inside the library or the vault", () => {
    const roots = { library: "/L", vault: "/V" };
    assert.equal(targetPath(roots, "library/skills/a"), path.join("/L", "skills", "a"));
    assert.equal(targetPath(roots, "vault/01 Games/x.md"), path.join("/V", "01 Games", "x.md"));
    assert.throws(() => targetPath(roots, "data/settings.json"));
    assert.throws(() => targetPath(roots, "library/../evil"));
  });

  it("installs a vault pack into the vault and an author's pack by its place list, with the vault's copies", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rm-assets-"));
    const zipOf = (name, build) => {
      const src = path.join(tmp, name + "-src");
      build(src);
      const zip = path.join(tmp, name + ".zip");
      assert.equal(spawnSync(TAR, ["-a", "-c", "-f", zip, "-C", src, ...fs.readdirSync(src)]).status, 0);
      const bytes = fs.readFileSync(zip);
      return { bytes, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
    };
    const put = (p, t) => (fs.mkdirSync(path.dirname(p), { recursive: true }), fs.writeFileSync(p, t));
    const vault = zipOf("vault", (s) => put(path.join(s, "02 VFX", "Rules.md"), "rules"));
    const lf = zipOf("lf", (s) => {
      put(path.join(s, "Pack V2", "Pack V2", "07 VFX", "Note.md"), "note");
      put(path.join(s, "Pack V2", "skills", "lf-vfx", "SKILL.md"), "skill");
      put(path.join(s, "Assets", "a.txt"), "asset");
    });
    const manifest = { packs: [
      { id: "vault", target: "vault", size: 1, files: [{ name: "vault.zip", url: "u://v", size: 1, sha256: vault.sha256 }] },
      { id: "lf", official: true, size: 1, files: [{ name: "lf.zip", url: "u://lf", size: 1, sha256: lf.sha256, place: [
        { from: "Pack V2/Pack V2/", to: "library/knowledge/LF/" }, { from: "Pack V2/skills/", to: "library/skills/" }, { from: "Assets/", to: "library/packs/LF Assets/" }] }],
        copies: [{ from: "07 VFX/Note.md", to: "02 VFX/70 LF/07 VFX/Note.md" }], copiesFrom: "library/knowledge/LF/", copiesTo: "vault/" },
    ] };
    const lib = path.join(tmp, "library");
    const vaultRoot = path.join(tmp, "vault");
    fs.mkdirSync(path.join(lib, "skills", "own-skill"), { recursive: true });
    const store = createAssetStore({ libraryRoot: lib, vaultRoot, dataDir: tmp, manifestUrl: "u://m", fetchFn: fakeFetch({ "u://m": manifest, "u://v": vault.bytes, "u://lf": lf.bytes }) });
    await store.install(["vault", "lf"]);
    assert.equal(fs.readFileSync(path.join(vaultRoot, "02 VFX", "Rules.md"), "utf8"), "rules");
    assert.equal(fs.readFileSync(path.join(lib, "knowledge", "LF", "07 VFX", "Note.md"), "utf8"), "note");
    assert.equal(fs.readFileSync(path.join(lib, "skills", "lf-vfx", "SKILL.md"), "utf8"), "skill");
    assert.ok(fs.existsSync(path.join(lib, "skills", "own-skill")), "skills already there stay");
    assert.equal(fs.readFileSync(path.join(lib, "packs", "LF Assets", "a.txt"), "utf8"), "asset");
    assert.equal(fs.readFileSync(path.join(vaultRoot, "02 VFX", "70 LF", "07 VFX", "Note.md"), "utf8"), "note");
  });
});
