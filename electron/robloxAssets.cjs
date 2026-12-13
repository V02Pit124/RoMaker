// Downloads Roblox assets (meshes, textures) through Open Cloud, for the 3D preview.
//
// Endpoint (Open Cloud Assets reference, "Asset Delivery"):
//   GET https://apis.roblox.com/asset-delivery-api/v1/assetId/{assetId}
//   header  x-api-key: <key>        scope: legacy-asset:manage
// It answers with JSON whose `location` is a temporary CDN URL of the content, which
// is then downloaded without the key (it may be gzipped). Downloads are cached on
// disk as <cacheDir>/<assetId> and reused forever (asset ids never change content).
//
// Errors carry a `code` (NO_KEY, FORBIDDEN = key refused, lacking the permission, or
// not allowed to read this asset: a key only reads its owner's assets, NOT_FOUND,
// NETWORK) and a plain message. The key is never logged or put in a message.
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const ENDPOINT = "https://apis.roblox.com/asset-delivery-api/v1/assetId/";
const MAX_PARALLEL = 6;
const TIMEOUT_MS = 30000;
const MAX_BYTES = 64 * 1024 * 1024;

// `message` is plain text; the IPC handler sends `${code}: ${message}` to the window.
class AssetError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = "AssetError";
    this.code = code;
    if (status) this.status = status;
  }
}

/** 123, "123", "rbxassetid://123", "http://www.roblox.com/asset/?id=123" → "123"; else null. */
function parseAssetId(value) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return String(value);
  const s = String(value ?? "").trim();
  const m = s.match(/^(\d+)$/) || s.match(/^rbxassetid:\/\/(\d+)/i) || s.match(/[?&]id=(\d+)/i) || s.match(/\/asset(?:Id)?\/(\d+)/i);
  const id = m ? m[1].replace(/^0+(?=\d)/, "") : null;
  return id && id !== "0" ? id : null;
}

function gunzipIfNeeded(buf) {
  if (buf.length > 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
    try {
      return zlib.gunzipSync(buf);
    } catch {}
  }
  return buf;
}

function errorFromStatus(status, detail) {
  const extra = detail ? ` (${detail})` : "";
  if (status === 401) return new AssetError("FORBIDDEN", `Roblox refused the API key: it is invalid, expired, or not allowed from this IP${extra}`, status);
  if (status === 403) return new AssetError("FORBIDDEN", `The API key may not download this asset; it needs the legacy-asset:manage permission${extra}`, status);
  if (status === 404 || status === 410) return new AssetError("NOT_FOUND", `Roblox has no such asset${extra}`, status);
  if (status === 429) return new AssetError("NETWORK", "Roblox is limiting requests right now; try again in a minute", status);
  return new AssetError("NETWORK", `Roblox answered ${status}${extra}`, status);
}

// The first error message in an Open Cloud / legacy JSON error body.
function errorDetail(json) {
  if (!json || typeof json !== "object") return "";
  const e = Array.isArray(json.errors) ? json.errors[0] : json;
  const msg = e?.message || e?.Message || json.error || "";
  return typeof msg === "string" ? msg.slice(0, 200) : "";
}

async function readBody(res) {
  const len = Number(res.headers.get("content-length") || 0);
  if (len > MAX_BYTES) throw new AssetError("NETWORK", "The asset is too large");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new AssetError("NETWORK", "The asset is too large");
  return buf;
}

/**
 * @param {{getApiKey: () => (string|null|undefined|Promise<string|null|undefined>),
 *   cacheDir: string, fetch?: typeof fetch}} options
 * @returns {{fetchAsset(assetId: string|number): Promise<Buffer>, cachePath(assetId): string|null}}
 */
