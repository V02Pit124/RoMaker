// Run: node --test electron/skillRouter.test.cjs
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { requiredSkills, skillsOpened, skillCheck, turnNote, followUpNote, topicsFor } = require("./skillRouter.cjs");

describe("the atlas", () => {
  const WITH_ATLAS = new Set(["romaker-atlas", "vaultmax", "vault-ui", "romaker-animator", "vault-animation"]);
  it("every mode opens romaker-atlas first when it is installed", () => {
    assert.equal(requiredSkills({ mode: "build", text: "menu", available: WITH_ATLAS })[0], "romaker-atlas");
    assert.equal(requiredSkills({ mode: "animate", text: "", available: WITH_ATLAS })[0], "romaker-atlas");
  });
  it("topicsFor names the atlas pages a message touches, and each page once", () => {
    assert.deepEqual(topicsFor({ mode: "build", text: "shop menu a zvuk kliknutí" }), ["ui", "sounds"]);
    assert.deepEqual(topicsFor({ mode: "animate", text: "the menu" }), ["animation"]);
    assert.deepEqual(topicsFor({ mode: "build", text: "treadmill model" }), ["models"]);
    assert.ok(topicsFor({ mode: "brainstorm", text: "nápad" }).includes("games"));
  });
  it("turnNote points at the atlas pages", () => {
    const n = turnNote(["romaker-atlas", "vault-ui"], ["ui", "scripts"]);
    assert.match(n, /romaker-atlas/);
    assert.match(n, /topics\/ui\.md, topics\/scripts\.md/);
  });
});

const ALL = new Set([
  "vaultmax", "vault-games", "vault-ui", "vault-animation", "vault-vfx", "vault-modeling", "vault-map", "vault-scripts",
  "vault-sounds", "vault-studio-tools", "roblox-ui-builder", "roblox-blender-modeling", "roblox-map-builder",
  "roblox-system-builder", "romaker-animator", "romaker-vfx", "folk-stud-ui", "lihfolk-ui", "rei-ultra-ui",
  "stud-ui-clean-roblox", "lihfolk-sfx", "vfx-video-breakdown", "folk-treadmills", "roblox-trend-game",
]);

