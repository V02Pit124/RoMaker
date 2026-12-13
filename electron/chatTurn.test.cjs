// Tests for the chat's turn model (src/lib/chatTurn.js): how one assistant turn's saved blocks become
// a plan, human steps, sources and a summary. The module is ES (the window imports it), so it is loaded
// with import(). Run: node --test electron/chatTurn.test.cjs
const { describe, it, before } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

let T;
before(async () => {
  T = await import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "chatTurn.js")).href);
});

const LIB = "<romaker>\\library";
let n = 0;
const tool = (name, input = {}, extra = {}) => ({ type: "tool", id: `t${++n}`, name, input, result: "ok", isError: false, ...extra });
const running = (name, input = {}) => ({ type: "tool", id: `t${++n}`, name, input });
const text = (t) => ({ type: "text", text: t });
const think = (t = "", tokens = 0) => ({ type: "thinking", text: t, tokens });
const todo = (...items) => tool("TodoWrite", { todos: items.map(([content, status, activeForm]) => ({ content, status, activeForm: activeForm || `${content}ing` })) });

describe("shortPath and areaOf", () => {
  it("cuts a path to the part from library/, games/ or workspace/", () => {
    assert.equal(T.shortPath(`${LIB}\\skills\\vaultmax\\SKILL.md`), "library/skills/vaultmax/SKILL.md");
    assert.equal(T.shortPath("<romaker>/games/shark-1/plan.md"), "games/shark-1/plan.md");
    assert.equal(T.shortPath("<romaker>\\workspace\\models\\Sword\\build.py"), "workspace/models/Sword/build.py");
  });
  it("names RoMaker's own folders by themselves", () => {
    assert.equal(T.shortPath("<romaker>/library"), "library");
    assert.equal(T.shortPath("<romaker>\\games\\"), "games");
  });
  it("keeps the last three parts of any other path", () => {
    assert.equal(T.shortPath("D:\\stuff\\deep\\more\\file.txt"), "deep/more/file.txt");
    assert.equal(T.shortPath(""), "");
  });
  it("names the area a file belongs to", () => {
    assert.equal(T.areaOf(`${LIB}\\skills\\vault-animation\\SKILL.md`), "vault");
    assert.equal(T.areaOf(`${LIB}\\skills\\romaker-animator\\references\\x.md`), "skills");
    assert.equal(T.areaOf(`${LIB}\\knowledge\\LihFolk Vault V2\\a.md`), "knowledge");
    assert.equal(T.areaOf(`${LIB}\\team\\modeler.md`), "team");
    assert.equal(T.areaOf(`${LIB}\\models\\RoMaker\\Sword.meta.json`), "library");
    assert.equal(T.areaOf("C:/x/RoMaker/games/shark-1/plan.json"), "game");
    assert.equal(T.areaOf("C:/x/RoMaker/workspace/general/a.lua"), "workspace");
    assert.equal(T.areaOf("C:/Windows/x.txt"), "other");
  });
});

describe("classifyTool", () => {
  it("sorts tools into kinds", () => {
    assert.equal(T.classifyTool("Read").kind, "read");
    assert.equal(T.classifyTool("Grep").kind, "search");
    assert.equal(T.classifyTool("Glob").kind, "search");
    assert.equal(T.classifyTool("Edit").kind, "edit");
    assert.equal(T.classifyTool("Write").kind, "edit");
    assert.equal(T.classifyTool("Skill").kind, "skill");
    assert.equal(T.classifyTool("WebSearch").kind, "web-search");
    assert.equal(T.classifyTool("WebFetch").kind, "web-fetch");
    assert.equal(T.classifyTool("TodoWrite").kind, "plan");
    assert.equal(T.classifyTool("TaskUpdate").kind, "plan");
    assert.equal(T.classifyTool("PowerShell").kind, "shell");
    assert.equal(T.classifyTool("Agent").kind, "agent");
    assert.equal(T.classifyTool("Task").kind, "agent");
    assert.equal(T.classifyTool("mcp__Roblox_Studio__execute_luau").kind, "studio");
    assert.equal(T.classifyTool("mcp__blender__execute_blender_code").kind, "blender");
    assert.equal(T.classifyTool("mcp__Blender__look").kind, "blender");
    const other = T.classifyTool("mcp__gemini__describe_image");
    assert.equal(other.kind, "mcp");
    assert.equal(other.server, "gemini");
    assert.equal(other.tool, "describe_image");
  });
});

