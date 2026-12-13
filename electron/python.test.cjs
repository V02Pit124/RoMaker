// Tests for finding the real Python (never the Microsoft Store alias in WindowsApps).
// Run: node --test electron/python.test.cjs
const { it } = require("node:test");
const assert = require("node:assert/strict");
const { parsePyList, findPythonSync } = require("./python.cjs");

const OUT =
  " -V:3.13 *        C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe\n" +
  " -V:3.12          C:\\Users\\me\\AppData\\Local\\Microsoft\\WindowsApps\\python.exe\n" +
  " -V:Astral/CPython3.12.15 C:\\uv\\python\\cpython-3.12.15-windows-x86_64-none\\python.exe\n";

it("parsePyList puts the default first and drops the Store alias", () => {
  assert.deepEqual(parsePyList(OUT), [
    "C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe",
    "C:\\uv\\python\\cpython-3.12.15-windows-x86_64-none\\python.exe",
  ]);
});

it("findPythonSync uses py -0p and checks the file exists", () => {
  const r = findPythonSync({ execSync: () => OUT, exists: (p) => p.includes("Python313"), env: {} });
  assert.equal(r.path, "C:\\Users\\me\\AppData\\Local\\Programs\\Python\\Python313\\python.exe");
  assert.equal(r.version, "3.13");
});

it("findPythonSync falls back to the per-user install folder", () => {
  const r = findPythonSync({
    execSync: () => {
      throw new Error("no py");
    },
    env: { LOCALAPPDATA: "C:\\L" },
    listDir: () => ["Python311", "Python313", "Launcher"],
    exists: (p) => p === "C:\\L\\Programs\\Python\\Python313\\python.exe" || p === "C:\\L\\Programs\\Python\\Python311\\python.exe",
  });
  assert.equal(r.path, "C:\\L\\Programs\\Python\\Python313\\python.exe");
  assert.equal(r.version, "3.13");
});

it("findPythonSync returns null when only the Store alias exists", () => {
  const r = findPythonSync({
    execSync: () => {
      throw new Error("no py");
    },
    exists: () => false,
    listDir: () => [],
    env: { LOCALAPPDATA: "C:\\none" },
  });
  assert.equal(r, null);
});