describe("requiredSkills", () => {
  it("a UI task in Build needs the rules, the UI workshop and the default UI house style", () => {
    const r = requiredSkills({ mode: "build", text: "Udělej shop menu s tlačítky", available: ALL });
    assert.deepEqual(r, ["vaultmax", "vault-ui", "roblox-ui-builder", "folk-stud-ui"]);
  });

  it("a house style named in the game's brief or memory replaces the default one", () => {
    const r = requiredSkills({ mode: "build", text: "fix the HUD", context: "UI style: rei-ultra-ui", available: ALL });
    assert.ok(r.includes("rei-ultra-ui"));
    assert.ok(!r.includes("folk-stud-ui"));
  });

  it("a skill the owner names in the message is always required", () => {
    const r = requiredSkills({ mode: "build", text: "použij lihfolk-sfx na to", available: ALL });
    assert.ok(r.includes("lihfolk-sfx"));
  });

  it("several workshops in one message add up, without duplicates", () => {
    const r = requiredSkills({ mode: "build", text: "animace hodu oštěpem a VFX záře při zásahu, plus UI ikona", available: ALL });
    for (const s of ["romaker-animator", "vault-animation", "romaker-vfx", "vault-vfx", "vault-ui"]) assert.ok(r.includes(s), s);
    assert.equal(new Set(r).size, r.length);
  });

  it("a skill or effect asked for by element opens the studied reference library", () => {
    const withLib = new Set([...ALL, "vfx-reference-library"]);
    for (const text of ["udělej mi vodní skill", "make a fire slash", "lightning dash for the boss", "výbuch při dopadu"]) {
      const r = requiredSkills({ mode: "build", text, available: withLib });
      assert.ok(r.includes("vfx-reference-library"), text);
      assert.ok(r.includes("romaker-vfx"), text);
    }
    assert.ok(requiredSkills({ mode: "vfx", text: "", available: withLib }).includes("vfx-reference-library"));
  });

  it("camera feel goes to romaker-camera, and a whole skill to the template's four skills, in one step", () => {
    const withAll = new Set([...ALL, "vfx-reference-library", "romaker-camera"]);
    for (const text of ["přidej zatřesení kamerou při zásahu", "camera shake on the slam", "impact frame na ultimátku", "FOV punch"]) {
      const r = requiredSkills({ mode: "build", text, available: withAll });
      assert.ok(r.includes("romaker-camera"), text);
      assert.ok(topicsFor({ mode: "build", text }).includes("vfx"), text);
    }
    for (const text of ["udělej mi vodní skill", "new ultimate ability for the boss", "ohnivé kouzlo"]) {
      const r = requiredSkills({ mode: "build", text, available: withAll });
      for (const s of ["vfx-reference-library", "romaker-vfx", "romaker-camera", "romaker-animator"]) assert.ok(r.includes(s), text + " → " + s);
    }
    assert.ok(requiredSkills({ mode: "vfx", text: "", available: withAll }).includes("romaker-camera"), "the VFX page always opens romaker-camera");
    assert.ok(!requiredSkills({ mode: "build", text: "udělej shop menu", available: withAll }).includes("romaker-camera"));
  });

  it("a game about cameras and talk about Claude's skills do not pull in VFX (Snap for Animals, 2026-12-06)", () => {
    const withAll = new Set([...ALL, "vfx-reference-library", "romaker-camera"]);
    for (const text of [
      "dej mi nápady na 30 kamer které později do shopu",
      "podle tohoto udělej model kamery, a ukaž mi ho",
      "Follow the roblox-map-builder skill.",
      "otevři skilly a pokračuj",
      "use the Skill tool first",
    ]) {
      const r = requiredSkills({ mode: "build", text, available: withAll });
      assert.ok(!r.includes("romaker-vfx"), text);
      assert.ok(!r.includes("romaker-camera"), text);
    }
    assert.ok(requiredSkills({ mode: "build", text: "přidej camera shake při fotce", available: withAll }).includes("romaker-camera"));
  });

  it("animation, VFX and sound work also open the owner's animation and VFX craft pack", () => {
    const withPack = new Set([...ALL, "anim-vfx-craft"]);
    for (const text of ["animace útoku", "VFX záře", "zvuk kroků"]) {
      assert.ok(requiredSkills({ mode: "build", text, available: withPack }).includes("anim-vfx-craft"), text);
    }
    assert.ok(requiredSkills({ mode: "animate", text: "", available: withPack }).includes("anim-vfx-craft"));
    assert.ok(requiredSkills({ mode: "vfx", text: "", available: withPack }).includes("anim-vfx-craft"));
    assert.ok(!requiredSkills({ mode: "build", text: "make a shop menu", available: withPack }).includes("anim-vfx-craft"));
  });

  it("Brainstorm always opens the rules and the games workshop", () => {
    const r = requiredSkills({ mode: "brainstorm", text: "nápad na hru o lovu", available: ALL });
    assert.deepEqual(r.slice(0, 2), ["vaultmax", "vault-games"]);
  });

  it("the Animate page keeps to animation skills whatever words the message has", () => {
    assert.deepEqual(requiredSkills({ mode: "animate", text: "the model looks wrong in the menu", available: ALL }), ["romaker-animator", "vault-animation"]);
  });

  it("a stud-style animal opens romaker-stud-animals, in Build and on the Modeling page", () => {
    const withStud = new Set([...ALL, "romaker-stud-animals"]);
    assert.ok(requiredSkills({ mode: "build", text: "udělej mi chick podle stud stylu", available: withStud }).includes("romaker-stud-animals"));
    assert.ok(requiredSkills({ mode: "model", text: "udělej kravu, zvíře jako v packu", available: withStud }).includes("romaker-stud-animals"));
    assert.ok(!requiredSkills({ mode: "model", text: "a palm tree", available: withStud }).includes("romaker-stud-animals"));
    assert.ok(!requiredSkills({ mode: "animate", text: "animal walk", available: withStud }).includes("romaker-stud-animals"));
  });

  it("skills that are not installed or are switched off are never required", () => {
    const r = requiredSkills({ mode: "build", text: "make a shop menu", available: new Set(["vaultmax", "vault-ui"]) });
    assert.deepEqual(r, ["vaultmax", "vault-ui"]);
  });

  it("Czech words with diacritics match at the start of a word only", () => {
    assert.ok(requiredSkills({ mode: "build", text: "přidej zvuky kroků", available: ALL }).includes("vault-sounds"));
    assert.ok(!requiredSkills({ mode: "build", text: "uživatel", available: ALL }).includes("vault-ui"));
  });
});

