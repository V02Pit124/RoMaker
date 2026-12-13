// Tests for chat attachments: safe ZIP unpacking (zip-slip, absolute paths, zip bombs) and what the
// agent gets from attached files. Run: node --test electron/attachments.test.cjs
const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { zipSync, strToU8 } = require("fflate");
const { checkEntryName, safeUnzip, prepareAttachments, attachKind } = require("./attachments.cjs");

// A 1×1 PNG.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

let tmp;
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rm-attach-"));
});
const zipFile = (name, entries) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, Buffer.from(zipSync(entries, { level: 6 })));
  return p;
};
const listAll = (dir) => {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(path.relative(dir, p).split(path.sep).join("/"));
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return out.sort();
};

describe("checkEntryName", () => {
  it("accepts plain relative names and tidies them", () => {
    assert.equal(checkEntryName("a/b.txt").path, "a/b.txt");
    assert.equal(checkEntryName("a\\b.txt").path, "a/b.txt");
    assert.equal(checkEntryName("./a//b.txt").path, "a/b.txt");
  });
  it("refuses traversal, absolute paths and names Windows treats specially", () => {
    for (const bad of ["../x.txt", "a/../../x.txt", "a/..", "/etc/passwd", "C:/x.txt", "C:x.txt", "\\\\srv\\share\\x", "a/CON.txt", "nul", "a/b:stream", "a\u0000b", "a/b. ", "a/b.", "", "<x>.txt"]) {
      assert.equal(checkEntryName(bad).ok, false, JSON.stringify(bad));
    }
  });
});

describe("safeUnzip", () => {
  it("unpacks mixed content and skips folders and Mac junk", () => {
    const zip = zipFile("mixed.zip", {
      "images/hero.png": PNG,
      "scripts/Main.lua": strToU8("print('hi')"),
      "docs/readme.md": strToU8("# Readme"),
      "__MACOSX/images/._hero.png": strToU8("junk"),
      ".DS_Store": strToU8("junk"),
      "empty/": new Uint8Array(0),
    });
    const dest = path.join(tmp, "out");
    const res = safeUnzip(zip, dest);
    assert.deepEqual(listAll(dest), ["docs/readme.md", "images/hero.png", "scripts/Main.lua"]);
    assert.deepEqual(
      res.files.map((f) => [f.path, f.kind]),
      [
        ["docs/readme.md", "text"],
        ["images/hero.png", "image"],
        ["scripts/Main.lua", "text"],
      ],
    );
    assert.equal(res.files.find((f) => f.path === "images/hero.png").size, PNG.length);
    assert.equal(fs.readFileSync(path.join(dest, "scripts", "Main.lua"), "utf8"), "print('hi')");
  });

  it("refuses a ZIP with a path that climbs out (zip-slip) and writes nothing", () => {
    const zip = zipFile("slip.zip", { "ok.txt": strToU8("fine"), "../evil.txt": strToU8("pwned") });
    const dest = path.join(tmp, "out");
    assert.throws(() => safeUnzip(zip, dest), /unsafe/i);
    assert.ok(!fs.existsSync(path.join(tmp, "evil.txt")));
    assert.deepEqual(listAll(dest), []);
  });

  it("refuses absolute paths", () => {
    for (const name of ["/abs.txt", "C:/abs.txt"]) {
      const zip = zipFile("abs.zip", { [name]: strToU8("x") });
      assert.throws(() => safeUnzip(zip, path.join(tmp, "out-abs")), /unsafe/i, name);
    }
  });

  it("refuses a ZIP that unpacks to more than the size cap (zip bomb)", () => {
    const zip = zipFile("bomb.zip", { "zeros.bin": new Uint8Array(2 * 1024 * 1024) });
    assert.ok(fs.statSync(zip).size < 50 * 1024, "the test zip itself is small");
    const dest = path.join(tmp, "out");
    assert.throws(() => safeUnzip(zip, dest, { totalBytes: 1024 * 1024 }), /too large/i);
    assert.deepEqual(listAll(dest), []);
  });

  it("stops a ZIP that lies about its sizes and leaves nothing behind", () => {
    const p = zipFile("liar.zip", { "a.txt": strToU8("small"), "zeros.bin": new Uint8Array(4 * 1024 * 1024) });
    const buf = fs.readFileSync(p);
    // Rewrite the central directory to claim zeros.bin holds 10 bytes.
    let o = buf.indexOf(Buffer.from("PK\u0001\u0002", "latin1"));
    for (; o >= 0; o = buf.indexOf(Buffer.from("PK\u0001\u0002", "latin1"), o + 4)) {
      const n = buf.readUInt16LE(o + 28);
      if (buf.subarray(o + 46, o + 46 + n).toString() === "zeros.bin") buf.writeUInt32LE(10, o + 24);
    }
    fs.writeFileSync(p, buf);
    const dest = path.join(tmp, "out");
    assert.throws(() => safeUnzip(p, dest), /too large/i);
    assert.ok(!fs.existsSync(dest));
    assert.deepEqual(fs.readdirSync(tmp).filter((n) => n.startsWith(".unzip-")), []);
  });

  it("refuses a ZIP with too many files", () => {
    const entries = {};
    for (let i = 0; i < 30; i++) entries[`f${i}.txt`] = strToU8(String(i));
    const zip = zipFile("many.zip", entries);
    assert.throws(() => safeUnzip(zip, path.join(tmp, "out"), { files: 20 }), /too many files/i);
  });

  it("refuses a ZIP file that is itself too big, and a file that is not a ZIP", () => {
    const zip = zipFile("big.zip", { "a.txt": strToU8("x".repeat(5000)) });
    assert.throws(() => safeUnzip(zip, path.join(tmp, "o1"), { zipBytes: 10 }), /too large/i);
    const notZip = path.join(tmp, "fake.zip");
    fs.writeFileSync(notZip, "this is not a zip");
    assert.throws(() => safeUnzip(notZip, path.join(tmp, "o2")), /not a valid ZIP/i);
  });
});

