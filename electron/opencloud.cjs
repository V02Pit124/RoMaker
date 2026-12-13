// Roblox web APIs. Open Cloud calls use the owner's API key (x-api-key), read from
// encrypted settings in the main process only. Public game stats need no key.
const fs = require("node:fs");
const path = require("node:path");

const OC = "https://apis.roblox.com";

async function json(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text };
  }
}

function explain(status, body) {
  const msg = body?.message || body?.errors?.[0]?.message || body?.raw || "";
  if (status === 401) return "The Open Cloud key was rejected. Check that it was copied whole and has not expired.";
  if (status === 403) return `The key is not allowed to do this. In Creator Hub, give it the needed permission for this experience. ${msg}`.trim();
  if (status === 404) return "Roblox could not find that experience or place. Check the IDs.";
  if (status === 429) return "Roblox is rate-limiting requests. Try again in a minute.";
  return `Roblox answered ${status}${msg ? `: ${msg}` : ""}`;
}

class OpenCloud {
  constructor({ getKey }) {
    this.getKey = getKey;
  }

  key() {
    const k = this.getKey();
    if (!k) {
      const e = new Error("Add a Roblox Open Cloud API key in Settings first.");
      e.code = "NO_KEY";
      throw e;
    }
    return k;
  }

  async request(method, url, { body, headers = {} } = {}) {
    const res = await fetch(url.startsWith("http") ? url : OC + url, {
      method,
      headers: { "x-api-key": this.key(), ...headers },
      body,
    });
    const data = await json(res);
    if (!res.ok) {
      const e = new Error(explain(res.status, data));
      e.status = res.status;
      throw e;
    }
    return data;
  }

  // Checks the key against an experience the owner names.
  async universe(universeId) {
    return this.request("GET", `/cloud/v2/universes/${encodeURIComponent(universeId)}`);
  }

  async place(universeId, placeId) {
    return this.request("GET", `/cloud/v2/universes/${encodeURIComponent(universeId)}/places/${encodeURIComponent(placeId)}`);
  }

  // Uploads a place file as a new version. versionType: "Saved" or "Published".
  async publish({ universeId, placeId, file, versionType = "Published" }) {
    const ext = path.extname(file).toLowerCase();
    if (![".rbxl", ".rbxlx"].includes(ext)) throw new Error("Publishing needs a place file (.rbxl or .rbxlx).");
    const body = fs.readFileSync(file);
    const data = await this.request(
      "POST",
      `/universes/v1/${encodeURIComponent(universeId)}/places/${encodeURIComponent(placeId)}/versions?versionType=${versionType}`,
      { body, headers: { "Content-Type": ext === ".rbxlx" ? "application/xml" : "application/octet-stream" } },
    );
    return { versionNumber: data.versionNumber ?? null };
  }
}

// Public numbers for one experience, no key needed.
async function publicStats(universeId) {
  const id = encodeURIComponent(universeId);
  const [games, votes] = await Promise.all([
    fetch(`https://games.roblox.com/v1/games?universeIds=${id}`).then(json),
    fetch(`https://games.roblox.com/v1/games/votes?universeIds=${id}`).then(json).catch(() => ({})),
  ]);
  const g = games?.data?.[0];
  if (!g) throw new Error("Roblox has no public experience with that Universe ID.");
  const v = votes?.data?.[0] || {};
  return {
    name: g.name,
    playing: g.playing ?? 0,
    visits: g.visits ?? 0,
    favorites: g.favoritedCount ?? 0,
    upVotes: v.upVotes ?? null,
    downVotes: v.downVotes ?? null,
    maxPlayers: g.maxPlayers ?? null,
    updated: g.updated ?? null,
    rootPlaceId: g.rootPlaceId ?? null,
  };
}

async function universeForPlace(placeId) {
  const data = await fetch(`https://apis.roblox.com/universes/v1/places/${encodeURIComponent(placeId)}/universe`).then(json);
  if (!data?.universeId) throw new Error("Roblox has no experience for that Place ID.");
  return String(data.universeId);
}

async function gameIcon(universeId) {
  const data = await fetch(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${encodeURIComponent(universeId)}&size=256x256&format=Png&isCircular=false`).then(json);
  return data?.data?.[0]?.imageUrl || null;
}

module.exports = { OpenCloud, publicStats, universeForPlace, gameIcon };