describe("planOf", () => {
  it("is null without a plan", () => {
    assert.equal(T.planOf([text("hi"), tool("Read", { file_path: "a.md" })]), null);
  });
  it("takes the last TodoWrite list and counts done steps", () => {
    const plan = T.planOf([
      todo(["Read rules", "in_progress"], ["Build floor", "pending"]),
      tool("Read", { file_path: "a.md" }),
      todo(["Read rules", "completed"], ["Build floor", "in_progress", "Building the floor"], ["Test", "pending"]),
    ]);
    assert.equal(plan.total, 3);
    assert.equal(plan.done, 1);
    assert.equal(plan.current.content, "Build floor");
    assert.equal(plan.current.activeForm, "Building the floor");
    assert.deepEqual(plan.items.map((i) => i.status), ["completed", "in_progress", "pending"]);
  });
  it("follows TaskCreate and TaskUpdate too", () => {
    const plan = T.planOf([
      tool("TaskCreate", { subject: "Read rules", activeForm: "Reading rules" }, { result: "Task #1 created successfully: Read rules" }),
      tool("TaskCreate", { subject: "Build", activeForm: "Building" }, { result: "Task #2 created successfully: Build" }),
      tool("TaskUpdate", { taskId: "1", status: "completed" }),
      tool("TaskUpdate", { taskId: "2", status: "in_progress" }),
    ]);
    assert.equal(plan.total, 2);
    assert.equal(plan.done, 1);
    assert.equal(plan.current.content, "Build");
  });
  it("is null when the list was cleared", () => {
    assert.equal(T.planOf([todo(["A", "pending"]), tool("TodoWrite", { todos: [] })]), null);
  });
});