describe("skillsOpened", () => {
  it("reads Skill calls with or without the plugin prefix, and reads of a skill's files", () => {
    const blocks = [
      { type: "tool", name: "Skill", input: { skill: "romaker-library:vault-ui" } },
      { type: "tool", name: "Skill", input: { skill: "vaultmax" } },
      { type: "tool", name: "Read", input: { file_path: "<romaker>\\library\\skills\\folk-stud-ui\\SKILL.md" } },
      { type: "tool", name: "Read", input: { file_path: "C:/x/.romaker/plugin/skills/vault-ui/references/lessons.md" } },
      { type: "tool", name: "Read", input: { file_path: "C:/x/games/a/notes.md" } },
      { type: "text", text: "Skill vault-map" },
    ];
    assert.deepEqual(skillsOpened(blocks), ["vault-ui", "vaultmax", "folk-stud-ui"]);
  });
});

describe("skillCheck", () => {
  const edit = { type: "tool", name: "Edit", input: { file_path: "x" } };
  const luau = { type: "tool", name: "mcp__Roblox_Studio__execute_luau", input: {} };
  const opened = { type: "tool", name: "Skill", input: { skill: "romaker-library:vaultmax" } };

  it("building without a required skill asks for a follow-up", () => {
    const c = skillCheck({ mode: "build", required: ["vaultmax", "vault-ui"], blocks: [opened, luau, { type: "text", text: "Hotovo." }] });
    assert.deepEqual(c.missing, ["vault-ui"]);
    assert.equal(c.needsFollowUp, true);
  });

  it("a short question back to the owner is not checked", () => {
    const c = skillCheck({ mode: "build", required: ["vault-ui"], blocks: [{ type: "text", text: "Jakou barvu chceš?" }] });
    assert.equal(c.needsFollowUp, false);
    assert.deepEqual(c.missing, ["vault-ui"]);
  });

  it("a long answer without the required skills is checked, even with no tools", () => {
    const c = skillCheck({ mode: "brainstorm", required: ["vault-games"], blocks: [{ type: "text", text: "x".repeat(900) }] });
    assert.equal(c.needsFollowUp, true);
  });

  it("a brief block counts as a real answer", () => {
    const c = skillCheck({ mode: "brainstorm", required: ["vault-games"], blocks: [{ type: "text", text: "```brief\nName: X\n```" }] });
    assert.equal(c.needsFollowUp, true);
  });

  it("nothing is missing when every required skill was opened", () => {
    const c = skillCheck({ mode: "build", required: ["vaultmax"], blocks: [opened, edit] });
    assert.deepEqual(c.missing, []);
    assert.equal(c.needsFollowUp, false);
    assert.deepEqual(c.opened, ["vaultmax"]);
  });
});

describe("notes", () => {
  it("turnNote names every skill, and is empty without any", () => {
    const n = turnNote(["vaultmax", "vault-ui"]);
    assert.match(n, /vaultmax, vault-ui/);
    assert.match(n, /Skill tool/);
    assert.equal(turnNote([]), "");
  });

  it("followUpNote names the skipped skills", () => {
    assert.match(followUpNote(["vault-ui"]), /vault-ui/);
  });
});

