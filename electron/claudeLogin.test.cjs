const { it } = require("node:test");
const assert = require("node:assert/strict");
const { isAuthError, loginCommand, openLogin } = require("./claudeLogin.cjs");

it("isAuthError knows the CLI's expired-login message and nothing else", () => {
  assert.ok(isAuthError("Failed to authenticate: this login reached its time limit and cannot be renewed. Run claude auth login to sign in again"));
  assert.ok(isAuthError("Not logged in · Please run /login"));
  assert.ok(!isAuthError("You've hit your limit · resets 6:50pm"));
  assert.ok(!isAuthError("Tool failed: file not found"));
  assert.ok(!isAuthError(null));
});

it("loginCommand opens a titled console running claude auth login, quoted for paths with spaces", () => {
  const c = loginCommand("C:\\Program Files\\claude.exe", "win32");
  assert.equal(c.file, "cmd.exe");
  assert.equal(c.args, '/c start "Sign in to Claude" cmd /k ""C:\\Program Files\\claude.exe" auth login"');
  assert.equal(loginCommand("claude", "linux"), null);
});

it("openLogin spawns the console detached with verbatim arguments", () => {
  const calls = [];
  openLogin("claude.exe", { platform: "win32", spawnFn: (f, a, o) => (calls.push([f, a, o]), { unref() {} }) });
  assert.equal(calls[0][0], "cmd.exe");
  assert.equal(calls[0][2].windowsVerbatimArguments, true);
  assert.equal(calls[0][2].detached, true);
  assert.throws(() => openLogin("claude", { platform: "darwin", spawnFn: () => ({}) }), /claude auth login/);
});
