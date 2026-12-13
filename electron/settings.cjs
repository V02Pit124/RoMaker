// App settings (plain JSON in data/settings.json) and secrets (encrypted with the
// operating system's key store through Electron safeStorage, kept outside the project).
const fs = require("node:fs");
const path = require("node:path");
const { safeStorage } = require("electron");

const DEFAULTS = {
  ai: {
    model: "default",
    allowShell: false,
    studioWrites: true,
    // The Critic (critic.cjs): off / lenient (6/10) / normal (7) / strict (8), and how often one piece may go back.
    critic: { level: "normal", maxRounds: 1 },
    // How many helper subagents may work at the same time (0 = no limit) and how hard Claude thinks by default.
    maxHelpers: 0,
    effort: "default",
  },
  // First-run setup (welcome screen): done once, can be opened again from Settings.
  setup: { done: false, version: 1 },
  // The language Claude answers in: "" = the language the user writes in, "cs", "en".
  ui: { language: "" },
  // Where the downloaded asset packs live (empty = the library next to the app) and the Blender to use.
  paths: { library: "", blender: "", vault: "" },
  mcp: {
    enabled: { Roblox_Studio: true, blender: true },
  },
  analytics: {
    pollSeconds: 60,
  },
  // The game picked in the menu (games/<id>); null = "No game".
  activeGameId: null,
};

function merge(base, patch) {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch || {})) {
    out[k] = v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" ? merge(base[k], v) : v;
  }
  return out;
}

class Settings {
  constructor({ dataDir, secretsPath }) {
    this.file = path.join(dataDir, "settings.json");
    this.secretsPath = secretsPath;
  }

  get() {
    try {
      return merge(DEFAULTS, JSON.parse(fs.readFileSync(this.file, "utf8")));
    } catch {
      return merge(DEFAULTS, {});
    }
  }

  set(patch) {
    const next = merge(this.get(), patch);
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(next, null, 2));
    return next;
  }

  readSecrets() {
    try {
      return JSON.parse(fs.readFileSync(this.secretsPath, "utf8"));
    } catch {
      return {};
    }
  }

  setSecret(name, value) {
    const all = this.readSecrets();
    if (!value) delete all[name];
    else {
      if (!safeStorage.isEncryptionAvailable()) throw new Error("This computer cannot encrypt secrets, so RoMaker will not store the key.");
      all[name] = safeStorage.encryptString(String(value)).toString("base64");
    }
    fs.mkdirSync(path.dirname(this.secretsPath), { recursive: true });
    fs.writeFileSync(this.secretsPath, JSON.stringify(all));
    // Read it back from the file, so a key that could not be stored is caught now
    // rather than when a download fails.
    if (value && this.getSecret(name) !== String(value)) {
      delete all[name];
      fs.writeFileSync(this.secretsPath, JSON.stringify(all));
      throw new Error("Windows could not store the key readably. Close every RoMaker window, open RoMaker again and paste the key once more.");
    }
  }

  hasSecret(name) {
    return Boolean(this.readSecrets()[name]);
  }

  /** "none", "ok", or "unreadable" (saved, but this computer can no longer decrypt it). */
  secretState(name) {
    if (!this.hasSecret(name)) return "none";
    return this.getSecret(name) ? "ok" : "unreadable";
  }

  // Only the main process ever sees the plain value.
  getSecret(name) {
    const raw = this.readSecrets()[name];
    if (!raw) return null;
    try {
      return safeStorage.decryptString(Buffer.from(raw, "base64"));
    } catch {
      // Encrypted with a Windows key this profile no longer has; it must be entered again.
      return null;
    }
  }
}

module.exports = { Settings };