describe("the playtest bot check", () => {
  const { botCheck, followUpNote: note } = require("./skillRouter.cjs");
  const tool = (name, input = {}, result) => ({ type: "tool", name, input, ...(result ? { result } : {}) });
  const edit = tool("Edit", { file_path: "C:\\g\\src\\Shop.server.luau" });
  const studioBuild = tool("mcp__Roblox_Studio__execute_luau", { code: 'Instance.new("Part").Parent = workspace' });
  const bot = (result) => tool("mcp__romaker__run_playtest_bot", {}, result);
  it("a change to scripts or the world needs a passing bot run after it", () => {
    assert.equal(botCheck({ blocks: [edit], hasBot: true }).needsBot, true);
    assert.equal(botCheck({ blocks: [studioBuild], hasBot: true }).needsBot, true);
    assert.equal(botCheck({ blocks: [edit, bot("✓ buy\nPASS: the loop works.")], hasBot: true }).needsBot, false);
    assert.equal(botCheck({ blocks: [edit, bot("✗ buy\nFAIL: fix the failed steps")], hasBot: true }).needsBot, true);
    // A pass before the last change does not count.
    assert.equal(botCheck({ blocks: [edit, bot("PASS: the loop works."), studioBuild], hasBot: true }).needsBot, true);
    // Putting a snapshot back changes the place too.
    assert.equal(botCheck({ blocks: [tool("mcp__romaker__restore_snapshot", { id: "x" })], hasBot: true }).needsBot, true);
  });
  it("no bot, no change, or a read-only turn is not gated", () => {
    assert.equal(botCheck({ blocks: [edit], hasBot: false }).needsBot, false);
    assert.equal(botCheck({ blocks: [tool("Read", { file_path: "a.luau" })], hasBot: true }).needsBot, false);
    assert.equal(botCheck({ blocks: [tool("Edit", { file_path: "notes.md" })], hasBot: true }).needsBot, false);
  });
  it("the follow-up names run_playtest_bot", () => {
    assert.match(note([], { bot: true }), /run_playtest_bot/);
    assert.match(note([], { bot: true, compare: true }), /compare_with_reference/);
  });
});

describe("the reference check", () => {
  const { changedVisuals, compareCheck, followUpNote: note } = require("./skillRouter.cjs");
  const tool = (name, input = {}) => ({ type: "tool", name, input });
  const luau = (code) => tool("mcp__Roblox_Studio__execute_luau", { code });
  it("a read-only luau script changes nothing; one that builds does", () => {
    assert.equal(changedVisuals([luau("return #workspace:GetChildren()")]), false);
    assert.equal(changedVisuals([luau('local p = Instance.new("Part")\np.Parent = workspace')]), true);
    assert.equal(changedVisuals([luau("workspace.Pen.Color = Color3.new(1,0,0)")]), true);
    assert.equal(changedVisuals([tool("mcp__Roblox_Studio__insert_asset")]), true);
    assert.equal(changedVisuals([tool("mcp__blender__execute_blender_code")]), true);
    assert.equal(changedVisuals([tool("mcp__Roblox_Studio__generate_mesh")]), true);
    assert.equal(changedVisuals([tool("Edit")]), false);
  });
  it("asks for a compare only when the game has references and the turn changed visuals without one", () => {
    const built = [luau('Instance.new("Part").Parent = workspace')];
    assert.equal(compareCheck({ blocks: built, hasRefs: true }).needsCompare, true);
    assert.equal(compareCheck({ blocks: built, hasRefs: false }).needsCompare, false);
    assert.equal(compareCheck({ blocks: [...built, tool("mcp__romaker__compare_with_reference")], hasRefs: true }).needsCompare, false);
    assert.equal(compareCheck({ blocks: [luau("print(1)")], hasRefs: true }).needsCompare, false);
  });
  it("the follow-up names the compare tool and the Critic, with or without missing skills", () => {
    const both = note(["vault-ui"], { compare: true });
    assert.match(both, /vault-ui/);
    assert.match(both, /compare_with_reference/);
    assert.match(both, /team-critic/);
    const only = note([], { compare: true });
    assert.ok(!/without opening/.test(only));
    assert.match(only, /compare_with_reference/);
    assert.match(note(["vault-ui"]), /without opening vault-ui/);
  });
});

