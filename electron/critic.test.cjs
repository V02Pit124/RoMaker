const { it } = require("node:test");
const assert = require("node:assert/strict");
const { criticFor, criticWords, criticWordsNote, criticNote } = require("./critic.cjs");

it("criticFor: Settings give the default, the chat overrides it, bad values fall back", () => {
  assert.deepEqual(criticFor({}, {}), { level: "normal", maxRounds: 1, pass: 7, off: false });
  assert.equal(criticFor({ critic: { level: "strict", maxRounds: 3 } }, {}).pass, 8);
  assert.equal(criticFor({ critic: { level: "strict" } }, { critic: { level: "off" } }).off, true);
  assert.equal(criticFor({ critic: { maxRounds: 0 } }, {}).off, true);
  assert.equal(criticFor({ critic: { level: "weird", maxRounds: 9 } }, {}).level, "normal");
  assert.equal(criticFor({ critic: { maxRounds: 9 } }, {}).maxRounds, 3);
});

it("criticWords reads the owner's Czech and English", () => {
  assert.equal(criticWords("kritika vypni protože to furt jen vrací zpět a nelíbí se mi to nech jak to je a jeď dál"), "off");
  assert.equal(criticWords("vypni kritika"), "off");
  assert.equal(criticWords("turn the critic off"), "off");
  assert.equal(criticWords("zapni zpět kritika"), "on");
  assert.equal(criticWords("ta druhá se mi líbí, nech to tak"), "approved");
  assert.equal(criticWords("tahle je nejlepší"), "approved");
  assert.equal(criticWords("udělej Forest"), null);
  assert.equal(criticWords("nelíbí se mi to"), null);
  assert.equal(criticWords("ten druhý se mi líbí"), "approved");
  assert.equal(criticWords("se mi nelíbí"), null);
  // The chat's "Use this version" button under a picture.
  assert.equal(criticWords("Použij tuhle verzi: Fox v2 (C:\\shots\\fox2.png)"), "approved");
  assert.match(criticWordsNote("approved", { recipes: "C:\\g\\recipes" }), /C:\\g\\recipes\/<short-name>\.md/);
});

it("criticNote: off forbids the Critic, otherwise it gives the pass score and the send-back cap", () => {
  assert.match(criticNote(criticFor({ critic: { level: "off" } })), /Never call team-critic/);
  const n = criticNote(criticFor({ critic: { level: "lenient", maxRounds: 1 } }));
  assert.match(n, /passes at 6\/10/);
  assert.match(n, /at most 1 time;/);
  assert.match(n, /Skip the second opinion/);
  assert.doesNotMatch(criticNote(criticFor({ critic: { level: "strict" } })), /Skip the second opinion/);
  assert.match(criticWordsNote("approved", criticFor()), /final/);
});
