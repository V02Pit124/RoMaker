// Unattended Studio (roadmap 66): a minimized Studio gives black screenshots, so the runner restores the window
// without focus (ShowWindow 4) before visual phases and minimizes it again afterwards (ShowWindow 7).
const test = require("node:test");
const assert = require("node:assert");
const W = require("./studioWindow.cjs");

const decode = (args) => Buffer.from(args[args.indexOf("-EncodedCommand") + 1], "base64").toString("utf16le");

test("the restore script shows a minimized Studio without taking focus", () => {
  const s = W.script("restore");
  assert.match(s, /RobloxStudioBeta/);
  assert.match(s, /IsIconic/);
  assert.match(s, /ShowWindow\(\$h, 4\)/);
  assert.doesNotMatch(s, /SetForegroundWindow|ShowWindow\(\$h, (1|3|5|9)\)/);
  assert.match(W.script("minimize"), /ShowWindow\(\$h, 7\)/);
  assert.doesNotMatch(W.script("status"), /ShowWindow\(\$h/);
  assert.throws(() => W.script("close"), /Unknown/);
});

test("runs PowerShell hidden, with the script encoded, and reads the answer", async () => {
  const calls = [];
  const win = W.createStudioWindow({
    exec: async (cmd, args) => {
      calls.push([cmd, args]);
      return decode(args).includes("ShowWindow($h, 4)") ? "restored\n" : "minimized\n";
    },
  });
  assert.deepEqual(await win.restore(), { found: true, wasMinimized: true });
  assert.deepEqual(await win.minimize(), { found: true, minimized: true });
  assert.equal(calls[0][0], "powershell.exe");
  assert.ok(calls[0][1].includes("-NoProfile") && calls[0][1].includes("-NonInteractive"));
  assert.match(decode(calls[0][1]), /ShowWindow\(\$h, 4\)/);
});

test("an open window stays as it is; no Studio or a PowerShell error is not fatal", async () => {
  assert.deepEqual(await W.createStudioWindow({ exec: async () => "normal" }).restore(), { found: true, wasMinimized: false });
  assert.deepEqual(await W.createStudioWindow({ exec: async () => "none" }).restore(), { found: false, wasMinimized: false });
  const broken = await W.createStudioWindow({
    exec: async () => {
      throw new Error("powershell missing");
    },
  }).restore();
  assert.equal(broken.found, false);
  assert.equal(broken.wasMinimized, false);
  assert.match(broken.error, /powershell missing/);
});
