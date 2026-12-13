// Append one log line per studied library item, from the group summaries.
import fs from "node:fs";
const E = "docs/vfx-study/effects";
const HOW = {
  "_group-K.json": "Skill Kits: offline parse + all scripts read (lead)",
  "_group-A.json": "showcases: offline parse, scripts + Moon Animator saves read",
  "_group-B.json": "slashes: offline parse, scripts/Moon markers read",
  "_group-C.json": "water/beam/star/fire: offline parse, scripts read",
  "_group-D.json": "impact/orb/dark: offline parse, scripts read",
  "_group-E.json": "techniques + animations: offline parse, keyframes vs romaker-animator calibration",
  "_group-F.json": "video: ffmpeg frames + vfx-video-breakdown",
  "_group-G.json": "flipbooks/meshes/projects: images viewed, mesh headers read",
  "_group-M.json": "maps: offline parse of lighting and ambient effects",
};
const lines = ["", "### Studied items (" + new Date().toISOString().slice(0, 10) + ")", "", "Format: item · how · score 1–5 · weak point · breakdown. Studio test: not done (no empty place open, see Decisions).", ""];
let n = 0;
for (const f of Object.keys(HOW)) {
  const a = JSON.parse(fs.readFileSync(`${E}/${f}`, "utf8"));
  lines.push(`#### ${HOW[f]}`, "");
  for (const e of a) {
    const doc = fs.existsSync(`${E}/${e.name}.md`) ? `effects/${e.name}.md` : f === "_group-G.json" ? "effects/_flipbooks.md or _meshes-and-projects.md" : f === "_group-M.json" ? "effects/_maps.md" : "-";
    lines.push(`- ${e.name} · score ${e.score} · weak: ${e.weak} · ${doc}`);
    n++;
  }
  lines.push("");
}
fs.appendFileSync("docs/vfx-study/log.md", lines.join("\n"));
console.log("logged", n);
