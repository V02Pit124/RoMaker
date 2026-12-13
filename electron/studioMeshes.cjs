// Meshes through Roblox Studio. An Open Cloud key only downloads its owner's assets,
// but Studio may load any mesh a game can show: RoMaker asks an open Studio to load
// the mesh (AssetService:CreateMeshPartAsync makes a MeshPart that is never added to
// the place and is destroyed right away), then reads the file from Studio's download
// cache (studioCache.cjs), recognised by the mesh size Studio reports. The file is
// copied into RoMaker's own asset cache, so each mesh goes through Studio only once.
//
// Errors carry a `code`: NO_STUDIO (no Studio open, or its MCP server is not set up),
// NOT_FOUND (not a mesh, or Studio may not load it), NETWORK.
//
// Requests wait in one queue and go to Studio in batches, one batch at a time. A batch
// takes urgent meshes (a model on screen) before background ones (the library being
// prepared), so a long preload never holds up what the user is looking at.
const fs = require("node:fs");
const path = require("node:path");
const { AssetError, parseAssetId } = require("./robloxAssets.cjs");
const { sameSize } = require("./meshInfo.cjs");

const BATCH = 16;
const GATHER_MS = 60;
const STUDIO_TTL_MS = 15000;
// How long after Studio answered its cache entries may still appear.
const SETTLE_MS = [0, 300, 900, 2000];
// A mesh Studio already had in memory loads in a few milliseconds and writes nothing
// new to its cache; one that took longer was read from disk or downloaded.
const MEMORY_HIT_MS = 40;

function luauFor(ids) {
  return `local AS = game:GetService("AssetService")
local HS = game:GetService("HttpService")
local ids = {${ids.map((id) => `"${id}"`).join(", ")}}
local out, left = {}, #ids
for i, id in ids do
  task.spawn(function()
    local t0 = os.clock()
    local ok, mp = pcall(function() return AS:CreateMeshPartAsync(Content.fromAssetId(tonumber(id))) end)
    if ok then
      local s = mp.MeshSize
      out[i] = { id = id, ok = true, size = { s.X, s.Y, s.Z }, ms = math.floor((os.clock() - t0) * 1000) }
      mp:Destroy()
    else
      out[i] = { id = id, ok = false, err = tostring(mp) }
    end
    left -= 1
  end)
end
local t = os.clock()
while left > 0 and os.clock() - t < 40 do task.wait(0.05) end
for i, id in ids do
  if not out[i] then out[i] = { id = id, ok = false, err = "Studio took too long" } end
end
return HS:JSONEncode(out)`;
}

function parseResults(text) {
  const s = String(text || "");
  const a = s.indexOf("[");
  const b = s.lastIndexOf("]");
  if (a < 0 || b < a) throw new AssetError("NETWORK", `Studio answered unexpectedly: ${s.slice(0, 160)}`);
  return JSON.parse(s.slice(a, b + 1));
}

/**
 * @param {{studio: {studios(): Promise<any[]>, call(tool, args, timeoutMs): Promise<{text: string}>},
 *   cache: ReturnType<import("./studioCache.cjs").createStudioCache>, saveDir: string}} options
 */
