const { it } = require("node:test");
const assert = require("node:assert/strict");
const { pushRequest, createPhone } = require("./phone.cjs");

it("pushRequest posts to the ntfy topic with an ASCII title; off without a valid topic", () => {
  const r = pushRequest({ topic: "romaker-abc123", title: "Dlouhá práce skončila", body: "Zvířata · 12/12 kroků" });
  assert.equal(r.url, "https://ntfy.sh/romaker-abc123");
  assert.equal(r.init.method, "POST");
  assert.equal(r.init.headers.Title, "Dlouha prace skoncila");
  assert.equal(r.init.body, "Zvířata · 12/12 kroků");
  assert.equal(pushRequest({ topic: "" }), null);
  assert.equal(pushRequest({ topic: "a b/../x" }), null);
  assert.equal(pushRequest({ topic: "romaker-abc123", server: "http://insecure.example" }), null);
});

it("createPhone sends only when Settings have a topic, and never throws", async () => {
  const calls = [];
  const ok = await createPhone({ getSettings: () => ({ notify: { phoneTopic: "romaker-abc123" } }), fetchFn: async (u, i) => (calls.push([u, i]), { ok: true }) })({ title: "x", body: "y" });
  assert.equal(ok, true);
  assert.equal(calls.length, 1);
  assert.equal(await createPhone({ getSettings: () => ({}), fetchFn: async () => ({ ok: true }) })({ title: "x" }), false);
  assert.equal(await createPhone({ getSettings: () => ({ notify: { phoneTopic: "romaker-abc123" } }), fetchFn: async () => { throw new Error("offline"); } })({ title: "x" }), false);
});
