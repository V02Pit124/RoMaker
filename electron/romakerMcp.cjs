// RoMaker's own MCP server ("romaker") for the Chat. Two tools the 2026-12-03 job was missing:
// - compare_with_reference: the Studio viewport (or a given picture) next to the owner's reference in one image, so the
//   agent and the Critic judge the look, not just "it works". That job never looked at a reference again while building.
// - upload_assets: many files in one call (that job made 768 single open_cloud_invoke calls). It goes through Studio's
//   own open_cloud_invoke, so no key leaves RoMaker's settings.
// Claude starts it per build chat: Electron as node (ELECTRON_RUN_AS_NODE=1), env ROMAKER_GAME_DIR / ROMAKER_DATA_DIR.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");
const SNAP = require("./snapshots.cjs");
const BOT = require("./playtestBot.cjs");
const AS = require("./assetSearch.cjs");
const LI = require("./libraryInsert.cjs");

const HEIGHT = 720;
const MAX_SIDE_WIDTH = 1600;
const BAND = 44;
const GAP = 8;
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const TYPES = {
  Model: [".glb", ".gltf", ".fbx", ".obj", ".rbxm", ".rbxmx"],
  Decal: [".png", ".jpg", ".jpeg", ".bmp", ".tga"],
  Audio: [".wav", ".mp3", ".ogg", ".flac"],
};

const xml = (s) => String(s).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]);

