// UI kits (library/ui-kits/<slug>/original.* + manifest.json + analysis.md): listing them and installing a whole kit
// into the open Studio place. Install = copy the file into Studio's content folder, load it there with
// game:GetObjects("rbxasset://…"), and move each part where the kit says it belongs: a folder named after a service
// ("1 ➜ StarterGui", "Place contents in ServerScriptService") gives its children to that service, a ScreenGui goes to
// StarterGui, a server Script to ServerScriptService and so on. Every placed instance gets the attribute RoMakerKit =
// <slug>, so uninstall removes exactly what the kit put there and nothing else.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const LI = require("./libraryInsert.cjs");

// Most specific first: "StarterPlayerScripts" also contains "StarterPlayer".
const SERVICE_KEYS = [
  ["starterplayerscripts", "StarterPlayerScripts"],
  ["startercharacterscripts", "StarterCharacterScripts"],
  ["serverscriptservice", "ServerScriptService"],
  ["serverstorage", "ServerStorage"],
  ["replicatedstorage", "ReplicatedStorage"],
  ["replicatedfirst", "ReplicatedFirst"],
  ["startergui", "StarterGui"],
  ["soundservice", "SoundService"],
  ["materialservice", "MaterialService"],
  ["workspace", "Workspace"],
];
const SERVICE_CLASSES = new Set(SERVICE_KEYS.map(([, s]) => s).concat(["StarterPlayer", "Lighting"]));
const CONTAINERS = new Set(["Folder", "Model", "Configuration"]);
// Place files: services become Folders so Studio can load them as plain instances (their names stay).
const PLACE_RENAME = Object.fromEntries([...SERVICE_CLASSES, "Terrain"].map((c) => [c, c === "Workspace" ? "Model" : "Folder"]));
// Default place contents that are never part of a kit.
const JUNK = { Workspace: new Set(["Camera", "Terrain", "Baseplate", "SpawnLocation"]) };
const DOC_NAME = /read ?me|instructions|installer|\btos\b|credits?|how to/i;

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");

/** The service a node stands for, by its class (place files) or, for a folder/model, by its name. */
function serviceOf(node) {
  if (SERVICE_CLASSES.has(node.className)) return node.className;
  if (!CONTAINERS.has(node.className)) return null;
  const n = norm(node.name);
  for (const [key, svc] of SERVICE_KEYS) if (n.includes(key)) return svc;
  return null;
}

const DOC_CLASSES = new Set(["Script", "ModuleScript", "StringValue"]);
const isDoc = (node) => (DOC_CLASSES.has(node.className) && DOC_NAME.test(node.name)) || (node.className === "LocalScript" && /read ?me/i.test(node.name));
const hasServiceInside = (node) => (node.children || []).some((c) => serviceOf(c) || (CONTAINERS.has(c.className) && hasServiceInside(c)));

/** Where a loose instance goes by its class. mode "wrap" = put it in a new ScreenGui first. */
function defaultTarget(node) {
  switch (node.className) {
    case "ScreenGui":
      return { to: "StarterGui", mode: "self" };
    case "LocalScript":
      return { to: "StarterPlayerScripts", mode: "self" };
    case "Script":
      return { to: "ServerScriptService", mode: "self" };
    case "ModuleScript":
    case "RemoteEvent":
    case "RemoteFunction":
    case "UnreliableRemoteEvent":
    case "BindableEvent":
    case "BindableFunction":
      return { to: "ReplicatedStorage", mode: "self" };
    case "Sound":
    case "SoundGroup":
      return { to: "SoundService", mode: "self" };
    case "Frame":
    case "CanvasGroup":
    case "ImageLabel":
    case "ImageButton":
    case "TextButton":
    case "TextLabel":
    case "ScrollingFrame":
      return { to: "StarterGui", mode: "wrap" };
    case "BillboardGui":
    case "SurfaceGui":
      return { to: "StarterGui", mode: "self" };
    default:
      return { to: "Workspace", mode: "self" };
  }
}

const step = (siblings, node) => ({
  className: node.className,
  name: node.name,
  nth: siblings.filter((s) => s.className === node.className && s.name === node.name).indexOf(node),
});

