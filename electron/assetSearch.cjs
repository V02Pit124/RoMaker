// Searching the model library (spec docs/superpowers/specs/2026-12-04-assets-first-and-live-chat-design.md).
// The owner: "it had beautiful tree models, but for a palm it built ugly blocky ones". The agent only had a folder
// path; pack models are named "Tree 3" inside TreePack.rbxl. This builds a word index from what the library knows
// (title, folders, file name, tags, meta), adds Czech/English synonyms, and finds models with their pictures.
const fs = require("node:fs");
const path = require("node:path");

// Czech and English words for the same things (singular stems; plurals are folded by `stem`).
const SYNONYMS = [
  ["palm", "palma", "palmy", "tropical", "coconut", "kokos"],
  ["tree", "strom", "stromy", "stromek", "oak", "dub", "birch", "bříza", "forest", "les"],
  ["pine", "borovice", "smrk", "spruce", "fir", "jehličnan", "conifer"],
  ["bush", "keř", "keře", "shrub", "hedge", "živý plot"],
  ["grass", "tráva", "trava", "tuft"],
  ["flower", "květina", "kytka", "kytky", "daisy", "tulip", "tulipán"],
  ["rock", "kámen", "kamen", "skála", "skala", "boulder", "balvan", "stone", "cliff", "útes"],
  ["mushroom", "houba", "houby"],
  ["log", "kmen", "klada", "stump", "pařez", "branch", "větev"],
  ["plant", "rostlina", "fern", "kapradí", "leafy"],
  ["house", "dům", "dum", "domek", "building", "budova", "hut", "chata", "home"],
  ["fence", "plot", "ohrada", "railing", "zábradlí"],
  ["lamp", "lampa", "light", "světlo", "lantern", "lucerna", "torch", "pochodeň"],
  ["bench", "lavička", "lavicka", "seat", "sedadlo", "chair", "židle"],
  ["table", "stůl", "stul", "desk"],
  ["car", "auto", "vehicle", "vozidlo", "jeep", "truck", "náklaďák"],
  ["animal", "zvíře", "zvire", "zvířata", "beast", "creature"],
  ["pet", "mazlíček", "mazlicek"],
  ["egg", "vejce", "vajíčko"],
  ["sword", "meč", "mec", "blade", "čepel"],
  ["spear", "kopí", "kopi", "javelin"],
  ["bow", "luk"],
  ["weapon", "zbraň", "zbran", "gun", "pistole"],
  ["shield", "štít", "stit"],
  ["armor", "brnění", "zbroj", "helmet", "helma"],
  ["chest", "truhla", "bedna", "crate", "box", "krabice"],
  ["barrel", "sud"],
  ["food", "jídlo", "jidlo", "fruit", "ovoce", "burger", "pizza"],
  ["water", "voda", "lake", "jezero", "pond", "rybník", "river", "řeka"],
  ["bridge", "most"],
  ["sign", "cedule", "nápis", "board", "tabule"],
  ["door", "dveře", "dvere", "gate", "brána"],
  ["wall", "zeď", "zed", "stěna"],
  ["tower", "věž", "vez"],
  ["shop", "obchod", "store", "stall", "stánek"],
  ["treadmill", "běžecký pás", "pas"],
  ["gift", "dárek", "darek", "present"],
  ["sand", "písek", "beach", "pláž", "desert", "poušť"],
  ["snow", "sníh", "ice", "led", "winter", "zima"],
];

const fold = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

// "trees" → "tree", "boulders" → "boulder", "bushes" → "bush"; Czech words stay (the synonym list has the forms).
const stem = (w) => (w.length > 4 && /(sh|ch|x|s)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w);

/** The words in a name or path: camelCase and separators split, numbers dropped, accents folded. */
function words(text) {
  return String(text || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-zÀ-ɏ]+/)
    .map(fold)
    .filter((w) => w.length > 1);
}

