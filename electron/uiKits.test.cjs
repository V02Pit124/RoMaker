const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const K = require("./uiKits.cjs");

const n = (className, name, children = []) => ({ className, name, children });
const where = (plan) => plan.map((p) => `${p.to}${p.mode === "wrap" ? "(wrap)" : ""}<-${p.steps.map((s) => s.name).join("/")}`);

test("folders named after a service give their children to it, docs are skipped", () => {
  const model = {
    roots: [
      n("Model", "Cool Kit", [
        n("Folder", "1 ➜ StarterGui", [n("ScreenGui", "Shop")]),
        n("Folder", "2 ReplicatedStorage", [n("Folder", "ShopKit"), n("RemoteEvent", "Buy")]),
        n("Folder", "3 ServerScriptService", [n("Script", "ShopServer")]),
        n("Script", "READ ME"),
      ]),
    ],
  };
  assert.deepStrictEqual(where(K.planInstall(model)), [
    "StarterGui<-Cool Kit/1 ➜ StarterGui/Shop",
    "ReplicatedStorage<-Cool Kit/2 ReplicatedStorage/ShopKit",
    "ReplicatedStorage<-Cool Kit/2 ReplicatedStorage/Buy",
    "ServerScriptService<-Cool Kit/3 ServerScriptService/ShopServer",
  ]);
});

test("StarterPlayerScripts wins over StarterPlayer in a folder name", () => {
  const model = { roots: [n("Folder", "3 - StarterPlayer > StarterPlayerScripts (move here)", [n("LocalScript", "Client")])] };
  assert.deepStrictEqual(where(K.planInstall(model)), ["StarterPlayerScripts<-3 - StarterPlayer > StarterPlayerScripts (move here)/Client"]);
});

test("loose instances go by class; a bare Frame is wrapped in a ScreenGui", () => {
  const model = { roots: [n("ScreenGui", "Hud"), n("CanvasGroup", "ItemShop"), n("LocalScript", "UpdateLog"), n("Script", "Server"), n("ModuleScript", "Config"), n("Model", "Board")] };
  assert.deepStrictEqual(where(K.planInstall(model)), [
    "StarterGui<-Hud",
    "StarterGui(wrap)<-ItemShop",
    "StarterPlayerScripts<-UpdateLog",
    "ServerScriptService<-Server",
    "ReplicatedStorage<-Config",
    "Workspace<-Board",
  ]);
});

test("place files: only kit services are used, default place contents and Lighting are skipped", () => {
  const model = {
    roots: [
      n("Workspace", "Workspace", [n("Camera", "Camera"), n("Part", "Baseplate"), n("Terrain", "Terrain"), n("Model", "ShopStand")]),
      n("Players", "Players"),
      n("Lighting", "Lighting", [n("Sky", "Sky")]),
      n("StarterGui", "StarterGui", [n("ScreenGui", "MainUI")]),
      n("StarterPlayer", "StarterPlayer", [n("StarterPlayerScripts", "StarterPlayerScripts", [n("LocalScript", "UIInit")]), n("StarterCharacterScripts", "StarterCharacterScripts")]),
    ],
  };
  const plan = K.planInstall(model);
  assert.deepStrictEqual(where(plan), [
    "Workspace<-Workspace/ShopStand",
    "StarterGui<-StarterGui/MainUI",
    "StarterPlayerScripts<-StarterPlayer/StarterPlayerScripts/UIInit",
  ]);
  // the staged copy has its services turned into Model/Folder, so the steps must look for those classes
  assert.deepStrictEqual(plan.map((p) => p.steps.map((s) => s.className).join("/")), ["Model/Model", "Folder/ScreenGui", "Folder/Folder/LocalScript"]);
});

test("a world model with its own enabled Installer goes in whole, every part tagged", () => {
  const inst = { ...n("Script", "Installer"), props: { Disabled: false } };
  const model = { roots: [n("Model", "UIverseTopDonators", [n("Part", "Screen"), inst, n("Folder", "Kit", [n("Folder", "Kit_ServerScriptService", [n("Script", "BoardServer")])])])] };
  const plan = K.planInstall(model);
  assert.deepStrictEqual(where(plan), ["Workspace<-UIverseTopDonators"]);
  assert.strictEqual(plan[0].mode, "tree");
  assert.match(K.installLuau({ slug: "t", url: "u", plan }), /e\.mode == "tree"/);
  // a disabled installer, or one without parts next to it, does not count
  const off = { roots: [n("Model", "Kit", [n("Part", "P"), { ...n("Script", "Installer"), props: { Disabled: true } }])] };
  assert.strictEqual(K.planInstall(off)[0].mode, "self");
});