/**
 * The install plan for a parsed kit: [{ steps: [{className, name, nth}], to: service, mode: "self"|"wrap", label }].
 * steps walks from the file's roots down to the instance that is placed.
 */
// A world model (parts) that ships its own enabled Installer script moves its pieces itself at game start, and often
// ships its server scripts disabled for that installer to enable: it goes into Workspace whole ("tree" = every
// descendant is tagged, so what the installer moves can still be uninstalled).
const BASEPART = /Part$|^UnionOperation$|^MeshPart$|^TrussPart$|^WedgePart$/;
function selfInstalling(node) {
  if (!["Model", "Folder"].includes(node.className)) return false;
  const kids = node.children || [];
  const installer = kids.some((c) => c.className === "Script" && /installer/i.test(c.name) && !(c.props && c.props.Disabled));
  return installer && kids.some((c) => BASEPART.test(c.className));
}

// manifest.install [{ from: "Root/Child", to: service }] -> the steps to that instance; paths may include the
// file's root folder or start inside it. Unresolved paths give null.
function resolveInstall(roots, from) {
  const names = String(from || "").split("/").filter(Boolean);
  const walk = (nodes, i, trail) => {
    const node = nodes.find((c) => c.name === names[i]);
    if (!node) return null;
    const steps = [...trail, step(nodes, node)];
    return i === names.length - 1 ? { node, steps } : walk(node.children || [], i + 1, steps);
  };
  if (!names.length) return null;
  const direct = walk(roots, 0, []);
  if (direct) return direct;
  for (const r of roots) {
    const inside = walk(r.children || [], 0, [step(roots, r)]);
    if (inside) return inside;
  }
  return null;
}

function planInstall(model, install = []) {
  const plan = [];
  const add = (steps, node, to, mode = "self") => plan.push({ steps, to, mode, label: `${node.className} ${node.name}` });
  const visit = (node, siblings, trail) => {
    const steps = [...trail, step(siblings, node)];
    if (isDoc(node)) return;
    const svc = serviceOf(node);
    if (svc === "Lighting") return; // a place's default lighting is not part of a kit
    if (svc) {
      const kids = node.children || [];
      for (const c of kids) {
        if (isDoc(c) || JUNK[svc]?.has(c.name)) continue;
        if (serviceOf(c) && (SERVICE_CLASSES.has(c.className) || svc === "StarterPlayer")) visit(c, kids, steps);
        else if (svc === "StarterPlayer") continue;
        else add([...steps, step(kids, c)], c, svc);
      }
      return;
    }
    if (selfInstalling(node)) return add(steps, node, "Workspace", "tree");
    if (CONTAINERS.has(node.className) && hasServiceInside(node)) {
      const kids = node.children || [];
      for (const c of kids) visit(c, kids, steps);
      return;
    }
    const t = defaultTarget(node);
    add(steps, node, t.to, t.mode);
  };
  const roots = model.roots || [];
  // A place file: its roots are services; only the ones a kit uses matter (Players, Chat, TweenService… are skipped).
  const isPlace = roots.some((r) => r.className === "Workspace");
  for (const r of roots) {
    if (isPlace && !SERVICE_CLASSES.has(r.className)) continue;
    visit(r, roots, []);
  }
  // A plain Folder/Model that would just land in Workspace is placed the way the manifest says (health-bar, lock-in…).
  const wanted = (Array.isArray(install) ? install : []).map((e) => ({ e, r: resolveInstall(roots, e.from) })).filter((x) => x.r && x.e.to);
  for (let i = plan.length - 1; i >= 0; i--) {
    const p = plan[i];
    if (p.to !== "Workspace" || p.mode !== "self" || !/^(Folder|Model) /.test(p.label)) continue;
    const key = JSON.stringify(p.steps);
    const inside = wanted.filter(({ r }) => JSON.stringify(r.steps.slice(0, p.steps.length)) === key);
    if (!inside.length) continue;
    plan.splice(i, 1, ...inside.map(({ e, r }) => ({ steps: r.steps, to: String(e.to), mode: defaultTarget(r.node).mode === "wrap" && e.to === "StarterGui" ? "wrap" : "self", label: `${r.node.className} ${r.node.name}` })));
  }
  // stageKit turns a place's services into Model/Folder (PLACE_RENAME), so the steps must look for those classes
  if (isPlace) for (const p of plan) p.steps = p.steps.map((s) => ({ ...s, className: PLACE_RENAME[s.className] || s.className }));
  return plan;
}

