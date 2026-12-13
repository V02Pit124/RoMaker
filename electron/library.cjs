// The asset and skill library: a plain folder on disk that RoMaker reads.
//
//   library/
//     models/<Category>/...      3D models (.glb .gltf .fbx .obj .rbxm .rbxmx)
//     vfx/<Category>/...         effects: Roblox files, sprite sheets, flipbooks, videos
//     materials/<Category>/...   one folder per material (Color.png, Normal.png, ...)
//     skies/<Category>/...       one folder per sky (SkyBk/Dn/Ft/Lf/Rt/Up.png)
//     icons/<Category>/...       images
//     animations/<Category>/...  Roblox animations (.rbxm .rbxmx) and their previews
//     scripts/<Category>/...     Luau modules (.lua .luau)
//     sounds/<Pack>/...          sound effects and music (.ogg .mp3 .wav); <Pack>/sounds.json gives length and loudness
//     skills/<skill>/SKILL.md    skills
//
// The first folder under a kind is the asset's category. Files that share a name
// travel together: Barrel.glb + Barrel.meta.json + Barrel_preview.jpg +
// Barrel_turntable.mp4 are one asset. Folders and files starting with "_" or "."
// are skipped. RoMaker's own data (thumbnails, switches) lives in library/.romaker.
//
// Roblox files in models/ (.rbxm .rbxmx .rbxl .rbxlx) usually hold many models; each
// model becomes its own item ("<file>#<referent>") while the file stays one file. The
// split of every file is cached in library/.romaker/index, keyed by path, size and time.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");

const KINDS = ["models", "vfx", "materials", "skies", "icons", "animations", "scripts", "sounds"];

const EXT = {
  model: new Set([".glb", ".gltf", ".fbx", ".obj"]),
  roblox: new Set([".rbxm", ".rbxmx", ".rbxl", ".rbxlx"]),
  script: new Set([".lua", ".luau"]),
  video: new Set([".mp4", ".webm", ".mov", ".m4v"]),
  image: new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"]),
  audio: new Set([".ogg", ".mp3", ".wav", ".flac", ".m4a"]),
};

const THUMB_SUFFIX = /[_-](preview|sheet|strip|thumb|thumbnail|icon)$/i;
const VIDEO_SUFFIX = /[_-](turntable|preview|video)$/i;
const GRID_SUFFIX = /[_-](\d{1,2})x(\d{1,2})$/i;
const SKY_FACE = /^sky(bk|dn|ft|lf|rt|up)$/i;
const MAP_TOKENS = {
  Color: /^(color|colour|albedo|basecolor|diffuse|col)$/,
  Normal: /^(normal|normalgl|nrm|norm)$/,
  Roughness: /^(roughness|rough)$/,
  Metalness: /^(metalness|metallic|metal)$/,
  AO: /^(ao|occlusion|ambientocclusion)$/,
  Height: /^(height|displacement|disp)$/,
  Emissive: /^(emissive|emission)$/,
};

function typeOf(ext) {
  for (const [type, set] of Object.entries(EXT)) if (set.has(ext)) return type;
  return null;
}

function posix(p) {
  return p.split(path.sep).join("/");
}

