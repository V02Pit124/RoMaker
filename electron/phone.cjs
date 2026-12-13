// Notifications on the owner's phone through ntfy (owner, 2026-12-07: "upozornění na mobil, když dlouhá práce skončí,
// zasekne se nebo potřebuje moje ano"). Off until the owner puts a topic in Settings → Notifications; the free ntfy app
// subscribed to the same topic shows them. Only short texts go out (what happened and the chat's title), never files.
const TOPIC = /^[A-Za-z0-9_-]{6,64}$/;

/** The request for one push, or null when it is off or the topic is not valid. */
function pushRequest({ topic, server = "https://ntfy.sh", title, body, tags = "" }) {
  const t = String(topic || "").trim();
  if (!TOPIC.test(t)) return null;
  const base = String(server || "https://ntfy.sh").replace(/\/+$/, "");
  if (!/^https:\/\//i.test(base)) return null;
  const headers = { Title: asciiHeader(String(title || "RoMaker").slice(0, 120)), "Content-Type": "text/plain; charset=utf-8" };
  if (tags) headers.Tags = String(tags);
  return { url: `${base}/${t}`, init: { method: "POST", headers, body: String(body || "").slice(0, 400) } };
}

// HTTP headers carry Latin-1 only: Czech letters lose their accents in the title (the body keeps them).
const asciiHeader = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "?");

function createPhone({ getSettings, fetchFn = globalThis.fetch }) {
  return async ({ title, body, tags }) => {
    const n = getSettings?.()?.notify || {};
    const req = pushRequest({ topic: n.phoneTopic, server: n.phoneServer, title, body, tags });
    if (!req || typeof fetchFn !== "function") return false;
    try {
      const res = await fetchFn(req.url, req.init);
      return Boolean(res?.ok);
    } catch {
      return false;
    }
  };
}

module.exports = { pushRequest, createPhone };