const luaStr = (s) => JSON.stringify(String(s));
const luaValue = (v) => (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v)) ? String(v) : typeof v === "string" ? luaStr(v) : "nil");

const SERVICE_LUAU = `local function service(name)
  if name == "StarterPlayerScripts" then return game:GetService("StarterPlayer"):FindFirstChildOfClass("StarterPlayerScripts") end
  if name == "StarterCharacterScripts" then return game:GetService("StarterPlayer"):FindFirstChildOfClass("StarterCharacterScripts") end
  return game:GetService(name)
end
local KIT_SERVICES = { "Workspace", "ReplicatedStorage", "ReplicatedFirst", "ServerScriptService", "ServerStorage", "StarterGui", "SoundService", "MaterialService", "StarterPlayerScripts", "StarterCharacterScripts" }
local function removeKit(slug)
  local n = 0
  for _, sname in KIT_SERVICES do
    local s = service(sname)
    if s then
      for _, d in s:GetDescendants() do
        if d.Parent and d:GetAttribute("RoMakerKit") == slug then d:Destroy() n += 1 end
      end
    end
  end
  return n
end`;

/** Luau that loads the staged kit file and places it by the plan. Returns "INSTALLED n\n<full names>". */
function installLuau({ slug, url, plan, replace = true, fixes = [] }) {
  const fixLuau = fixes.length
    ? `
-- kit fixes: our own rewrites replace unsafe or broken scripts in the installed copy (the library original stays as it is)
local fixes = {
  ${fixes.map((f) => `{ ${luaStr(f.className)}, ${luaStr(f.name)}, ${f.attribute ? "false" : luaStr(f.source)}, ${f.attribute ? luaStr(f.attribute) : "false"}, ${luaValue(f.value)} }`).join(",\n  ")}
}
local fixed = {}
for _, n in nodes do
  if n and n.Parent then
    local all = n:GetDescendants()
    table.insert(all, n)
    for _, d in all do
      for _, f in fixes do
        if d.ClassName == f[1] and d.Name == f[2] then
          if f[3] then d.Source = f[3] end
          if f[4] then d:SetAttribute(f[4], f[5]) end
          d:SetAttribute("RoMakerFixed", true)
          table.insert(fixed, d:GetFullName())
        end
      end
    end
  end
end
fixedLine = "\\nFIXED " .. #fixed .. (#fixed > 0 and (": " .. table.concat(fixed, ", ")) or "")`
    : "";
  const entries = plan
    .map((p) => `{ to = ${luaStr(p.to)}, mode = ${luaStr(p.mode)}, steps = { ${p.steps.map((s) => `{ ${luaStr(s.className)}, ${luaStr(s.name)}, ${Number(s.nth) || 0} }`).join(", ")} } }`)
    .join(",\n  ");
  return `-- romaker:install-ui-kit ${String(slug).replace(/[^\w-]/g, "")}
${SERVICE_LUAU}
local slug = ${luaStr(slug)}
local removed = ${replace ? "removeKit(slug)" : "0"}
local items = game:GetObjects(${luaStr(url)})
local function pick(list, st)
  local seen = 0
  for _, c in list do
    if c.ClassName == st[1] and c.Name == st[2] then
      if seen == st[3] then return c end
      seen += 1
    end
  end
  return nil
end
local plan = {
  ${entries}
}
local placed, missing = {}, {}
local fixedLine = ""
local nodes = {}
for i, e in plan do
  local node = pick(items, e.steps[1])
  for j = 2, #e.steps do
    if not node then break end
    node = pick(node:GetChildren(), e.steps[j])
  end
  nodes[i] = node
end
for i, e in plan do
  local node = nodes[i]
  local into = service(e.to)
  if not node or not into then
    table.insert(missing, e.to .. " <- " .. e.steps[#e.steps][2])
  else
    if e.mode == "wrap" then
      local gui = Instance.new("ScreenGui")
      gui.Name = node.Name
      gui.ResetOnSpawn = false
      gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
      node.Parent = gui
      node = gui
    end
    if e.to == "Workspace" and node:IsA("BasePart") then
      -- loose parts of one kit go together into one model
      local group = into:FindFirstChild(slug)
      if not group then
        group = Instance.new("Model")
        group.Name = slug
        group:SetAttribute("RoMakerKit", slug)
        group.Parent = into
        table.insert(placed, group:GetFullName())
      end
      into = group
    end
    node:SetAttribute("RoMakerKit", slug)
    if e.mode == "tree" then
      -- the kit's own installer moves these pieces at game start; tagged, they can still be removed
      for k, d in node:GetDescendants() do
        d:SetAttribute("RoMakerKit", slug)
        if k % 500 == 0 then task.wait() end
      end
    end
    node.Parent = into
    table.insert(placed, node:GetFullName())
  end
  if i % 25 == 0 then task.wait() end
end
${fixLuau}
for _, r in items do if r.Parent == nil then pcall(function() r:Destroy() end) end end
return "INSTALLED " .. #placed .. " (replaced " .. removed .. ")\\n" .. table.concat(placed, "\\n") .. fixedLine .. (#missing > 0 and ("\\nMISSING\\n" .. table.concat(missing, "\\n")) or "")`;
}

