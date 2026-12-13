// RoMaker's agent team: one page per role in library/team/<id>.md (job, quality bar, lessons). The chats read
// the page as their prompt; the owner's reviews are written back into its "Learned from your reviews" section,
// so the next chat already knows them (the way RoAutomation trained its agents).
const fs = require("node:fs");
const path = require("node:path");

const SECTION = "## Learned from your reviews";
const OFF = "- (off) ";
const ID = /^[a-z][a-z0-9-]{0,40}$/;

function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  const out = {};
  if (m) for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim();
  }
  return out;
}

/** The reviews section's line range: [start of first line after the heading, end before the next heading]. */
function reviewsRange(text) {
  const at = text.indexOf(`\n${SECTION}\n`);
  if (at < 0) return null;
  const start = at + SECTION.length + 2;
  const next = text.slice(start).search(/\n## /);
  return [start, next < 0 ? text.length : start + next];
}

function createTeam({ libraryRoot }) {
  const dir = path.join(libraryRoot, "team");
  const file = (id) => {
    if (!ID.test(String(id)) || !fs.existsSync(path.join(dir, `${id}.md`))) throw new Error(`Unknown team member: ${id}`);
    return path.join(dir, `${id}.md`);
  };

  function list() {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((n) => n.endsWith(".md") && ID.test(n.slice(0, -3)))
      .map((n) => {
        const text = fs.readFileSync(path.join(dir, n), "utf8").replace(/\r\n/g, "\n");
        const range = reviewsRange(text);
        const reviews = range ? text.slice(range[0], range[1]).split("\n").filter((l) => l.startsWith("- ")).length : 0;
        const title = (text.match(/^# (.+)$/m) || [])[1] || n.slice(0, -3);
        return { id: n.slice(0, -3), title, role: frontMatter(text).role || "", reviews };
      });
  }

  function read(id) {
    return fs.readFileSync(file(id), "utf8");
  }

  /** verdict: "up" | "down" | undefined; text: what the owner said, kept word for word on one line. */
  function addReview(id, { text, about = "", verdict } = {}) {
    const full = file(id);
    const words = String(text || "").replace(/\s+/g, " ").trim();
    if (!words) throw new Error("Write what to change, or what was good.");
    const what = String(about || "").replace(/\s+/g, " ").trim();
    const mark = verdict === "up" ? "👍 " : verdict === "down" ? "👎 " : "";
    const line = `- ${mark}${words.slice(0, 600)}${what ? ` (${what.slice(0, 120)})` : ""}`;
    let page = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n");
    const range = reviewsRange(page);
    if (range) {
      const body = page.slice(range[0], range[1]).replace(/\n+$/, "");
      const tail = page.slice(range[1]);
      page = page.slice(0, range[0]) + (body ? `${body}\n` : "") + line + (tail ? `\n${tail}` : "\n");
    } else {
      page = `${page.replace(/\n*$/, "")}\n\n${SECTION}\n${line}\n`;
    }
    const tmp = `${full}.${process.pid}.part`;
    fs.writeFileSync(tmp, page);
    fs.renameSync(tmp, full);
    return list().find((m) => m.id === id);
  }

  /** The lines of "Learned from your reviews": [{ index, text, on }] (off = "- (off) …", kept but not given to the agent). */
  function lessons(id) {
    const page = read(id).replace(/\r\n/g, "\n");
    const range = reviewsRange(page);
    if (!range) return [];
    return page
      .slice(range[0], range[1])
      .split("\n")
      .filter((l) => l.startsWith("- "))
      .map((l, index) => {
        const off = l.startsWith(OFF);
        return { index, text: l.slice(off ? OFF.length : 2), on: !off };
      });
  }

  function setLesson(id, index, on) {
    const full = file(id);
    const page = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n");
    const range = reviewsRange(page);
    const lines = range ? page.slice(range[0], range[1]).split("\n") : [];
    const at = lines.map((l, i) => (l.startsWith("- ") ? i : -1)).filter((i) => i >= 0)[index];
    if (at === undefined) throw new Error(`No lesson ${index} for ${id}`);
    const text = lines[at].startsWith(OFF) ? lines[at].slice(OFF.length) : lines[at].slice(2);
    lines[at] = (on ? "- " : OFF) + text;
    const next = page.slice(0, range[0]) + lines.join("\n") + page.slice(range[1]);
    const tmp = `${full}.${process.pid}.part`;
    fs.writeFileSync(tmp, next);
    fs.renameSync(tmp, full);
    return lessons(id);
  }

  /** What a chat gets as its job description: the page without front matter and without switched-off lessons. */
  function promptPage(id) {
    try {
      return read(id)
        .replace(/\r\n/g, "\n")
        .replace(/^---\n[\s\S]*?\n---\s*/, "")
        .split("\n")
        .filter((l) => !l.startsWith(OFF))
        .join("\n");
    } catch {
      return "";
    }
  }

  return { list, read, addReview, lessons, setLesson, promptPage };
}

module.exports = { createTeam };
