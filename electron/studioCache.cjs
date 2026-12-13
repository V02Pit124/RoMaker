// Roblox Studio's own download cache, read-only. Studio may download any mesh a game
// can show (an Open Cloud key only reads its owner's assets), so RoMaker lets Studio
// fetch a mesh and then reads the file from here.
//
//   %LOCALAPPDATA%\Roblox\rbx-storage.db   SQLite: files(id BLOB(16), content BLOB,
//                                          size, hits, atime ms, category, score, ttl)
//   %LOCALAPPDATA%\Roblox\rbx-storage\<first 2 hex>\<id hex>   entries too big to keep inline
//
// Category 10 holds downloads with a body, 11 the redirects that led to them. Every
// entry is an "RBXH" record:
//   "RBXH", u32 version, u32 urlLength, url, u8, u32 status, u32 headersLength,
//   u32 (hash), u32 bodyLength, u32 (hash), u32 (reserved), headers, body
// The keys are hashes that cannot be worked out from an asset id, so a mesh is found
// by its bounding box (Studio reports it as MeshPart.MeshSize) among the entries
// written while Studio loaded it, or else among everything cached.
const fs = require("node:fs");
const path = require("node:path");
const { looksLikeMesh, meshSize, sameSize } = require("./meshInfo.cjs");

const BODY_CATEGORY = 10;
const INDEX_VERSION = 1;
const HEAD_BYTES = 2048;

/** The body of an RBXH record, or null if it is not one. */
function parseEntry(buf) {
  if (!buf || buf.length < 37 || buf.toString("latin1", 0, 4) !== "RBXH") return null;
  const urlLength = buf.readUInt32LE(8);
  let o = 12 + urlLength + 1;
  if (o + 24 > buf.length) return null;
  const url = buf.toString("latin1", 12, 12 + urlLength);
  const status = buf.readUInt32LE(o);
  const headersLength = buf.readUInt32LE(o + 4);
  const bodyLength = buf.readUInt32LE(o + 12);
  const start = o + 24 + headersLength;
  if (start + bodyLength > buf.length) return null;
  return {
    url,
    status,
    headers: buf.toString("latin1", o + 24, start),
    body: buf.subarray(start, start + bodyLength),
  };
}

function defaultRoot() {
  return process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Roblox") : null;
}

/**
 * @param {{root?: string, indexFile?: string}} options  root: Studio's folder with
 *   rbx-storage.db; indexFile: where to keep the sizes of cached meshes between runs.
 */
