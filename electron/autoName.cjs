// Names the library pieces the split could only call "Model 3" or "Mesh 1": their thumbnails go on
// numbered contact sheets, Claude looks at each sheet and says what every piece is, and the names are
// saved as title overrides (library/.romaker/state.json). The files themselves are never touched.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

const SHEET = { cols: 6, rows: 5, w: 256, h: 192 };
const PER_SHEET = SHEET.cols * SHEET.rows;
const FALLBACK = /^(Model|Mesh|Part|Union) \d+$/;

const isFallbackTitle = (title) => FALLBACK.test(String(title || ""));

/** Split pieces (id with "#") still under a fallback title, with a drawn picture and no saved title. */
function pickUnnamed(items, overrides = {}, limit = 120) {
  const out = [];
  for (const it of items) {
    if (out.length >= limit) break;
    if (!String(it.id).includes("#") || !it.thumbFile || !isFallbackTitle(it.title)) continue;
    if (typeof overrides[it.id]?.title === "string" && overrides[it.id].title.trim()) continue;
    out.push(it);
  }
  return out;
}

const titleCase = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/** The names in Claude's answer ({"0": "Name", ...}), one per tile; null where none was given. */
function parseNames(text, count) {
  const names = new Array(count).fill(null);
  const m = String(text || "").match(/\{[\s\S]*\}/);
  if (!m) return names;
  let obj;
  try {
    obj = JSON.parse(m[0]);
  } catch {
    return names;
  }
  for (let i = 0; i < count; i++) {
    const v = obj[String(i)];
    if (typeof v !== "string") continue;
    const clean = titleCase(v.replace(/[^\p{L}\p{N} '&-]/gu, " ").replace(/\s+/g, " ").trim()).split(" ").slice(0, 7).join(" ").slice(0, 40).trim();
    if (clean) names[i] = clean;
  }
  return names;
}

/** id → title; a name used more than once in the same file gets " 2", " 3", ... from its second use. */
function titlesFor(items, names) {
  const seen = new Map();
  const out = {};
  items.forEach((it, i) => {
    const name = names[i];
    if (!name) return;
    const key = `${String(it.id).split("#")[0]}|${name}`;
    const n = (seen.get(key) || 0) + 1;
    seen.set(key, n);
    out[it.id] = n > 1 ? `${name} ${n}` : name;
  });
  return out;
}

async function makeSheet(sharp, thumbsDir, items, file) {
  const tiles = [];
  for (let k = 0; k < items.length; k++) {
    const left = (k % SHEET.cols) * SHEET.w;
    const top = Math.floor(k / SHEET.cols) * SHEET.h;
    let img;
    try {
      img = await sharp(path.join(thumbsDir, items[k].thumbFile)).resize(SHEET.w, SHEET.h, { fit: "contain", background: "#222" }).toBuffer();
    } catch {
      continue;
    }
    tiles.push({ input: img, left, top });
    const label = `<svg width="${SHEET.w}" height="${SHEET.h}"><rect width="40" height="24" fill="#000a"/><text x="6" y="18" font-family="Arial" font-size="16" fill="#ff0" font-weight="bold">${k}</text><rect width="${SHEET.w}" height="${SHEET.h}" fill="none" stroke="#555"/></svg>`;
    tiles.push({ input: Buffer.from(label), left, top });
  }
  await sharp({ create: { width: SHEET.cols * SHEET.w, height: SHEET.rows * SHEET.h, channels: 3, background: "#111" } }).composite(tiles).png().toFile(file);
}

const PROMPT = (file, count) =>
  `Read the image ${file}. It is a contact sheet of ${count} numbered 3D models from a Roblox asset library (number in the top-left of each tile). ` +
  `Name what each one is in 1-3 plain English words a game maker would search for (e.g. "Buggy Car", "Pine Tree", "Stone Arch", "Wooden Crate"). ` +
  `If a tile is empty or unreadable, use "". Reply with only JSON: {"0": "Name", "1": "Name", ...}.`;

function askClaude(claude, args, cwd, timeout = 240000) {
  return new Promise((resolve, reject) => {
    execFile(claude, args, { cwd, timeout, windowsHide: true, maxBuffer: 4 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err);
      try {
        const j = JSON.parse(stdout);
        resolve({ text: String(j.result || ""), cost: Number(j.total_cost_usd) || 0 });
      } catch {
        resolve({ text: String(stdout), cost: 0 });
      }
    });
  });
}

/**
 * Names `items` (from pickUnnamed): one Claude call per sheet of 30. Saves through library.saveState and
 * returns { named, sheets, cost }. onProgress({ done, total }) after each sheet.
 */
async function autoName({ items, library, claude, sharp, model = "sonnet", onProgress = () => {}, ask = askClaude }) {
  const thumbsDir = path.join(library.root, ".romaker", "thumbs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-names-"));
  let named = 0;
  let cost = 0;
  const sheets = Math.ceil(items.length / PER_SHEET);
  try {
    for (let s = 0; s < sheets; s++) {
      const batch = items.slice(s * PER_SHEET, (s + 1) * PER_SHEET);
      const file = path.join(dir, `sheet-${s}.png`);
      await makeSheet(sharp, thumbsDir, batch, file);
      const args = ["-p", PROMPT(file, batch.length), "--output-format", "json", "--model", model, "--tools", "Read", "--allowedTools", "Read", "--add-dir", dir, "--setting-sources", "project"];
      const { text, cost: c } = await ask(claude, args, dir);
      cost += c;
      const titles = titlesFor(batch, parseNames(text, batch.length));
      const current = library.state().overrides || {};
      const overrides = {};
      for (const [id, title] of Object.entries(titles)) overrides[id] = { ...(current[id] || {}), title };
      if (Object.keys(overrides).length) library.saveState({ overrides });
      named += Object.keys(overrides).length;
      onProgress({ done: s + 1, total: sheets, named });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  return { named, sheets, cost };
}

module.exports = { SHEET, isFallbackTitle, pickUnnamed, parseNames, titlesFor, autoName };
