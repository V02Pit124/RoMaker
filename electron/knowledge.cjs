// The Knowledge page: a picture of everything the agents read before they work (owner, 2026-12-03: "a nice
// visualisation of the vault, so I know where things go and how it works"). Built from the atlas skill's topic pages,
// the installed skills, the vault's folders and the saved chats (which skills agents really opened).
const fs = require("node:fs");
const path = require("node:path");
const { skillsOpened } = require("./skillRouter.cjs");

// Each workshop: the atlas page, the vault folder and how it is shown.
const TOPICS = [
  { id: "animation", label: "Animation", folder: "04 Animations", icon: "PersonStanding", hue: 268 },
  { id: "vfx", label: "VFX", folder: "02 VFX", icon: "Sparkles", hue: 300 },
  { id: "ui", label: "UI", folder: "05 UI", icon: "LayoutPanelTop", hue: 210 },
  { id: "models", label: "Models", folder: "03 Modeling", icon: "Shapes", hue: 160 },
  { id: "map", label: "Map", folder: "06 Map", icon: "Map", hue: 130 },
  { id: "scripts", label: "Scripts", folder: "08 Scripts", icon: "Braces", hue: 40 },
  { id: "sounds", label: "Sounds", folder: "07 Sounds", icon: "AudioLines", hue: 18 },
  { id: "studio", label: "Studio & testing", folder: "10 Tools", icon: "MonitorPlay", hue: 190 },
  { id: "games", label: "Game design", folder: "01 Games", icon: "Gamepad2", hue: 330 },
  { id: "quality", label: "Quality", folder: null, icon: "BadgeCheck", hue: 90 },
];

// How a message travels (shown as the strip on top of the page).
const FLOW = [
  { id: "ask", label: "You ask", text: "A message, a brief or a night step." },
  { id: "atlas", label: "Atlas page", text: "RoMaker picks the workshops it touches and the atlas page for each." },
  { id: "skills", label: "Skills", text: "The agent must open every skill on the page. RoMaker checks it and sends it back if it skips one." },
  { id: "vault", label: "Vault", text: "Playbook, ⚠️ lessons, recipes and breakdowns, plus a search of the whole vault." },
  { id: "build", label: "Build & check", text: "Library assets first, then the work, then a comparison with your references and rules." },
  { id: "remember", label: "Memory", text: "Your instructions go to the game's memory; every step goes to the work log, so nothing is lost when it forgets." },
];

const SKILL_RE = /`([a-z0-9][a-z0-9-]{2,})`/g;