test("kit fixes swap a script's source after install (Building UI's unsafe server)", () => {
  const code = K.installLuau({ slug: "building-ui", url: "u", plan: [], fixes: [{ className: "Script", name: "Placement Server", source: 'print("safe")' }] });
  assert.match(code, /local fixes = \{/);
  assert.match(code, /"Placement Server"/);
  assert.match(code, /print\(\\"safe\\"\)/);
  assert.match(code, /fixedLine = "\\nFIXED "/); // an escaped newline: a raw one would break the Lua string
  assert.match(code, /table\.concat\(placed, "\\n"\) \.\. fixedLine/);
  // the manifest's fixes are read from the kit folder, never from outside it
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "uikits-"));
  const dir = path.join(root, "ui-kits", "k");
  fs.mkdirSync(path.join(dir, "fixes"), { recursive: true });
  fs.writeFileSync(path.join(dir, "fixes", "S.server.luau"), "-- ok");
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ fixes: [{ className: "Script", name: "S", file: "fixes/S.server.luau" }] }));
  assert.deepStrictEqual(K.kitFixes(root, "k"), [{ className: "Script", name: "S", source: "-- ok" }]);
  // settings: HD Admin's AutoUpdate is turned off on its loader folder (owner's choice)
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ fixes: [{ className: "Folder", name: "HD Admin", attribute: "AutoUpdate", value: false }] }));
  const set = K.kitFixes(root, "k");
  assert.deepStrictEqual(set, [{ className: "Folder", name: "HD Admin", attribute: "AutoUpdate", value: false }]);
  assert.match(K.installLuau({ slug: "k", url: "u", plan: [], fixes: set }), /\{ "Folder", "HD Admin", false, "AutoUpdate", false \}/);
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ fixes: [{ className: "Script", name: "S", file: "../../evil.luau" }] }));
  assert.throws(() => K.kitFixes(root, "k"), /outside the kit/);
});

test("customizeLuau changes texts, colours and names only inside the kit", () => {
  const code = K.customizeLuau("limited-store", { texts: { "45 ROBUX": "99 ROBUX", "Starter Pack": "Mega Pack" }, colors: { "#FF0000": "#00AAFF" }, renames: { "Put the name of the model here": "Barrel" } });
  assert.match(code, /GetAttribute\("RoMakerKit"\) == slug/);
  assert.match(code, /"45 ROBUX", "99 ROBUX"/);
  assert.match(code, /Color3\.fromHex\("#FF0000"\)/);
  assert.match(code, /"Put the name of the model here", "Barrel"/);
  assert.throws(() => K.customizeLuau("x", { colors: { red: "#00AAFF" } }), /colour/);
  assert.match(K.customizeLuau("x", {}), /local texts = \{  \}[^]*return "CUSTOMIZED " \.\. changed/);
});

test("same-named siblings are told apart by nth", () => {
  const model = { roots: [n("Folder", "Workspace stuff", [n("Part", "Part"), n("Part", "Part")])] };
  const plan = K.planInstall(model);
  assert.deepStrictEqual(plan.map((p) => p.steps[1].nth), [0, 1]);
});

test("installLuau marks everything with the kit name and can replace an older install", () => {
  const code = K.installLuau({ slug: "limited-store", url: "rbxasset://romaker/ui-kits/limited-store.rbxm", plan: [{ to: "StarterGui", mode: "self", steps: [{ className: "ScreenGui", name: "LimitedStore", nth: 0 }] }] });
  assert.match(code, /game:GetObjects\("rbxasset:\/\/romaker\/ui-kits\/limited-store\.rbxm"\)/);
  assert.match(code, /SetAttribute\("RoMakerKit", slug\)/);
  assert.match(code, /local removed = removeKit\(slug\)/);
  assert.match(K.installLuau({ slug: "x", url: "u", plan: [], replace: false }), /local removed = 0/);
  assert.match(K.uninstallLuau("x"), /removeKit\("x"\)/);
});

test("listKits reads manifests and shots; bad kit names are refused", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "uikits-"));
  const dir = path.join(root, "ui-kits", "demo-kit");
  fs.mkdirSync(path.join(dir, "shots"), { recursive: true });
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ title: "Demo", category: "shop", verdict: "for tests" }));
  fs.writeFileSync(path.join(dir, "shots", "pc.png"), "x");
  fs.mkdirSync(path.join(root, "ui-kits", "no-manifest"));
  const kits = K.listKits(root);
  assert.deepStrictEqual(kits.map((k) => [k.slug, k.title, k.category, k.shots]), [
    ["demo-kit", "Demo", "shop", ["pc.png"]],
    ["no-manifest", "no-manifest", "", []],
  ]);
  await assert.rejects(K.stageKit({ libraryRoot: root, slug: "../evil", contentDir: root }), /Not a kit name/);
  await assert.rejects(K.stageKit({ libraryRoot: root, slug: "demo-kit", contentDir: null }), /content folder/);
});

