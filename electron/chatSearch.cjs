// Search in chats: finds the owner's words ("co jsem říkal o tučňákovi") across every chat of every game.
// Chats live in games/<id>/chats/<chatId>.json and data/chats/<chatId>.json. Some old chats are hundreds of MB
// (base64 pictures), so a big file is read in chunks and long strings (the pictures) are dropped as they stream
// past; only the title and the text blocks of each message are searched.
const fs = require("node:fs");
const path = require("node:path");

const ID = /^[a-z0-9-]+$/i;
// Files up to this size go through JSON.parse; bigger ones through the streaming reader.
const BIG_FILE = 16 * 1024 * 1024;
// A string longer than this (bytes, escaped) is a picture or a dump, never something the owner said.
const MAX_STRING = 512 * 1024;
const SNIPPET = 160;

const MARKS = /[̀-ͯ]/g;

/** Lower case without diacritics: "Tučňák" → "tucnak". */
function fold(s) {
  return String(s).normalize("NFD").replace(MARKS, "").toLowerCase();
}

// fold() with a map from each folded code unit back to its index in the original string.
function foldMap(s) {
  let out = "";
  const map = [];
  for (let i = 0; i < s.length; ) {
    const cp = s.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const f = fold(ch);
    for (let k = 0; k < f.length; k++) map.push(i);
    out += f;
    i += ch.length;
  }
  map.push(s.length);
  return { out, map };
}

/** About SNIPPET characters of text around the first match of the folded query, or null. */
function snippetFor(text, q) {
  if (!text || !fold(text).includes(q)) return null;
  const { out, map } = foldMap(text);
  const at = out.indexOf(q);
  if (at < 0) return null;
  const start = map[at];
  const end = map[Math.min(at + q.length, map.length - 1)];
  const room = Math.max(0, SNIPPET - (end - start));
  let a = Math.max(0, start - Math.floor(room / 3));
  let b = Math.min(text.length, end + (room - (start - a)));
  a = Math.max(0, Math.min(a, b - SNIPPET));
  let s = text.slice(a, b).replace(/\s+/g, " ").trim();
  if (a > 0) s = "…" + s;
  if (b < text.length) s += "…";
  return s;
}

/**
 * Parses a JSON file in chunks, keeping every value except strings longer than maxString (they become "").
 * Never holds the whole file in memory.
 */
async function parseLarge(file, { maxString = MAX_STRING, chunk = 1 << 20 } = {}) {
  const fh = await fs.promises.open(file, "r");
  const buf = Buffer.alloc(chunk);
  const stack = [];
  let root;
  let done = false;
  let inStr = false;
  let esc = false;
  let parts = [];
  let strLen = 0;
  let over = false;
  let lit = "";

  const put = (v) => {
    const top = stack[stack.length - 1];
    if (!top) {
      root = v;
      done = true;
    } else if (top.arr) top.v.push(v);
    else if (top.expectKey) top.key = v;
    else {
      top.v[top.key] = v;
      top.key = null;
    }
  };
  const endLit = () => {
    if (!lit) return;
    put(JSON.parse(lit));
    lit = "";
  };
  const endStr = () => {
    const v = over ? "" : JSON.parse(`"${Buffer.concat(parts).toString("utf8")}"`);
    parts = [];
    strLen = 0;
    over = false;
    inStr = false;
    put(v);
  };
  const keep = (a, b) => {
    if (over || b <= a) return;
    strLen += b - a;
    if (strLen > maxString) {
      over = true;
      parts = [];
    } else parts.push(Buffer.from(buf.subarray(a, b)));
  };

  try {
    for (;;) {
      const { bytesRead: n } = await fh.read(buf, 0, chunk, null);
      if (!n) break;
      let i = 0;
      let nextQuote = -1;
      let nextSlash = -1;
      const find = (byte, from) => {
        const j = buf.indexOf(byte, from);
        return j < 0 || j >= n ? n : j;
      };
      while (i < n) {
        if (inStr) {
          if (esc) {
            esc = false;
            keep(i, i + 1);
            i++;
            continue;
          }
          // The next quote and backslash in this chunk (n: none), found once and reused until passed.
          if (nextQuote < i) nextQuote = find(0x22, i);
          if (nextSlash < i) nextSlash = find(0x5c, i);
          const j = Math.min(nextQuote, nextSlash);
          keep(i, j);
          if (j >= n) {
            i = n;
            break;
          }
          if (j === nextSlash) {
            esc = true;
            keep(j, j + 1);
            i = j + 1;
          } else {
            i = j + 1;
            endStr();
          }
          continue;
        }
        const b = buf[i++];
        if (b === 0x22) {
          endLit();
          inStr = true;
        } else if (b === 0x7b || b === 0x5b) {
          endLit();
          stack.push({ arr: b === 0x5b, v: b === 0x5b ? [] : {}, key: null, expectKey: b === 0x7b });
        } else if (b === 0x7d || b === 0x5d) {
          endLit();
          const c = stack.pop();
          if (!c) throw new Error("Bad JSON");
          put(c.v);
        } else if (b === 0x3a) {
          endLit();
          const top = stack[stack.length - 1];
          if (top) top.expectKey = false;
        } else if (b === 0x2c) {
          endLit();
          const top = stack[stack.length - 1];
          if (top && !top.arr) top.expectKey = true;
        } else if (b === 0x20 || b === 0x0a || b === 0x0d || b === 0x09) {
          endLit();
        } else lit += String.fromCharCode(b);
      }
    }
    endLit();
  } finally {
    await fh.close();
  }
  if (!done || stack.length || inStr) throw new Error("Bad JSON");
  return root;
}