describe("attachKind", () => {
  it("sorts files by what the chat does with them", () => {
    assert.equal(attachKind("a.PNG"), "image");
    assert.equal(attachKind("a.zip"), "zip");
    assert.equal(attachKind("a.luau"), "text");
    assert.equal(attachKind("a.pdf"), "pdf");
    assert.equal(attachKind("a.rbxm"), "model");
    assert.equal(attachKind("a.exe"), null);
  });
});

describe("prepareAttachments", () => {
  it("gives the agent images as content (capped) and the rest as a list of paths", () => {
    const img = path.join(tmp, "shot.png");
    fs.writeFileSync(img, PNG);
    const notes = path.join(tmp, "notes.md");
    fs.writeFileSync(notes, "# Notes");
    const exe = path.join(tmp, "tool.exe");
    fs.writeFileSync(exe, "MZ");
    const zip = zipFile("pack.zip", { "a.png": PNG, "b.png": PNG, "c.png": PNG, "src/Main.lua": strToU8("--") });
    const dest = path.join(tmp, "attachments");
    const res = prepareAttachments({ files: [img, zip, notes, exe], destRoot: dest, maxImages: 2 });

    assert.equal(res.images.length, 2);
    assert.equal(res.images[0].type, "image");
    assert.equal(res.images[0].source.media_type, "image/png");
    assert.match(res.note, /untrusted/i);
    assert.match(res.note, /Main\.lua/);
    assert.match(res.note, /notes\.md/);
    assert.match(res.note, /not attached/i);
    assert.match(res.note, /tool\.exe/);
    assert.deepEqual(
      res.records.map((r) => r.kind),
      ["image", "zip", "text", "skipped"],
    );
    const z = res.records[1];
    assert.equal(z.count, 4);
    assert.ok(z.dir.startsWith(dest));
    assert.ok(fs.existsSync(path.join(z.dir, "src", "Main.lua")));
    assert.deepEqual(z.images, ["a.png", "b.png", "c.png"]);
    // Every copy lives inside the chat's attachments folder.
    for (const r of res.records.filter((r) => r.path)) assert.ok(r.path.startsWith(dest), r.path);
  });

  it("a broken ZIP becomes a record with its error, not a crash", () => {
    const bad = path.join(tmp, "broken.zip");
    fs.writeFileSync(bad, "nope");
    const res = prepareAttachments({ files: [bad], destRoot: path.join(tmp, "att") });
    assert.equal(res.records[0].kind, "zip");
    assert.match(res.records[0].error, /not a valid ZIP/i);
    assert.match(res.note, /could not be opened/i);
  });

  it("shrinks large images with the given shrinker and drops ones still too large", () => {
    const big = path.join(tmp, "big.png");
    fs.writeFileSync(big, Buffer.concat([PNG, Buffer.alloc(3000)]));
    const calls = [];
    const shrink = (buf) => {
      calls.push(buf.length);
      return { data: PNG, mediaType: "image/png" };
    };
    const res = prepareAttachments({ files: [big], destRoot: path.join(tmp, "a1"), imageBytes: 1000, shrinkImage: shrink });
    assert.equal(calls.length, 1);
    assert.equal(res.images.length, 1);
    const none = prepareAttachments({ files: [big], destRoot: path.join(tmp, "a2"), imageBytes: 1000 });
    assert.equal(none.images.length, 0);
    assert.match(none.note, /too large/i);
  });
});

