const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { externalizeImages } = require("./chatMedia.cjs");

const png = "data:image/png;base64," + Buffer.from("fake png bytes").toString("base64");
const jpg = "data:image/jpeg;base64," + Buffer.from("fake jpg bytes").toString("base64");

describe("chat pictures live in files, not inside the chat (a chat grew to 307 MB with 828 screenshots)", () => {
  it("writes each tool picture once and keeps a link in the chat", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "media-"));
    const chat = {
      messages: [
        { role: "assistant", blocks: [{ type: "tool", name: "screen_capture", images: [png, jpg] }, { type: "text", text: "hi" }] },
        { role: "assistant", blocks: [{ type: "tool", name: "screen_capture", images: [png] }] },
      ],
    };
    const n = externalizeImages(chat, dir, "romaker://root/data/chat-media/c1");
    assert.equal(n, 3);
    const [a, b] = chat.messages[0].blocks[0].images;
    assert.match(a, /^romaker:\/\/root\/data\/chat-media\/c1\/[0-9a-f]{16}\.png$/);
    assert.match(b, /\.jpg$/);
    // The same picture is one file.
    assert.equal(chat.messages[1].blocks[0].images[0], a);
    assert.equal(fs.readdirSync(dir).length, 2);
    assert.equal(fs.readFileSync(path.join(dir, path.basename(a)), "utf8"), "fake png bytes");
    // A second save changes nothing.
    assert.equal(externalizeImages(chat, dir, "romaker://root/data/chat-media/c1"), 0);
  });

  it("leaves links and odd values alone", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "media-"));
    const chat = { messages: [{ role: "assistant", blocks: [{ type: "tool", images: ["romaker://x/y.png", 5, null] }] }, { role: "user", blocks: [{ type: "text", text: "x" }] }, {}] };
    assert.equal(externalizeImages(chat, dir, "romaker://root/m"), 0);
    assert.deepEqual(chat.messages[0].blocks[0].images, ["romaker://x/y.png", 5, null]);
  });
});
