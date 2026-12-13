// The agent team's pages: reading them and writing the owner's reviews back as lessons.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createTeam } = require("./team.cjs");

function tmpLibrary(page) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "romaker-team-"));
  fs.mkdirSync(path.join(root, "team"));
  if (page) fs.writeFileSync(path.join(root, "team", "modeler.md"), page);
  return root;
}

const PAGE = `---
id: model
role: 3D models in Blender
---

# Modeler

## Rules that always apply
1. Look first.

## Learned from your reviews
- málo detailní (Chest)

## Sources
- docs
`;

test("lists team pages with their role and review count", () => {
  const team = createTeam({ libraryRoot: tmpLibrary(PAGE) });
  assert.deepEqual(team.list(), [{ id: "modeler", title: "Modeler", role: "3D models in Blender", reviews: 1 }]);
});

test("a review lands at the end of the reviews section, not after the next heading", () => {
  const root = tmpLibrary(PAGE);
  const team = createTeam({ libraryRoot: root });
  team.addReview("modeler", { text: "víc detailů na obličeji", about: "Cube Cat", verdict: "down" });
  const text = fs.readFileSync(path.join(root, "team", "modeler.md"), "utf8");
  assert.match(text, /- málo detailní \(Chest\)\n- 👎 víc detailů na obličeji \(Cube Cat\)\n\n## Sources/);
  assert.equal(team.list()[0].reviews, 2);
});

test("a page without a reviews section gets one at the end", () => {
  const root = tmpLibrary("# Modeler\n\n## How I work\n1. Build.\n");
  createTeam({ libraryRoot: root }).addReview("modeler", { text: "great", verdict: "up" });
  assert.match(fs.readFileSync(path.join(root, "team", "modeler.md"), "utf8"), /## Learned from your reviews\n- 👍 great\n$/);
});

test("refuses unknown members, path tricks and empty text", () => {
  const team = createTeam({ libraryRoot: tmpLibrary(PAGE) });
  assert.throws(() => team.addReview("../secrets", { text: "x" }), /Unknown team member/);
  assert.throws(() => team.addReview("animator", { text: "x" }), /Unknown team member/);
  assert.throws(() => team.addReview("modeler", { text: "   " }), /Write what to change/);
});

test("keeps a review on one line", () => {
  const root = tmpLibrary(PAGE);
  createTeam({ libraryRoot: root }).addReview("modeler", { text: "line one\n## Fake heading", about: "A\nB" });
  const text = fs.readFileSync(path.join(root, "team", "modeler.md"), "utf8");
  assert.match(text, /- line one ## Fake heading \(A B\)\n/);
});

test("lists a member's lessons and switches one off and on again", () => {
  const root = tmpLibrary(PAGE);
  const team = createTeam({ libraryRoot: root });
  team.addReview("modeler", { text: "víc detailů", about: "Cube Cat", verdict: "down" });
  assert.deepEqual(team.lessons("modeler"), [
    { index: 0, text: "málo detailní (Chest)", on: true },
    { index: 1, text: "👎 víc detailů (Cube Cat)", on: true },
  ]);
  team.setLesson("modeler", 0, false);
  assert.match(fs.readFileSync(path.join(root, "team", "modeler.md"), "utf8"), /- \(off\) málo detailní \(Chest\)\n- 👎 víc/);
  assert.equal(team.lessons("modeler")[0].on, false);
  assert.equal(team.lessons("modeler")[0].text, "málo detailní (Chest)");
  team.setLesson("modeler", 0, true);
  assert.equal(team.lessons("modeler")[0].on, true);
  assert.throws(() => team.setLesson("modeler", 9, false), /No lesson/);
});

test("the page an agent gets has no front matter and no switched-off lessons", () => {
  const root = tmpLibrary(PAGE);
  const team = createTeam({ libraryRoot: root });
  team.setLesson("modeler", 0, false);
  const page = team.promptPage("modeler");
  assert.doesNotMatch(page, /^---/);
  assert.doesNotMatch(page, /málo detailní/);
  assert.match(page, /# Modeler/);
  assert.match(page, /## Sources/);
  assert.equal(team.promptPage("nobody"), "");
});