/** The reference (left) and the current picture (right) at the same height, under a REFERENCE | NOW band. JPEG. */
async function sideBySide(refBuf, nowBuf, { height = HEIGHT, label = "" } = {}) {
  const fit = (buf) => sharp(buf).resize({ width: MAX_SIDE_WIDTH, height, fit: "inside" }).flatten({ background: "#16181d" }).toBuffer({ resolveWithObject: true });
  const [a, b] = await Promise.all([fit(refBuf), fit(nowBuf)]);
  const width = a.info.width + GAP + b.info.width;
  const top = (img) => BAND + Math.round((height - img.info.height) / 2);
  const caption = (x, text, color) => `<text x="${x}" y="30" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="${color}">${xml(text)}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${BAND}">${caption(14, "REFERENCE", "#9fd3ff")}${caption(a.info.width + GAP + 14, label ? `NOW · ${label}` : "NOW", "#ffd479")}</svg>`;
  return sharp({ create: { width, height: height + BAND, channels: 3, background: "#16181d" } })
    .composite([
      { input: a.data, left: 0, top: top(a) },
      { input: b.data, left: a.info.width + GAP, top: top(b) },
      { input: Buffer.from(svg), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82 })
    .toBuffer();
}

function listImages(dir, depth = 4, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && depth > 0) listImages(p, depth - 1, out);
    else if (e.isFile() && IMAGE_EXT.has(path.extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}

/** A reference picture: a full path, a path inside the game's references (or game) folder, or a bare file name found there. */
function resolveReference(ref, gameDir) {
  const r = String(ref || "").trim();
  if (!r) throw new Error("Give the reference picture: a full path, or a file name inside the game's references folder.");
  if (path.isAbsolute(r)) {
    if (fs.existsSync(r)) return r;
    throw new Error(`There is no file at ${r}.`);
  }
  const refs = gameDir ? path.join(gameDir, "references") : null;
  for (const base of [refs, gameDir].filter(Boolean)) {
    const p = path.join(base, r);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      // Windows matches names in any case; return the file's own spelling.
      const hit = listImages(path.dirname(p), 0).find((x) => path.basename(x).toLowerCase() === path.basename(p).toLowerCase());
      return hit || p;
    }
  }
  if (!refs) throw new Error(`No reference "${r}": this chat has no game folder, so give the picture's full path.`);
  const all = listImages(refs);
  const want = path.basename(r).toLowerCase();
  const hit = all.find((p) => path.basename(p).toLowerCase() === want);
  if (hit) return hit;
  const names = all.slice(0, 40).map((p) => path.relative(refs, p).split(path.sep).join("/"));
  throw new Error(`No reference "${r}" in ${refs}. ${names.length ? `Pictures there: ${names.join(", ")}` : "That folder has no pictures."}`);
}

function assetTypeFor(file) {
  const ext = path.extname(String(file)).toLowerCase();
  for (const [type, exts] of Object.entries(TYPES)) if (exts.includes(ext)) return type;
  throw new Error(`Roblox Open Cloud does not take ${ext || "files without an extension"} here (models: ${TYPES.Model.join(" ")}, images: ${TYPES.Decal.join(" ")}, audio: ${TYPES.Audio.join(" ")}).`);
}

/** Studio's open_cloud_invoke answers "METHOD url -> 200 OK\n\n{json}". */
function parseInvoke(res) {
  if (res?.json && typeof res.json === "object") return res.json;
  const text = String(res?.text ?? res ?? "");
  const status = Number((text.match(/->\s*(\d{3})/) || [])[1]) || 200;
  const at = text.indexOf("{");
  let body = null;
  try {
    body = at >= 0 ? JSON.parse(text.slice(at)) : null;
  } catch {}
  if (status >= 400 || !body) throw new Error(text.trim().slice(0, 400) || "Roblox gave no answer.");
  return body;
}

/**
 * Uploads every file (concurrency at a time) and waits for each operation; one result per file, in order.
 * onResult(result) runs as each file finishes, so a batch cut short still records the assets it already made.
 */
async function uploadAll({ files, invoke, creator, description = "", concurrency = 4, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = Date.now, timeoutMs = 180000, onResult = null }) {
  const results = new Array(files.length);
  let next = 0;
  const one = async (f) => {
    const name = String(f.name || path.basename(f.path, path.extname(f.path))).slice(0, 50);
    const out = { name, path: f.path, type: null, assetId: null, error: null };
    try {
      // A type chosen up front (Animation for a KeyframeSequence .rbxm, Image for a texture) wins over the extension.
      out.type = f.type || assetTypeFor(f.path);
      const body = JSON.stringify({ request: { assetType: out.type, displayName: name, description: String(description || "").slice(0, 1000), creationContext: { creator } } });
      let op = parseInvoke(await invoke({ method: "POST", endpoint: "/assets/v1/assets", body, files: [{ name: "fileContent", path: f.path }], scopes: ["asset:read", "asset:write"] }));
      const id = op.operationId || String(op.path || "").split("/").pop();
      if (!op.done && !id) throw new Error(`Roblox answered with no operation id: ${JSON.stringify(op).slice(0, 300)}`);
      const start = now();
      let wait = 1000;
      while (!op.done) {
        if (now() - start > timeoutMs) throw new Error(`Roblox did not finish processing it in ${Math.round(timeoutMs / 1000)} s (operation ${id}).`);
        await sleep(wait);
        wait = Math.min(5000, wait + 1000);
        op = parseInvoke(await invoke({ method: "GET", endpoint: `/assets/v1/operations/${id}`, scopes: ["asset:read"] }));
      }
      if (op.error) throw new Error(op.error.message || JSON.stringify(op.error));
      out.assetId = op.response?.assetId != null ? String(op.response.assetId) : null;
      if (!out.assetId) throw new Error("Roblox finished without an asset id.");
    } catch (e) {
      out.error = e?.message || String(e);
    }
    return out;
  };
  const worker = async () => {
    while (next < files.length) {
      const i = next++;
      results[i] = await one(files[i]);
      try {
        onResult?.(results[i]);
      } catch {}
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, worker));
  return results;
}

/** Adds one finished upload to the manifest (read, add, write at once, so nothing already there is lost). */
function recordUpload(manifest, r, at = new Date().toISOString()) {
  if (!r?.assetId) return;
  let saved = [];
  try {
    saved = JSON.parse(fs.readFileSync(manifest, "utf8"));
    if (!Array.isArray(saved)) saved = [];
  } catch {}
  saved.push({ at, name: r.name, type: r.type, path: r.path, assetId: r.assetId });
  fs.mkdirSync(path.dirname(manifest), { recursive: true });
  fs.writeFileSync(manifest, JSON.stringify(saved, null, 1));
}

const pad = (n) => String(n).padStart(2, "0");
const stamp = (d = new Date()) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const slug = (s) =>
  String(s || "compare")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "compare";

const TOOLS = [
  {
    name: "compare_with_reference",
    description:
      "Puts the owner's reference picture (left) next to what the game looks like now (right) in one image, saves it in the game's shots/compare folder and returns it. Without `screenshot` it takes the Roblox Studio viewport itself, so first frame the camera like the reference. Then give the saved path to the team-critic subagent for a score out of 10; under 8, fix the differences and compare again. Show the pair in your reply.",
    inputSchema: {
      type: "object",
      properties: {
        reference: { type: "string", description: "The reference picture: a full path, or a file name / relative path inside the game's references folder (e.g. ref6_20.png)." },
        label: { type: "string", description: "What this shows, e.g. 'Lobby pens'. Used in the caption and the file name." },
        screenshot: { type: "string", description: "Optional: a picture to compare instead of the Studio viewport (a Blender render, a saved screenshot)." },
        studio_id: { type: "string", description: "Optional: which Studio to capture when several are open (from list_roblox_studios)." },
      },
      required: ["reference"],
    },
  },
  {
    name: "upload_assets",
    description:
      "Uploads many files to Roblox in one call through Studio's Open Cloud access and waits until each is processed: models (.glb .gltf .fbx .obj .rbxm), images as decals (.png .jpg) and audio (.wav .mp3 .ogg). Returns name → asset id (or the error) and appends the ids to the game's upload/uploaded.json. Use this instead of open_cloud_invoke file by file.",
    inputSchema: {
      type: "object",
      properties: {
        files: { type: "array", items: { type: "object", properties: { path: { type: "string" }, name: { type: "string" } }, required: ["path"] }, description: "Files to upload; name is the asset's display name (default: the file name)." },
        description: { type: "string" },
        creator: { type: "object", properties: { userId: { type: "string" }, groupId: { type: "string" } }, description: "Optional: the owner of the new assets. Default: the user signed in to Studio." },
        studio_id: { type: "string", description: "Optional: which Studio to use when several are open." },
      },
      required: ["files"],
    },
  },
  {
    name: "queue_uploads",
    description:
      "Puts files in RoMaker's upload queue instead of uploading now: use it when upload_assets cannot run (no Studio, a long night job) or the owner asked to upload later. The owner uploads them with one click on the Publish page, or RoMaker does it at start once the Open Cloud key works; the ids then appear in the game's upload/uploaded.json. type: Model, Decal, Image (textures for TextureID/ColorMap), Audio or Animation (a KeyframeSequence saved as .rbxm/.rbxmx); default from the extension.",
    inputSchema: {
      type: "object",
      properties: {
        files: { type: "array", items: { type: "object", properties: { path: { type: "string" }, name: { type: "string" }, type: { type: "string", enum: ["Model", "Decal", "Image", "Audio", "Animation"] } }, required: ["path"] } },
      },
      required: ["files"],
    },
  },
  {
    name: "snapshot_place",
    description:
      "Saves the open Studio place's main containers (Workspace, ReplicatedStorage, ServerScriptService, ServerStorage, StarterGui, StarterPlayer, Lighting) to .rbxm files in the game's snapshots folder, so restore_snapshot can bring them back. Call it before deleting or rebuilding big parts and before a long job. It does not save or publish the place.",
    inputSchema: {
      type: "object",
      properties: {
        label: { type: "string", description: "What comes next, e.g. 'before lobby rebuild'." },
        containers: { type: "array", items: { type: "string" }, description: "Optional: only these containers." },
        studio_id: { type: "string", description: "Optional: which Studio when several are open." },
      },
      required: ["label"],
    },
  },
  {
    name: "restore_snapshot",
    description:
      "Puts a snapshot's containers back into the open Studio place, replacing what is there now (Terrain and Camera stay). It first takes a 'before restore' snapshot, so a restore can be undone too. It deletes Studio content: ask the owner and wait for their yes before you call it.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "The snapshot's folder name from list_snapshots." },
        containers: { type: "array", items: { type: "string" }, description: "Optional: only these containers." },
        studio_id: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "run_playtest_bot",
    description:
      "Plays the game's core loop with its test bot (games/<id>/test/bot.luau) in Studio Play: starts Play, waits for the client, runs the bot on the server, takes a screenshot, reads the console, stops Play and records the run on the Playtests page. Returns each step ✓/✗ and PASS or FAIL. Run it after every change to scripts or the world, and never report work as done without a PASS after your last change.",
    inputSchema: {
      type: "object",
      properties: {
        seconds_to_load: { type: "number", description: "How long to wait for the client to load (default 60)." },
        studio_id: { type: "string" },
      },
    },
  },
  {
    name: "list_snapshots",
    description: "Lists the game's snapshots, newest first: id, label, time and sizes.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "find_asset",
    description:
      "Searches the owner's model library (~2,000 models: trees, palms, rocks, fences, props, animals, cars, food…) by what the object is, in Czech or English ('palma', 'pine tree', 'fence'). Returns the best matches with their ids and ONE numbered picture of them, so pick by looking. Call it for every object before you build it; a library model always beats one built from Parts. Models marked 'agent's own block build' are old blocky builds: avoid them.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the object is, e.g. 'palm tree', 'kámen', 'wooden fence'." },
        limit: { type: "number", description: "How many matches (default 8, max 16)." },
      },
      required: ["query"],
    },
  },
  {
    name: "find_references",
    description:
      "Searches the owner's reference picture library (library/ref-images: every picture sent in any chat, game references, the stud-animal pack…) by words and tags ('cow stud', 'shop ui', 'lobby'). Returns ids, tags, notes and full paths plus ONE numbered picture of the matches. Call it before you design or build anything the owner may have shown before, and compare your work with what it finds. Read a path with Read to see a picture full size; compare_with_reference takes the full path.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Free words: what the picture shows, e.g. 'stud cow', 'shop menu', 'night lobby'." },
        tags: { type: "array", items: { type: "string" }, description: "Optional tags every result must carry." },
        this_game: { type: "boolean", description: "Only this game's pictures plus general ones." },
        limit: { type: "number", description: "How many (default 12, max 24)." },
      },
    },
  },
  {
    name: "save_reference",
    description:
      "Keeps a picture in the owner's reference library for every later chat and game, or re-tags one already there. Give file (a full path: a screenshot, a render, a picture you made) to add it, or id (from find_references or RoMaker's note) to change its tags/note. Tag what it shows and why it matters ('stud', 'cow', 'good outline', 'owner liked'); notes are one line ('owner: eyes too big here'). Never deletes: hidden: true only hides a picture from searches.",
    inputSchema: {
      type: "object",
      properties: {
        file: { type: "string", description: "Full path of a picture to add." },
        id: { type: "string", description: "Id of a picture already in the library." },
        tags: { type: "array", items: { type: "string" } },
        note: { type: "string" },
        hidden: { type: "boolean" },
      },
    },
  },
  {
    name: "list_ui_kits",
    description:
      "The UI kits in RoMaker's library (library/ui-kits): ready shops, HUDs, menus, settings, reward reveals, admin panel, building menu… each tested in Studio on PC and phone. Gives each kit's name to use, what it contains, its verdict and the fixes found in testing. Use it when the owner says 'použij <kit>' / 'use <kit>' or wants a UI of that kind; read library/ui-kits/<kit>/analysis.md for the details (tree, animations, scripts, what to change).",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Optional word to filter by (shop, hud, settings, reward, admin…)." } } },
  },
  {
    name: "install_ui_kit",
    description:
      "Installs a UI kit from the library into the open Studio (Edit mode): every part goes to its service (StarterGui, ReplicatedStorage, ServerScriptService, StarterPlayerScripts, Workspace…), tagged RoMakerKit=<kit> so uninstall_ui_kit removes exactly it. The kit's own fixes are applied (Building UI gets RoMaker's validated server script, HD Admin AutoUpdate off). Optional tailoring: texts {old: new} (names, prices, titles), colors {'#RRGGBB': '#RRGGBB'}, renames {oldName: newName}. Take snapshot_place first in a game that matters. Credit the author as the kit's manifest says; never re-upload or sell a kit.",
    inputSchema: {
      type: "object",
      properties: {
        kit: { type: "string", description: "The kit's name from list_ui_kits, e.g. limited-store." },
        texts: { type: "object", additionalProperties: { type: "string" }, description: "Text to replace in the kit's labels and StringValues, e.g. {'45 ROBUX': '99 ROBUX'}." },
        colors: { type: "object", additionalProperties: { type: "string" }, description: "Colours to swap, e.g. {'#FF0000': '#00AAFF'} (matches within 6/255)." },
        renames: { type: "object", additionalProperties: { type: "string" }, description: "Instances to rename, e.g. {'Put the name of the model here': 'Barrel'}." },
        replace: { type: "boolean", description: "Remove an earlier install of the same kit first (default true)." },
        studio_id: { type: "string" },
      },
      required: ["kit"],
    },
  },
  {
    name: "uninstall_ui_kit",
    description: "Removes an installed UI kit from the open Studio: only the instances tagged RoMakerKit=<kit> by install_ui_kit.",
    inputSchema: { type: "object", properties: { kit: { type: "string" }, studio_id: { type: "string" } }, required: ["kit"] },
  },
  {
    name: "list_packs",
    description:
      "Every downloaded pack RoMaker took apart (docs/imports): systems (movement, combat, NPC, quests, admin…), maps and whole games, animation packs, icon packs, model packs, sound packs and UI kits. Gives each pack's name, what it is, the decision (use-as-is / rewrite / study-only / exclude), the safety verdict and how to use it. Use it when the owner says 'use <pack>' / 'použij <balíček>' or wants something a pack has; read the pack's analysis.md before using it. Packs marked NOT INSTALLABLE are only for learning.",
    inputSchema: {
      type: "object",
      properties: {
        area: { type: "string", enum: ["all", "systems", "maps", "animations", "icons", "models", "sounds", "ui-kits", "vfx"], description: "Which kind (default all)." },
        query: { type: "string", description: "Optional word to filter by (flight, gun, quest, dance, nature…)." },
      },
    },
  },
  {
    name: "install_pack",
    description:
      "Installs an imported system or map from the library into the open Studio (Edit mode), the same way install_ui_kit does: each part to its service, everything tagged RoMakerKit=<pack> so uninstall_ui_kit { kit: <pack> } removes exactly it. Refuses packs marked excluded, unsafe or cracked. Maps are for layout study and kitbash in a test place, never shipped 1:1. Take snapshot_place first in a game that matters; the place is not saved.",
    inputSchema: {
      type: "object",
      properties: {
        area: { type: "string", enum: ["systems", "maps"] },
        pack: { type: "string", description: "The pack's name from list_packs, e.g. glider." },
        replace: { type: "boolean", description: "Remove an earlier install of the same pack first (default true)." },
        studio_id: { type: "string" },
      },
      required: ["area", "pack"],
    },
  },
  {
    name: "insert_library_model",
    description:
      "Puts a library model (an id from find_asset whose type is roblox, i.e. from an .rbxm/.rbxl pack) into the open Studio: one copy per position, standing on that point, scaled to a height in studs, under a parent path. RoMaker records it so the owner sees which models the game uses. Models from .glb/.fbx files: upload_assets (type Model) first, then load the asset id.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "The model's id from find_asset." },
        positions: { type: "array", items: { type: "array", items: { type: "number" } }, description: "Where each copy stands: [[x, y, z], ...] (y = the ground). Default: one copy at its own place." },
        height: { type: "number", description: "Optional: scale each copy to this height in studs." },
        parent: { type: "string", description: "Where they go, e.g. 'Workspace/Map/Trees' (folders are made). Default Workspace." },
        name: { type: "string", description: "Optional: the copies' name (default: the model's title)." },
        why: { type: "string", description: "One line for the owner: what this model is used as, e.g. 'beach palms along the shore'." },
        studio_id: { type: "string" },
      },
      required: ["id"],
    },
  },
  {
    name: "audit_blocky_models",
    description:
      "Lists the models in the place that are built only from plain Parts (blocks, wedges): the ugly stand-ins the owner wants gone. Each comes with the library model that would replace it. Show the list to the owner and end with [WAIT]; only after their yes: snapshot_place, then insert_library_model at the same spot and size, then delete the old one.",
    inputSchema: {
      type: "object",
      properties: {
        container: { type: "string", description: "Where to look (default Workspace)." },
        min_parts: { type: "number", description: "A model needs at least this many Parts to count (default 4)." },
        studio_id: { type: "string" },
      },
    },
  },
];

