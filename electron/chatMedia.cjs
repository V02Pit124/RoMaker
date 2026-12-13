// Pictures in a chat (Studio screenshots, Blender looks that tools returned) are kept as files next to the chats and
// linked from the chat, instead of as base64 inside the chat file: the Snap for Animals chat reached 307 MB with
// 828 screenshots, and every save rewrote all of it.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const DATA_URL = /^data:(image\/[a-z+.-]+);base64,(.+)$/s;

/** Moves every data: picture of the chat's tool blocks into dir; returns how many it moved. */
function externalizeImages(chat, dir, urlBase) {
  let moved = 0;
  for (const m of chat?.messages || []) {
    for (const b of m?.blocks || []) {
      if (!Array.isArray(b?.images)) continue;
      b.images = b.images.map((src) => {
        const hit = typeof src === "string" && DATA_URL.exec(src);
        if (!hit) return src;
        const bytes = Buffer.from(hit[2], "base64");
        const name = `${crypto.createHash("sha1").update(bytes).digest("hex").slice(0, 16)}.${EXT[hit[1]] || "png"}`;
        const file = path.join(dir, name);
        if (!fs.existsSync(file)) {
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(file, bytes);
        }
        moved++;
        return `${urlBase}/${name}`;
      });
    }
  }
  return moved;
}

module.exports = { externalizeImages };