function createStudioCache({ root = defaultRoot(), indexFile } = {}) {
  const dbFile = root ? path.join(root, "rbx-storage.db") : null;
  let sqlite = null;
  let index = null; // key hex → [x, y, z] for meshes, 0 for anything else

  function available() {
    return !!dbFile && fs.existsSync(dbFile);
  }

  // A short read-only connection per query, so Studio is never held up.
  function query(sql, ...params) {
    sqlite ||= require("node:sqlite");
    const db = new sqlite.DatabaseSync(dbFile, { readOnly: true });
    try {
      return db.prepare(sql).all(...params);
    } finally {
      db.close();
    }
  }

  function readRecord(row) {
    const hex = Buffer.from(row.id).toString("hex");
    let buf = row.content && row.content.length ? Buffer.from(row.content) : null;
    if (!buf) {
      try {
        buf = fs.readFileSync(path.join(root, "rbx-storage", hex.slice(0, 2), hex));
      } catch {
        return null;
      }
    }
    const entry = parseEntry(buf);
    return entry && entry.status === 200 ? { key: hex, atime: row.atime, body: entry.body } : null;
  }

  async function sizeOf(record) {
    if (!looksLikeMesh(record.body)) return null;
    try {
      return await meshSize(record.body);
    } catch {
      return null;
    }
  }

  /** Meshes Studio stored or used since `fromMs`: [{key, atime, body, size}]. */
  async function meshesSince(fromMs) {
    const out = [];
    for (const row of query("select id, content, atime from files where category = ? and atime >= ? order by atime", BODY_CATEGORY, fromMs)) {
      const record = readRecord(row);
      if (!record) continue;
      const size = await sizeOf(record);
      if (size) out.push({ ...record, size });
    }
    return out;
  }

  function loadIndex() {
    if (index) return index;
    index = new Map();
    try {
      const saved = JSON.parse(fs.readFileSync(indexFile, "utf8"));
      if (saved?.version === INDEX_VERSION) for (const [k, v] of Object.entries(saved.entries || {})) index.set(k, v);
    } catch {}
    return index;
  }

  function saveIndex() {
    if (!indexFile || !index) return;
    try {
      fs.mkdirSync(path.dirname(indexFile), { recursive: true });
      const tmp = `${indexFile}.${process.pid}.part`;
      fs.writeFileSync(
        tmp,
        JSON.stringify({
          version: INDEX_VERSION,
          entries: Object.fromEntries(index),
        }),
      );
      fs.renameSync(tmp, indexFile);
    } catch {}
  }

  // Whether a cached record holds a mesh, from its first bytes only (most are images).
  function headIsMesh(row, key) {
    let head = row.head && row.head.length ? Buffer.from(row.head) : null;
    if (!head) {
      try {
        const fd = fs.openSync(path.join(root, "rbx-storage", key.slice(0, 2), key), "r");
        head = Buffer.alloc(HEAD_BYTES);
        const n = fs.readSync(fd, head, 0, HEAD_BYTES, 0);
        fs.closeSync(fd);
        head = head.subarray(0, n);
      } catch {
        return false;
      }
    }
    if (head.length < 37 || head.toString("latin1", 0, 4) !== "RBXH") return false;
    const o = 12 + head.readUInt32LE(8) + 1;
    if (o + 24 > head.length) return false;
    const start = o + 24 + head.readUInt32LE(o + 4);
    return start + 12 <= head.length && looksLikeMesh(head.subarray(start, start + 12));
  }

  // Brings the size index up to date with the cache: [{key, atime, id}] of every entry.
  // The first run reads every cached mesh once (several seconds); later runs only the
  // new ones. One run at a time.
  let indexJob = null;
  function refreshIndex() {
    indexJob ||= (async () => {
      const known = loadIndex();
      const rows = query(`select id, atime, substr(content, 1, ${HEAD_BYTES}) as head from files where category = ?`, BODY_CATEGORY);
      const live = new Set();
      let changed = false;
      const out = [];
      let work = 0;
      for (const row of rows) {
        const key = Buffer.from(row.id).toString("hex");
        live.add(key);
        out.push({ key, atime: row.atime, id: row.id });
        if (known.has(key)) continue;
        // Let the rest of the app run in between (the first run takes seconds).
        if (++work % 25 === 0) await new Promise((r) => setImmediate(r));
        let found = 0;
        if (headIsMesh(row, key)) {
          const [full] = query("select id, content, atime from files where id = ?", row.id);
          const record = full && readRecord(full);
          found = (record && (await sizeOf(record))) || 0;
        }
        known.set(key, found);
        changed = true;
      }
      for (const key of known.keys()) {
        if (!live.has(key)) {
          known.delete(key);
          changed = true;
        }
      }
      if (changed) saveIndex();
      return out;
    })().finally(() => (indexJob = null));
    return indexJob;
  }

  /** Every cached mesh with this size, most recently used first: [{key, atime, body}]. */
  async function meshesWithSize(size) {
    const rows = await refreshIndex();
    const known = loadIndex();
    const out = [];
    for (const hit of rows.filter((r) => sameSize(known.get(r.key), size)).sort((x, y) => y.atime - x.atime)) {
      const [full] = query("select id, content, atime from files where id = ?", hit.id);
      const record = full && readRecord(full);
      if (record) out.push(record);
    }
    return out;
  }

  /** Builds the size index ahead of time, so the first lookup is quick. */
  function warm() {
    return refreshIndex().then(
      () => {},
      () => {},
    );
  }

  return { available, meshesSince, meshesWithSize, warm };
}

module.exports = { createStudioCache, parseEntry };