const GROUPS = new Map();
for (const group of SYNONYMS) {
  const set = new Set(group.flatMap((g) => words(g).map(stem)));
  for (const w of set) GROUPS.set(w, set);
}

/** A query word and every word that means the same. */
function expand(word) {
  const w = stem(fold(word));
  return [...new Set([w, ...(GROUPS.get(w) || [])])];
}

/** The same hash the Assets screen names its cached thumbnails with (src/lib/library.js). */
function hashKey(text) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822519);
  }
  return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).padEnd(12, "0");
}

/** The model's picture on disk: its _preview file, else the Assets screen's thumbnail (src/viewer/thumbs.js), else null. */
function pictureOf(item, { root, thumbDir }) {
  if (item.thumb) {
    const full = path.join(root, item.thumb);
    if (fs.existsSync(full)) return full;
  }
  if (!thumbDir) return null;
  const versions = item.type === "roblox" ? ["v8s", "v8p"] : ["v3"];
  for (const v of versions) {
    const key = hashKey(`${item.id}|${item.mtime}|${v}`);
    for (const name of [`${key}.png`, `${key}-p.png`]) {
      const full = path.join(thumbDir, name);
      if (fs.existsSync(full)) return full;
    }
  }
  return null;
}

// The agent's own builds from primitives (the blocky palm) rank under real models.
const isPrimitiveBuild = (it) => /primitive|built from (roblox[- ])?parts|from parts/i.test(`${it.info?.notes || ""} ${it.info?.description || ""}`);

/** One entry per model: its word sets by weight. */
function buildIndex(items) {
  return (items || [])
    .filter((it) => it && it.kind === "models")
    .map((it) => {
      const strong = new Set([...words(it.title), ...(it.tags || []).flatMap(words), ...(it.info?.tags || []).flatMap(words)].map(stem));
      const folder = new Set([...words(it.category), ...words(it.sub)].map(stem));
      const weak = new Set([...words(path.basename(String(it.id || "").split("#")[0])), ...words(it.info?.description), ...words(it.info?.kind)].map(stem));
      return { item: it, strong, folder, weak, score: Number(it.info?.score) || 0, primitive: isPrimitiveBuild(it) };
    });
}

/** The models that match the query, best first: [{ id, title, file, type, category, tris, size, item, score }]. */
function search(index, query, { limit = 8 } = {}) {
  const asked = words(query).filter((w) => !["model", "asset", "the", "a"].includes(w));
  if (!asked.length) return [];
  const out = [];
  for (const e of index) {
    let score = 0;
    let matched = 0;
    for (const w of asked) {
      const forms = expand(w);
      const hit = (set) => forms.some((f) => set.has(f));
      const s = hit(e.strong) ? 6 : hit(e.folder) ? 3 : hit(e.weak) ? 2 : 0;
      if (s) matched++;
      score += s;
    }
    if (!matched) continue;
    score += matched === asked.length ? 4 : 0;
    score += Math.min(3, e.score / 3);
    if (e.primitive) score -= 8;
    if (e.item.category === "RoMaker") score -= 2;
    out.push({ score, e });
  }
  return out
    .sort((a, b) => b.score - a.score || String(a.e.item.title).localeCompare(String(b.e.item.title)))
    .slice(0, limit)
    .map(({ score, e }) => ({
      id: e.item.id,
      title: e.item.title,
      file: String(e.item.id).split("#")[0],
      type: e.item.type,
      format: e.item.format,
      category: [e.item.category, e.item.sub].filter(Boolean).join(" / "),
      tris: e.item.info?.tris || e.item.info?.triangles || null,
      size: e.item.info?.size || e.item.info?.dims || null,
      parts: e.item.info?.parts || null,
      primitive: e.primitive,
      score: Math.round(score * 10) / 10,
      item: e.item,
    }));
}

module.exports = { SYNONYMS, words, expand, stem, hashKey, pictureOf, buildIndex, search, isPrimitiveBuild };