describe("makeShrinker", () => {
  const { makeShrinker } = require("./attachments.cjs");
  // A stand-in for Electron's nativeImage that records the sizes it was scaled to.
  const fake = (w, h, { empty = false, png = 10 } = {}) => {
    const sizes = [];
    const img = (W, H) => ({
      isEmpty: () => empty,
      getSize: () => ({ width: W, height: H }),
      resize: ({ width, height }) => (sizes.push([width, height]), img(width, height)),
      toPNG: () => Buffer.alloc(png),
      toJPEG: () => Buffer.alloc(5),
    });
    return { native: { createFromBuffer: () => img(w, h) }, sizes };
  };
  it("leaves a picture that is small enough alone", () => {
    const { native } = fake(800, 600);
    assert.equal(makeShrinker(native)(Buffer.alloc(100), "image/png"), null);
  });
  it("scales a huge picture so its long side is 1568 px", () => {
    const { native, sizes } = fake(4000, 2000);
    const out = makeShrinker(native)(Buffer.alloc(100), "image/png");
    assert.deepEqual(sizes, [[1568, 784]]);
    assert.equal(out.mediaType, "image/png");
  });
  it("falls back to JPEG when the PNG is still too heavy", () => {
    const { native } = fake(4000, 2000, { png: 50 });
    const out = makeShrinker(native, { maxBytes: 20 })(Buffer.alloc(100), "image/png");
    assert.equal(out.mediaType, "image/jpeg");
  });
  it("keeps pictures it cannot read (webp) and GIFs as they are", () => {
    assert.equal(makeShrinker(fake(4000, 4000, { empty: true }).native)(Buffer.alloc(9), "image/webp"), null);
    assert.equal(makeShrinker(fake(4000, 4000).native)(Buffer.alloc(9), "image/gif"), null);
  });
});

describe("the window's side (src/lib/attachments.js)", () => {
  const { pathToFileURL } = require("node:url");
  const load = () => import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "attachments.js")).href);

  it("accepts the same files the agent can take", async () => {
    const W = await load();
    for (const n of ["a.png", "a.JPG", "a.webp", "a.zip", "a.md", "a.json", "a.lua", "a.luau", "a.txt", "a.pdf", "a.fbx", "a.obj", "a.glb", "a.gltf", "a.rbxm", "a.rbxmx", "a.exe", "a.bat", "noext"]) {
      assert.equal(W.attachKind(n), attachKind(n), n);
    }
    for (const ext of [".zip", ".lua", ".luau", ".pdf", ".fbx", ".glb", ".rbxm", "image/*"]) assert.ok(W.ACCEPT.split(",").includes(ext), ext);
  });

  it("turns a ZIP's file list into a folder tree", async () => {
    const W = await load();
    const tree = W.fileTree([
      { path: "b.md", size: 5, kind: "text" },
      { path: "img/z.png", size: 10, kind: "image" },
      { path: "img/a.png", size: 20, kind: "image" },
      { path: "img/deep/x.lua", size: 1, kind: "text" },
    ]);
    assert.deepEqual(tree.dirs.map((d) => d.name), ["img"]);
    assert.deepEqual(tree.files.map((f) => f.name), ["b.md"]);
    const img = tree.dirs[0];
    assert.equal(img.count, 3);
    assert.equal(img.size, 31);
    assert.deepEqual(img.files.map((f) => f.name), ["a.png", "z.png"]);
    assert.equal(img.dirs[0].path, "img/deep");
  });

  it("builds romaker:// links for saved attachments", async () => {
    const W = await load();
    assert.equal(W.rootUrl("data/attachments/c1/17/my pic#1.png"), "romaker://root/data/attachments/c1/17/my%20pic%231.png");
    assert.equal(W.rootUrl("data/attachments/c1/17/refs", "look/a b.png"), "romaker://root/data/attachments/c1/17/refs/look/a%20b.png");
    assert.equal(W.rootUrl(null), null);
  });

  it("says what Claude got from a ZIP", async () => {
    const W = await load();
    assert.equal(W.zipSeen({ images: ["a.png", "b.png"], shown: ["a.png", "b.png"], count: 3 }), "Claude saw both pictures and has the list of all 3 files.");
    assert.equal(W.zipSeen({ images: ["a", "b", "c"], shown: ["a"], count: 9 }), "Claude saw 1 of 3 pictures and can open the rest; it has the list of all 9 files.");
    assert.equal(W.zipSeen({ images: [], count: 1 }), "Claude can open the file.");
    assert.equal(W.zipSeen({ images: [], count: 4 }), "Claude has the list of all 4 files and can open them.");
    assert.equal(W.zipSeen({ images: ["a"], shown: ["a"], count: 1 }), "Claude saw the picture.");
    assert.equal(W.formatBytes(1536), "1.5 KB");
    assert.equal(W.formatBytes(5 * 1024 * 1024), "5 MB");
    assert.equal(W.formatBytes(12), "12 B");
  });
});