test("systems and maps areas list from their own folders and stage under their own name", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "uikits-"));
  const sys = path.join(root, "imports", "systems", "head-track");
  fs.mkdirSync(sys, { recursive: true });
  fs.writeFileSync(path.join(sys, "manifest.json"), JSON.stringify({ title: "NPC Head Track", category: "npc" }));
  fs.copyFileSync(path.join(__dirname, "..", "library", "imports", "systems", "head-track", "original.rbxm"), path.join(sys, "original.rbxm"));
  fs.mkdirSync(path.join(root, "maps", "backrooms"), { recursive: true });
  const systems = K.listKits(root, "systems");
  assert.deepStrictEqual(systems.map((k) => [k.slug, k.area, k.base, k.title]), [["head-track", "systems", "imports/systems", "NPC Head Track"]]);
  assert.deepStrictEqual(K.listKits(root, "maps").map((k) => k.slug), ["backrooms"]);
  assert.deepStrictEqual(K.listKits(root, "ui-kits"), []);
  assert.throws(() => K.listKits(root, "secrets"), /Unknown area/);
  const content = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  const staged = await K.stageKit({ libraryRoot: root, slug: "head-track", contentDir: content, area: "systems" });
  assert.strictEqual(staged.url, "rbxasset://romaker/systems/head-track.rbxm");
  assert.ok(fs.existsSync(path.join(content, "romaker", "systems", "head-track.rbxm")));
});

test("excluded, unsafe or blocked packs are refused before anything reaches Studio", async () => {
  assert.strictEqual(K.blockedReason({}), null);
  assert.match(K.blockedReason({ import: { verdict: "unsafe" } }), /dangerous code/);
  assert.match(K.blockedReason({ decision: "exclude - cracked commercial framework" }), /^excluded: cracked/);
  assert.match(K.blockedReason({ safety: "unsafe: remote require" }), /^unsafe: remote require/);
  assert.match(K.blockedReason({ blocked: "licence removed" }), /licence removed/);
  assert.strictEqual(K.blockedReason({ decision: "rewrite - worth a clean version", safety: "review - teleports" }), null);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "uikits-"));
  const dir = path.join(root, "imports", "systems", "xsf-guns");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ decision: "exclude - licence check removed" }));
  let called = false;
  await assert.rejects(K.installKit({ call: async () => { called = true; return "INSTALLED 1"; }, libraryRoot: root, slug: "xsf-guns", contentDir: root, area: "systems" }), /not installed: excluded/);
  assert.strictEqual(called, false);
  assert.strictEqual(K.listKits(root, "systems")[0].blocked, "excluded: licence check removed");
});

test("a plain folder that would land in Workspace follows the manifest's install list instead", () => {
  const model = {
    roots: [n("Folder", "HealthbaruiV1", [n("ScreenGui", "HealthBarGui"), n("Folder", "HealthBarRemotes"), n("Script", "HealthBarServer")])],
  };
  // paths may include the root folder or start inside it (both styles are in the imported manifests)
  const install = [
    { from: "HealthbaruiV1/HealthBarGui", to: "StarterGui" },
    { from: "HealthBarRemotes", to: "ReplicatedStorage" },
    { from: "HealthbaruiV1/HealthBarServer", to: "ServerScriptService" },
  ];
  assert.deepStrictEqual(where(K.planInstall(model, install)), [
    "StarterGui<-HealthbaruiV1/HealthBarGui",
    "ReplicatedStorage<-HealthbaruiV1/HealthBarRemotes",
    "ServerScriptService<-HealthbaruiV1/HealthBarServer",
  ]);
  // a root folder moved whole, and no install list: unchanged behaviour
  assert.deepStrictEqual(where(K.planInstall({ roots: [n("Folder", "LockIn", [n("ModuleScript", "LockIn")])] }, [{ from: "LockIn", to: "ReplicatedStorage" }])), ["ReplicatedStorage<-LockIn"]);
  assert.deepStrictEqual(where(K.planInstall(model)), ["Workspace<-HealthbaruiV1"]);
  // entries that do not resolve, or that point at something already placed by class, change nothing
  assert.deepStrictEqual(where(K.planInstall(model, [{ from: "Nope/Gone", to: "StarterGui" }])), ["Workspace<-HealthbaruiV1"]);
});

test("a pack shipped only as a zip installs from the model file inside files/", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "uikits-"));
  const sys = path.join(root, "imports", "systems", "vv");
  fs.mkdirSync(path.join(sys, "files", "Product"), { recursive: true });
  fs.writeFileSync(path.join(sys, "original.zip"), "zip");
  fs.copyFileSync(path.join(__dirname, "..", "library", "imports", "systems", "head-track", "original.rbxm"), path.join(sys, "files", "Product", "Head.rbxm"));
  const content = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  const staged = await K.stageKit({ libraryRoot: root, slug: "vv", contentDir: content, area: "systems" });
  assert.strictEqual(staged.url, "rbxasset://romaker/systems/vv.rbxm");
});

test("the Studio installer script passes the area on to the kit fixes", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "scripts", "ui-kit-luau.cjs"), "utf8");
  assert.match(src, /kitFixes\(libraryRoot, slug, area\)/);
  assert.match(src, /planInstall\(model, /);
});