/** Luau that tailors an installed kit (only instances tagged RoMakerKit=slug and their descendants):
 *  texts { old: new } replaces inside Text of labels/buttons/boxes and StringValues (prices, names, titles),
 *  colors { "#RRGGBB": "#RRGGBB" } swaps colours that are within 6/255 of the old one (Color3 properties and gradients),
 *  renames { oldName: newName } renames instances (e.g. Building UI slots named after their model). */
function customizeLuau(slug, { texts = {}, colors = {}, renames = {} } = {}) {
  const hex = (h) => {
    if (!/^#?[0-9a-f]{6}$/i.test(String(h))) throw new Error(`Not a colour: ${h} (use #RRGGBB)`);
    return "#" + String(h).replace("#", "").toUpperCase();
  };
  const pairs = (o, f = (x) => x) => Object.entries(o).map(([a, b]) => `{ ${luaStr(f(a))}, ${luaStr(f(b))} }`).join(", ");
  const colorPairs = Object.entries(colors).map(([a, b]) => `{ Color3.fromHex(${luaStr(hex(a))}), Color3.fromHex(${luaStr(hex(b))}) }`).join(", ");
  return `-- romaker:customize-ui-kit
local slug = ${luaStr(slug)}
local texts = { ${pairs(texts)} }
local colors = { ${colorPairs} }
local renames = { ${pairs(renames)} }
local changed = 0
local function near(a, b) return math.abs(a.R - b.R) < 0.024 and math.abs(a.G - b.G) < 0.024 and math.abs(a.B - b.B) < 0.024 end
local function swap(c)
  for _, p in colors do if near(c, p[1]) then return p[2] end end
  return nil
end
local PROPS = { "BackgroundColor3", "TextColor3", "ImageColor3", "BorderColor3", "Color", "PlaceholderColor3", "ScrollBarImageColor3" }
local function touch(d)
  if (d:IsA("TextLabel") or d:IsA("TextButton") or d:IsA("TextBox")) and #texts > 0 then
    local t = d.Text
    for _, p in texts do t = string.gsub(t, string.gsub(p[1], "%p", "%%%0"), (string.gsub(p[2], "%%", "%%%%"))) end
    if t ~= d.Text then d.Text = t changed += 1 end
  elseif d:IsA("StringValue") and #texts > 0 then
    for _, p in texts do if d.Value == p[1] then d.Value = p[2] changed += 1 end end
  end
  if #colors > 0 then
    if d:IsA("UIGradient") then
      local ks, any = {}, false
      for _, k in d.Color.Keypoints do
        local n = swap(k.Value)
        if n then any = true end
        table.insert(ks, ColorSequenceKeypoint.new(k.Time, n or k.Value))
      end
      if any then d.Color = ColorSequence.new(ks) changed += 1 end
    else
      for _, prop in PROPS do
        local ok, v = pcall(function() return d[prop] end)
        if ok and typeof(v) == "Color3" then
          local n = swap(v)
          if n then d[prop] = n changed += 1 end
        end
      end
    end
  end
  for _, p in renames do if d.Name == p[1] then d.Name = p[2] changed += 1 end end
end
for _, root in game:GetDescendants() do
  if root:GetAttribute("RoMakerKit") == slug and not (root.Parent and root.Parent:GetAttribute("RoMakerKit") == slug) then
    touch(root)
    for i, d in root:GetDescendants() do
      touch(d)
      if i % 1000 == 0 then task.wait() end
    end
  end
end
return "CUSTOMIZED " .. changed`;
}

function uninstallLuau(slug) {
  return `-- romaker:uninstall-ui-kit
${SERVICE_LUAU}
return "REMOVED " .. removeKit(${luaStr(slug)})`;
}

let robloxLib = null;
async function parseRoblox(bytes) {
  if (!robloxLib) robloxLib = await import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "roblox", "index.js")).href);
  const u8 = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return robloxLib.parseRoblox(u8);
}

