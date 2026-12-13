const { it } = require("node:test");
const assert = require("node:assert/strict");
const { loginNews } = require("./watchers.cjs");

const H = 3600 * 1000;
const now = Date.UTC(2026, 11, 7, 12, 0);

it("loginNews warns when the login is gone or ends within a day, and is quiet otherwise", () => {
  assert.equal(loginNews({ loggedIn: false }).key, "signed-out");
  const soon = loginNews({ loggedIn: true, loginExpiresAt: new Date(now + 5 * H).toISOString() }, now);
  assert.match(soon.body, /about 5 h/);
  assert.equal(loginNews({ loggedIn: true, loginExpiresAt: new Date(now + 48 * H).toISOString() }, now), null);
  assert.equal(loginNews({ loggedIn: true, loginExpiresAt: null }, now), null);
  assert.equal(loginNews(null), null);
});
