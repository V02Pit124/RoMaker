// How strict the Critic is and how often a piece of work may go back (owner, 2026-12-07: "it kept sending the models
// back although I liked the second version; I want to set how strict it is, that it sends back at most once, and that
// it wastes fewer tokens"). Settings → AI hold the default; the owner's words in a chat override it for that chat.

const LEVELS = {
  off: { pass: 0, label: "Off" },
  lenient: { pass: 6, label: "Lenient" },
  normal: { pass: 7, label: "Normal" },
  strict: { pass: 8, label: "Strict" },
};
const DEFAULT = { level: "normal", maxRounds: 1 };

const clampRounds = (n) => Math.max(0, Math.min(3, Math.round(Number(n))));

/** The Critic for one chat: Settings (ai.critic) first, then what the owner said in this chat (chat.critic). */
function criticFor(ai = {}, chat = {}) {
  const base = { ...DEFAULT, ...(ai?.critic || {}), ...(chat?.critic || {}) };
  const level = LEVELS[base.level] ? base.level : DEFAULT.level;
  const maxRounds = Number.isFinite(Number(base.maxRounds)) ? clampRounds(base.maxRounds) : DEFAULT.maxRounds;
  return { level, maxRounds, pass: LEVELS[level].pass, off: level === "off" || maxRounds === 0 };
}

const OFF_WORDS = /(vypni|vypnout|zru[sš]|bez|nechci|stop)\s+(toho\s+|tu\s+|ten\s+)?kriti(k|ka|ky|ku|kem)|kriti(k|ka|ku)\s+(vypni|vypnout|pry[cč]|off|nechci)|(turn|switch)\s+(the\s+)?critic\s+off|no\s+critic|critic\s+off/i;
const ON_WORDS = /(zapni|zapnout|vra[tť])\s+(zp[eě]t\s+)?kriti(k|ka|ku)|kriti(k|ka|ku)\s+(zapni|zp[eě]t|on)|(turn|switch)\s+(the\s+)?critic\s+on|critic\s+on/i;
const LIKE_WORDS = /((?<!ne)l[ií]b[ií]\s+se\s+mi|se\s+mi\s+(moc\s+)?l[ií]b[ií]|to\s+je\s+(ono|super|dobr[ýé]|ide[aá]ln[ií])|tahle\s+(je\s+)?(nejlep[sš][ií]|dobr[aá]|super)|ta\s+druh[aá]|nech\s+(to\s+)?(tak|jak\s+to\s+je)|pou[zž]ij\s+tuhle\s+verzi|use\s+this\s+version|bereme|schvaluju|schv[aá]leno|i\s+like\s+(it|this|that)|keep\s+(it|this|that)|that'?s\s+the\s+one|approved)/i;

/** What the owner's words do to the Critic: "off", "on", "approved" (they like this version) or null. */
function criticWords(text) {
  const t = String(text || "");
  if (ON_WORDS.test(t)) return "on";
  if (OFF_WORDS.test(t)) return "off";
  if (LIKE_WORDS.test(t)) return "approved";
  return null;
}

/** The line RoMaker puts in front of the owner's message so the agent acts on it at once. */
function criticWordsNote(kind, cfg) {
  if (kind === "off") return "[RoMaker: the owner turned the Critic off for this chat. Do not call team-critic, do not send work back for a score, keep what you have and go on.]";
  if (kind === "on") return `[RoMaker: the owner turned the Critic back on: ${LEVELS[cfg.level]?.label || cfg.level}, passes at ${cfg.pass}/10, at most ${cfg.maxRounds} send-back(s) per piece.]`;
  if (kind === "approved") return `[RoMaker: the owner likes this version. It is final: no more Critic rounds or redos on it; use it as it is and go on with the rest. Save how it is made as a recipe: ${cfg.recipes || "the game folder's recipes"}/<short-name>.md (the script or file that builds it, palette, proportions, what the owner liked in their words), and start every later piece of the same kind from that recipe.]`;
  return "";
}

/** The rules in the build prompt. */
function criticNote(cfg) {
  if (cfg.off) {
    return "- Critic: OFF (owner's setting). Never call team-critic and never redo a piece for a score. Check your work yourself with one screenshot or render, fix only real errors (broken, missing, wrong colour from the brief), and go on.";
  }
  const strict = cfg.level === "strict";
  return [
    `- Critic (owner's setting: ${LEVELS[cfg.level].label}): a piece passes at ${cfg.pass}/10. Send a piece back at most ${cfg.maxRounds} time${cfg.maxRounds === 1 ? "" : "s"}; after that keep the best version, write what still differs in one line and go on. Never more rounds than that, whatever the score.`,
    "- The owner decides over the Critic: when the owner says they like a version (\"líbí se mi\", \"tahle je nejlepší\", \"nech to\"), that version is final: no more Critic rounds or redos on it.",
    `- Save tokens with the Critic: one team-critic call per batch (one picture with the whole set side by side), not one per model; brief it with the picture paths and the list of what to check, not with whole files or the history.${strict ? "" : " Skip the second opinion (gemini) and save_reference."}`,
  ].join("\n");
}

module.exports = { LEVELS, DEFAULT, criticFor, criticWords, criticWordsNote, criticNote };
