// Roblox's public preview pictures of assets (meshes, images). They need no key, so
// the 3D preview can show what a MeshPart looks like before an Open Cloud key is
// added (the mesh itself needs the key, see robloxAssets.cjs).
//
//   GET https://thumbnails.roblox.com/v1/assets?assetIds=1,2,3&size=420x420&format=Png
//   → {data: [{targetId, state: "Completed"|"Pending"|"Blocked"|..., imageUrl}]}
// The imageUrl is a CDN PNG with a transparent background. Requests made close
// together are sent as one call (up to 100 ids). Pictures are cached on disk as
// <cacheDir>/<assetId>.png (420 px) or <assetId>-700.png; Roblox may redraw them, so
// they are refreshed after 30 days. An image asset's picture is the image itself,
// scaled to fit the size with its proportions kept, so 700 px ones serve as textures.
const fs = require("node:fs");
const path = require("node:path");
const { AssetError, parseAssetId } = require("./robloxAssets.cjs");

const API = "https://thumbnails.roblox.com/v1/assets";
const BATCH = 100;
const GATHER_MS = 40;
const PENDING_RETRIES = 5;
const PENDING_DELAY_MS = 1500;
const MAX_PARALLEL = 16;
const TIMEOUT_MS = 20000;
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_AGE_MS = 30 * 24 * 3600 * 1000;
const HEADERS = { "user-agent": "RoMaker", accept: "application/json" };

const SIZES = [420, 700];

function createThumbFetcher({ cacheDir, fetch: fetchImpl = globalThis.fetch }) {
  if (!cacheDir) throw new TypeError("createThumbFetcher needs cacheDir");
  // Shared by every size: downloads from the CDN, at most MAX_PARALLEL at a time.
  let active = 0;
  const slots = [];

  const acquire = () => new Promise((resolve) => (active < MAX_PARALLEL ? (active++, resolve()) : slots.push(resolve)));
  const release = () => {
    const next = slots.shift();
    if (next) next();
    else active--;
  };

  async function request(url) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      return await fetchImpl(url, { headers: HEADERS, signal: ctrl.signal });
    } catch (error) {
      throw new AssetError("NETWORK", ctrl.signal.aborted ? "Roblox did not answer in time" : `Could not reach Roblox (${error?.cause?.code || error?.message || "offline"})`);
    } finally {
      clearTimeout(t);
    }
  }

  async function download(url) {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !/(^|\.)rbxcdn\.com$/i.test(parsed.hostname)) throw new AssetError("NETWORK", "Roblox sent an unexpected picture address");
    await acquire();
    try {
      const res = await request(url);
      if (!res.ok) throw new AssetError("NETWORK", `Roblox answered ${res.status} for the picture`, res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new AssetError("NETWORK", "The picture is too large");
      return buf;
    } finally {
      release();
    }
  }

  const fileFor = (id, size) => path.join(cacheDir, size === 420 ? `${id}.png` : `${id}-${size}.png`);

  async function save(file, buf) {
    try {
      await fs.promises.mkdir(cacheDir, { recursive: true });
      const tmp = `${file}.${process.pid}.${Date.now()}.part`;
      await fs.promises.writeFile(tmp, buf);
      await fs.promises.rename(tmp, file);
    } catch {}
  }

  function sized(size) {
    const inflight = new Map();
    const missing = new Set();
    // id → {resolve, reject, tries} waiting to be sent in the next call.
    let queued = new Map();
    let timer = null;

    function schedule() {
      if (!timer) timer = setTimeout(flush, GATHER_MS);
    }

    async function flush() {
      timer = null;
      const batch = queued;
      queued = new Map();
      const ids = [...batch.keys()];
      for (let i = 0; i < ids.length; i += BATCH) sendBatch(ids.slice(i, i + BATCH), batch);
    }

    async function sendBatch(ids, batch) {
      const failAll = (error) => {
        for (const id of ids) batch.get(id).reject(error);
      };
      let json;
      try {
        const res = await request(`${API}?assetIds=${ids.join(",")}&size=${size}x${size}&format=Png&isCircular=false`);
        if (res.status === 429) return failAll(new AssetError("NETWORK", "Roblox is limiting requests right now; try again in a minute", 429));
        if (!res.ok) return failAll(new AssetError("NETWORK", `Roblox answered ${res.status}`, res.status));
        json = await res.json();
      } catch (error) {
        return failAll(error instanceof AssetError ? error : new AssetError("NETWORK", "Could not read Roblox's answer"));
      }
      const byId = new Map((json?.data || []).map((d) => [String(d.targetId), d]));
      for (const id of ids) {
        const waiter = batch.get(id);
        const entry = byId.get(id);
        if (entry?.state === "Completed" && entry.imageUrl) {
          download(entry.imageUrl).then(
            (buf) => {
              save(fileFor(id, size), buf);
              waiter.resolve(buf);
            },
            (error) => waiter.reject(error),
          );
        } else if (entry?.state === "Pending" && waiter.tries < PENDING_RETRIES) {
          // Roblox is still drawing it: ask again shortly.
          setTimeout(() => {
            queued.set(id, { ...waiter, tries: waiter.tries + 1 });
            schedule();
          }, PENDING_DELAY_MS);
        } else if (entry?.state === "Pending") {
          waiter.reject(new AssetError("NETWORK", "Roblox has not drawn this preview yet"));
        } else {
          missing.add(id);
          waiter.reject(new AssetError("NOT_FOUND", `Roblox has no preview picture for asset ${id}${entry?.state ? ` (${entry.state})` : ""}`));
        }
      }
    }

    async function fetchThumb(id) {
      const file = fileFor(id, size);
      try {
        const stat = await fs.promises.stat(file);
        if (Date.now() - stat.mtimeMs < MAX_AGE_MS) return await fs.promises.readFile(file);
      } catch {}
      if (missing.has(id)) throw new AssetError("NOT_FOUND", `Roblox has no preview picture for asset ${id}`);
      if (inflight.has(id)) return inflight.get(id);
      const job = new Promise((resolve, reject) => {
        queued.set(id, { resolve, reject, tries: 0 });
        schedule();
      }).catch(async (error) => {
        // An old copy beats nothing when Roblox cannot be reached.
        if (error?.code === "NETWORK") {
          try {
            return await fs.promises.readFile(file);
          } catch {}
        }
        throw error;
      });
      inflight.set(id, job);
      job.then(
        () => inflight.delete(id),
        () => inflight.delete(id),
      );
      return job;
    }

    return fetchThumb;
  }

  const bySize = new Map(SIZES.map((size) => [size, sized(size)]));
  /** PNG bytes of the asset's preview picture, 420 or 700 px square at most (transparent background). */
  async function fetchThumb(assetId, size = 420) {
    const id = parseAssetId(assetId);
    if (!id) throw new AssetError("NOT_FOUND", "Not a Roblox asset id");
    return bySize.get(SIZES.includes(size) ? size : 420)(id);
  }

  return { fetchThumb };
}

module.exports = { createThumbFetcher };
