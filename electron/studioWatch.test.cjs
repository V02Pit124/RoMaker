const { it } = require("node:test");
const assert = require("node:assert/strict");
const { studioStep } = require("./studioWatch.cjs");

it("studioStep: Studio lost while a turn runs, then back; quiet at start and when idle", () => {
  assert.deepEqual(studioStep(null, [{ id: 1 }], true), { state: true, action: null });
  assert.deepEqual(studioStep(true, [], true), { state: false, action: "lost" });
  assert.deepEqual(studioStep(false, [{ id: 1 }], true), { state: true, action: "back" });
  assert.deepEqual(studioStep(true, [], false), { state: false, action: null });
  assert.deepEqual(studioStep(true, [{ id: 1 }], true), { state: true, action: null });
});
