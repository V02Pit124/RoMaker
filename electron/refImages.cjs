// The owner's reference pictures, all in one place (library/ref-images), so every agent can find them again.
// The owner asked (2026-12-07): "reference a obrázky vždy ukládej do aplikace, ať ke všem vždy mám přístup".
// Before this, pictures sent in a chat stayed in data/attachments/<chat>/<time>/ and game references in
// games/<id>/references/ (git-ignored), so the next game never saw them.
//
// Layout:  library/ref-images/index.json   one entry per picture (tags, where it came from, a note)
//          library/ref-images/files/<sha1-16>.<ext>   the picture itself (the same picture is stored once)
// Nothing is ever deleted here: hide() only hides an entry from searches.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const STOP = new Set(["png", "jpg", "jpeg", "webp", "gif", "img", "image", "screenshot", "copy", "final", "the", "and", "a", "of", "ref", "new"]);

/** Words of a file name as tags: "01-07_Cow_Rare (2).png" → ["cow", "rare"]. Numbers and filler words are dropped. */
function tagsFromName(name) {
  return [...new Set(
    String(name || "")
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .toLowerCase()
      .normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 1 && !/^\d+$/.test(w) && !STOP.has(w)),
  )];
}

const cleanTags = (tags) => [...new Set((Array.isArray(tags) ? tags : String(tags || "").split(/[,;]/)).map((t) => String(t).trim().toLowerCase()).filter(Boolean))];

class RefLibrary {
  constructor(root) {
    this.root = root;
    this.indexFile = path.join(root, "index.json");
    this.entries = null;
  }

  load() {
    if (this.entries) return this.entries;
    try {
      this.entries = JSON.parse(fs.readFileSync(this.indexFile, "utf8")).entries || [];
    } catch {
      this.entries = [];
    }
    return this.entries;
  }

  save() {
    fs.mkdirSync(this.root, { recursive: true });
    const tmp = this.indexFile + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify({ version: 1, entries: this.entries }, null, 1));
    fs.renameSync(tmp, this.indexFile);
  }

  abs(entry) {
    return path.join(this.root, entry.file);
  }

  /** Stores one picture (copied, never moved). The same picture again only adds tags and fills empty fields. */
  add(file, { tags = [], source = "", game = "", chat = "", note = "", name = "" } = {}, { write = true } = {}) {
    const ext = path.extname(file).toLowerCase();
    if (!IMAGE_EXT.has(ext)) throw new Error(`Not a picture: ${path.basename(file)}`);
    const bytes = fs.readFileSync(file);
    const id = crypto.createHash("sha1").update(bytes).digest("hex").slice(0, 16);
    const entries = this.load();
    const all = cleanTags([...cleanTags(tags), ...tagsFromName(name || path.basename(file)), ...(game ? [String(game).toLowerCase()] : [])]);
    let e = entries.find((x) => x.id === id);
    if (e) {
      e.tags = cleanTags([...e.tags, ...all]);
      for (const [k, v] of Object.entries({ source, game, chat, note })) if (v && !e[k]) e[k] = v;
      if (e.hidden && write) delete e.hidden;
    } else {
      const rel = `files/${id}${ext === ".jpeg" ? ".jpg" : ext}`;
      const dest = path.join(this.root, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (!fs.existsSync(dest)) fs.writeFileSync(dest, bytes);
      e = { id, file: rel, name: name || path.basename(file), tags: all, source, game, chat, note, addedAt: new Date().toISOString(), bytes: bytes.length };
      entries.push(e);
    }
    if (write) this.save();
    return e;
  }

  /** Every picture in a folder (and its subfolders). Returns how many were new. */
  importDir(dir, opts = {}, { tagFolders = true } = {}) {
    const before = this.load().length;
    const walk = (d, folderTags) => {
      for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, ent.name);
        if (ent.isDirectory()) walk(p, tagFolders ? [...folderTags, ...tagsFromName(ent.name)] : folderTags);
        else if (IMAGE_EXT.has(path.extname(ent.name).toLowerCase())) this.add(p, { ...opts, tags: [...cleanTags(opts.tags), ...folderTags] }, { write: false });
      }
    };
    walk(dir, []);
    this.save();
    return this.load().length - before;
  }

  /** Best matches first. query = free words; tags = all must match; game = only that game's pictures plus general ones. */
  find({ query = "", tags = [], game = "", limit = 24, includeHidden = false } = {}) {
    const words = tagsFromName(query).concat(cleanTags(query.split(/\s+/)).filter((w) => w.length > 1));
    const need = cleanTags(tags);
    const g = String(game || "").toLowerCase();
    const scored = [];
    for (const e of this.load()) {
      if (e.hidden && !includeHidden) continue;
      if (need.length && !need.every((t) => e.tags.includes(t))) continue;
      if (g && e.game && e.game.toLowerCase() !== g) continue;
      const hay = `${e.name} ${e.note} ${e.tags.join(" ")}`.toLowerCase();
      let s = need.length ? 1 : 0;
      for (const w of new Set(words)) {
        if (e.tags.includes(w)) s += 3;
        else if (hay.includes(w)) s += 1;
      }
      if (words.length && s === (need.length ? 1 : 0)) continue;
      if (g && e.game) s += 0.5;
      scored.push({ e, s });
    }
    scored.sort((a, b) => b.s - a.s || String(b.e.addedAt).localeCompare(String(a.e.addedAt)));
    return scored.slice(0, limit).map(({ e }) => ({ ...e, path: this.abs(e) }));
  }

  update(id, { tags, addTags, note, hidden } = {}) {
    const e = this.load().find((x) => x.id === id);
    if (!e) throw new Error(`No reference ${id}.`);
    if (tags) e.tags = cleanTags(tags);
    if (addTags) e.tags = cleanTags([...e.tags, ...cleanTags(addTags)]);
    if (note !== undefined) e.note = String(note);
    if (hidden !== undefined) { if (hidden) e.hidden = true; else delete e.hidden; }
    this.save();
    return e;
  }

  /** Tag → how many pictures carry it, most used first (for the filter chips). */
  tagCounts() {
    const c = new Map();
    for (const e of this.load()) if (!e.hidden) for (const t of e.tags) c.set(t, (c.get(t) || 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count }));
  }
}

module.exports = { RefLibrary, tagsFromName, cleanTags, IMAGE_EXT };
