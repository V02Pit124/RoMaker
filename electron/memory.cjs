// A game's memory (redesign piece 2): games/<id>/memory.md holds what the owner told us about THIS game and the
// calls agents made that the owner should check. Every agent working on the game gets it in its system prompt on
// every turn (agent.cjs), and records new lines by ending a reply with a ```remember block.
const fs = require("node:fs");
const path = require("node:path");

const OWNER = "## Owner said";
const CALLS = "## Agent's calls (check these)";
const LINE = /^- (\d{4}-\d{2}-\d{2}): (.+)$/;

const MEMORY_RULES = [
  "## This game's memory (the owner's instructions; read before anything else)",
  "- These lines are what the owner told us about THIS game. The newest owner line wins over plans, role pages, examples and your own taste.",
  "- The moment the owner gives an instruction, a preference or a decision about this game, record it: end your reply with a block",
  "  ```remember",
  "  owner: <the instruction in one sentence, the owner's own words in quotes when they matter>",
  "  ```",
  "  When you decide something the owner never said, record it as `call: <what you decided and why>` so the owner can check it.",
  "- In a chat, when something isn't covered here or in the brief, ask instead of guessing. In an unattended run, decide, record a call, and carry on.",
].join("\n");

function memoryPath(root, gameId) {
  return path.join(root, "games", gameId, "memory.md");
}

const norm = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
const day = (d) => {
  const x = d instanceof Date ? d : new Date(d);
  const p = (n) => String(n).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};

function gameName(root, gameId) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "games", gameId, "game.json"), "utf8")).name || gameId;
  } catch {
    return gameId;
  }
}

function versionOf(file) {
  try {
    return fs.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
}

function parse(md) {
  const out = { owner: [], calls: [] };
  let into = null;
  for (const raw of String(md || "").split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (line.startsWith("## ")) {
      into = line === OWNER ? "owner" : line === CALLS ? "calls" : null;
      continue;
    }
    const m = into && line.match(LINE);
    if (m) out[into].push({ date: m[1], text: m[2].trim() });
  }
  return out;
}

/** { owner: Line[], calls: Line[], version } where Line = { date: "YYYY-MM-DD", text }. version = mtime (0 = no file). */
function readMemory(root, gameId) {
  const file = memoryPath(root, gameId);
  let md = "";
  try {
    md = fs.readFileSync(file, "utf8");
  } catch {
    return { owner: [], calls: [], version: 0 };
  }
  return { ...parse(md), version: versionOf(file) };
}

function render(name, { owner, calls }) {
  const lines = (list) => list.filter((l) => clean(l.text)).map((l) => `- ${l.date}: ${clean(l.text)}`);
  return [
    `# Memory: ${name}`,
    "",
    "What the owner told us about this game, and the calls agents made that the owner should check.",
    "The newest owner line wins. Every agent working on this game reads this first and adds to it.",
    "",
    OWNER,
    ...lines(owner),
    "",
    CALLS,
    ...lines(calls),
    "",
  ].join("\n");
}

function write(root, gameId, lists) {
  const file = memoryPath(root, gameId);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const part = `${file}.part`;
  fs.writeFileSync(part, render(gameName(root, gameId), lists), "utf8");
  fs.renameSync(part, file);
  return versionOf(file);
}

/** Replaces the whole memory (the app's Memory panel). */
function saveMemory(root, gameId, { owner = [], calls = [] } = {}) {
  const valid = (l) => l && /^\d{4}-\d{2}-\d{2}$/.test(l.date) && clean(l.text);
  return { version: write(root, gameId, { owner: owner.filter(valid), calls: calls.filter(valid) }) };
}

/** Appends new lines (an agent's ```remember block); a line already there (same words, any case) is skipped. */
function addMemory(root, gameId, items, now = new Date()) {
  const m = readMemory(root, gameId);
  const lists = { owner: [...m.owner], calls: [...m.calls] };
  const added = [];
  for (const item of items || []) {
    const text = clean(item?.text);
    if (!text) continue;
    const list = item.kind === "call" ? lists.calls : lists.owner;
    if (list.some((l) => norm(l.text) === norm(text))) continue;
    const line = { date: day(now), text };
    list.push(line);
    added.push(line);
  }
  if (!added.length) return { added, version: m.version };
  return { added, version: write(root, gameId, lists) };
}

/** The items of every ```remember block in a reply: "owner: …" or "call: …" (a line without a prefix = owner). */
function parseRemember(text) {
  const out = [];
  const re = /```remember[^\n]*\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(String(text || "")))) {
    for (const raw of m[1].split(/\r?\n/)) {
      const line = raw.replace(/^\s*[-*]\s*/, "").trim();
      if (!line) continue;
      const p = line.match(/^(owner|call)\s*:\s*(.+)$/i);
      out.push(p ? { kind: p[1].toLowerCase(), text: p[2].trim() } : { kind: "owner", text: line });
    }
  }
  return out;
}

/** The block for a system prompt: the rules, the file's path, then the lines (newest first) up to `cap` characters. */
function memoryPrompt(root, gameId, cap = 8000) {
  const file = memoryPath(root, gameId);
  const m = readMemory(root, gameId);
  const head = `${MEMORY_RULES}\nMemory file: ${file}`;
  if (!m.owner.length && !m.calls.length) return `${head}\nMemory is empty so far.`;
  const out = [];
  let used = 0;
  let cut = false;
  const take = (title, list) => {
    if (!list.length || cut) return;
    const rows = [];
    for (const l of [...list].reverse()) {
      const row = `- ${l.date}: ${l.text}`;
      if (used + row.length + 1 > cap) {
        cut = true;
        break;
      }
      rows.push(row);
      used += row.length + 1;
    }
    if (rows.length) out.push(`${title} (newest first):`, ...rows);
  };
  take("Owner said", m.owner);
  take("Agent's calls (the owner should check these)", m.calls);
  if (cut) out.push(`(Older lines are left out here: Read ${file} for all of them.)`);
  return `${head}\n${out.join("\n")}`;
}

module.exports = { memoryPath, readMemory, addMemory, saveMemory, parseRemember, memoryPrompt, MEMORY_RULES };
