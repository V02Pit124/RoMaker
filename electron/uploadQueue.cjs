// The upload queue: files waiting to go to Roblox (models, images, audio, animations), kept in
// data/upload-queue.json so they survive a restart. Agents add to it at night when they can't upload; the
// owner presses "Upload all" on the Publish page, or it runs by itself at start once the Open Cloud key
// works. Uploads go straight to Open Cloud with the key (keyInvoke), or through Studio's
// open_cloud_invoke when there is no readable key. The finished ids land in the item and in the game's
// upload/uploaded.json (recordUpload), so scripts can use them.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { uploadAll, assetTypeFor, recordUpload } = require("./romakerMcp.cjs");

const API = "https://apis.roblox.com";
// Asset types the queue accepts as an explicit choice (otherwise from the extension).
const TYPES = new Set(["Model", "Decal", "Image", "Audio", "Animation"]);
const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".bmp": "image/bmp",
  ".tga": "image/tga",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".flac": "audio/flac",
  ".fbx": "model/fbx",
  ".gltf": "model/gltf+json",
  ".glb": "model/gltf-binary",
  ".rbxm": "model/x-rbxm",
  ".rbxmx": "model/x-rbxm",
  ".obj": "model/obj",
};
const contentTypeFor = (file) => CONTENT_TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";

class UploadQueue {
  constructor({ file }) {
    this.file = file;
  }

  list() {
    try {
      const items = JSON.parse(fs.readFileSync(this.file, "utf8"));
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  save(items) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(items, null, 1));
    return items;
  }

  /**
   * Adds files: [{ path, name?, type?, gameDir? }]. A file already waiting is not added twice. type is one
   * of TYPES (e.g. "Animation" for a KeyframeSequence .rbxm, "Image" for a texture); default from the extension.
   * Returns { added, items }; throws for a missing file or a type Roblox does not take.
   */
  add(files, now = Date.now()) {
    const items = this.list();
    const added = [];
    for (const f of Array.isArray(files) ? files : []) {
      const p = path.resolve(String(f?.path || ""));
      if (!f?.path || !fs.existsSync(p)) throw new Error(`There is no file at ${p}.`);
      if (f.type != null && !TYPES.has(f.type)) throw new Error(`Unknown asset type ${f.type} (use ${[...TYPES].join(", ")}).`);
      const type = f.type || assetTypeFor(p);
      if (items.some((i) => i.path === p && i.status !== "done")) continue;
      const item = {
        id: crypto.randomUUID(),
        path: p,
        name: String(f.name || path.basename(p, path.extname(p))).slice(0, 50),
        type,
        gameDir: f.gameDir ? path.resolve(String(f.gameDir)) : null,
        status: "waiting",
        assetId: null,
        error: null,
        addedAt: now,
        doneAt: null,
      };
      items.push(item);
      added.push(item);
    }
    this.save(items);
    return { added, items };
  }

  remove(id) {
    return this.save(this.list().filter((i) => i.id !== id));
  }

  /** Done items out of the list (their ids stay in uploaded.json). */
  clearDone() {
    return this.save(this.list().filter((i) => i.status !== "done"));
  }

  /**
   * Uploads every waiting (and failed) item. invoke: an open_cloud_invoke-style function (keyInvoke or
   * Studio's); creator: { userId } or { groupId }. onChange(items) after each file. Returns the items.
   */
  async run({ invoke, creator, onChange = () => {}, dataDir = path.dirname(this.file), upload = uploadAll, now = Date.now }) {
    const todo = this.list().filter((i) => i.status === "waiting" || i.status === "failed");
    if (!todo.length) return this.list();
    const mark = (id, patch) => {
      const items = this.list().map((i) => (i.id === id ? { ...i, ...patch } : i));
      this.save(items);
      onChange(items);
    };
    for (const i of todo) mark(i.id, { status: "uploading", error: null });
    const byPath = new Map(todo.map((i) => [i.path, i]));
    await upload({
      files: todo.map((i) => ({ path: i.path, name: i.name, type: i.type })),
      invoke,
      creator,
      onResult: (r) => {
        const item = byPath.get(r.path);
        if (!item) return;
        if (r.assetId) {
          mark(item.id, { status: "done", assetId: r.assetId, doneAt: now() });
          recordUpload(path.join(item.gameDir ? path.join(item.gameDir, "upload") : path.join(dataDir, "uploads"), "uploaded.json"), { ...r, type: item.type });
        } else mark(item.id, { status: "failed", error: r.error || "failed" });
      },
    });
    // Anything the upload never reported on goes back to waiting.
    const items = this.list().map((i) => (i.status === "uploading" ? { ...i, status: "waiting" } : i));
    this.save(items);
    onChange(items);
    return items;
  }
}

/**
 * An open_cloud_invoke-style function that calls Open Cloud directly with the API key:
 * invoke({ method, endpoint, body, files }) → { json }. body is the JSON text { request: {...} }.
 */
function keyInvoke(getKey, fetchImpl = fetch) {
  return async ({ method, endpoint, body, files = [] }) => {
    const key = getKey();
    if (!key) {
      const e = new Error("No readable Open Cloud key: paste it again in Settings.");
      e.code = "NO_KEY";
      throw e;
    }
    const init = { method, headers: { "x-api-key": key } };
    if (files.length) {
      const form = new FormData();
      form.append("request", JSON.stringify(JSON.parse(body).request));
      for (const f of files) {
        const buf = fs.readFileSync(f.path);
        form.append(f.name || "fileContent", new Blob([buf], { type: contentTypeFor(f.path) }), path.basename(f.path));
      }
      init.body = form;
    } else if (body) {
      init.body = body;
      init.headers["content-type"] = "application/json";
    }
    const res = await fetchImpl(API + endpoint, init);
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    if (!res.ok) throw new Error(`Roblox answered ${res.status}: ${(json?.message || text || "").slice(0, 300)}`);
    return { json: json || {} };
  };
}

module.exports = { UploadQueue, keyInvoke, contentTypeFor, TYPES };