/** The title and the skill names a topic page lists in its "## Skills" section. */
function parseAtlasPage(md) {
  const text = String(md || "");
  const title = ((text.match(/^# (.+)$/m) || [])[1] || "").split(" — ")[0].trim();
  const start = text.search(/^## Skills/m);
  const skills = [];
  const mentions = [];
  if (start >= 0) {
    const rest = text.slice(start + 3);
    const end = rest.search(/^## /m);
    const section = end >= 0 ? rest.slice(0, end) : rest;
    // The `name` that opens a numbered step is a skill. Other `names` in the section may be skills or a skill's
    // reference files, so the caller keeps them only when they are installed. Paths in backticks hold a backslash
    // or a dot and never match; references to other topic pages such as `vfx` or `scripts` are left out.
    const topicIds = new Set(TOPICS.map((t) => t.id));
    for (const line of section.split(/\r?\n/)) {
      const head = line.match(/^\s*\d+\.\s+`([a-z0-9][a-z0-9-]{2,})`/);
      if (head && !topicIds.has(head[1])) skills.push(head[1]);
      for (const m of line.matchAll(SKILL_RE)) if (m[1] !== head?.[1] && !topicIds.has(m[1])) mentions.push(m[1]);
    }
  }
  const unique = [...new Set(skills)];
  return { title, skills: unique, mentions: [...new Set(mentions)].filter((n) => !unique.includes(n)) };
}

function walk(dir, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.toLowerCase().endsWith(".md")) out.push(p);
  }
  return out;
}

/** Notes, own lessons (L###) and LihFolk library notes in one vault workshop folder. */
function vaultStats(vaultDir, folder) {
  if (!vaultDir || !folder) return { notes: 0, lessons: 0, library: 0 };
  const files = walk(path.join(vaultDir, folder));
  return {
    notes: files.length,
    lessons: files.filter((f) => /^L\d{3}\b/.test(path.basename(f))).length,
    library: files.filter((f) => f.includes(`${path.sep}70 Knihovna LihFolk${path.sep}`)).length,
  };
}

/** Which skills agents opened and skipped, over every saved chat. */
function skillUsage(files) {
  const u = { replies: 0, repliesWithSkills: 0, opened: {}, missed: {} };
  for (const f of files) {
    let chat;
    try {
      chat = JSON.parse(fs.readFileSync(f, "utf8"));
    } catch {
      continue;
    }
    for (const m of chat.messages || []) {
      if (m.role !== "assistant") continue;
      u.replies++;
      const opened = skillsOpened(m.blocks || []);
      if (opened.length) u.repliesWithSkills++;
      for (const s of opened) u.opened[s] = (u.opened[s] || 0) + 1;
      for (const s of m.skills?.missing || []) u.missed[s] = (u.missed[s] || 0) + 1;
    }
  }
  return u;
}

function skillDescription(libraryRoot, name) {
  try {
    const head = fs.readFileSync(path.join(libraryRoot, "skills", name, "SKILL.md"), "utf8").slice(0, 3000);
    const m = head.match(/^description:\s*(?:>-?\s*\n((?:\s+.+\n?)+)|'((?:[^']|'')*)'|"([^"]*)"|(.+))$/m);
    const raw = m ? m[1] || m[2] || m[3] || m[4] || "" : "";
    return raw.replace(/''/g, "'").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}

function chatFiles(root, dataDir) {
  const out = [];
  const add = (dir) => {
    try {
      for (const f of fs.readdirSync(dir)) if (f.endsWith(".json")) out.push(path.join(dir, f));
    } catch {}
  };
  add(path.join(dataDir, "chats"));
  try {
    for (const g of fs.readdirSync(path.join(root, "games"))) add(path.join(root, "games", g, "chats"));
  } catch {}
  return out;
}

/** Everything the Knowledge page shows. */
function knowledgeMap({ root, libraryRoot, vaultDir, dataDir }) {
  const atlasDir = path.join(libraryRoot, "skills", "romaker-atlas");
  const usage = skillUsage(chatFiles(root, dataDir));
  // "library" (RoMaker's skills), "plugin" (a plugin RoMaker ships, e.g. vfxmith) or false (not on this PC for RoMaker).
  const plugins = (() => {
    try {
      return fs.readdirSync(path.join(libraryRoot, "plugins")).map((p) => path.join(libraryRoot, "plugins", p, "skills"));
    } catch {
      return [];
    }
  })();
  const installed = (name) => (fs.existsSync(path.join(libraryRoot, "skills", name, "SKILL.md")) ? "library" : plugins.some((d) => fs.existsSync(path.join(d, name, "SKILL.md"))) ? "plugin" : false);
  const topics = TOPICS.map((t) => {
    let page = "";
    try {
      page = fs.readFileSync(path.join(atlasDir, "topics", `${t.id}.md`), "utf8");
    } catch {}
    const parsed = parseAtlasPage(page);
    const skills = [...parsed.skills, ...parsed.mentions.filter((name) => installed(name))];
    return {
      ...t,
      page,
      vault: vaultStats(vaultDir, t.folder),
      vaultPath: vaultDir && t.folder ? path.join(vaultDir, t.folder) : "",
      skills: skills.map((name) => ({ name, installed: installed(name), description: skillDescription(libraryRoot, name), opened: usage.opened[name] || 0, missed: usage.missed[name] || 0 })),
    };
  });
  let sources = "";
  try {
    sources = fs.readFileSync(path.join(atlasDir, "topics", "sources.md"), "utf8");
  } catch {}
  const vaultFound = Boolean(vaultDir) && fs.existsSync(vaultDir);
  return {
    flow: FLOW,
    topics,
    sources,
    atlas: fs.existsSync(path.join(atlasDir, "SKILL.md")),
    vault: { found: vaultFound, path: vaultDir || "", notes: vaultFound ? walk(vaultDir).length : 0 },
    usage: { replies: usage.replies, repliesWithSkills: usage.repliesWithSkills, opened: usage.opened, missed: usage.missed },
  };
}

module.exports = { TOPICS, FLOW, parseAtlasPage, vaultStats, skillUsage, knowledgeMap };