async function readChat(file, bigFile) {
  const { size } = await fs.promises.stat(file);
  if (size <= bigFile) return JSON.parse(await fs.promises.readFile(file, "utf8"));
  return parseLarge(file);
}

// Every chat file with the game it belongs to, newest first.
async function chatFiles(root, dataDir) {
  const out = [];
  const scan = async (dir, gameId) => {
    let names = [];
    try {
      names = await fs.promises.readdir(dir);
    } catch {
      return;
    }
    for (const f of names) {
      if (!f.endsWith(".json") || !ID.test(f.slice(0, -5))) continue;
      const file = path.join(dir, f);
      try {
        const st = await fs.promises.stat(file);
        if (st.isFile()) out.push({ file, id: f.slice(0, -5), gameId, mtime: st.mtimeMs });
      } catch {}
    }
  };
  if (dataDir) await scan(path.join(dataDir, "chats"), null);
  if (root) {
    let games = [];
    try {
      games = await fs.promises.readdir(path.join(root, "games"), { withFileTypes: true });
    } catch {}
    for (const e of games) if (e.isDirectory() && ID.test(e.name)) await scan(path.join(root, "games", e.name, "chats"), e.name);
  }
  return out.sort((a, b) => b.mtime - a.mtime);
}

function textOf(message) {
  if (!Array.isArray(message?.blocks)) return "";
  return message.blocks
    .filter((b) => b && b.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("\n\n");
}

/**
 * Finds messages whose text contains the query (ignoring case and diacritics).
 * → [{ chatId, gameId, title, at, role, snippet }], newest chats first, at most `limit` hits.
 */
async function searchChats({ root, dataDir, query, limit = 50, bigFile = BIG_FILE } = {}) {
  const q = fold(String(query || "").trim()).replace(/\s+/g, " ");
  if (q.length < 2) return [];
  const hits = [];
  for (const f of await chatFiles(root, dataDir)) {
    if (hits.length >= limit) break;
    let chat;
    try {
      chat = await readChat(f.file, bigFile);
    } catch {
      continue;
    }
    if (!chat || typeof chat !== "object") continue;
    const base = { chatId: chat.id || f.id, gameId: chat.gameId || f.gameId || null, title: chat.title || "Untitled chat" };
    const titleHit = snippetFor(base.title, q);
    if (titleHit) hits.push({ ...base, at: chat.updatedAt || f.mtime, role: "title", snippet: titleHit });
    const messages = Array.isArray(chat.messages) ? chat.messages : [];
    // Newest messages first: "what did I say last" is the usual question.
    for (let i = messages.length - 1; i >= 0 && hits.length < limit; i--) {
      const m = messages[i];
      if (!m || m.auto) continue;
      const snippet = snippetFor(textOf(m).replace(/\s+/g, " "), q);
      if (snippet) hits.push({ ...base, at: m.at || chat.updatedAt || f.mtime, role: m.role || "assistant", snippet });
    }
  }
  return hits.slice(0, limit);
}

module.exports = { searchChats, parseLarge, fold, snippetFor };
