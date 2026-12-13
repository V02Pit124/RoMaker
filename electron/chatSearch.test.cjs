const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { searchChats, parseLarge, fold, snippetFor } = require("./chatSearch.cjs");

function tempRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rm-chatsearch-"));
  const dataDir = path.join(root, "data");
  fs.mkdirSync(path.join(dataDir, "chats"), { recursive: true });
  return { root, dataDir };
}

function writeChat(dir, chat) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${chat.id}.json`), JSON.stringify(chat, null, 2));
}

const msg = (role, text, extra = {}) => ({ role, at: 1000, blocks: [{ type: "text", text }], ...extra });

test("fold drops case and diacritics", () => {
  assert.equal(fold("Tučňák ŽLUŤOUČKÝ"), "tucnak zlutoucky");
});

test("snippet keeps the original text around the match", () => {
  const text = "a".repeat(300) + " Tučňák skáče " + "b".repeat(300);
  const s = snippetFor(text, "tucnak");
  assert.ok(s.includes("Tučňák skáče"));
  assert.ok(s.startsWith("…") && s.endsWith("…"));
  assert.ok(s.length <= 165, `length ${s.length}`);
  assert.equal(snippetFor("nothing here", "tucnak"), null);
});

test("finds messages across games and data/chats, ignoring case and diacritics", async () => {
  const { root, dataDir } = tempRoot();
  writeChat(path.join(dataDir, "chats"), { id: "free-1", title: "Loose ideas", updatedAt: 5, messages: [msg("user", "Udělej tučňáka modrého."), msg("assistant", "Hotovo, tučňák je modrý.")] });
  writeChat(path.join(root, "games", "snap-abc", "chats"), {
    id: "game-1",
    gameId: "snap-abc",
    title: "Penguin TUČŇÁK plans",
    updatedAt: 9,
    messages: [msg("user", "Nothing about birds"), msg("user", "auto follow-up tucnak", { auto: true })],
  });
  writeChat(path.join(root, "games", "snap-abc", "chats"), { id: "game-2", gameId: "snap-abc", title: "Other", updatedAt: 3, messages: [msg("user", "cow only")] });

  const hits = await searchChats({ root, dataDir, query: "tucnak" });
  const byChat = hits.map((h) => `${h.chatId}:${h.role}`).sort();
  assert.deepEqual(byChat, ["free-1:assistant", "free-1:user", "game-1:title"]);
  const game = hits.find((h) => h.chatId === "game-1");
  assert.equal(game.gameId, "snap-abc");
  assert.equal(game.title, "Penguin TUČŇÁK plans");
  const user = hits.find((h) => h.role === "user");
  assert.equal(user.gameId, null);
  assert.equal(user.at, 1000);
  assert.match(user.snippet, /tučňáka/);
});

test("short queries find nothing and the limit stops the search", async () => {
  const { root, dataDir } = tempRoot();
  const messages = Array.from({ length: 30 }, (_, i) => msg("user", `penguin number ${i}`));
  writeChat(path.join(dataDir, "chats"), { id: "many", title: "Many", updatedAt: 1, messages });
  assert.deepEqual(await searchChats({ root, dataDir, query: "p" }), []);
  const hits = await searchChats({ root, dataDir, query: "penguin", limit: 5 });
  assert.equal(hits.length, 5);
  assert.match(hits[0].snippet, /penguin number 29/);
});

test("only text blocks count, not image data or tool input", async () => {
  const { root, dataDir } = tempRoot();
  writeChat(path.join(dataDir, "chats"), {
    id: "img",
    title: "Pictures",
    messages: [{ role: "assistant", blocks: [{ type: "image", data: "penguinpenguin" }, { type: "tool_use", input: { q: "penguin" } }, { type: "text", text: "a picture" }] }],
  });
  assert.deepEqual(await searchChats({ root, dataDir, query: "penguin" }), []);
});

test("big files stream through, long strings are dropped, escapes and UTF-8 survive chunk edges", async () => {
  const { root, dataDir } = tempRoot();
  const picture = "A".repeat(3 * 1024 * 1024);
  const chat = {
    id: "huge",
    title: "Huge \"quoted\" chat",
    updatedAt: 7,
    n: [1, -2.5e3, true, false, null],
    messages: [msg("user", "Here: " + "x".repeat(70000) + " tučňák\nnový \\ \u{1F427} end", { images: [picture] }), { role: "assistant", blocks: [{ type: "image", data: picture }] }],
  };
  writeChat(path.join(dataDir, "chats"), chat);
  const file = path.join(dataDir, "chats", "huge.json");

  const parsed = await parseLarge(file, { maxString: 1024 * 1024, chunk: 4097 });
  assert.equal(parsed.title, chat.title);
  assert.deepEqual(parsed.n, chat.n);
  assert.equal(parsed.messages[0].blocks[0].text, chat.messages[0].blocks[0].text);
  assert.equal(parsed.messages[0].images[0], "");
  assert.equal(parsed.messages[1].blocks[0].data, "");

  const hits = await searchChats({ root, dataDir, query: "TUCNAK nový", bigFile: 1024 });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].chatId, "huge");
  assert.match(hits[0].snippet, /tučňák nový/);
});

test("a broken chat file is skipped", async () => {
  const { root, dataDir } = tempRoot();
  fs.writeFileSync(path.join(dataDir, "chats", "bad.json"), "{ not json");
  writeChat(path.join(dataDir, "chats"), { id: "good", title: "Good", messages: [msg("user", "penguin")] });
  const hits = await searchChats({ root, dataDir, query: "penguin", bigFile: 1 });
  assert.deepEqual(hits.map((h) => h.chatId), ["good"]);
});