function createAssetFetcher({ getApiKey, cacheDir, fetch: fetchImpl = globalThis.fetch }) {
  if (typeof getApiKey !== "function") throw new TypeError("createAssetFetcher needs getApiKey()");
  if (!cacheDir) throw new TypeError("createAssetFetcher needs cacheDir");
  const inflight = new Map();
  const missing = new Set();
  let active = 0;
  const waiting = [];

  const acquire = () =>
    new Promise((resolve) => {
      if (active < MAX_PARALLEL) {
        active++;
        resolve();
      } else waiting.push(resolve);
    });
  const release = () => {
    const next = waiting.shift();
    if (next) next();
    else active--;
  };

  async function request(url, init) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      return await fetchImpl(url, { ...init, signal: ctrl.signal });
    } catch (error) {
      throw new AssetError("NETWORK", ctrl.signal.aborted ? "Roblox did not answer in time" : `Could not reach Roblox (${error?.cause?.code || error?.message || "offline"})`);
    } finally {
      clearTimeout(timer);
    }
  }

  // Follow a redirect or `location` to the CDN, never sending the key there.
  async function download(location) {
    let url = location;
    for (let hops = 0; hops < 5; hops++) {
      const res = await request(url, { redirect: "manual" });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        url = new URL(res.headers.get("location"), url).toString();
        continue;
      }
      if (!res.ok) throw errorFromStatus(res.status, "while downloading the content");
      return gunzipIfNeeded(await readBody(res));
    }
    throw new AssetError("NETWORK", "Too many redirects");
  }

  async function fromRoblox(id) {
    const key = String((await getApiKey()) || "").trim();
    if (!key) throw new AssetError("NO_KEY", "Add a Roblox Open Cloud API key in Settings to load assets from Roblox");
    await acquire();
    try {
      const res = await request(ENDPOINT + id, { headers: { "x-api-key": key, accept: "application/json" }, redirect: "manual" });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        return await download(new URL(res.headers.get("location"), ENDPOINT).toString());
      }
      const type = res.headers.get("content-type") || "";
      if (!res.ok) {
        let detail = "";
        if (type.includes("json")) detail = errorDetail(await res.json().catch(() => null));
        throw errorFromStatus(res.status, detail);
      }
      if (!type.includes("json")) return gunzipIfNeeded(await readBody(res));
      const json = await res.json().catch(() => null);
      if (json && typeof json.location === "string" && json.location) return await download(json.location);
      // Errors can come back as HTTP 200 with a code in the body: 409 when the key's
      // account may not read the asset (the key only reads its owner's assets).
      const e0 = Array.isArray(json?.errors) ? json.errors[0] : json;
      const bodyCode = Number(e0?.code ?? e0?.statusCode ?? json?.statusCode);
      if (bodyCode === 409 || bodyCode === 403) throw new AssetError("FORBIDDEN", "The Open Cloud key may only download assets its own account owns", bodyCode);
      if (bodyCode === 404) throw new AssetError("NOT_FOUND", `Roblox has no asset ${id}`, 404);
      const detail = errorDetail(json);
      if (/not.?found|does not exist|archived|deleted/i.test(detail)) throw new AssetError("NOT_FOUND", detail);
      if (/auth|permission|denied|forbidden|not allowed/i.test(detail)) throw new AssetError("FORBIDDEN", detail);
      throw new AssetError("NETWORK", detail || "Roblox sent no download location");
    } finally {
      release();
    }
  }

  function cachePath(assetId) {
    const id = parseAssetId(assetId);
    return id ? path.join(cacheDir, id) : null;
  }

  async function fetchAsset(assetId) {
    const id = parseAssetId(assetId);
    if (!id) throw new AssetError("NOT_FOUND", "Not a Roblox asset id");
    const file = path.join(cacheDir, id);
    try {
      return await fs.promises.readFile(file);
    } catch {}
    if (missing.has(id)) throw new AssetError("NOT_FOUND", `Roblox has no asset ${id}`);
    if (inflight.has(id)) return inflight.get(id);
    const job = (async () => {
      try {
        const buf = await fromRoblox(id);
        try {
          await fs.promises.mkdir(cacheDir, { recursive: true });
          const tmp = `${file}.${process.pid}.${Date.now()}.part`;
          await fs.promises.writeFile(tmp, buf);
          await fs.promises.rename(tmp, file);
        } catch {}
        return buf;
      } catch (error) {
        if (error?.code === "NOT_FOUND") missing.add(id);
        if (error instanceof AssetError) throw error;
        throw new AssetError("NETWORK", "Could not download the asset");
      } finally {
        inflight.delete(id);
      }
    })();
    inflight.set(id, job);
    return job;
  }

  return { fetchAsset, cachePath };
}

module.exports = { createAssetFetcher, parseAssetId, AssetError, ENDPOINT };
