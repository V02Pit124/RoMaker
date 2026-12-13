// Auto-updates for the installed app (electron-updater, from the GitHub releases of the repo in
// package.json → build.publish). Only the owner publishes a release (scripts/release/release.mjs),
// so users get a new version exactly when the owner says "vydej to". From source nothing happens.
// A new version downloads in the background and installs when the app closes, or at once when
// the user clicks "Restart and update".
function createUpdater({ app, ipcMain, send, log = console }) {
  let state = { status: app.isPackaged ? "idle" : "dev", version: app.getVersion(), next: null, percent: 0, error: null };
  const set = (patch) => {
    state = { ...state, ...patch };
    send("update:changed", state);
  };
  let updater = null;
  if (app.isPackaged) {
    try {
      ({ autoUpdater: updater } = require("electron-updater"));
      updater.autoDownload = true;
      updater.autoInstallOnAppQuit = true;
      updater.logger = { info: () => {}, warn: (m) => log.warn?.(m), error: (m) => log.error?.(m), debug: () => {} };
      updater.on("checking-for-update", () => set({ status: "checking", error: null }));
      updater.on("update-available", (i) => set({ status: "downloading", next: i?.version || null, percent: 0 }));
      updater.on("update-not-available", () => set({ status: "latest" }));
      updater.on("download-progress", (p) => set({ status: "downloading", percent: Math.round(p?.percent || 0) }));
      updater.on("update-downloaded", (i) => set({ status: "ready", next: i?.version || state.next, percent: 100 }));
      updater.on("error", (e) => set({ status: "error", error: String(e?.message || e).split("\n")[0] }));
    } catch (e) {
      log.error?.("Updater unavailable:", e.message);
      updater = null;
    }
  }
  const check = async () => {
    if (!updater) return state;
    try {
      await updater.checkForUpdates();
    } catch (e) {
      set({ status: "error", error: String(e?.message || e).split("\n")[0] });
    }
    return state;
  };
  ipcMain.handle("update:state", () => state);
  ipcMain.handle("update:check", () => check());
  ipcMain.handle("update:install", () => {
    if (updater && state.status === "ready") setImmediate(() => updater.quitAndInstall(false, true));
    return state;
  });
  // First check a little after start, then every 4 hours.
  if (updater) {
    setTimeout(check, 15000);
    setInterval(check, 4 * 60 * 60 * 1000);
  }
  return { check, state: () => state };
}

module.exports = { createUpdater };
