// MCP servers: finds the ones configured for Claude Code, writes RoMaker's own MCP
// config for Claude sessions, and talks to Roblox Studio's MCP server directly (for
// status, playtests, screenshots and saving) with a small stdio JSON-RPC client.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const CLAUDE_CONFIG = path.join(os.homedir(), ".claude.json");

const KNOWN = {
  Roblox_Studio: { label: "Roblox Studio", note: "Builds, edits, playtests and captures your place in Studio. Studio must be open." },
  blender: { label: "Blender", note: "Models, materials and renders in Blender. Blender must be open with the MCP add-on connected." },
};

// Every MCP server Claude Code knows about (user scope and project scopes), deduplicated by name.
function discoverServers() {
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(CLAUDE_CONFIG, "utf8"));
  } catch {
    return [];
  }
  const found = new Map();
  const add = (name, def, scope) => {
    if (!def || found.has(name)) return;
    found.set(name, { name, scope, def });
  };
  for (const [name, def] of Object.entries(cfg.mcpServers || {})) add(name, def, "user");
  for (const [proj, p] of Object.entries(cfg.projects || {})) {
    for (const [name, def] of Object.entries(p?.mcpServers || {})) add(name, def, `project ${proj}`);
  }
  return [...found.values()].map(({ name, scope, def }) => ({
    name,
    scope,
    label: KNOWN[name]?.label || name,
    note: KNOWN[name]?.note || "",
    type: def.type || (def.url ? "http" : "stdio"),
    command: [def.command, ...(def.args || [])].filter(Boolean).join(" ") || def.url || "",
    def,
  }));
}

// MCP config file for a Claude session: only the servers switched on in RoMaker, plus RoMaker's own (`extra`).
function writeSessionConfig(file, enabled, extra = {}) {
  const servers = {};
  for (const s of discoverServers()) {
    if (enabled[s.name]) servers[s.name] = s.def;
  }
  Object.assign(servers, extra);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ mcpServers: servers }, null, 2));
  return Object.keys(servers);
}

function expandEnv(s) {
  return String(s).replace(/%([^%]+)%/g, (_, k) => process.env[k] ?? `%${k}%`);
}

// A minimal MCP client over stdio: newline-delimited JSON-RPC 2.0.
class StdioClient {
  constructor(def, name) {
    this.def = def;
    this.name = name;
    this.proc = null;
    this.nextId = 1;
    this.pending = new Map();
    this.buffer = "";
    this.ready = null;
    this.tools = [];
  }

  start() {
    if (this.ready) return this.ready;
    this.ready = new Promise((resolve, reject) => {
      const command = expandEnv(this.def.command);
      const args = (this.def.args || []).map(expandEnv);
      const proc = spawn(command, args, { env: { ...process.env, ...(this.def.env || {}) }, windowsHide: true });
      this.proc = proc;
      proc.on("error", (e) => {
        this.fail(e);
        reject(e);
      });
      proc.on("exit", () => this.fail(new Error(`${this.name} MCP server stopped`)));
      proc.stderr.on("data", () => {});
      proc.stdout.on("data", (d) => this.onData(d));
      this.request("initialize", {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "RoMaker", version: "0.2.0" },
      })
        .then(async () => {
          this.notify("notifications/initialized", {});
          const list = await this.request("tools/list", {});
          this.tools = list.tools || [];
          resolve(this);
        })
        .catch((e) => {
          this.stop();
          reject(e);
        });
    });
    this.ready.catch(() => {
      this.ready = null;
    });
    return this.ready;
  }

  fail(error) {
    for (const p of this.pending.values()) p.reject(error);
    this.pending.clear();
    this.proc = null;
    this.ready = null;
  }

  onData(chunk) {
    this.buffer += chunk.toString();
    let i;
    while ((i = this.buffer.indexOf("\n")) >= 0) {
      const line = this.buffer.slice(0, i).trim();
      this.buffer = this.buffer.slice(i + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        continue;
      }
      if (msg.id != null && this.pending.has(msg.id)) {
        const p = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || "MCP error"));
        else p.resolve(msg.result);
      }
    }
  }

  request(method, params, timeoutMs = 60000) {
    if (!this.proc) return Promise.reject(new Error(`${this.name} MCP server is not running`));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`${this.name} did not answer ${method} in time`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }

  notify(method, params) {
    this.proc?.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  }

  async call(name, args = {}, timeoutMs) {
    await this.start();
    const res = await this.request("tools/call", { name, arguments: args }, timeoutMs);
    const parts = res?.content || [];
    const text = parts.filter((p) => p.type === "text").map((p) => p.text).join("\n");
    const images = parts.filter((p) => p.type === "image").map((p) => ({ data: p.data, mimeType: p.mimeType }));
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    if (res?.isError) throw new Error(text || `${name} failed`);
    return { text, json, images };
  }

  stop() {
    try {
      this.proc?.kill();
    } catch {}
    this.proc = null;
    this.ready = null;
  }
}

// Roblox Studio over its MCP server.
class StudioLink {
  constructor() {
    this.client = null;
  }

  ensure() {
    if (this.client) return this.client;
    const def = discoverServers().find((s) => s.name === "Roblox_Studio")?.def;
    if (!def) throw new Error("Roblox Studio MCP is not set up in Claude Code. In Studio, open Assistant settings and enable MCP.");
    this.client = new StdioClient(def, "Roblox Studio");
    return this.client;
  }

  async studios() {
    const r = await this.ensure().call("list_roblox_studios", {}, 20000);
    return r.json?.studios || [];
  }

  call(tool, args, timeoutMs) {
    return this.ensure().call(tool, args, timeoutMs);
  }

  stop() {
    this.client?.stop();
    this.client = null;
  }
}

module.exports = { discoverServers, writeSessionConfig, StdioClient, StudioLink, KNOWN };