describe("buildTimeline", () => {
  it("folds consecutive reads and searches into one step with a common folder", () => {
    const items = T.buildTimeline([
      tool("Read", { file_path: `${LIB}\\skills\\vault-map\\SKILL.md` }),
      tool("Read", { file_path: `${LIB}\\skills\\vault-map\\lessons.md` }),
      tool("Grep", { pattern: "spawn", path: `${LIB}\\skills\\vault-map` }),
      text("Now I build."),
    ]);
    assert.equal(items.length, 2);
    const step = items[0];
    assert.equal(step.type, "step");
    assert.equal(step.kind, "explore");
    assert.equal(step.calls.length, 3);
    assert.equal(step.title, "Read 2 files and searched once");
    assert.equal(step.where, "library/skills/vault-map");
    assert.equal(step.status, "done");
    assert.equal(items[1].type, "text");
  });
  it("names single calls plainly", () => {
    const one = (b) => T.buildTimeline([b])[0];
    assert.equal(one(tool("Read", { file_path: `${LIB}\\team\\modeler.md` })).title, "Read modeler.md");
    assert.equal(one(tool("Read", { file_path: `${LIB}\\team\\modeler.md` })).where, "library/team");
    assert.equal(one(tool("Grep", { pattern: "Humanoid" })).title, "Searched for “Humanoid”");
    assert.equal(one(tool("Glob", { pattern: "**/*.lua" })).title, "Looked for files matching “**/*.lua”");
    assert.equal(one(tool("Edit", { file_path: "C:/a/RoMaker/games/g-1/plan.md" })).title, "Edited plan.md");
    assert.equal(one(tool("Write", { file_path: "C:/a/RoMaker/games/g-1/plan.json" })).title, "Wrote plan.json");
    assert.equal(one(tool("Skill", { skill: "romaker-library:vaultmax" })).title, "Loaded the vaultmax skill");
    assert.equal(one(tool("WebSearch", { query: "R6 rig" })).title, "Searched the web for “R6 rig”");
    assert.equal(one(tool("WebFetch", { url: "https://www.create.roblox.com/docs/x" })).title, "Read a page on create.roblox.com");
    assert.equal(one(tool("mcp__Roblox_Studio__screen_capture", {})).title, "Took a Studio screenshot");
    assert.equal(one(tool("mcp__Roblox_Studio__execute_luau", { code: "print(1)" })).title, "Ran Luau in Studio");
    assert.equal(one(tool("mcp__blender__execute_blender_code", { code: "x" })).title, "Ran Python in Blender");
    assert.equal(one(tool("PowerShell", { command: "Get-ChildItem\nmore" })).title, "Ran a command");
    assert.equal(one(tool("PowerShell", { command: "Get-ChildItem\nmore" })).where, "Get-ChildItem");
    assert.equal(one(tool("Agent", { description: "Find R6 clips" })).title, "Asked a helper agent");
    assert.equal(one(tool("Agent", { description: "Find R6 clips" })).where, "Find R6 clips");
  });
  it("counts Studio calls and keeps their screenshots", () => {
    const [step] = T.buildTimeline([
      tool("mcp__Roblox_Studio__list_roblox_studios"),
      tool("mcp__Roblox_Studio__search_game_tree", { path: "Workspace" }),
      tool("mcp__Roblox_Studio__screen_capture", {}, { images: ["data:image/png;base64,AAA"] }),
    ]);
    assert.equal(step.kind, "studio");
    assert.equal(step.title, "Checked the scene in Studio (3 calls)");
    assert.deepEqual(step.images, ["data:image/png;base64,AAA"]);
  });
  it("says it worked in Studio when a call changed something", () => {
    const [step] = T.buildTimeline([tool("mcp__Roblox_Studio__search_game_tree"), tool("mcp__Roblox_Studio__execute_luau", { code: "x" })]);
    assert.equal(step.title, "Worked in Studio (2 calls)");
  });
  it("groups skills and lists their names", () => {
    const [step] = T.buildTimeline([tool("Skill", { skill: "vaultmax" }), tool("Skill", { skill: "romaker-library:vault-map" })]);
    assert.equal(step.title, "Loaded 2 skills");
    assert.equal(step.where, "vaultmax, vault-map");
  });
  it("edits of one file count as changes", () => {
    const f = "C:/a/RoMaker/games/g-1/plan.md";
    const [step] = T.buildTimeline([tool("Edit", { file_path: f }), tool("Edit", { file_path: f })]);
    assert.equal(step.title, "Edited plan.md (2 changes)");
    const [many] = T.buildTimeline([tool("Edit", { file_path: f }), tool("Write", { file_path: "C:/a/b.md" })]);
    assert.equal(many.title, "Edited 2 files");
  });
  it("marks running and failed steps, with the error's first line", () => {
    const [live] = T.buildTimeline([tool("Read", { file_path: "a.md" }), running("Read", { file_path: "b.md" })]);
    assert.equal(live.status, "running");
    const [bad] = T.buildTimeline([tool("Read", { file_path: "a.md" }, { isError: true, result: "File does not exist.\nmore" })]);
    assert.equal(bad.status, "error");
    assert.deepEqual(bad.errors, [{ label: "Read a.md", message: "File does not exist." }]);
  });
  it("hides plan tools but opens a phase when a plan step starts", () => {
    const items = T.buildTimeline([
      todo(["Read rules", "in_progress"], ["Build", "pending"]),
      tool("Read", { file_path: "a.md" }),
      todo(["Read rules", "completed"], ["Build", "in_progress"]),
      tool("Read", { file_path: "b.md" }),
    ]);
    assert.deepEqual(
      items.map((i) => i.type),
      ["phase", "step", "phase", "step"],
    );
    assert.equal(items[0].text, "Read rules");
    assert.equal(items[2].text, "Build");
    assert.equal(items[2].index, 2);
    assert.equal(items[2].total, 2);
  });
  it("merges thinking and lets empty thinking sit inside a fold", () => {
    const items = T.buildTimeline([
      think("", 50),
      think("Plan the arena.", 120),
      tool("Read", { file_path: "a.md" }),
      think("", 30),
      tool("Read", { file_path: "b.md" }),
      think("", 40),
      text("Done."),
    ]);
    assert.deepEqual(
      items.map((i) => i.type),
      ["thinking", "step", "thinking", "text"],
    );
    assert.equal(items[0].text, "Plan the arena.");
    assert.equal(items[0].tokens, 170);
    assert.equal(items[1].calls.length, 2);
  });
  it("gives every item a stable key", () => {
    const blocks = [text("a"), tool("Read", { file_path: "a.md" }), text("b")];
    const a = T.buildTimeline(blocks).map((i) => i.key);
    const b = T.buildTimeline(blocks).map((i) => i.key);
    assert.deepEqual(a, b);
    assert.equal(new Set(a).size, 3);
  });
});