/** Luau: the top-most Models under the container made only of plain Parts (no meshes, unions or decals of note). */
function auditLuau(container = "Workspace", minParts = 4) {
  const name = String(container || "Workspace").replace(/[^A-Za-z]/g, "") || "Workspace";
  return `-- romaker:audit ${name}
local root = game:GetService("${name}")
local PLAIN = { Part = true, WedgePart = true, CornerWedgePart = true, TrussPart = true }
local found = {}
local flagged = {}
local function blocky(m)
  if m:FindFirstChildOfClass("Humanoid") then return nil end
  local n = 0
  for _, d in m:GetDescendants() do
    if d:IsA("BasePart") then
      if not PLAIN[d.ClassName] then return nil end
      if d:FindFirstChildWhichIsA("DataModelMesh") then return nil end
      n += 1
    end
  end
  return n
end
for _, m in root:GetDescendants() do
  if m:IsA("Model") and #found < 80 then
    local up = m.Parent
    local inside = false
    while up and up ~= root do
      if flagged[up] then inside = true break end
      up = up.Parent
    end
    if not inside then
      local n = blocky(m)
      if n and n >= ${Math.max(1, Number(minParts) || 4)} then
        flagged[m] = true
        local cf, size = m:GetBoundingBox()
        local function clean(s) return (string.gsub(s, "[\\t\\r\\n]", " ")) end
        table.insert(found, string.format("%s\\t%s\\t%d\\t%.1f,%.1f,%.1f\\t%.1f,%.1f,%.1f", clean(m:GetFullName()), clean(m.Name), n, size.X, size.Y, size.Z, cf.Position.X, cf.Position.Y - size.Y / 2, cf.Position.Z))
      end
    end
  end
end
return "AUDIT " .. #found .. "\\n" .. table.concat(found, "\\n")`;
}

