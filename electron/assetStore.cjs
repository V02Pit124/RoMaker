// Downloadable asset packs (scripts/release/pack-assets.mjs makes them; a GitHub release holds them).
// The app reads assets-manifest.json, downloads the packs the user picks, checks each zip's sha256,
// unpacks it into the library with Windows' own tar and remembers what is installed
// (data/assets-installed.json). Nothing runs from a pack: zips hold library files only.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const REPO = "V02Pit124/RoMaker";
const MANIFEST_URL = `https://github.com/${REPO}/releases/download/assets/assets-manifest.json`;
const TAR = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "tar";

/** Paths inside a zip that would land outside the library: refused before unpacking. */
function unsafeEntry(name) {
  const n = String(name).replace(/\\/g, "/");
  return !n || n.startsWith("/") || /^[a-zA-Z]:/.test(n) || n.split("/").includes("..");
}

function runTar(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(TAR, args, { windowsHide: true });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(err.trim() || `tar exited ${code}`))));
  });
}

/**
 * Where a manifest path lands: "library/…" in the library, "vault/…" in the vault. Anything else, or a path
 * that climbs out with "..", is refused.
 */
function targetPath(roots, p) {
  const n = String(p).replace(/\\/g, "/");
  const m = /^(library|vault)\/(.*)$/.exec(n);
  if (!m || unsafeEntry(m[2] || "x")) throw new Error(`Refused a pack path: ${p}`);
  return path.join(roots[m[1]], ...m[2].split("/").filter(Boolean));
}

/** Moves a file or folder over, replacing what is there (falls back to copy across drives). */
function moveOver(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.rmSync(to, { recursive: true, force: true });
  try {
    fs.renameSync(from, to);
  } catch {
    fs.cpSync(from, to, { recursive: true });
    fs.rmSync(from, { recursive: true, force: true });
  }
}