function prettify(stem) {
  const s = stem
    .replace(GRID_SUFFIX, "")
    .replace(/[\s_-]+\d{2,4}\s*(px|w)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
  return s ? s[0].toUpperCase() + s.slice(1) : stem;
}

function categoryLabel(cat) {
  if (!cat) return "General";
  const label = /[_-]/.test(cat) && !/\s/.test(cat) ? prettify(cat) : cat;
  return label[0].toUpperCase() + label.slice(1);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function safeStat(file) {
  try {
    return fs.statSync(file);
  } catch {
    return null;
  }
}

// Keep only the small, useful bits of a sidecar meta file.
function summarizeMeta(meta) {
  if (!meta || typeof meta !== "object") return {};
  const out = {};
  const title = meta.title || meta.displayName;
  if (typeof title === "string") out.title = title;
  const description = meta.description || meta.notes;
  if (typeof description === "string") out.description = description.slice(0, 400);
  if (Array.isArray(meta.tags)) out.tags = meta.tags.filter((t) => typeof t === "string").slice(0, 12);
  if (typeof meta.tris === "number") out.tris = meta.tris;
  const dims = meta.dims_studs || meta.dims || meta.size;
  if (dims && typeof dims === "object" && "x" in dims) out.dims = { x: dims.x, y: dims.y, z: dims.z };
  const score = typeof meta.score === "number" ? meta.score : meta.score?.score;
  if (typeof score === "number") out.score = score;
  if (typeof meta.status === "string") out.status = meta.status;
  if (typeof meta.kit === "string") out.group = meta.kit;
  if (typeof meta.family === "string") out.group = meta.family;
  if (Array.isArray(meta.grid) && meta.grid.length === 2) out.grid = meta.grid.map(Number);
  if (typeof meta.fps === "number") out.fps = meta.fps;
  if (typeof meta.frames === "number") out.frames = meta.frames;
  if (typeof meta.loop === "boolean") out.loop = meta.loop;
  if (meta.roblox?.MaterialVariant?.BaseMaterial) out.baseMaterial = meta.roblox.MaterialVariant.BaseMaterial;
  if (meta.Lighting && typeof meta.Lighting === "object") out.lighting = meta.Lighting;
  // The Modeler's check report (library/team/modeler.md), shown on the Modeling page's spec plate.
  const count = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
  if (count(meta.triangles)) {
    out.triangles = meta.triangles;
    out.tris ??= meta.triangles;
  }
  if (count(meta.budget)) out.budget = meta.budget;
  if (Array.isArray(meta.size) && meta.size.length === 3 && meta.size.every(count)) out.size = meta.size.slice();
  if (count(meta.texture)) out.texture = meta.texture;
  if (count(meta.materials)) out.materials = meta.materials;
  if (typeof meta.kind === "string") out.kind = meta.kind.slice(0, 40);
  if (typeof meta.game === "string") out.game = meta.game.slice(0, 80);
  if (typeof meta.notes === "string") out.notes = meta.notes.slice(0, 400);
  if (meta.checks && typeof meta.checks === "object" && !Array.isArray(meta.checks)) {
    const checks = {};
    for (const k of ["reimport", "closed", "uvs", "facing", "budget"]) if (typeof meta.checks[k] === "boolean") checks[k] = meta.checks[k];
    if (Object.keys(checks).length) out.checks = checks;
  }
  return out;
}

// The first comment block of a Luau file, used as its description.
function luauSummary(file) {
  let text = "";
  try {
    const fd = fs.openSync(file, "r");
    const buf = Buffer.alloc(4096);
    const n = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    text = buf.subarray(0, n).toString("utf8");
  } catch {
    return {};
  }
  const lines = text.split(/\r?\n/);
  const block = text.match(/^\s*--\[(=*)\[([\s\S]*?)\]\1\]/);
  let comment = "";
  if (block) {
    comment = block[2];
  } else {
    const out = [];
    for (const line of lines) {
      const m = line.match(/^\s*--(?!\[)\s?(.*)$/);
      if (m) out.push(m[1]);
      else if (line.trim() === "" && out.length === 0) continue;
      else break;
    }
    comment = out.join("\n");
  }
  const description = comment
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 300);
  return { description: description || undefined, lines: lines.length };
}

// The Roblox parser and splitter are ES modules shared with the window. Electron's
// Node (and Node 22.12+) can require() them synchronously, which keeps scan() sync;
// otherwise they are imported in the background and files show whole until then.
const ROBLOX_DIR = path.join(__dirname, "..", "src", "lib", "roblox");
let robloxTools = null;
let robloxToolsLoading = null;
function loadRobloxTools() {
  if (robloxTools) return robloxTools;
  try {
    const parser = require(path.join(ROBLOX_DIR, "index.js"));
    const split = require(path.join(ROBLOX_DIR, "split.js"));
    robloxTools = { parseRoblox: parser.parseRoblox, splitRoblox: split.splitRoblox, version: split.SPLIT_VERSION };
  } catch {
    robloxToolsLoading ||= Promise.all([
      import(pathToFileURL(path.join(ROBLOX_DIR, "index.js")).href),
      import(pathToFileURL(path.join(ROBLOX_DIR, "split.js")).href),
    ])
      .then(([parser, split]) => {
        robloxTools = { parseRoblox: parser.parseRoblox, splitRoblox: split.splitRoblox, version: split.SPLIT_VERSION };
        return robloxTools;
      })
      .catch(() => null);
  }
  return robloxTools;
}

function mapToken(stem) {
  const lower = stem.toLowerCase();
  if (lower.includes("neutral")) return null;
  const tokens = [lower, lower.split(/[_\-. ]/).pop()];
  for (const [map, re] of Object.entries(MAP_TOKENS)) {
    if (tokens.some((t) => re.test(t))) return map;
  }
  return null;
}

class Library {
  constructor(root) {
    this.root = path.resolve(root);
    this.dataDir = path.join(this.root, ".romaker");
    this.thumbDir = path.join(this.dataDir, "thumbs");
    this.statePath = path.join(this.dataDir, "state.json");
    this.indexDir = path.join(this.dataDir, "index");
    this.metaCache = new Map();
    this.splitCache = new Map();
  }

  // Waits until the Roblox file splitter is loaded (only needed where it cannot be
  // required synchronously), then scans.
  async scanAsync() {
    if (!loadRobloxTools() && robloxToolsLoading) await robloxToolsLoading;
    return this.scan();
  }

  // The models inside one Roblox file: [{ref, title, sub, parts, meshes}], from the
  // memory cache, the disk cache (library/.romaker/index) or by reading the file.
  // Returns null when the file cannot be split (it then shows as one item).
  robloxIndex(full, stat, label) {
    const tools = loadRobloxTools();
    if (!tools || !stat) return null;
    const rel = this.rel(full);
    const key = `${tools.version}|${stat.size}|${Math.round(stat.mtimeMs)}|${label}`;
    const hit = this.splitCache.get(rel);
    if (hit && hit.key === key) return hit.entries;
    const cacheFile = path.join(this.indexDir, `${crypto.createHash("sha1").update(rel).digest("hex").slice(0, 20)}.json`);
    const disk = readJson(cacheFile);
    if (disk && disk.key === key && disk.rel === rel && Array.isArray(disk.entries)) {
      this.splitCache.set(rel, { key, entries: disk.entries });
      return disk.entries;
    }
    let entries = null;
    try {
      const model = tools.parseRoblox(fs.readFileSync(full));
      entries = tools.splitRoblox(model, { label }).entries;
    } catch {
      entries = null;
    }
    this.splitCache.set(rel, { key, entries });
    try {
      fs.mkdirSync(this.indexDir, { recursive: true });
      fs.writeFileSync(cacheFile, JSON.stringify({ key, rel, entries }));
    } catch {}
    return entries;
  }

  // Sidecar meta summaries, cached between scans until the file changes.
  meta(file) {
    const stat = safeStat(file);
    const mtime = stat ? stat.mtimeMs : 0;
    const hit = this.metaCache.get(file);
    if (hit && hit.mtime === mtime) return { ...hit.value };
    const value = summarizeMeta(readJson(file));
    this.metaCache.set(file, { mtime, value });
    return { ...value };
  }

  ensure() {
    for (const dir of [...KINDS, "skills"]) fs.mkdirSync(path.join(this.root, dir), { recursive: true });
    fs.mkdirSync(this.thumbDir, { recursive: true });
  }

  state() {
    return readJson(this.statePath) || { skills: {}, overrides: {} };
  }

  saveState(patch) {
    const current = this.state();
    const next = {
      skills: { ...current.skills, ...(patch.skills || {}) },
      overrides: { ...current.overrides, ...(patch.overrides || {}) },
    };
    fs.mkdirSync(this.dataDir, { recursive: true });
    fs.writeFileSync(this.statePath, JSON.stringify(next, null, 2));
    return next;
  }

  rel(full) {
    return posix(path.relative(this.root, full));
  }

  // Resolve a library-relative path and refuse anything outside the library.
  resolve(rel) {
    const full = path.resolve(this.root, rel);
    if (full !== this.root && !full.startsWith(this.root + path.sep)) {
      throw new Error("Path is outside the library");
    }
    return full;
  }

  scan() {
    this.ensure();
    this._soundIdx = new Map();
    const state = this.state();
    const items = [];
    for (const kind of KINDS) {
      this.walk(path.join(this.root, kind), kind, [], items);
    }
    for (const pack of this.packs()) {
      for (const [kind, spec] of Object.entries(pack.sections)) {
        if (!KINDS.includes(kind)) continue;
        for (const s of [].concat(spec)) {
          const dir = typeof s === "string" ? s : s.dir;
          if (typeof dir !== "string") continue;
          const full = path.resolve(pack.dir, dir);
          if (!full.startsWith(this.root + path.sep)) continue;
          this.walk(full, kind, [], items, { pack: pack.name, category: typeof s === "object" ? s.category : undefined });
        }
      }
    }
    for (const item of items) {
      const o = state.overrides[item.id];
      // A name given in RoMaker (the file and its index stay as they are).
      if (typeof o?.title === "string" && o.title.trim()) item.title = o.title.trim();
      if (o?.grid) item.grid = o.grid;
      if (o?.fps) item.fps = o.fps;
      // Hidden by the owner (a rejected model): the agent's find_asset leaves it out.
      if (o?.hidden) item.hidden = true;
    }
    const kinds = KINDS.map((id) => {
      const own = items.filter((i) => i.kind === id);
      const counts = new Map();
      for (const i of own) counts.set(i.category, (counts.get(i.category) || 0) + 1);
      const categories = [...counts.entries()]
        .map(([cat, count]) => ({ id: cat, label: categoryLabel(cat), count }))
        .sort((a, b) => a.label.localeCompare(b.label));
      return { id, count: own.length, categories };
    });
    return { root: this.root, kinds, items, skills: this.scanSkills(state) };
  }

  // A pack is a folder in library/packs kept in its own layout; its romaker-pack.json
  // says which of its folders hold which section, e.g. { "models": "Models/Kits" }.
  packs() {
    const dir = path.join(this.root, "packs");
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return [];
    }
    const out = [];
    for (const e of entries) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
      const packDir = path.join(dir, e.name);
      const manifest = readJson(path.join(packDir, "romaker-pack.json"));
      if (!manifest || typeof manifest.sections !== "object") continue;
      out.push({ name: manifest.name || e.name, dir: packDir, sections: manifest.sections });
    }
    return out;
  }

  // Length and loudness of a sound from sounds/<Pack>/sounds.json ([{ file, seconds, meanDb, peakDb }], file
  // relative to the pack folder), written by scripts/imports/import.mjs. Read once per pack folder.
  soundInfo(kind, parts, full) {
    if (kind !== "sounds" || !parts.length) return {};
    const packDir = path.join(this.root, "sounds", parts[0]);
    this._soundIdx ??= new Map();
    let idx = this._soundIdx.get(packDir);
    if (!idx) {
      idx = new Map();
      const list = readJson(path.join(packDir, "sounds.json"));
      if (Array.isArray(list)) for (const x of list) if (x && typeof x.file === "string") idx.set(x.file.toLowerCase(), x);
      this._soundIdx.set(packDir, idx);
    }
    const x = idx.get(posix(path.relative(packDir, full)).toLowerCase());
    if (!x) return {};
    const out = {};
    for (const k of ["seconds", "meanDb", "peakDb"]) if (typeof x[k] === "number") out[k] = x[k];
    return out;
  }

  // opts.category puts everything under one category (subfolders become subcategories).
  walk(dir, kind, parts, items, opts = {}) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries = entries.filter((e) => !e.name.startsWith(".") && !e.name.startsWith("_"));
    const files = entries.filter((e) => e.isFile()).map((e) => e.name);
    const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
    const category = opts.category ?? (parts[0] || "");
    const sub = (opts.category ? parts : parts.slice(1)).join(" / ");

    if (parts.length > 0) {
      const special = this.materialOrSky(dir, files, kind, parts, opts);
      if (special) {
        items.push(special);
        return;
      }
    }

    // Index files by stem so sidecars can find their asset.
    const byName = new Map(files.map((f) => [f.toLowerCase(), f]));
    const used = new Set();
    const find = (names) => {
      for (const n of names) {
        const hit = byName.get(n.toLowerCase());
        if (hit && !used.has(hit)) return hit;
      }
      return null;
    };
    const parsed = files.map((name) => {
      const ext = path.extname(name).toLowerCase();
      const type = typeOf(ext);
      // Sounds are assets only under sounds/ (packs elsewhere carry mp3s as parts of a model or effect).
      return { name, ext, stem: name.slice(0, name.length - ext.length), type: type === "audio" && kind !== "sounds" ? null : type };
    });
    const rank = { model: 0, roblox: 0, script: 1, video: 2, audio: 2, image: 3 };
    // The same picture saved twice (icon.svg + icon.png) is one asset; PNG wins,
    // because that is what Roblox takes.
    const imagePref = { ".png": 0, ".webp": 1, ".svg": 2, ".gif": 3, ".jpg": 4, ".jpeg": 4 };
    const bestImage = new Map();
    for (const p of parsed) {
      if (p.type !== "image") continue;
      const key = p.stem.toLowerCase();
      const cur = bestImage.get(key);
      if (!cur || imagePref[p.ext] < imagePref[cur.ext]) bestImage.set(key, p);
    }
    const primaries = parsed
      .filter((f) => f.type)
      .sort((a, b) => rank[a.type] - rank[b.type] || a.name.localeCompare(b.name));
    // Pictures left over next to 3D files are their textures, not models.
    const texturesOnly = kind === "models" && parsed.some((p) => p.type === "model" || p.type === "roblox");
    // A model folder with a 3D file of its own name (Treadmills/Angler/Angler.glb) holds one whole model; the
    // other 3D files there are its parts (belt, tail, a pull-up bar's moving pieces) and show on it, not alone.
    const folderName = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : null;
    const whole = kind === "models" && folderName ? parsed.find((p) => p.type === "model" && p.stem.toLowerCase() === folderName) : null;
    const partFiles = whole ? parsed.filter((p) => p.type === "model" && p !== whole).map((p) => p.name).sort() : [];

    for (const f of primaries) {
      if (used.has(f.name)) continue;
      if (whole && f.type === "model" && f !== whole) continue;
      if (texturesOnly && f.type === "image") continue;
      // A sidecar image or video belongs to the asset named without its suffix.
      if ((f.type === "image" && THUMB_SUFFIX.test(f.stem)) || (f.type === "video" && VIDEO_SUFFIX.test(f.stem))) {
        const owner = f.stem.replace(f.type === "image" ? THUMB_SUFFIX : VIDEO_SUFFIX, "").toLowerCase();
        if (parsed.some((p) => p.type && p !== f && p.stem.toLowerCase() === owner)) continue;
      }
      // Images named only with digits are textures for Roblox files (rbxassetid).
      if (f.type === "image" && /^\d+$/.test(f.stem)) continue;
      if (f.type === "image" && bestImage.get(f.stem.toLowerCase()) !== f) continue;
      used.add(f.name);
      const s = f.stem;
      const imgExts = [".png", ".jpg", ".jpeg", ".webp"];
      const metaFile = find([`${s}.meta.json`, `${s}.json`]);
      const thumbNames = [];
      for (const suffix of ["_preview", "_sheet", "_strip", "_thumb", "_thumbnail", "_icon"]) {
        for (const e of imgExts) thumbNames.push(`${s}${suffix}${e}`);
      }
      if (f.type !== "image") for (const e of imgExts) thumbNames.push(`${s}${e}`);
      const thumbFile = f.type === "image" ? null : find(thumbNames);
      const videoNames = [];
      for (const suffix of ["_turntable", "_preview", "_video"]) {
        for (const e of [".mp4", ".webm"]) videoNames.push(`${s}${suffix}${e}`);
      }
      if (f.type !== "video") for (const e of [".mp4", ".webm"]) videoNames.push(`${s}${e}`);
      const videoFile = find(videoNames);
      for (const x of [metaFile, thumbFile, videoFile]) if (x) used.add(x);

      const full = path.join(dir, f.name);
      const stat = safeStat(full);
      const meta = metaFile ? this.meta(path.join(dir, metaFile)) : {};
      const grid = meta.grid || (f.type === "image" && f.stem.match(GRID_SUFFIX) ? f.stem.match(GRID_SUFFIX).slice(1, 3).map(Number) : null);
      const item = {
        id: this.rel(full),
        kind,
        category,
        sub,
        type: f.type,
        format: f.ext.slice(1),
        title: meta.title || prettify(s),
        file: this.rel(full),
        size: stat ? stat.size : 0,
        mtime: stat ? Math.round(stat.mtimeMs) : 0,
        thumb: thumbFile ? this.rel(path.join(dir, thumbFile)) : null,
        video: videoFile ? this.rel(path.join(dir, videoFile)) : null,
        meta: metaFile ? this.rel(path.join(dir, metaFile)) : null,
        info: meta,
        tags: meta.tags || [],
        grid,
        fps: meta.fps || null,
        pack: opts.pack || null,
      };
      if (f === whole) {
        // The folder is the model, not a subcategory: list it with its siblings one level up.
        item.sub = sub.split(" / ").slice(0, -1).join(" / ");
        if (partFiles.length) item.partFiles = partFiles.map((n) => this.rel(path.join(dir, n)));
      }
      if (f.type === "script") {
        const summary = luauSummary(full);
        // A sidecar's description is written for people, so it wins over the file's first comment.
        if (typeof meta.description === "string" && meta.description) delete summary.description;
        Object.assign(item.info, summary);
      }
      if (f.type === "audio") Object.assign(item.info, this.soundInfo(kind, parts, full));
      if (f.type === "roblox" && (kind === "models" || kind === "vfx")) {
        const entries = this.robloxIndex(full, stat, category || s);
        // An effect pack (Aura Pack: 118 auras) shows every effect as a card; a single effect built
        // from a few pieces stays one card.
        const splitHere = kind === "models" ? entries && entries.length > 1 : entries && entries.length >= 4;
        if (kind === "vfx" && !splitHere) {
          items.push(item);
          continue;
        }
        if (splitHere) {
          for (const e of entries) {
            items.push({
              ...item,
              id: `${item.file}#${e.ref}`,
              ref: e.ref,
              sub: [sub, e.sub].filter(Boolean).join(" / "),
              title: e.title,
              thumb: null,
              video: null,
              meta: null,
              info: { parts: e.parts, meshes: e.meshes },
              tags: [],
            });
          }
          continue;
        }
        // A file holding a single model stays one item: that model.
        if (entries && entries.length === 1) {
          item.info = { ...item.info, parts: entries[0].parts, meshes: entries[0].meshes };
          if (entries[0].ref) item.ref = entries[0].ref;
        }
      }
      items.push(item);
    }

    for (const d of dirs) this.walk(path.join(dir, d), kind, [...parts, d], items, opts);
  }

  // A folder of PBR maps is one material; a folder of six sky faces is one sky.
  materialOrSky(dir, files, kind, parts, opts = {}) {
    const images = files.filter((f) => EXT.image.has(path.extname(f).toLowerCase()));
    const stemOf = (f) => f.slice(0, f.length - path.extname(f).length);
    const name = parts[parts.length - 1];
    const stat = safeStat(dir);
    const preview = files.find((f) => /^(preview|thumb|thumbnail)\.(jpe?g|png|webp)$/i.test(f));
    const metaName = files.find((f) => /^(meta|material|lighting|sky)\.json$/i.test(f));
    const meta = metaName ? this.meta(path.join(dir, metaName)) : {};
    // A material or sky folder sitting right under its kind takes its category from its meta.
    const category = opts.category ?? (parts.length > 1 ? parts[0] : meta.group || "");
    const sub = (opts.category ? parts.slice(0, -1) : parts.slice(1, -1)).join(" / ");
    const base = {
      id: this.rel(dir),
      kind,
      category,
      sub,
      file: this.rel(dir),
      size: 0,
      mtime: stat ? Math.round(stat.mtimeMs) : 0,
      video: null,
      meta: metaName ? this.rel(path.join(dir, metaName)) : null,
      info: meta,
      tags: meta.tags || [],
      grid: null,
      fps: null,
      pack: opts.pack || null,
    };

    const faces = {};
    for (const f of images) {
      const m = stemOf(f).match(SKY_FACE);
      if (m) faces[m[1][0].toUpperCase() + m[1][1].toLowerCase()] = this.rel(path.join(dir, f));
    }
    if (Object.keys(faces).length === 6) {
      return {
        ...base,
        type: "sky",
        format: "sky",
        title: meta.title || prettify(name),
        thumb: preview ? this.rel(path.join(dir, preview)) : faces.Ft,
        faces,
      };
    }

    const maps = {};
    for (const f of images) {
      const map = mapToken(stemOf(f));
      if (map && !maps[map]) maps[map] = this.rel(path.join(dir, f));
    }
    if (maps.Color && (maps.Normal || maps.Roughness || maps.Metalness || maps.AO || maps.Height)) {
      return {
        ...base,
        type: "material",
        format: "material",
        title: meta.title || prettify(name),
        thumb: preview ? this.rel(path.join(dir, preview)) : null,
        maps,
      };
    }
    return null;
  }

  scanSkills(state) {
    const dir = path.join(this.root, "skills");
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return [];
    }
    const skills = [];
    for (const e of entries) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
      const skillDir = path.join(dir, e.name);
      let mainName;
      try {
        mainName = fs.readdirSync(skillDir).find((f) => f.toLowerCase() === "skill.md");
      } catch {}
      if (!mainName) continue;
      const files = listFiles(skillDir, 400);
      let text = "";
      try {
        text = fs.readFileSync(path.join(skillDir, mainName), "utf8");
      } catch {}
      const { data } = frontmatter(text);
      const id = e.name;
      const stat = safeStat(skillDir);
      skills.push({
        id,
        dir: this.rel(skillDir),
        name: typeof data.name === "string" && data.name ? data.name : id,
        description: typeof data.description === "string" ? data.description : "",
        enabled: state.skills[id]?.enabled !== false,
        files,
        fileCount: files.total,
        mtime: stat ? Math.round(stat.mtimeMs) : 0,
        words: text.split(/\s+/).filter(Boolean).length,
      });
    }
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  }
}

// The first `limit` files of a folder; out.total counts every file.
function listFiles(root, limit) {
  const out = [];
  out.total = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    // Files before folders, so a skill's own SKILL.md and notes come first.
    entries.sort((a, b) => Number(a.isDirectory()) - Number(b.isDirectory()) || a.name.localeCompare(b.name));
    for (const e of entries) {
      if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "__pycache__") continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else {
        out.total++;
        if (out.length >= limit) continue;
        const stat = safeStat(full);
        out.push({ path: posix(path.relative(root, full)), size: stat ? stat.size : 0 });
      }
    }
  };
  walk(root);
  return out;
}

// Minimal YAML front matter: `key: value`, quoted strings, and folded/literal blocks.
function frontmatter(text) {
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let [, key, value] = kv;
    if (/^[>|][-+]?$/.test(value)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === "")) {
        block.push(lines[++i].trim());
      }
      value = value.startsWith(">") ? block.join(" ").replace(/\s+/g, " ").trim() : block.join("\n").trim();
    } else if (/^(["']).*\1$/.test(value)) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  return { data, body: text.slice(m[0].length) };
}

module.exports = { Library, KINDS, frontmatter };
