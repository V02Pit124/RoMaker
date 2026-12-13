// Which of the owner's skills a turn must open, and whether it did (redesign piece 2b: skills and vault, always).
// The owner found that agents rarely open their skills (3 of 9 replies did, Brainstorm 0 of 4), because the prompt
// only advised it. RoMaker now decides the skills itself, tells the agent in every message, checks the tool calls
// afterwards, and sends the agent back once when it built or answered at length without them.

// Every chat opens the atlas first (library/skills/romaker-atlas: where every skill, vault note and asset is).
const ATLAS = "romaker-atlas";

// The atlas page for each topic id (topics/<page>.md), and the pages a mode always touches.
const ATLAS_PAGE = { ui: "ui", animation: "animation", vfx: "vfx", camera: "vfx", skill: "vfx", models: "models", map: "map", scripts: "scripts", sounds: "sounds", studio: "studio", treadmill: "models", studanimals: "models", newgame: "games" };
const MODE_PAGES = { brainstorm: ["games"], animate: ["animation"], vfx: ["vfx"], model: ["models"], reference: ["vfx"] };

// Every chat of a mode opens these.
const MODE_SKILLS = {
  brainstorm: ["vaultmax", "vault-games"],
  build: ["vaultmax"],
  reference: ["vaultmax", "vault-vfx", "vfx-video-breakdown"],
  vfx: ["romaker-vfx", "vault-vfx", "vfx-reference-library", "romaker-camera", "anim-vfx-craft"],
  model: ["vault-modeling", "roblox-blender-modeling"],
  crew: ["vaultmax"],
  animate: ["romaker-animator", "vault-animation", "anim-vfx-craft"],
};

// Modes that work on one kind of file keep to their own skills; the others add skills by what the message is about.
const TOPIC_MODES = new Set(["brainstorm", "build", "reference", "crew"]);

// Word starts (Czech and English) → the workshop skills. `house` lists the UI house styles: the one named in the
// game's brief or memory wins, else the vault's default for menus (romaker-stud-ui: vault-ui's "building a menu" entry).
const TOPICS = [
  { id: "ui", stems: ["ui", "gui", "hud", "menu", "tlačítk", "button", "okno", "okna", "oken", "obrazovk", "screen", "shop", "obchod", "inventář", "inventor", "backpack", "ikon", "icon", "font", "window", "popup", "karta", "karty", "card", "leaderboard", "žebříč"], skills: ["vault-ui", "roblox-ui-builder"], house: ["romaker-stud-ui", "folk-stud-ui", "lihfolk-ui", "rei-ultra-ui", "stud-ui-clean-roblox"] },
  { id: "animation", stems: ["animac", "animat", "anim", "chůz", "walk", "běh", "sprint", "emote", "póz", "pose", "keyframe", "útok", "attack", "throw", "hodu", "skok", "jump"], skills: ["romaker-animator", "vault-animation", "anim-vfx-craft"] },
  { id: "vfx", stems: ["vfx", "efekt", "effect", "partikl", "částic", "particle", "aura", "slash", "výbuch", "explos", "beam", "trail", "shockwave", "glow", "záře", "kouř", "smoke", "oheň", "ohniv", "fire", "vod", "water", "blesk", "lightning", "elektr", "dopad", "impact"], skills: ["romaker-vfx", "vault-vfx", "vfx-reference-library", "anim-vfx-craft"] },
  // Camera feel (R15 switch phase 6, 2026-12-05): one home for every shake / FOV / impact-frame number.
  { id: "camera", stems: ["camera shake", "screen shake", "shake", "třes", "zatřes", "fov", "impact frame", "impact-frame", "hit-stop", "hitstop", "hit stop", "screen flash", "negativ"], skills: ["romaker-camera", "romaker-vfx"] },
  // A whole skill (cast animation + burst + camera): the R15 skill template is reached in one step.
  { id: "skill", stems: ["skill", "schopnost", "abilit", "ultimate", "ulti", "kouzl", "spell"], skills: ["vfx-reference-library", "romaker-vfx", "romaker-camera", "romaker-animator"] },
  { id: "models", stems: ["model", "mesh", "blender", "strom", "tree", "budov", "building", "asset", "prop", "rekvizit", "zvíře", "zvířat", "animal"], skills: ["vault-modeling", "roblox-blender-modeling"] },
  // Stud-style animals (2026-12-07): built from the 176-animal reference pack by romaker-stud-animals. Also opened on
  // the Modeling page (alsoIn), where animals are asked for most.
  { id: "studanimals", alsoIn: ["model"], stems: ["stud styl", "stud-styl", "stud style", "stud zvíř", "stud animal", "zvíře", "zvířat", "zvířát", "animal", "creature", "stvoření", "chick", "kuře", "kuřát", "mazlíč", "pet"], skills: ["romaker-stud-animals"] },
  { id: "map", stems: ["mapa", "mapu", "mapy", "map", "terén", "terrain", "lobby", "svět", "world", "ostrov", "island"], skills: ["vault-map", "romaker-maps"] },
  { id: "scripts", stems: ["script", "skript", "systém", "system", "datastore", "remote", "leaderboard", "žebříč", "ukládá", "uložen", "save", "monetiz", "gamepass", "luau", "kód", "code"], skills: ["vault-scripts", "roblox-system-builder"] },
  { id: "sounds", stems: ["zvuk", "sound", "hudb", "music", "sfx", "audio"], skills: ["vault-sounds", "lihfolk-sfx", "anim-vfx-craft"] },
  { id: "studio", stems: ["playtest", "upload", "nahraj", "nahrát", "plugin", "studio"], skills: ["vault-studio-tools"] },
  { id: "treadmill", stems: ["treadmill", "běžeck", "běžící pás"], skills: ["romaker-treadmills"] },
  { id: "newgame", stems: ["nová hra", "novou hru", "new game", "nápad", "trend"], skills: ["vault-games", "roblox-trend-game"] },
];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A stem matches at the start of a word: "ui" in "UI" or "ui-kit", never inside "uživatel".
const topicRe = (stems) => new RegExp(`(^|[^\\p{L}\\p{N}])(${stems.map(escape).join("|")})`, "iu");
for (const t of TOPICS) t.re = topicRe(t.stems);

