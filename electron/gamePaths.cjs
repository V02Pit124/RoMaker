// Paths for games as projects: every game keeps its work in games/<id>/ (chats,
// animations, playtests, icon). "No game" keeps the old places in data/ and library/.
// Pure functions, shared by the store, the chat hub and the animator.
const path = require("node:path");

const ID = /^[a-z0-9-]+$/i;
const CLIP = /\.(anim\.json|rbxmx)$/i;

function isGameId(id) {
  return typeof id === "string" && ID.test(id);
}

function gameDir(root, id) {
  if (!isGameId(id)) throw new Error("Bad game id");
  return path.join(root, "games", id);
}

// Splits a forward-slash relative path, refusing anything that could leave its folder.
function segments(rel) {
  if (typeof rel !== "string" || !rel || rel.includes("\\") || rel.startsWith("/") || /^[a-z]:/i.test(rel)) throw new Error(`Bad path: ${rel}`);
  const parts = rel.split("/");
  if (parts.some((p) => !p || p === "." || p === "..")) throw new Error(`Bad path: ${rel}`);
  return parts;
}

function gameOfRel(rel) {
  const m = /^games\/([^/]+)\//.exec(String(rel || ""));
  return m && isGameId(m[1]) ? m[1] : null;
}

/** Full path of a clip RoMaker may write: animations/** in the library, or games/<id>/animations/<file>. */
function resolveAnim({ root, libraryRoot, rel }) {
  const parts = segments(rel);
  if (!CLIP.test(rel)) throw new Error("The animator can only write .anim.json and .rbxmx files");
  if (parts[0] === "animations" && parts.length >= 2) return path.join(libraryRoot, ...parts);
  if (parts[0] === "games" && parts.length === 4 && isGameId(parts[1]) && parts[2] === "animations") return path.join(root, ...parts);
  throw new Error("The animator can only write in animations/ or in a game's animations folder");
}

/** Full path for a chat's reference: games/… under RoMaker's folder, anything else in the library. */
function refPath({ root, libraryRoot, rel }) {
  const parts = segments(rel);
  if (parts[0] === "games") {
    if (!isGameId(parts[1])) throw new Error(`Bad path: ${rel}`);
    return path.join(root, ...parts);
  }
  return path.join(libraryRoot, ...parts);
}

/** The frame sheet Claude reads for a clip (a .png; the self-check report sits next to it as .check.txt). */
function sheetPath({ root, libraryRoot, rel }) {
  const name =
    String(rel || "animation")
      .split("/")
      .pop()
      .replace(/\.anim\.json$/i, "")
      .replace(/[^a-z0-9 _.-]/gi, "_")
      .slice(0, 80) || "animation";
  const game = gameOfRel(rel);
  if (game) return path.join(root, "games", game, "animations", ".sheets", `${name}.png`);
  return path.join(libraryRoot, ".romaker", "sheets", `${name}.png`);
}

const EFFECT = /\.vfx\.json$/i;

/** Full path of an effect RoMaker may write: vfx/** in the library, or games/<id>/vfx/<file>.vfx.json. */
function resolveVfx({ root, libraryRoot, rel }) {
  const parts = segments(rel);
  if (!EFFECT.test(rel)) throw new Error("Effects are .vfx.json files");
  if (parts[0] === "vfx" && parts.length >= 2) return path.join(libraryRoot, ...parts);
  if (parts[0] === "games" && parts.length === 4 && isGameId(parts[1]) && parts[2] === "vfx") return path.join(root, ...parts);
  throw new Error("Effects can only be written in vfx/ or in a game's vfx folder");
}

/** The frame sheet Claude reads for an effect (with <name>.check.txt next to it). */
function vfxSheetPath({ root, libraryRoot, rel }) {
  const name =
    String(rel || "effect")
      .split("/")
      .pop()
      .replace(EFFECT, "")
      .replace(/[^a-z0-9 _.-]/gi, "_")
      .slice(0, 80) || "effect";
  const game = gameOfRel(rel);
  if (game) return path.join(root, "games", game, "vfx", ".sheets", `${name}.png`);
  return path.join(libraryRoot, ".romaker", "vfx-sheets", `${name}.png`);
}

/** Folder name for a removed game inside games/.removed. */
function removedName(id, date) {
  const p = (n) => String(n).padStart(2, "0");
  return `${id}-${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
}

module.exports = { isGameId, gameDir, gameOfRel, resolveAnim, refPath, sheetPath, resolveVfx, vfxSheetPath, removedName };