// Installable areas of the library: UI kits, imported systems and maps all share this installer.
const AREAS = { "ui-kits": "ui-kits", systems: "imports/systems", maps: "maps" };
const areaBase = (area = "ui-kits") => {
  if (!AREAS[area]) throw new Error(`Unknown area ${area} (use ${Object.keys(AREAS).join(", ")})`);
  return AREAS[area];
};

function kitDir(libraryRoot, slug, area = "ui-kits") {
  if (!/^[a-z0-9-]+$/.test(String(slug))) throw new Error(`Not a kit name: ${slug}`);
  const dir = path.join(libraryRoot, ...areaBase(area).split("/"), slug);
  if (!fs.existsSync(dir)) throw new Error(`No ${area === "ui-kits" ? "UI kit" : area === "maps" ? "map" : "system"} called "${slug}". Choices: ${listKits(libraryRoot, area).map((k) => k.slug).join(", ")}`);
  return dir;
}

/** Why a pack may not be installed (cracked, excluded or unsafe), or null. Reads manifest.json. */
function blockedReason(manifest) {
  const imp = manifest.import || {};
  if (manifest.blocked) return String(manifest.blocked);
  if (imp.verdict === "unsafe") return "the safety scan found dangerous code in it";
  if (/^\s*unsafe/i.test(String(manifest.safety || ""))) return `unsafe: ${String(manifest.safety).replace(/^\s*unsafe\W*/i, "")}`;
  if (/^\s*exclude/i.test(String(manifest.decision || ""))) return `excluded: ${String(manifest.decision).replace(/^\s*exclude\W*/i, "")}`;
  return null;
}

function originalOf(dir) {
  const f = fs.readdirSync(dir).find((n) => /^original\.rbx(m|l)x?$/i.test(n));
  if (f) return path.join(dir, f);
  // a pack shipped as a zip: the first model or place file unpacked into files/ (virtualvogue-b)
  const found = [];
  const scan = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory()) scan(path.join(d, e.name));
      else if (/\.rbx(m|l)x?$/i.test(e.name)) found.push(path.join(d, e.name));
    }
  };
  scan(path.join(dir, "files"));
  if (!found.length) throw new Error(`${path.basename(dir)} has no original file`);
  return found[0];
}

