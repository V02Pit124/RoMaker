// Unattended Studio (roadmap 66): a minimized Roblox Studio renders nothing, so screenshots come back black.
// Before a visual phase the runner restores the window WITHOUT focus (ShowWindow 4 = SW_SHOWNOACTIVATE) and
// minimizes it again afterwards (ShowWindow 7 = SW_SHOWMINNOACTIVE). It never focuses or clicks Studio.
const { execFile } = require("node:child_process");

const HEADER = `
$ErrorActionPreference = 'Stop'
Add-Type -Namespace RoMaker -Name Win -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr hWnd, int nCmdShow); [DllImport("user32.dll")] public static extern bool IsIconic(System.IntPtr hWnd);'
$p = Get-Process -Name RobloxStudioBeta -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if (-not $p) { 'none'; exit 0 }
$h = $p.MainWindowHandle
`;

const ACTIONS = {
  // Only a minimized window is touched; an open one stays exactly as the owner left it.
  restore: `if ([RoMaker.Win]::IsIconic($h)) { [void][RoMaker.Win]::ShowWindow($h, 4); 'restored' } else { 'normal' }`,
  minimize: `if ([RoMaker.Win]::IsIconic($h)) { 'minimized' } else { [void][RoMaker.Win]::ShowWindow($h, 7); 'minimized' }`,
  status: `if ([RoMaker.Win]::IsIconic($h)) { 'minimized' } else { 'normal' }`,
};

function script(action) {
  if (!ACTIONS[action]) throw new Error(`Unknown window action: ${action}`);
  return `${HEADER}${ACTIONS[action]}\n`;
}

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    execFile(cmd, args, { windowsHide: true, timeout: 20000 }, (err, stdout) => (err ? reject(err) : resolve(String(stdout))));
  });

function createStudioWindow({ exec = run } = {}) {
  async function call(action) {
    if (process.platform !== "win32" && exec === run) return "none";
    const encoded = Buffer.from(script(action), "utf16le").toString("base64");
    const out = await exec("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded]);
    return String(out || "").trim().split(/\r?\n/).pop().trim();
  }
  return {
    /** Shows a minimized Studio without focus. wasMinimized says whether to minimize it again afterwards. */
    async restore() {
      try {
        const out = await call("restore");
        return { found: out !== "none", wasMinimized: out === "restored" };
      } catch (e) {
        return { found: false, wasMinimized: false, error: e.message };
      }
    },
    async minimize() {
      try {
        const out = await call("minimize");
        return { found: out !== "none", minimized: out === "minimized" };
      } catch (e) {
        return { found: false, minimized: false, error: e.message };
      }
    },
    async status() {
      try {
        return { state: await call("status") };
      } catch (e) {
        return { state: "none", error: e.message };
      }
    },
  };
}

module.exports = { script, createStudioWindow };