const named = (text, name) => new RegExp(`(^|[^\\p{L}\\p{N}-])${escape(name)}(?![\\p{L}\\p{N}-])`, "iu").test(text);

/**
 * The skills this turn must open, in order: the mode's, then each matching workshop's, then any skill the owner
 * names. `context` is the game's brief and memory (for its UI house style); `available` the installed, switched-on
 * skill names (a Set; null keeps every name).
 */
function requiredSkills({ mode, text = "", context = "", available = null }) {
  const out = [ATLAS, ...(MODE_SKILLS[mode] || [])];
  const msg = String(text);
  const about = topicText(msg);
  {
    const main = mainTopics(about);
    for (const t of TOPICS) {
      if (!TOPIC_MODES.has(mode) && !(t.alsoIn || []).includes(mode)) continue;
      if (!main.has(t.id)) continue;
      out.push(...t.skills);
      if (t.house) {
        const chosen = t.house.filter((h) => named(`${msg}\n${context}`, h));
        out.push(...(chosen.length ? chosen : [t.house.find((h) => !available || available.has(h)) || t.house[0]]));
      }
    }
  }
  // A skill the owner names by its name is always opened.
  for (const name of available || []) if (named(msg, name)) out.push(name);
  const seen = new Set();
  return out.filter((s) => !seen.has(s) && seen.add(s) && (!available || available.has(s)));
}

// The owner's words about Claude's own skills ("follow the romaker-maps skill", "otevři skilly", "Skill tool")
// are not about a game ability, so they never pull in the VFX and skill-template workshops (Snap for Animals, 2026-12-06).
const SKILL_TALK = [/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+\s+skills?(?![\p{L}\p{N}])/giu, /(^|[^\p{L}\p{N}])skill\s+tool(?![\p{L}\p{N}])/giu, /(^|[^\p{L}\p{N}])skill(?:y|ů|ech|ama|ům|s)(?![\p{L}\p{N}])/giu];
const topicText = (text) => SKILL_TALK.reduce((t, re) => t.replace(re, " "), String(text));

