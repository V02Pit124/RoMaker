// Notifications for the Director's runs (roadmap 67): a run finished, stopped, or waits for the owner.
// Clicking one brings RoMaker's window up on the Director page.
const { BrowserWindow, Notification } = require("electron");

function createNotifier({ onOpen = () => {} } = {}) {
  return ({ title, body, gameId }) => {
    if (!Notification.isSupported()) return false;
    const n = new Notification({ title: String(title || "RoMaker").slice(0, 120), body: String(body || "").slice(0, 400), silent: false });
    n.on("click", () => {
      const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed());
      if (win) {
        if (win.isMinimized()) win.restore();
        win.show();
        win.focus();
      }
      onOpen(gameId);
    });
    n.show();
    return true;
  };
}

module.exports = { createNotifier };
