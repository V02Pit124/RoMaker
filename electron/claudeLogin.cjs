// The Claude CLI's sign-in ran out ("Failed to authenticate … run claude auth login"): RoMaker opens a console window
// with `claude auth login`, the owner signs in in the browser it opens, then sends the message again.
// RoMaker never types anything into that window (owner's rule: credentials stay with the owner).
const { spawn } = require("node:child_process");

// What the CLI says when its login is gone or expired (seen 2026-12-07: "this login reached its time limit").
const AUTH_ERROR = /failed to authenticate|claude auth login|not logged in|please run \/login|invalid api key|oauth token (has )?expired|authentication_error/i;
const isAuthError = (text) => AUTH_ERROR.test(String(text || ""));

/** The command that opens a visible console running `<claude> auth login` (Windows), or null elsewhere. */
function loginCommand(claudePath, platform = process.platform) {
  if (platform !== "win32") return null;
  const exe = String(claudePath || "claude");
  // `start "title" cmd /k ""<exe>" auth login"`: cmd strips the outer pair of quotes after /k, so a path with spaces works.
  return { file: "cmd.exe", args: `/c start "Sign in to Claude" cmd /k ""${exe}" auth login"` };
}

function openLogin(claudePath, { spawnFn = spawn, platform = process.platform } = {}) {
  const cmd = loginCommand(claudePath, platform);
  if (!cmd) throw new Error("Open a terminal and run: claude auth login");
  const child = spawnFn(cmd.file, [cmd.args], { detached: true, stdio: "ignore", windowsVerbatimArguments: true, windowsHide: false });
  child.unref?.();
  return true;
}

module.exports = { isAuthError, loginCommand, openLogin };