// A long message (a pasted brief) mentions many things in passing: "karty" for animal cards, "póz" for a rig pose,
// "bez částic" (no particles). In the Snap animals chat (2026-12-07) that forced 9 UI, animation and VFX skills
// (~40K tokens that stayed in the context for every later step) on a pure modelling task. So in a long message a
// topic counts only when it is a main subject: words said with "no/without" do not count, and a topic needs at least
// 40 % of the hits of the most-mentioned one. A short message keeps every topic it names.
const LONG_TEXT = 600;
const MAIN_SHARE = 0.4;
const NEGATED = /(?:^|[^\p{L}\p{N}])(?:bez|žádn\p{L}*|nedělej|nepoužív\p{L}*|zakáz\p{L}*|no|without|not|never|don'?t)\s+(?:\p{L}+\s+){0,1}$/iu;

/** The ids of the topics a message is about (see above). */
function mainTopics(about) {
  const text = String(about);
  if (text.length <= LONG_TEXT) return new Set(TOPICS.filter((t) => t.re.test(text)).map((t) => t.id));
  const hits = new Map();
  for (const t of TOPICS) {
    const re = new RegExp(t.re.source, "giu");
    let n = 0;
    for (const m of text.matchAll(re)) if (!NEGATED.test(text.slice(Math.max(0, m.index - 30), m.index + m[1].length))) n++;
    if (n) hits.set(t.id, n);
  }
  const top = Math.max(0, ...hits.values());
  return new Set([...hits].filter(([, n]) => n >= Math.max(1, top * MAIN_SHARE)).map(([id]) => id));
}

/** The atlas pages (topics/<page>.md) this message touches: the mode's own, then each matching topic's, once each. */
function topicsFor({ mode, text = "" }) {
  const out = [...(MODE_PAGES[mode] || [])];
  const main = mainTopics(topicText(text));
  for (const t of TOPICS) if ((TOPIC_MODES.has(mode) || (t.alsoIn || []).includes(mode)) && main.has(t.id)) out.push(ATLAS_PAGE[t.id] || t.id);
  return [...new Set(out)];
}

// "romaker-library:vault-ui" → "vault-ui"
const bare = (name) => String(name || "").split(":").pop().trim();
const SKILL_FILE = /[\\/]skills[\\/]([^\\/]+)[\\/]/i;

/** The skills a turn opened: Skill tool calls, and reads of a skill's own files (SKILL.md, references). */
function skillsOpened(blocks = []) {
  const out = [];
  for (const b of blocks) {
    if (b?.type !== "tool") continue;
    let name = "";
    if (b.name === "Skill") name = bare(b.input?.skill || b.input?.name);
    else if (b.name === "Read") name = (String(b.input?.file_path || "").match(SKILL_FILE) || [])[1] || "";
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
}

// Tools that change something: files, Studio, Blender, uploads.
const BUILD_TOOL = /^(Edit|Write|MultiEdit|NotebookEdit|PowerShell|Bash)$|^mcp__.+__(execute_luau|multi_edit|insert_asset|execute_blender_code|generate_\w+|upload_image|store_image|save_place|import_asset)$/;
const didBuild = (blocks) => blocks.some((b) => b?.type === "tool" && BUILD_TOOL.test(b.name || ""));
const LONG_ANSWER = 800;

/** What the turn opened and missed; a follow-up is due when it built, or answered at length, without them. */
function skillCheck({ required = [], blocks = [] }) {
  const opened = skillsOpened(blocks);
  const missing = required.filter((s) => !opened.includes(s));
  const said = blocks.filter((b) => b?.type === "text").map((b) => b.text || "").join("\n");
  const real = didBuild(blocks) || said.length > LONG_ANSWER || /```brief/.test(said);
  return { required, opened, missing, needsFollowUp: missing.length > 0 && real };
}

// The reference check (owner, 2026-12-04): the failed job built a whole lobby "from the 20 screenshots" without looking
// at one again. A turn that changed what the player sees must put the result next to a reference before it reports.
const VISUAL_TOOL = /^mcp__.+__(multi_edit|insert_asset|execute_blender_code|generate_\w+)$/;
const LUAU_TOOL = /^mcp__.+__execute_luau$/;
// Luau that creates, moves, recolours or removes things (a read-only script never matches).
const LUAU_CHANGE = /Instance\.new|:Clone\(|\.Parent\s*=[^=]|:Destroy\(|\.(Color|BrickColor|Size|Position|CFrame|Transparency|Material|Text|Image|TextColor3|BackgroundColor3)\s*=[^=]|:PivotTo\(|:ScaleTo\(/;
const COMPARE_TOOL = /^mcp__romaker__compare_with_reference$/;

/** Whether the turn changed what the player or the camera sees (Studio or Blender). */
function changedVisuals(blocks = []) {
  return blocks.some((b) => {
    if (b?.type !== "tool") return false;
    if (VISUAL_TOOL.test(b.name || "")) return true;
    return LUAU_TOOL.test(b.name || "") && LUAU_CHANGE.test(String(b.input?.code || b.input?.script || ""));
  });
}

/** A compare is due when the game has reference pictures and the turn changed visuals without one. */
function compareCheck({ blocks = [], hasRefs = false }) {
  const compared = blocks.some((b) => b?.type === "tool" && COMPARE_TOOL.test(b.name || ""));
  return { compared, needsCompare: Boolean(hasRefs) && !compared && changedVisuals(blocks) };
}

// The playtest bot check (owner, 2026-12-04): a game with test/bot.luau needs a passing run_playtest_bot after the
// turn's last change to scripts or the world before the work counts as done.
const BOT_TOOL = /^mcp__romaker__run_playtest_bot$/;
const SCRIPT_FILE = /\.(luau|lua)$/i;
const RESTORE_TOOL = /^mcp__romaker__restore_snapshot$/;
const isChange = (b) =>
  b?.type === "tool" && (changedVisuals([b]) || RESTORE_TOOL.test(b.name || "") || (/^(Edit|Write|MultiEdit)$/.test(b.name || "") && SCRIPT_FILE.test(String(b.input?.file_path || b.input?.path || ""))));

/** { changed, ran, passed, needsBot }: passed = a bot run after the last change that says PASS. */
function botCheck({ blocks = [], hasBot = false }) {
  let last = -1;
  blocks.forEach((b, i) => {
    if (isChange(b)) last = i;
  });
  const runs = blocks.map((b, i) => ({ b, i })).filter(({ b }) => b?.type === "tool" && BOT_TOOL.test(b.name || ""));
  const passed = runs.some(({ b, i }) => i > last && !b.isError && /^PASS\b/m.test(String(b.result || "")));
  const changed = last >= 0;
  return { changed, ran: runs.length > 0, passed, needsBot: Boolean(hasBot) && changed && !passed };
}

// The library-first check (owner, 2026-12-04): "it had beautiful tree models, but for a palm it built ugly blocky
// ones". Building an object from 4+ plain Parts (Studio Luau, a Luau file, or Blender primitives) without searching the
// library in the same turn is sent back once.
const LIBRARY_TOOL = /^mcp__romaker__(find_asset|insert_library_model|audit_blocky_models)$/;
const PLAIN_PART = /Instance\.new\(\s*["'](Part|WedgePart|CornerWedgePart|TrussPart)["']/g;
const BLENDER_PRIMITIVE = /primitive_\w+_add\s*\(/g;
// A Part made inside a loop (the loop keyword comes before it), not one made before a loop that walks children.
const LOOP_PART = /\b(for|while|repeat)\b[\s\S]*Instance\.new\(\s*["'](Part|WedgePart|CornerWedgePart|TrussPart)["']/;
const LOOP_PRIMITIVE = /\b(for|while)\b[\s\S]*primitive_\w+_add\s*\(/;
// Code that runs while the game plays (events, waits, cleanup): projectiles and spawners, not object builds.
const GAMEPLAY = /:Connect\(|\btask\.wait\(|\bwait\(|Debris|\.Heartbeat|\.Stepped|OnServerEvent|OnClientEvent|\.Touched/;
function blockyBuild(b) {
  if (b?.type !== "tool") return false;
  const name = b.name || "";
  const count = (text, re) => (String(text || "").match(re) || []).length;
  const heavy = (text, re) => {
    const s = String(text || "");
    if (re === PLAIN_PART && GAMEPLAY.test(s)) return false;
    return count(s, re) >= 4 || (re === PLAIN_PART ? LOOP_PART : LOOP_PRIMITIVE).test(s);
  };
  if (LUAU_TOOL.test(name)) return heavy(b.input?.code || b.input?.script, PLAIN_PART);
  if (/^mcp__.+__execute_blender_code$/.test(name)) return heavy(b.input?.code, BLENDER_PRIMITIVE);
  if (/^(Edit|Write|MultiEdit)$/.test(name) && SCRIPT_FILE.test(String(b.input?.file_path || ""))) {
    const text = [b.input?.content, b.input?.new_string, ...(b.input?.edits || []).map((e) => e.new_string)].join("\n");
    return heavy(text, PLAIN_PART);
  }
  return false;
}

/** { built, searched, needsAsset }: built objects from plain Parts without a library search in the turn. */
function assetCheck({ blocks = [] }) {
  const searched = blocks.some((b) => b?.type === "tool" && LIBRARY_TOOL.test(b.name || ""));
  const built = blocks.some(blockyBuild);
  return { built, searched, needsAsset: built && !searched };
}

// After two library follow-ups in a row that found nothing to swap in (no insert_library_model), the chat's work is
// clearly something the library does not have (floor stripes, stud islands): the check stops for that chat.
const ASSET_NO_FIT_LIMIT = 2;
const INSERT_TOOL = /^mcp__romaker__insert_library_model$/;
/** Whether the library follow-up turn swapped a build for a library model. */
function assetSwapped(blocks = []) {
  return blocks.some((b) => b?.type === "tool" && INSERT_TOOL.test(b.name || "") && !b.isError);
}

/** Sent with the owner's message (the chat does not show it). */
function turnNote(required, topics = []) {
  if (!required.length) return "";
  const pages = required.includes(ATLAS) && topics.length ? ` In ${ATLAS}, read ${topics.map((t) => `topics/${t}.md`).join(", ")} and open the other skills, vault notes and assets those pages list.` : "";
  return `[RoMaker: before you answer or build, open these skills with the Skill tool: ${required.join(", ")}.${pages} Read their rules and every ⚠️ lesson, follow what they say to read in the owner's vault, plan from them, and compare your result with them again at the end. RoMaker checks which skills you opened and shows it to the owner.]`;
}

/** The one automatic follow-up when a turn skipped skills and/or changed visuals without comparing them. */
function followUpNote(missing = [], { compare = false, bot = false, asset = false, waiting = false, critic = { pass: 7, maxRounds: 1 } } = {}) {
  const parts = [];
  if (asset) parts.push(`you built objects from plain Parts without searching the owner's model library. For each object you built (tree, palm, rock, fence, lamp…) call find_asset (romaker tool) and look at the pictures; where a model fits, replace your build with insert_library_model (same spot and size) and delete the blocks. Keep blocks only where nothing fits and say why in one line. Show what you used in a \`\`\`models block, one line per object: object | model title (id) | how it is used`);
  if (missing.length) parts.push(`you worked without opening ${missing.join(", ")}. Open them now with the Skill tool, compare what you just did with their rules and ⚠️ lessons, and fix every difference`);
  if (compare) parts.push(`you changed what the player sees but did not compare it with the references. Frame the view like the reference (the Studio camera, or the Blender render for models), call compare_with_reference (romaker tool) for each part you changed, give the saved pictures to the team-critic subagent in one call for a score out of 10, and fix what scores under ${critic.pass} at most ${critic.maxRounds} time${critic.maxRounds === 1 ? "" : "s"}; then keep the best version and report what still differs. Show the pairs with their scores in your reply`);
  if (bot) parts.push(`you changed scripts or the world but the game's test bot has not passed since. Call run_playtest_bot (romaker tool); if a step fails, fix the game (or the bot, if the loop really changed) and run it again until it says PASS`);
  if (!parts.length) return "";
  const ask = waiting ? " You were asking the owner something: end this reply by asking it again (the same questions block) and with [WAIT]." : "";
  return `[RoMaker check: ${parts.join("; also, ")}. Say in two lines what you changed or that nothing differed.${ask}]`;
}

module.exports = { ATLAS, MODE_SKILLS, TOPICS, requiredSkills, topicsFor, skillsOpened, skillCheck, changedVisuals, compareCheck, botCheck, assetCheck, assetSwapped, ASSET_NO_FIT_LIMIT, turnNote, followUpNote };
