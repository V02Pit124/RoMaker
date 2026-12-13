// Background checks that protect the owner's work (owner, 2026-12-07):
// - the Claude login: warn a day before it ends, and at once when it is gone (a night job stopped on it);
// - backups: once a day (backup.cjs).
const { execFile } = require("node:child_process");

const HOUR = 60 * 60 * 1000;

/** What to tell the owner about the login, or null: { key, title, body } (key: say each thing once). */
function loginNews(auth, now = Date.now()) {
  if (!auth) return null;
  if (!auth.loggedIn) return { key: "signed-out", title: "RoMaker: Claude is signed out", body: "Chats and long jobs cannot work. Open a chat and press Sign in again." };
  const ends = Date.parse(auth.loginExpiresAt || auth.expiresAt || "");
  if (!Number.isFinite(ends)) return null;
  const left = ends - now;
  if (left > 24 * HOUR) return null;
  const hours = Math.max(0, Math.round(left / HOUR));
  return { key: `ends-${auth.loginExpiresAt || auth.expiresAt}`, title: "RoMaker: the Claude login ends soon", body: `It ends in about ${hours} h. Sign in again before a long or night job (Chat → Sign in again, or claude auth login).` };
}

function readAuth(claudePath) {
  return new Promise((resolve) => {
    execFile(claudePath || "claude", ["auth", "status"], { timeout: 20000, windowsHide: true }, (err, stdout) => {
      try {
        resolve(JSON.parse(String(stdout || "")));
      } catch {
        resolve(null);
      }
    });
  });
}

/** Starts the checks; returns a stop function. `tell({title, body})` shows a desktop and phone notification. */
function startWatchers({ claudePath, tell, backup, readAuthFn = readAuth, every = 3 * HOUR }) {
  const said = new Set();
  const checkLogin = async () => {
    const news = loginNews(await readAuthFn(claudePath));
    if (news && !said.has(news.key)) {
      said.add(news.key);
      tell(news);
    }
    if (!news) said.clear();
  };
  const checkBackup = () => {
    try {
      backup?.();
    } catch (e) {
      console.error("Backup failed:", e.message);
    }
  };
  const first = setTimeout(() => {
    checkLogin();
    checkBackup();
  }, 60 * 1000);
  const loop = setInterval(() => {
    checkLogin();
    checkBackup();
  }, every);
  return () => {
    clearTimeout(first);
    clearInterval(loop);
  };
}

module.exports = { loginNews, startWatchers };