/** Numbered tiles of the matches' pictures in one JPEG (4 per row). */
async function contactSheet(pictures) {
  const TILE = 220;
  const cols = Math.min(4, pictures.length);
  const rows = Math.ceil(pictures.length / 4);
  const tiles = await Promise.all(
    pictures.map(async (p, i) => {
      const label = Buffer.from(`<svg width="${TILE}" height="${TILE}"><rect x="0" y="0" width="34" height="26" rx="4" fill="#000" fill-opacity="0.75"/><text x="17" y="19" font-family="Arial" font-size="17" font-weight="bold" fill="#fff" text-anchor="middle">${i + 1}</text></svg>`);
      let img;
      try {
        img = await sharp(p).resize(TILE, TILE, { fit: "contain", background: "#23262d" }).flatten({ background: "#23262d" }).toBuffer();
      } catch {
        img = await sharp({ create: { width: TILE, height: TILE, channels: 3, background: "#23262d" } }).png().toBuffer();
      }
      return { input: await sharp(img).composite([{ input: label, left: 0, top: 0 }]).png().toBuffer(), left: (i % 4) * (TILE + 4), top: Math.floor(i / 4) * (TILE + 4) };
    }),
  );
  return sharp({ create: { width: cols * (TILE + 4) - 4, height: rows * (TILE + 4) - 4, channels: 3, background: "#16181d" } })
    .composite(tiles)
    .jpeg({ quality: 78 })
    .toBuffer();
}

