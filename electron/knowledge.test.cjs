// Run: node --test electron/knowledge.test.cjs
const { it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { parseAtlasPage, vaultStats, skillUsage, knowledgeMap } = require("./knowledge.cjs");

const write = (p, text) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
};

it("parseAtlasPage takes the skills from the Skills section only", () => {
  const p = parseAtlasPage("# UI — x\n\n## Skills, in this order\n1. `vault-ui` — rules\n2. `roblox-ui-builder` (`references\\a.md`)\n\n## Vault notes\n- `V\\05 UI\\UI Playbook.md` and `vault-scripts`\n");
  assert.equal(p.title, "UI");
  assert.deepEqual(p.skills, ["vault-ui", "roblox-ui-builder"]);
});

it("parseAtlasPage keeps the skill at the head of each step and sets aside the other names", () => {
  const p = parseAtlasPage("# A\n\n## Skills\n1. `romaker-animator` — clips\n2. `anim-vfx-craft` — then read\n   (`character-animation`, `combat-animation`) in references\n3. With a hit: `romaker-vfx` + `vault-vfx` too\n");
  assert.deepEqual(p.skills, ["romaker-animator", "anim-vfx-craft"]);
  assert.deepEqual(p.mentions, ["character-animation", "combat-animation", "romaker-vfx", "vault-vfx"]);
});

it("knowledgeMap lists a name from inside a step only when it is a real skill", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-know2-"));
  const lib = path.join(root, "library");
  write(path.join(lib, "skills", "romaker-atlas", "topics", "animation.md"), "# Animation\n\n## Skills\n1. `pack` — read (`some-reference`)\n2. With a hit: `vault-vfx` too\n");
  write(path.join(lib, "skills", "pack", "SKILL.md"), "---\nname: pack\ndescription: x\n---\n");
  write(path.join(lib, "skills", "vault-vfx", "SKILL.md"), "---\nname: vault-vfx\ndescription: y\n---\n");
  const m = knowledgeMap({ root, libraryRoot: lib, vaultDir: path.join(root, "none"), dataDir: path.join(root, "data") });
  assert.deepEqual(m.topics.find((t) => t.id === "animation").skills.map((s) => s.name), ["pack", "vault-vfx"]);
});

it("vaultStats counts notes and L### lessons in a workshop folder", () => {
  const v = fs.mkdtempSync(path.join(os.tmpdir(), "rm-vault-"));
  write(path.join(v, "05 UI", "UI Playbook.md"), "x");
  write(path.join(v, "05 UI", "40 Lekce", "L001 something.md"), "x");
  write(path.join(v, "05 UI", "40 Lekce", "UI Lekce index.md"), "x");
  write(path.join(v, "05 UI", "70 Knihovna LihFolk", "a", "Note.md"), "x");
  assert.deepEqual(vaultStats(v, "05 UI"), { notes: 4, lessons: 1, library: 1 });
  assert.deepEqual(vaultStats(v, "99 Missing"), { notes: 0, lessons: 0, library: 0 });
});

it("skillUsage counts what agents opened and skipped, old chats included", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rm-chats-"));
  write(path.join(dir, "a.json"), JSON.stringify({ messages: [
    { role: "user", blocks: [] },
    { role: "assistant", blocks: [{ type: "tool", name: "Skill", input: { skill: "romaker-library:vault-ui" } }] },
    { role: "assistant", blocks: [{ type: "text", text: "hi" }], skills: { required: ["vault-ui"], opened: [], missing: ["vault-ui"] } },
  ] }));
  write(path.join(dir, "broken.json"), "{");
  const u = skillUsage([path.join(dir, "a.json"), path.join(dir, "broken.json")]);
  assert.equal(u.replies, 2);
  assert.equal(u.repliesWithSkills, 1);
  assert.equal(u.opened["vault-ui"], 1);
  assert.equal(u.missed["vault-ui"], 1);
});

it("knowledgeMap joins the atlas, the skills, the vault and the usage", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-know-"));
  const lib = path.join(root, "library");
  write(path.join(lib, "skills", "romaker-atlas", "topics", "ui.md"), "# UI — all\n\n## Skills\n1. `vault-ui`\n2. `ghost-skill`\n");
  write(path.join(lib, "skills", "vault-ui", "SKILL.md"), "---\nname: vault-ui\ndescription: 'The owner''s UI rules.'\n---\n");
  const vault = path.join(root, "vault");
  write(path.join(vault, "05 UI", "UI Playbook.md"), "x");
  const m = knowledgeMap({ root, libraryRoot: lib, vaultDir: vault, dataDir: path.join(root, "data") });
  const ui = m.topics.find((t) => t.id === "ui");
  assert.equal(ui.vault.notes, 1);
  assert.deepEqual(ui.skills.map((s) => [s.name, s.installed]), [["vault-ui", "library"], ["ghost-skill", false]]);
  assert.match(ui.skills[0].description, /UI rules/);
  assert.match(ui.page, /## Skills/);
  assert.equal(m.vault.found, true);
  assert.ok(m.flow.length >= 5);
});