describe("splitTurn", () => {
  it("keeps the trailing text as the answer and the rest as the work log", () => {
    const items = T.buildTimeline([text("Let me look."), tool("Read", { file_path: "a.md" }), text("Here it is."), text("And more.")]);
    const { work, answer } = T.splitTurn(items);
    assert.deepEqual(work.map((i) => i.type), ["text", "step"]);
    assert.deepEqual(answer.map((i) => i.text), ["Here it is.", "And more."]);
  });
  it("a turn without steps is all answer", () => {
    const { work, answer } = T.splitTurn(T.buildTimeline([text("Hi")]));
    assert.equal(work.length, 0);
    assert.equal(answer.length, 1);
  });
});

describe("collectSources", () => {
  it("groups skills, files, searches, web and Studio calls", () => {
    const s = T.collectSources([
      tool("Skill", { skill: "romaker-library:vaultmax" }),
      tool("Read", { file_path: `${LIB}\\skills\\vault-map\\SKILL.md` }),
      tool("Read", { file_path: `${LIB}\\team\\modeler.md` }),
      tool("Read", { file_path: `${LIB}\\team\\modeler.md`, offset: 40 }),
      tool("Grep", { pattern: "spawn", path: `${LIB}\\scripts` }),
      tool("WebSearch", { query: "R6 rig" }, { result: 'Web search results for query: "R6 rig"\n\nLinks: [{"title":"Rig Generator","url":"https://create.roblox.com/docs/rig"},{"title":"Wiki","url":"https://www.roblox.fandom.com/wiki/R6"}]\n\nMore text' }),
      tool("WebFetch", { url: "https://devforum.roblox.com/t/abc" }),
      tool("mcp__Roblox_Studio__execute_luau", { code: "a" }),
      tool("mcp__Roblox_Studio__execute_luau", { code: "b" }, { isError: true, result: "boom" }),
      tool("mcp__blender__look"),
      tool("Edit", { file_path: "x.md" }),
    ]);
    assert.deepEqual(s.skills.map((k) => [k.name, k.via]), [["vaultmax", "skill"], ["vault-map", "file"]]);
    assert.equal(s.files.length, 1);
    assert.equal(s.files[0].name, "modeler.md");
    assert.equal(s.files[0].folder, "library/team");
    assert.equal(s.files[0].area, "team");
    assert.equal(s.files[0].reads, 2);
    assert.deepEqual(s.searches, [{ tool: "Grep", pattern: "spawn", where: "library/scripts" }]);
    assert.equal(s.web.length, 2);
    assert.equal(s.web[0].type, "search");
    assert.deepEqual(s.web[0].links.map((l) => l.domain), ["create.roblox.com", "roblox.fandom.com"]);
    assert.deepEqual(s.web[1], { type: "page", url: "https://devforum.roblox.com/t/abc", domain: "devforum.roblox.com" });
    assert.deepEqual(s.studio, [{ tool: "execute_luau", label: "Ran Luau in Studio", count: 2, errors: 1 }]);
    assert.equal(s.blender[0].count, 1);
    assert.equal(s.total, 2 + 1 + 1 + 2 + 1 + 1);
  });
  it("is empty for a plain reply", () => {
    assert.equal(T.collectSources([text("hi")]).total, 0);
  });
});