function createServer({ gameDir = null, dataDir = os.tmpdir(), libraryRoot = null, studio }) {
  const list = (studios) => studios.map((s) => `${s.name || "Studio"} (${s.id})`).join(", ");
  async function pickStudio(studioId) {
    const studios = (await studio.studios()) || [];
    if (studioId) {
      const s = studios.find((x) => x.id === studioId);
      if (!s) throw new Error(`No open Studio has id ${studioId}. Open: ${list(studios) || "none"}.`);
      return s;
    }
    if (!studios.length) throw new Error("Roblox Studio is not open, or its MCP connection is off. Open the place in Studio (or pass screenshot for compare).");
    if (studios.length > 1) throw new Error(`Several Studios are open: ${list(studios)}. Pass studio_id.`);
    return studios[0];
  }

  async function compare(args) {
    const refPath = resolveReference(args.reference, gameDir);
    let nowBuf;
    if (args.screenshot) {
      const p = path.resolve(String(args.screenshot));
      if (!fs.existsSync(p)) throw new Error(`There is no picture at ${p}.`);
      nowBuf = fs.readFileSync(p);
    } else {
      const s = await pickStudio(args.studio_id);
      const cap = await studio.call("screen_capture", { capture_id: `RoMaker_compare_${Date.now()}`, studio_id: s.id }, 30000);
      if (!cap?.images?.[0]?.data) throw new Error("Studio returned no picture. Is its window visible (not minimised)?");
      nowBuf = Buffer.from(cap.images[0].data, "base64");
    }
    const out = await sideBySide(fs.readFileSync(refPath), nowBuf, { label: args.label || "" });
    const dir = gameDir ? path.join(gameDir, "shots", "compare") : path.join(dataDir, "compare");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${stamp()}-${slug(args.label || path.basename(refPath, path.extname(refPath)))}.jpg`);
    fs.writeFileSync(file, out);
    const text = `Saved ${file}\nLeft: the reference ${refPath}. Right: now.\nNext: give this path to the team-critic subagent for a score out of 10 and the differences that matter most (shapes, scale, colour and brightness, density of props, UI layout). Under 8, fix them and compare again. Show the pair in your reply: ![${args.label || "Reference vs now"}](${file})`;
    return { content: [{ type: "text", text }, { type: "image", data: out.toString("base64"), mimeType: "image/jpeg" }] };
  }

  async function upload(args) {
    const files = (Array.isArray(args.files) ? args.files : []).map((f) => (typeof f === "string" ? { path: f } : { ...f })).filter((f) => f && f.path);
    if (!files.length) throw new Error("Give files: [{ path, name? }].");
    for (const f of files) {
      f.path = path.resolve(String(f.path));
      if (!fs.existsSync(f.path)) throw new Error(`There is no file at ${f.path}.`);
    }
    const s = await pickStudio(args.studio_id);
    let creator = args.creator && (args.creator.userId || args.creator.groupId) ? args.creator : null;
    if (!creator) {
      const r = await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Edit", code: 'return game:GetService("StudioService"):GetUserId()' }, 30000);
      const m = String(r?.text || "").match(/\d{3,}/);
      if (!m) throw new Error("Could not read your Roblox user id from Studio. Pass creator: { userId } or { groupId }.");
      creator = { userId: m[0] };
    }
    creator = creator.groupId ? { groupId: String(creator.groupId) } : { userId: String(creator.userId) };
    const manifest = path.join(gameDir ? path.join(gameDir, "upload") : path.join(dataDir, "uploads"), "uploaded.json");
    const results = await uploadAll({ files, invoke: (a) => studio.call("open_cloud_invoke", { studio_id: s.id, ...a }, 120000), creator, description: args.description || "", onResult: (r) => recordUpload(manifest, r) });
    const ok = results.filter((r) => r.assetId).length;
    const lines = results.map((r) => (r.assetId ? `${r.name}\t${r.type}\t${r.assetId}` : `${r.name}\tERROR\t${r.error}`));
    return { isError: ok === 0, content: [{ type: "text", text: `Uploaded ${ok} of ${results.length} (the ids are also in ${manifest}):\n${lines.join("\n")}` }] };
  }

  // Snapshots of the place: in the game's folder, or data/ for a chat without a game.
  const snapBase = () => gameDir || dataDir;
  const luauIn = (s) => async (code) => String((await studio.call("execute_luau", { studio_id: s.id, datamodel_type: "Edit", code }, 120000))?.text || "");
  const sizeText = (sizes) =>
    Object.entries(sizes || {})
      .map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} kB`)
      .join(", ");

  async function snapshot(args) {
    const s = await pickStudio(args.studio_id);
    const containers = Array.isArray(args.containers) && args.containers.length ? args.containers : SNAP.DEFAULT_CONTAINERS;
    const dir = SNAP.snapshotDir({ base: snapBase(), label: args.label });
    const meta = await SNAP.takeSnapshot({ call: luauIn(s), dir, label: String(args.label || "snapshot"), containers, meta: { place: s.name || s.id } });
    const extra = SNAP.extraSnapshots(SNAP.listSnapshots(snapBase()));
    const note = extra.length ? `\n${extra.length} older snapshot(s) are past the ${SNAP.KEEP} kept; tell the owner, RoMaker does not delete them by itself.` : "";
    return { content: [{ type: "text", text: `Snapshot ${path.basename(dir)} saved in ${dir}: ${sizeText(meta.sizes)}${meta.empty.length ? `; empty: ${meta.empty.join(", ")}` : ""}.${note}` }] };
  }

  async function restore(args) {
    const id = String(args.id || "");
    if (!SNAP.listSnapshots(snapBase()).some((x) => x.id === id)) throw new Error(`No snapshot ${id}. Call list_snapshots for the ids.`);
    const s = await pickStudio(args.studio_id);
    const containers = Array.isArray(args.containers) && args.containers.length ? args.containers : null;
    const res = await SNAP.restoreWithBackup({ call: luauIn(s), base: snapBase(), id, containers, place: s.name || s.id });
    return { content: [{ type: "text", text: `Restored ${res.restored.join(", ") || "nothing"} from ${id}${res.skipped.length ? ` (no file, left as they are: ${res.skipped.join(", ")})` : ""}. What was there before is in ${res.before}. The place is not saved; tell the owner.` }] };
  }

  function listAll() {
    const all = SNAP.listSnapshots(snapBase());
    const lines = all.map((x) => `${x.id}\t${x.label}\t${new Date(x.at).toISOString()}\t${sizeText(x.sizes)}`);
    return { content: [{ type: "text", text: all.length ? lines.join("\n") : "No snapshots yet." }] };
  }

  // The library's models, scanned once and again after 5 minutes (a scan takes ~2 s).
  let lib = null;
  function library() {
    if (!libraryRoot) throw new Error("RoMaker did not give this chat its library folder.");
    if (!lib || Date.now() - lib.at > 5 * 60 * 1000) {
      const { Library } = require("./library.cjs");
      const L = new Library(libraryRoot);
      const scanned = L.scan();
      const items = (scanned.items || scanned).filter((i) => i.kind === "models");
      lib = { at: Date.now(), items, index: AS.buildIndex(items), thumbDir: L.thumbDir, byId: new Map(items.map((i) => [i.id, i])) };
    }
    return lib;
  }

  // Models the owner hid (Assets → Hide from agent), read on every call so a hide counts at once.
  function hiddenIds() {
    try {
      const { Library } = require("./library.cjs");
      const o = new Library(libraryRoot).state().overrides || {};
      return new Set(Object.keys(o).filter((id) => o[id]?.hidden));
    } catch {
      return new Set();
    }
  }

  async function findAsset(args) {
    const L = library();
    const hidden = hiddenIds();
    const limit = Math.min(16, Math.max(1, Number(args.limit) || 8));
    const hits = AS.search(L.index, String(args.query || ""), { limit: limit + hidden.size }).filter((h) => !hidden.has(h.id)).slice(0, limit);
    if (!hits.length) return { content: [{ type: "text", text: `No library model matches "${args.query}". Try another word (English or Czech), a broader one ('tree' for 'oak'), or a part of it. If nothing fits, say so in one line before you build it.` }] };
    const pictures = hits.map((h) => AS.pictureOf(h.item, { root: libraryRoot, thumbDir: L.thumbDir }));
    const lines = hits.map((h, i) => {
      const how = h.type === "roblox" ? "insert_library_model" : `${h.format} file: upload_assets, then load it`;
      const facts = [h.category, h.parts ? `${h.parts} parts` : "", h.tris ? `${h.tris} tris` : "", Array.isArray(h.size) ? `size ${h.size.map((n) => Math.round(n * 10) / 10).join("×")}` : ""].filter(Boolean).join(", ");
      return `${i + 1}. ${h.title}${h.primitive ? " (agent's own block build: avoid)" : ""} — id "${h.id}" — ${facts} — ${how}${pictures[i] ? "" : " (no picture)"}`;
    });
    const content = [{ type: "text", text: `Library models for "${args.query}" (picture tiles are numbered the same):\n${lines.join("\n")}\n\nPick by the picture. Before you build, list in a \`\`\`models block what each object will be, one line each: object | model title (id) | how it is used (where, how many, height).` }];
    const shown = pictures.filter(Boolean);
    if (shown.length) content.push({ type: "image", data: (await contactSheet(pictures.map((p) => p || null).map((p) => p || Buffer.alloc(0)))).toString("base64"), mimeType: "image/jpeg" });
    return { content };
  }

  // The reference picture library (refImages.cjs), shared by every chat and game.
  const refLib = () => {
    if (!libraryRoot) throw new Error("RoMaker did not give this chat its library folder.");
    const { RefLibrary } = require("./refImages.cjs");
    return new RefLibrary(path.join(libraryRoot, "ref-images"));
  };
  const gameIdOf = () => (gameDir ? path.basename(gameDir) : "");

  async function findReferences(args) {
    const hits = refLib().find({ query: String(args.query || ""), tags: args.tags || [], game: args.this_game ? gameIdOf() : "", limit: Math.min(24, Math.max(1, Number(args.limit) || 12)) });
    if (!hits.length) return { content: [{ type: "text", text: `No reference picture matches "${args.query || (args.tags || []).join(", ")}". Try fewer or broader words.` }] };
    const lines = hits.map((h, i) => `${i + 1}. id ${h.id} — ${h.name} — tags: ${h.tags.join(", ")}${h.game ? ` — game ${h.game}` : ""}${h.note ? ` — note: ${h.note}` : ""}\n   ${h.path}`);
    const content = [{ type: "text", text: `Reference pictures (tiles numbered the same):\n${lines.join("\n")}` }];
    const pics = hits.map((h) => (fs.existsSync(h.path) ? h.path : Buffer.alloc(0)));
    content.push({ type: "image", data: (await contactSheet(pics)).toString("base64"), mimeType: "image/jpeg" });
    return { content };
  }

  function saveReference(args) {
    const lib = refLib();
    let e;
    if (args.file) {
      const file = String(args.file);
      if (!path.isAbsolute(file) || !fs.existsSync(file)) throw new Error(`Give the full path of an existing picture, not "${file}".`);
      e = lib.add(file, { tags: args.tags || [], note: args.note || "", source: "agent", game: gameIdOf() });
      if (args.hidden !== undefined) e = lib.update(e.id, { hidden: args.hidden });
    } else if (args.id) {
      e = lib.update(String(args.id), { addTags: args.tags, note: args.note, hidden: args.hidden });
    } else throw new Error("Give file (to add a picture) or id (to change one).");
    return { content: [{ type: "text", text: `Saved ${e.id}: ${e.name} — tags: ${e.tags.join(", ")}${e.note ? ` — note: ${e.note}` : ""}${e.hidden ? " (hidden)" : ""}` }] };
  }

  // UI kits (uiKits.cjs): catalogue, install with tailoring, uninstall.
  const UK = require("./uiKits.cjs");
  const kitsRoot = () => {
    if (!libraryRoot) throw new Error("RoMaker did not give this chat its library folder.");
    return libraryRoot;
  };
  function listKits(args) {
    const q = String(args.query || "").toLowerCase();
    const kits = UK.listKits(kitsRoot()).filter((k) => !q || JSON.stringify([k.slug, k.title, k.category, k.manifest.contains || [], k.verdict]).toLowerCase().includes(q));
    if (!kits.length) return { content: [{ type: "text", text: `No UI kit matches "${args.query}". Call list_ui_kits without a query for all of them.` }] };
    const lines = kits.map((k) => {
      const m = k.manifest;
      let notes = "";
      try {
        notes = fs.readFileSync(path.join(kitsRoot(), "ui-kits", k.slug, "shots", "verify.txt"), "utf8").trim().split("\n").map((l) => `    tested: ${l}`).join("\n");
      } catch {}
      return [`${k.slug} — ${k.title}${k.author ? ` by ${k.author}` : ""} [${k.category}]`, m.contains ? `    contains: ${m.contains.join("; ")}` : "", k.verdict ? `    verdict: ${k.verdict}` : "", m.credit ? `    credit: ${m.credit}` : "", notes].filter(Boolean).join("\n");
    });
    return { content: [{ type: "text", text: `${kits.length} UI kit(s). Install with install_ui_kit { kit }. After installing, fix what testing found (the 'tested' lines) unless the owner says otherwise.\n\n${lines.join("\n\n")}` }] };
  }

  async function installUiKit(args) {
    const kit = String(args.kit || "");
    const s = await pickStudio(args.studio_id);
    const res = await UK.installKit({ call: luauIn(s), libraryRoot: kitsRoot(), slug: kit, contentDir: UK.contentFolder(), replace: args.replace !== false });
    let custom = "";
    if (args.texts || args.colors || args.renames) custom = (await luauIn(s)(UK.customizeLuau(kit, { texts: args.texts || {}, colors: args.colors || {}, renames: args.renames || {} }))).trim();
    const missing = res.missing.length ? `\nNot found in the file (left out): ${res.missing.join(", ")}` : "";
    return { isError: res.placed.length === 0, content: [{ type: "text", text: `${res.head}\n${res.placed.join("\n")}${res.fixed ? `\n${res.fixed}` : ""}${custom ? `\n${custom}` : ""}${missing}\nThe place is not saved. Test it in Play (PC and phone); the kit's notes are in library/ui-kits/${kit}/analysis.md.` }] };
  }

  // Imported packs (packs.cjs): catalogue across the library; systems and maps install like kits.
  const PK = require("./packs.cjs");
  function listPacks(args) {
    return { content: [{ type: "text", text: PK.packsText(PK.listPacks(kitsRoot(), { area: args.area || "all", query: args.query || "" })) }] };
  }

  async function installPack(args) {
    const area = String(args.area || "");
    if (area !== "systems" && area !== "maps") throw new Error("install_pack installs systems or maps; use install_ui_kit for UI kits.");
    const pack = String(args.pack || "");
    const s = await pickStudio(args.studio_id);
    const res = await UK.installKit({ call: luauIn(s), libraryRoot: kitsRoot(), slug: pack, contentDir: UK.contentFolder(), replace: args.replace !== false, area });
    const missing = res.missing.length ? `\nNot found in the file (left out): ${res.missing.join(", ")}` : "";
    const home = area === "maps" ? `library/maps/${pack}` : `library/imports/systems/${pack}`;
    return { isError: res.placed.length === 0, content: [{ type: "text", text: `${res.head}\n${res.placed.join("\n")}${res.fixed ? `\n${res.fixed}` : ""}${missing}\nThe place is not saved. Test it in Play; remove it with uninstall_ui_kit { kit: "${pack}" }. Notes: ${home}/analysis.md.` }] };
  }

  async function uninstallUiKit(args) {
    const s = await pickStudio(args.studio_id);
    const text = (await luauIn(s)(UK.uninstallLuau(String(args.kit || "")))).trim();
    return { content: [{ type: "text", text }] };
  }

  async function insertModel(args) {
    const L = library();
    const item = L.byId.get(String(args.id || ""));
    if (!item) throw new Error(`No library model has id ${args.id}. Use an id from find_asset.`);
    const s = await pickStudio(args.studio_id);
    const positions = Array.isArray(args.positions) ? args.positions.filter((p) => Array.isArray(p) && p.length === 3) : [];
    const res = await LI.insertLibraryModel({ call: luauIn(s), libraryRoot, item, parent: args.parent || "Workspace", positions, height: Number(args.height) || 0, name: args.name || "" });
    const record = { at: Date.now(), id: item.id, title: item.title, why: String(args.why || ""), parent: args.parent || "Workspace", height: Number(args.height) || null, count: res.placed.length, placed: res.placed.slice(0, 50) };
    const base = gameDir || dataDir;
    try {
      fs.mkdirSync(base, { recursive: true });
      fs.appendFileSync(path.join(base, "assets-used.jsonl"), JSON.stringify(record) + "\n");
    } catch {}
    return { content: [{ type: "text", text: `Placed ${res.placed.length} × ${item.title}:\n${res.placed.join("\n")}\nNot saved: the owner saves the place. Check it with a screenshot.` }] };
  }

  async function audit(args) {
    const s = await pickStudio(args.studio_id);
    const text = String(await luauIn(s)(auditLuau(args.container, args.min_parts))).trim();
    if (!/^AUDIT \d+/.test(text)) throw new Error(`Studio did not answer the audit: ${text.slice(0, 300)}`);
    const rows = text.split("\n").slice(1).filter(Boolean).map((l) => {
      const [full, name, parts, size, at] = l.split("\t");
      return { full, name, parts: Number(parts), size, at };
    });
    if (!rows.length) return { content: [{ type: "text", text: "No models made only of plain Parts. Nothing to replace." }] };
    let L = null;
    try {
      L = library();
    } catch {}
    const hid = hiddenIds();
    const lines = rows.map((r, i) => {
      const words = AS.words(`${r.name} ${r.full.split(".").slice(-2, -1)[0] || ""}`).filter((w) => !["model", "part", "group"].includes(w));
      const best = L && words.length ? AS.search(L.index, words.join(" "), { limit: 3 + hid.size }).filter((h) => !h.primitive && !hid.has(h.id))[0] : null;
      return `${i + 1}. ${r.full} — ${r.parts} parts, size ${r.size}, stands at ${r.at} → ${best ? `${best.title} (id "${best.id}")` : "no library match: call find_asset with what it is"}`;
    });
    return { content: [{ type: "text", text: `${rows.length} models built only from plain Parts:\n${lines.join("\n")}\n\nShow this list to the owner (what replaces what) and end with [WAIT]. Only after their yes: snapshot_place, insert_library_model at the same spot and height, then delete the old model.` }] };
  }

  async function callTool(name, args) {
    try {
      if (name === "find_asset") return await findAsset(args);
      if (name === "insert_library_model") return await insertModel(args);
      if (name === "audit_blocky_models") return await audit(args);
      if (name === "compare_with_reference") return await compare(args);
      if (name === "upload_assets") return await upload(args);
      if (name === "find_references") return await findReferences(args);
      if (name === "save_reference") return saveReference(args);
      if (name === "list_ui_kits") return listKits(args);
      if (name === "install_ui_kit") return await installUiKit(args);
      if (name === "uninstall_ui_kit") return await uninstallUiKit(args);
      if (name === "list_packs") return listPacks(args);
      if (name === "install_pack") return await installPack(args);
      if (name === "queue_uploads") {
        const { UploadQueue } = require("./uploadQueue.cjs");
        const q = new UploadQueue({ file: path.join(dataDir, "upload-queue.json") });
        const files = (Array.isArray(args.files) ? args.files : []).map((x) => ({ ...x, gameDir: gameDir || null }));
        const { added, items } = q.add(files);
        const waiting = items.filter((i) => i.status === "waiting").length;
        return { content: [{ type: "text", text: `Queued ${added.length} file(s) (${waiting} waiting in all). Tell the owner: Publish page › Upload queue › Upload all, or RoMaker uploads them at start once the Open Cloud key works.` }] };
      }
      if (name === "snapshot_place") return await snapshot(args);
      if (name === "restore_snapshot") return await restore(args);
      if (name === "list_snapshots") return listAll();
      if (name === "run_playtest_bot") {
        if (!gameDir) throw new Error("This chat has no game, so there is no test bot. Move the chat into its game first.");
        BOT.requireBot(gameDir);
        const s = await pickStudio(args.studio_id);
        const { text, record } = await BOT.runBot({ studio, s, gameDir, secondsToLoad: args.seconds_to_load || 60 });
        return { isError: !record.ok, content: [{ type: "text", text }] };
      }
      throw new Error(`Unknown tool ${name}.`);
    } catch (e) {
      return { isError: true, content: [{ type: "text", text: e?.message || String(e) }] };
    }
  }

  async function handle(msg) {
    if (!msg || msg.id === undefined || msg.id === null) return null;
    const ok = (result) => ({ jsonrpc: "2.0", id: msg.id, result });
    try {
      switch (msg.method) {
        case "initialize":
          return ok({ protocolVersion: msg.params?.protocolVersion || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "romaker", version: "1.0.0" } });
        case "tools/list":
          return ok({ tools: TOOLS });
        case "tools/call":
          return ok(await callTool(msg.params?.name, msg.params?.arguments || {}));
        case "ping":
          return ok({});
        default:
          return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `Unknown method ${msg.method}` } };
      }
    } catch (e) {
      return { jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: e?.message || String(e) } };
    }
  }

  return { handle, tools: TOOLS };
}

// Run by Claude Code as a stdio MCP server: newline-delimited JSON-RPC on stdin/stdout.
if (require.main === module) {
  const { StudioLink } = require("./mcp.cjs");
  const link = new StudioLink();
  const server = createServer({
    gameDir: process.env.ROMAKER_GAME_DIR || null,
    dataDir: process.env.ROMAKER_DATA_DIR || os.tmpdir(),
    libraryRoot: process.env.ROMAKER_LIBRARY || null,
    studio: { studios: () => link.studios(), call: (tool, args, ms) => link.call(tool, args, ms) },
  });
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        continue;
      }
      server.handle(msg).then((res) => {
        if (res) process.stdout.write(JSON.stringify(res) + "\n");
      });
    }
  });
  process.stdin.on("end", () => {
    link.stop();
    process.exit(0);
  });
}

module.exports = { HEIGHT, BAND, GAP, sideBySide, resolveReference, assetTypeFor, parseInvoke, uploadAll, recordUpload, createServer, TOOLS };