/** Every kit (or system, or map) with its manifest (or a stub when the manifest is not written yet). */
function listKits(libraryRoot, area = "ui-kits") {
  const base = areaBase(area);
  const root = path.join(libraryRoot, ...base.split("/"));
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => {
      const dir = path.join(root, e.name);
      let manifest = {};
      try {
        manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
      } catch {}
      const shots = fs.existsSync(path.join(dir, "shots")) ? fs.readdirSync(path.join(dir, "shots")).filter((f) => /\.(png|jpe?g)$/i.test(f)) : [];
      return { slug: e.name, area, base, title: manifest.title || e.name, category: manifest.category || "", author: manifest.author || "", verdict: manifest.verdict || "", blocked: blockedReason(manifest), manifest, shots, hasAnalysis: fs.existsSync(path.join(dir, "analysis.md")) };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Copies the kit file (a place file turned into a model file) into Studio's content folder; returns its rbxasset url. */
async function stageKit({ libraryRoot, slug, contentDir, area = "ui-kits" }) {
  if (!contentDir) throw new Error("Roblox Studio's content folder was not found (is Studio installed?)");
  const file = originalOf(kitDir(libraryRoot, slug, area));
  const raw = fs.readFileSync(file);
  const isPlace = /\.rbxlx?$/i.test(file);
  const bytes = isPlace ? await LI.placeToModel(raw, PLACE_RENAME) : raw;
  const ext = /x$/i.test(file) ? "rbxmx" : "rbxm";
  const folder = area === "ui-kits" ? "ui-kits" : area;
  const dir = path.join(contentDir, "romaker", folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${slug}.${ext}`), bytes);
  return { url: `rbxasset://romaker/${folder}/${slug}.${ext}`, model: await parseRoblox(raw) };
}

/** Studio's local content folder (files there load as rbxasset://…): the newest installed Studio version. */
function contentFolder() {
  const base = path.join(process.env.LOCALAPPDATA || "", "Roblox", "Versions");
  let best = null;
  try {
    for (const e of fs.readdirSync(base, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const dir = path.join(base, e.name);
      const exe = path.join(dir, "RobloxStudioBeta.exe");
      if (!fs.existsSync(exe) || !fs.existsSync(path.join(dir, "content"))) continue;
      const m = fs.statSync(exe).mtimeMs;
      if (!best || m > best.m) best = { dir: path.join(dir, "content"), m };
    }
  } catch {}
  return best ? best.dir : null;
}

/** The kit's fixes from its manifest: script rewrites ({ className, name, file }, files read from inside the kit
 *  folder) and settings ({ className, name, attribute, value }, e.g. HD Admin's AutoUpdate). */
function kitFixes(libraryRoot, slug, area = "ui-kits") {
  const dir = kitDir(libraryRoot, slug, area);
  let manifest = {};
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
  } catch {}
  return (manifest.fixes || []).map((f) => {
    if (f.attribute) return { className: f.className, name: f.name, attribute: String(f.attribute), value: f.value };
    const file = path.resolve(dir, String(f.file));
    if (!file.startsWith(path.resolve(dir) + path.sep)) throw new Error(`Fix file ${f.file} is outside the kit`);
    return { className: f.className, name: f.name, source: fs.readFileSync(file, "utf8") };
  });
}

/** Installs the whole kit into the open Studio place. call(code) runs Luau in Edit mode. */
async function installKit({ call, libraryRoot, slug, contentDir, replace = true, area = "ui-kits" }) {
  let manifest = {};
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(kitDir(libraryRoot, slug, area), "manifest.json"), "utf8"));
  } catch {}
  const blocked = blockedReason(manifest);
  if (blocked) throw new Error(`${slug} is not installed: ${blocked}. Its analysis stays in the library to learn from.`);
  const { url, model } = await stageKit({ libraryRoot, slug, contentDir, area });
  const plan = planInstall(model, manifest.install);
  if (!plan.length) throw new Error(`Nothing to install in ${slug}`);
  const fixes = kitFixes(libraryRoot, slug, area);
  const text = String(await call(installLuau({ slug, url, plan, replace, fixes }))).trim();
  if (!/^INSTALLED \d+/.test(text)) throw new Error(`Studio did not install it: ${text.slice(0, 300)}`);
  const [head, ...rest] = text.split("\n");
  const mi = rest.indexOf("MISSING");
  const placed = (mi < 0 ? rest : rest.slice(0, mi)).filter((l) => !l.startsWith("FIXED "));
  const fixed = rest.find((l) => l.startsWith("FIXED ")) || "";
  return { text, head, placed, fixed, missing: mi < 0 ? [] : rest.slice(mi + 1), plan };
}

module.exports = { serviceOf, planInstall, installLuau, uninstallLuau, customizeLuau, listKits, stageKit, installKit, kitFixes, contentFolder, blockedReason, AREAS, PLACE_RENAME };