describe("filesChanged", () => {
  it("lists edited and written files once, skipping failed edits", () => {
    const f = "C:/a/RoMaker/games/g-1/plan.md";
    const out = T.filesChanged([
      tool("Edit", { file_path: f }),
      tool("Edit", { file_path: f }),
      tool("Write", { file_path: "C:/a/RoMaker/workspace/x.lua" }),
      tool("Edit", { file_path: "C:/a/bad.md" }, { isError: true, result: "no" }),
    ]);
    assert.deepEqual(
      out.map((x) => [x.name, x.short, x.edits, x.wrote]),
      [
        ["plan.md", "games/g-1/plan.md", 2, false],
        ["x.lua", "workspace/x.lua", 1, true],
      ],
    );
  });
});

describe("nowDoing", () => {
  it("names the running tool", () => {
    assert.deepEqual(T.nowDoing([running("Read", { file_path: `${LIB}\\team\\modeler.md` })]), { primary: "Reading modeler.md", detail: null });
    assert.equal(T.nowDoing([running("mcp__Roblox_Studio__execute_luau", { code: "x" })]).primary, "Running Luau in Studio");
    assert.equal(T.nowDoing([running("WebSearch", { query: "boss fight" })]).primary, "Searching the web for “boss fight”");
  });
  it("puts the plan's current step first and the tool under it", () => {
    const d = T.nowDoing([todo(["Build floor", "in_progress", "Building the floor"]), running("mcp__Roblox_Studio__execute_luau", { code: "x" })]);
    assert.deepEqual(d, { primary: "Building the floor", detail: "Running Luau in Studio" });
  });
  it("says it is writing or thinking when no tool runs", () => {
    assert.equal(T.nowDoing([tool("Read", { file_path: "a.md" })], { streaming: true }).primary, "Writing the reply");
    assert.equal(T.nowDoing([]).primary, "Thinking");
  });
});

describe("turnSummary and formatting", () => {
  it("adds up the stats from the result", () => {
    const s = T.turnSummary([tool("Read", { file_path: "a.md" }), tool("Edit", { file_path: "C:/r/games/g-1/b.md" }), tool("Read", { file_path: "c.md" }, { isError: true, result: "x" })], {
      durationMs: 134000,
      cost: 0.4249,
      inputTokens: 10,
      cacheReadTokens: 36034,
      cacheWriteTokens: 11181,
      outputTokens: 1212,
    });
    assert.equal(s.durationMs, 134000);
    assert.equal(s.cost, 0.4249);
    assert.equal(s.tokensIn, 47225);
    assert.equal(s.tokensOut, 1212);
    assert.equal(s.calls, 3);
    assert.equal(s.errors, 1);
    assert.equal(s.files.length, 1);
  });
  it("formats time, tokens and cost for people", () => {
    assert.equal(T.formatDuration(400), "0 s");
    assert.equal(T.formatDuration(42000), "42 s");
    assert.equal(T.formatDuration(134000), "2 min 14 s");
    assert.equal(T.formatDuration(3720000), "1 h 2 min");
    assert.equal(T.formatTokens(950), "950");
    assert.equal(T.formatTokens(1234), "1.2k");
    assert.equal(T.formatTokens(47225), "47k");
    assert.equal(T.formatTokens(1250000), "1.3M");
    assert.equal(T.formatCost(0.0489), "$0.05");
    assert.equal(T.formatCost(0.004), "<$0.01");
    assert.equal(T.formatCost(0), "");
  });
  it("reads web links out of a search result", () => {
    assert.deepEqual(T.webLinks('x\nLinks: [{"title":"A [1]","url":"https://a.com/x"}]\ny'), [{ title: "A [1]", url: "https://a.com/x", domain: "a.com" }]);
    assert.deepEqual(T.webLinks("no links here"), []);
    assert.deepEqual(T.webLinks("Links: [broken"), []);
  });
});
