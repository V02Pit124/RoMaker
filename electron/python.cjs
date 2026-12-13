// Finds the real Python on Windows. The bare "python" command often resolves to the Microsoft Store alias in
// %LOCALAPPDATA%\Microsoft\WindowsApps, which only opens the Store ("Python nebyl nalezen"), so agents wrongly
// concluded the owner had no Python. Order: the py launcher's list (`py -0p`), then the per-user install folder.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const STORE_ALIAS = /\\WindowsApps\\/i;

/** Interpreter paths from `py -0p` output, the default (marked *) first, never the Store alias. */
function parsePyList(output) {
  const rows = [];
  for (const raw of String(output || "").split(/\r?\n/)) {
    const m = raw.match(/^\s*-V:(\S+)\s+(\*)?\s*(.+?)\s*$/);
    if (!m || STORE_ALIAS.test(m[3])) continue;
    rows.push({ path: m[3], star: Boolean(m[2]) });
  }
  rows.sort((a, b) => Number(b.star) - Number(a.star));
  return rows.map((r) => r.path);
}

function versionOf(p) {
  const folder = p.match(/Python(\d)(\d+)[\\/]/i);
  if (folder) return `${folder[1]}.${folder[2]}`;
  const cpy = p.match(/cpython-(\d+\.\d+)/i);
  return cpy ? cpy[1] : "";
}

let cached;

/** { path, version } of a real python.exe, or null. Cached after the first call unless options are passed. */
function findPythonSync(opts) {
  if (!opts && cached !== undefined) return cached;
  const {
    execSync = () => execFileSync("py", ["-0p"], { encoding: "utf8", timeout: 5000, windowsHide: true }),
    exists = (p) => fs.existsSync(p),
    listDir = (d) => fs.readdirSync(d),
    env = process.env,
  } = opts || {};
  let found = null;
  try {
    const p = parsePyList(execSync()).find((x) => exists(x));
    if (p) found = { path: p, version: versionOf(p) };
  } catch {}
  if (!found && env.LOCALAPPDATA) {
    const base = path.win32.join(env.LOCALAPPDATA, "Programs", "Python");
    let dirs = [];
    try {
      dirs = listDir(base).filter((d) => /^Python3\d+$/i.test(d));
    } catch {}
    dirs.sort((a, b) => Number(b.slice(7)) - Number(a.slice(7)));
    for (const d of dirs) {
      const p = path.win32.join(base, d, "python.exe");
      if (exists(p)) {
        found = { path: p, version: versionOf(p) };
        break;
      }
    }
  }
  if (!opts) cached = found;
  return found;
}

module.exports = { parsePyList, findPythonSync };