function createStudioMeshSource({ studio, cache, saveDir }) {
  const queued = new Map(); // id → {resolve, reject, urgent}
  let timer = null;
  let busy = false;
  let picked = null; // {id, at}
  let warmed = false;

  async function studioId() {
    if (picked && Date.now() - picked.at < STUDIO_TTL_MS) return picked.id;
    if (!cache.available()) throw new AssetError("NO_STUDIO", "Roblox Studio is not installed for this Windows user");
    let list;
    try {
      list = await studio.studios();
    } catch (e) {
      throw new AssetError("NO_STUDIO", `Roblox Studio cannot be reached (${String(e?.message || e).slice(0, 120)})`);
    }
    const s = list.find((x) => /edit/i.test(String(x.mode))) || list[0];
    if (!s?.id) throw new AssetError("NO_STUDIO", "Open Roblox Studio to load the real meshes");
    picked = { id: s.id, at: Date.now() };
    return s.id;
  }

  /** Whether a Studio is open to load meshes through (checked at most every 15 s). */
  async function ready() {
    try {
      await studioId();
    } catch {
      return false;
    }
    // Index Studio's cache in the background now, so the first model opens quickly.
    if (!warmed) {
      warmed = true;
      cache.warm?.();
    }
    return true;
  }

  function save(id, body) {
    try {
      fs.mkdirSync(saveDir, { recursive: true });
      const file = path.join(saveDir, id);
      const tmp = `${file}.${process.pid}.${Date.now()}.part`;
      fs.writeFileSync(tmp, body);
      fs.renameSync(tmp, file);
    } catch {}
  }

  async function runBatch(batch) {
    const ids = [...batch.keys()];
    let results;
    const started = Date.now();
    try {
      const sid = await studioId();
      const res = await studio.call("execute_luau", { studio_id: sid, datamodel_type: "Edit", code: luauFor(ids) }, 90000);
      results = parseResults(res.text);
    } catch (e) {
      picked = null;
      const error = e instanceof AssetError ? e : new AssetError("NO_STUDIO", `Studio could not load the meshes (${String(e?.message || e).slice(0, 160)})`);
      for (const w of batch.values()) w.reject(error);
      // Without a Studio every mesh still waiting would fail the same way, one call each.
      if (error.code === "NO_STUDIO") {
        for (const w of queued.values()) w.reject(error);
        queued.clear();
      }
      return;
    }
    const pending = new Map();
    for (const r of results) {
      const w = batch.get(String(r.id));
      if (!w) continue;
      if (r.ok && Array.isArray(r.size)) pending.set(String(r.id), { ...w, size: r.size, fresh: !(Number(r.ms) < MEMORY_HIT_MS) });
      else
        w.reject(
          new AssetError(
            "NOT_FOUND",
            `Studio could not load mesh ${r.id}: ${String(r.err || "unknown error")
              .replace(/^.*?:\s*/, "")
              .slice(0, 160)}`,
          ),
        );
    }
    for (const [id, w] of batch) if (!results.some((r) => String(r.id) === id)) w.reject(new AssetError("NETWORK", `Studio did not answer for mesh ${id}`));

    // The files Studio just wrote (or touched), matched by size. Two meshes of the
    // same size are handed out in the order Studio loaded them.
    const used = new Set();
    const waitingFresh = () => [...pending.values()].some((w) => w.fresh);
    for (const wait of SETTLE_MS) {
      if (!waitingFresh()) break;
      if (wait) await new Promise((r) => setTimeout(r, wait));
      let recent;
      try {
        recent = await cache.meshesSince(started - 250);
      } catch {
        break;
      }
      for (const [id, w] of pending) {
        const hit = recent.find((m) => !used.has(m.key) && sameSize(m.size, w.size));
        if (!hit) continue;
        used.add(hit.key);
        pending.delete(id);
        save(id, hit.body);
        w.resolve(hit.body);
      }
    }
    // Loaded earlier in this Studio session: look through everything cached.
    for (const [id, w] of pending) {
      try {
        const hits = await cache.meshesWithSize(w.size);
        const hit = hits.find((m) => !used.has(m.key)) || hits[0];
        if (!hit) throw new AssetError("NOT_FOUND", `Studio loaded mesh ${id}, but its file is not in Studio's cache`);
        save(id, hit.body);
        w.resolve(hit.body);
      } catch (e) {
        w.reject(e instanceof AssetError ? e : new AssetError("NETWORK", `Studio's cache could not be read (${e?.message || e})`));
      }
    }
  }

  // The next batch: urgent meshes first, then background ones, in the order asked.
  function takeBatch() {
    const ids = [...queued.keys()];
    const order = [...ids.filter((id) => queued.get(id).urgent), ...ids.filter((id) => !queued.get(id).urgent)].slice(0, BATCH);
    const batch = new Map(order.map((id) => [id, queued.get(id)]));
    for (const id of order) queued.delete(id);
    return batch;
  }

  function schedule() {
    if (!timer && !busy && queued.size) timer = setTimeout(flush, GATHER_MS);
  }

  // One batch at a time: Studio loads the meshes of a batch in parallel, and files
  // are matched to meshes by size among what Studio wrote meanwhile.
  async function flush() {
    timer = null;
    if (busy || !queued.size) return;
    busy = true;
    const batch = takeBatch();
    try {
      await runBatch(batch);
    } catch (e) {
      const error = e instanceof AssetError ? e : new AssetError("NETWORK", String(e?.message || e));
      for (const w of batch.values()) w.reject(error);
    } finally {
      busy = false;
      schedule();
    }
  }

  const inflight = new Map();
  /**
   * Mesh file bytes for an asset id, loaded through Studio.
   * @param {{background?: boolean}} [options]  background: only after every urgent mesh
   */
  function fetchMesh(assetId, { background = false } = {}) {
    const id = parseAssetId(assetId);
    if (!id) return Promise.reject(new AssetError("NOT_FOUND", "Not a Roblox asset id"));
    if (inflight.has(id)) {
      // Asked for again by something on screen: move it up the queue.
      if (!background && queued.has(id)) queued.get(id).urgent = true;
      return inflight.get(id);
    }
    const job = new Promise((resolve, reject) => {
      queued.set(id, { resolve, reject, urgent: !background });
      schedule();
    });
    inflight.set(id, job);
    job.then(
      () => inflight.delete(id),
      () => inflight.delete(id),
    );
    return job;
  }

  /** How many meshes wait for Studio: {urgent, background, busy}. */
  function pending() {
    let urgent = 0;
    for (const w of queued.values()) if (w.urgent) urgent++;
    return { urgent, background: queued.size - urgent, busy };
  }

  return { fetchMesh, ready, pending };
}

module.exports = { createStudioMeshSource };