function createAssetStore({ libraryRoot, vaultRoot, dataDir, fetchFn, send = () => {}, manifestUrl = MANIFEST_URL }) {
  const roots = { library: libraryRoot, vault: vaultRoot || path.join(path.dirname(libraryRoot), "vault") };
  const stateFile = path.join(dataDir, "assets-installed.json");
  const tmpDir = path.join(dataDir, "downloads");
  let job = null;

  const readState = () => {
    try {
      return JSON.parse(fs.readFileSync(stateFile, "utf8"));
    } catch {
      return { packs: {} };
    }
  };
  const writeState = (s) => fs.writeFileSync(stateFile, JSON.stringify(s, null, 1));

  async function manifest() {
    const res = await fetchFn(manifestUrl);
    if (res.status === 404) throw new Error("The asset packs are not published yet.");
    if (!res.ok) throw new Error(`The asset list is not available (${res.status}). Check the internet connection.`);
    return res.json();
  }

  /** The packs with what is installed: [{id, title, description, required, size, installed, upToDate}]. */
  async function list() {
    const m = await manifest();
    const state = readState();
    return m.packs.map((p) => {
      const have = state.packs[p.id];
      const sig = p.files.map((f) => f.sha256).join(",");
      return { id: p.id, title: p.title, description: p.description, required: p.required, recommended: !!p.recommended, official: !!p.official, home: p.home || "", size: p.size, installed: !!have, upToDate: !!have && have.sig === sig };
    });
  }

  async function download(file, dest, onBytes) {
    const res = await fetchFn(file.url);
    if (!res.ok || !res.body) throw new Error(`Download failed: ${file.name} (${res.status})`);
    const hash = crypto.createHash("sha256");
    const out = fs.createWriteStream(dest);
    const reader = res.body.getReader();
    for (;;) {
      if (job?.cancelled) {
        out.destroy();
        throw new Error("Cancelled");
      }
      const { done, value } = await reader.read();
      if (done) break;
      hash.update(value);
      if (!out.write(value)) await new Promise((r) => out.once("drain", r));
      onBytes(value.length);
    }
    await new Promise((resolve, reject) => out.end((e) => (e ? reject(e) : resolve())));
    const sum = hash.digest("hex");
    if (file.sha256 && sum !== file.sha256) throw new Error(`${file.name} arrived damaged (checksum differs). Try again.`);
  }

  async function checkZip(zip) {
    const names = (await runTar(["-t", "-f", zip])).split(/\r?\n/).filter(Boolean);
    const bad = names.find(unsafeEntry);
    if (bad) throw new Error(`Refused a pack with an unsafe path: ${bad}`);
  }

  async function unpack(zip, target = "library") {
    await checkZip(zip);
    const dest = roots[target] || roots.library;
    fs.mkdirSync(dest, { recursive: true });
    await runTar(["-x", "-f", zip, "-C", dest]);
  }

  /**
   * A pack from its author's own release (LihFolk): unpacked aside, then each "place" moves a part of it into
   * the library or vault, and "copies" repeat notes where the vault keeps its own copy of them.
   */
  async function unpackOfficial(zip, file, pack) {
    await checkZip(zip);
    const tmp = path.join(tmpDir, `${pack.id}-unpacked`);
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(tmp, { recursive: true });
    try {
      await runTar(["-x", "-f", zip, "-C", tmp]);
      for (const { from, to } of file.place || []) {
        if (unsafeEntry(from)) throw new Error(`Refused a pack path: ${from}`);
        const src = path.join(tmp, ...String(from).split("/").filter(Boolean));
        if (!fs.existsSync(src)) continue;
        const dest = targetPath(roots, to);
        if (String(from).endsWith("/") && fs.statSync(src).isDirectory()) {
          fs.mkdirSync(dest, { recursive: true });
          for (const e of fs.readdirSync(src)) moveOver(path.join(src, e), path.join(dest, e));
        } else moveOver(src, dest);
      }
      if (pack.copies?.length && pack.copiesFrom && pack.copiesTo) {
        const base = targetPath(roots, pack.copiesFrom + "x").slice(0, -1);
        const out = targetPath(roots, pack.copiesTo + "x").slice(0, -1);
        for (const c of pack.copies) {
          if (unsafeEntry(c.from) || unsafeEntry(c.to)) continue;
          const src = path.join(base, ...c.from.split("/"));
          if (!fs.existsSync(src)) continue;
          const dest = path.join(out, ...c.to.split("/"));
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      }
      // RoMaker's own small changes to the author's files (find → replace; a find that is not there is skipped).
      for (const p of pack.patches || []) {
        const file = targetPath(roots, p.file);
        if (!fs.existsSync(file)) continue;
        let text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
        for (const [from, to] of p.replace || []) if (text.split(from).length === 2) text = text.replace(from, () => to);
        fs.writeFileSync(file, text);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  /** Installs packs by id, one after another; progress goes to the window as "assets:progress". */
  async function install(ids) {
    if (job) throw new Error("Packs are already downloading");
    const m = await manifest();
    const picked = m.packs.filter((p) => ids.includes(p.id));
    const total = picked.reduce((n, p) => n + p.size, 0);
    let done = 0;
    job = { cancelled: false };
    fs.mkdirSync(tmpDir, { recursive: true });
    const report = (extra) => send("assets:progress", { done, total, ...extra });
    try {
      for (const pack of picked) {
        for (const file of pack.files) {
          const zip = path.join(tmpDir, file.name);
          report({ pack: pack.id, step: "download", file: file.name });
          await download(file, zip, (n) => {
            done += n;
            report({ pack: pack.id, step: "download", file: file.name });
          });
          report({ pack: pack.id, step: "unpack", file: file.name });
          if (pack.official) await unpackOfficial(zip, file, pack);
          else await unpack(zip, pack.target);
          fs.rmSync(zip, { force: true });
        }
        const state = readState();
        state.packs[pack.id] = { sig: pack.files.map((f) => f.sha256).join(","), at: new Date().toISOString() };
        writeState(state);
      }
      report({ step: "done" });
      return { ok: true };
    } catch (e) {
      report({ step: "error", error: e.message });
      throw e;
    } finally {
      job = null;
    }
  }

  return { list, install, cancel: () => job && (job.cancelled = true), installed: () => readState().packs };
}

module.exports = { createAssetStore, unsafeEntry, targetPath, MANIFEST_URL };