describe("the library-first check", () => {
  const { assetCheck, followUpNote: note, assetSwapped } = require("./skillRouter.cjs");
  it("knows whether a library follow-up swapped anything in", () => {
    assert.equal(assetSwapped([{ type: "tool", name: "mcp__romaker__find_asset" }]), false);
    assert.equal(assetSwapped([{ type: "tool", name: "mcp__romaker__insert_library_model" }]), true);
    assert.equal(assetSwapped([{ type: "tool", name: "mcp__romaker__insert_library_model", isError: true }]), false);
  });
  const tool = (name, input = {}) => ({ type: "tool", name, input });
  const luau = (code) => tool("mcp__Roblox_Studio__execute_luau", { code });
  const palm = luau(['local m = Instance.new("Model")', ...Array.from({ length: 6 }, (_, i) => `local p${i} = Instance.new("Part")`), 'm.Name = "Palm"'].join("\n"));
  const loop = luau('for i = 1, 20 do\n  local leaf = Instance.new("WedgePart")\n  leaf.Parent = tree\nend');
  it("an object built from plain Parts without a library search is sent back", () => {
    assert.equal(assetCheck({ blocks: [palm] }).needsAsset, true);
    assert.equal(assetCheck({ blocks: [loop] }).needsAsset, true);
    assert.equal(assetCheck({ blocks: [tool("mcp__blender__execute_blender_code", { code: "for i in range(9):\n    bpy.ops.mesh.primitive_cube_add()" })] }).needsAsset, true);
    assert.equal(assetCheck({ blocks: [tool("Write", { file_path: "C:\\g\\src\\MapBuilder.server.luau", content: palm.input.code })] }).needsAsset, true);
  });
  it("a turn that searched the library first, or built one or two helper Parts, is fine", () => {
    assert.equal(assetCheck({ blocks: [tool("mcp__romaker__find_asset", { query: "palm" }), palm] }).needsAsset, false);
    assert.equal(assetCheck({ blocks: [luau('local b = Instance.new("Part")\nb.Name = "Baseplate"')] }).needsAsset, false);
    assert.equal(assetCheck({ blocks: [luau("return #workspace:GetChildren()")] }).needsAsset, false);
  });
  it("gameplay scripts that make a Part at play time are not object builds (review, 2026-12-04)", () => {
    const spawner = 'local Debris = game:GetService("Debris")\nwhile true do\n  local ball = Instance.new("Part")\n  ball.Parent = workspace\n  Debris:AddItem(ball, 5)\n  task.wait(2)\nend';
    assert.equal(assetCheck({ blocks: [tool("Write", { file_path: "C:\\g\\src\\Spawner.server.luau", content: spawner })] }).needsAsset, false);
    const gun = 'tool.Activated:Connect(function()\n  local b = Instance.new("Part")\n  b.Parent = workspace\nend)';
    assert.equal(assetCheck({ blocks: [luau(gun)] }).needsAsset, false);
    // One Part made before a loop that only walks children is not a loop build either.
    const helper = 'local base = Instance.new("Part")\nfor _, c in ipairs(workspace:GetChildren()) do\n  print(c.Name)\nend';
    assert.equal(assetCheck({ blocks: [luau(helper)] }).needsAsset, false);
  });
  it("the follow-up names find_asset and insert_library_model", () => {
    const text = note([], { asset: true });
    assert.match(text, /find_asset/);
    assert.match(text, /insert_library_model/);
    assert.match(text, /```models/);
  });
});

describe("long messages pull in only their main topics", () => {
  const brief =
    "Jsi 3D modeler a rigger v Blenderu. Postupně vymodeluješ 80 zvířat, každé zvíře má kartu v 01_karty a reference. " +
    "Model je jeden mesh z boxů, zvíře stojí v klidové póze, bez animací a bez částic. ".repeat(7) +
    "Každé zvíře: model, mesh, rig v Blenderu, export. Karty mají paletu. Žádné efekty, žádná voda.";
  it("a pasted modelling brief opens the model skills, not UI, animation or VFX", () => {
    const got = requiredSkills({ mode: "build", text: brief });
    assert.ok(got.includes("vault-modeling"));
    for (const s of ["vault-ui", "romaker-animator", "romaker-vfx"]) assert.ok(!got.includes(s), s);
    assert.deepEqual(topicsFor({ mode: "build", text: brief }).filter((p) => ["ui", "animation", "vfx"].includes(p)), []);
  });
  it("a short message keeps every topic it names", () => {
    const got = requiredSkills({ mode: "build", text: "udělej UI obchodu a animaci útoku" });
    assert.ok(got.includes("vault-ui") && got.includes("romaker-animator"));
  });
});
