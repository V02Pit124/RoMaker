// The Studio lease (docs/superpowers/specs/2026-12-04-helpers-design.md). The lead Chat hands pieces of a job to
// team-* helpers (Claude Code subagents); there is one Studio, so only one helper writes into it at a time.
// RoMaker runs this file as hooks in each chat's settings (agent.cjs, writeChatSettings):
//   pre   <lease file> <chat>  PreToolUse on Roblox_Studio and romaker tools: allow, wait for the lease, or deny.
//   start <lease file> <chat>  SubagentStart: tells a team helper the rules (its own folder, no Play/save/restore).
//   stop  <lease file> <chat>  SubagentStop: frees the lease the helper held.
// The lead Chat (calls without agent_id) is never blocked; other subagents (lookups, Explore) do not take turns.
// RoMaker clears a chat's entries when its turn ends, on Stop and when the process exits (clearChat), which also
// tells that chat's hooks still waiting to give up. The lease file is global: data/studio-lease.json.
const fs = require("node:fs");

const STALE_MS = 20 * 60 * 1000; // a lease nobody used this long is free again
const WAIT_MS = 20 * 60 * 1000; // how long a helper's Studio call waits for the lease
const LEAD_ONLY = /^mcp__(Roblox_Studio__(start_stop_play|save_place)|romaker__(snapshot_place|restore_snapshot|run_playtest_bot))$/;
const READ = /^mcp__(Roblox_Studio__(list_roblox_studios|list_roblox_skills|get_roblox_skill|get_studio_state|screen_capture|video_capture|search_game_tree|inspect_instance|script_read|script_grep|script_search|get_console_output|search_asset|http_get|list_plugin_actions|wait_job_finished)|romaker__(find_asset|find_references|save_reference|audit_blocky_models|compare_with_reference|list_snapshots|upload_assets))$/;
const STUDIO = /^mcp__(Roblox_Studio__|romaker__)/;
// A team helper: "team-modeler" or, from RoMaker's plugin, "romaker-library:team-modeler".
const TEAM = /(^|:)team-/;

const HELPER_RULES =
  "[RoMaker: you are a helper of the lead Chat. Do only the piece in your brief. In Studio change things only inside the folder your brief names (create it if missing) and nothing outside it. Never Play, save, snapshot or restore the place, and never run the test bot: the lead does that. Studio is shared: your Studio calls may wait while another helper works there, so do the work outside Studio (Blender, files, library search) first. Check your result (screenshots, console). End with a short report: what you made, where (full paths in Studio and on disk), how you checked it, and what is missing.]";

const empty = () => ({ holder: null, waiting: [], chatId: null, cancelled: {} });
const norm = (lease) => ({ ...empty(), ...(lease || {}), waiting: [...(lease?.waiting || [])], cancelled: { ...(lease?.cancelled || {}) } });

/**
 * What a tool call may do now. input: the hook's input ({ tool_name, agent_id, agent_type }).
 * Returns { action: "allow" | "wait" | "deny", lease (the new lease, or null when unchanged), reason }.
 */
function decide({ input, lease, now, chatId = null }) {
  const tool = String(input?.tool_name || "");
  const agentId = input?.agent_id || null;
  if (!agentId || !STUDIO.test(tool)) return { action: "allow", lease: null, reason: "" };
  if (LEAD_ONLY.test(tool)) return { action: "deny", lease: null, reason: `Only the lead Chat may do this (${tool.split("__").pop()}). Finish your piece and say in your report that it needs it.` };
  if (!TEAM.test(String(input.agent_type || ""))) return { action: "allow", lease: null, reason: "" };
  const cur = norm(lease);
  const holder = cur.holder && now - (cur.holder.last || 0) < STALE_MS ? cur.holder : null;
  if (READ.test(tool)) {
    // The holder's reads keep its lease alive (it may look and work in Blender for a long time).
    if (holder?.agentId === agentId) return { action: "allow", lease: { ...cur, holder: { ...holder, last: now } }, reason: "" };
    return { action: "allow", lease: null, reason: "" };
  }
  const me = { agentId, agentType: input.agent_type || "helper", chatId: chatId || cur.chatId };
  // Waiting entries older than the wait limit belong to helpers that are gone.
  const alive = cur.waiting.filter((w) => now - (w.since || 0) < WAIT_MS + 60 * 1000);
  const others = alive.filter((w) => w.agentId !== agentId);
  const mine = alive.find((w) => w.agentId === agentId);
  // Free: the first in line gets it (a newcomer only when nobody waits).
  const first = alive[0];
  if (holder?.agentId === agentId || (!holder && (!first || first.agentId === agentId))) {
    return { action: "allow", lease: { ...cur, holder: { ...me, since: holder ? holder.since : now, last: now }, waiting: others, chatId: me.chatId }, reason: "" };
  }
  const by = holder ? holder.agentType : first.agentType;
  return {
    action: "wait",
    lease: { ...cur, holder, waiting: mine ? alive : [...alive, { ...me, since: now }] },
    reason: holder ? `Studio is in use by ${by}.` : `${by} is next in line for Studio.`,
  };
}

/** The lease after a helper stops: free if it held it, and off the waiting list. */
function release(lease, agentId) {
  const cur = norm(lease);
  return { ...cur, holder: cur.holder?.agentId === agentId ? null : cur.holder, waiting: cur.waiting.filter((w) => w.agentId !== agentId) };
}

/** A chat's turn ended, was stopped or its process exited: its helpers are gone, and its waiting hooks give up. */
function clearChat(lease, chatId, now) {
  const cur = norm(lease);
  const keep = (e) => e && e.chatId !== chatId;
  // Old marks are dropped so the file stays small.
  const cancelled = Object.fromEntries(Object.entries(cur.cancelled).filter(([, t]) => now - t < WAIT_MS + 60 * 1000));
  cancelled[chatId] = now;
  return { ...cur, holder: keep(cur.holder) || (cur.holder && !cur.holder.chatId && cur.chatId !== chatId) ? cur.holder : null, waiting: cur.waiting.filter(keep), cancelled };
}

/** RoMaker cleared this chat after the hook started waiting. */
function cancelledFor(lease, chatId, born) {
  return Number(lease?.cancelled?.[chatId] || 0) >= born;
}

/* ---------- the lease file ---------- */

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function read(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

// Written whole and renamed into place, so a reader never sees half a file.
function write(file, value) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, file);
}

// Hooks of parallel helpers run at the same time: the read-change-write of the lease file is guarded by a lock folder.
// A lock older than 5 s is from a process that died; a process that could not get the lock does not touch it.
function withFileLock(file, fn) {
  const lock = `${file}.lock`;
  const until = Date.now() + 5000;
  let acquired = false;
  while (!acquired) {
    try {
      fs.mkdirSync(lock);
      acquired = true;
    } catch {
      try {
        if (Date.now() - fs.statSync(lock).mtimeMs > 5000) fs.rmSync(lock, { recursive: true, force: true });
      } catch {}
      if (Date.now() > until) return undefined;
      sleep(25);
    }
  }
  try {
    return fn();
  } finally {
    try {
      fs.rmSync(lock, { recursive: true, force: true });
    } catch {}
  }
}

/** Reads, changes and writes the lease under the lock; change returns the new lease or null for no change. */
function update(file, change) {
  return withFileLock(file, () => {
    const next = change(read(file));
    if (next) write(file, next);
    return next;
  });
}

/* ---------- the hook ---------- */

const deny = (reason) => process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } }));

function main() {
  const born = Date.now();
  const [kind, file, chatId] = process.argv.slice(2);
  let raw = "";
  try {
    raw = fs.readFileSync(0, "utf8");
  } catch {}
  let input = {};
  try {
    input = JSON.parse(raw || "{}");
  } catch {}
  if (kind === "start") {
    if (input.agent_id && TEAM.test(String(input.agent_type || ""))) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SubagentStart", additionalContext: HELPER_RULES } }));
    return;
  }
  if (kind === "stop") {
    if (input.agent_id) update(file, (lease) => (lease ? release(lease, input.agent_id) : null));
    return;
  }
  if (kind !== "pre") return;
  const waitMs = Number(process.env.ROMAKER_LEASE_WAIT_MS) || WAIT_MS;
  const pollMs = Number(process.env.ROMAKER_LEASE_POLL_MS) || 2000;
  const until = born + waitMs;
  let reason = "";
  for (;;) {
    let r = null;
    let cancelled = false;
    update(file, (lease) => {
      if (cancelledFor(lease, chatId, born)) {
        cancelled = true;
        return null;
      }
      r = decide({ input, lease, now: Date.now(), chatId });
      return r.lease;
    });
    if (cancelled) return deny("The owner stopped the work: do not continue.");
    if (r?.action === "deny") return deny(r.reason);
    // No lock in 5 s (a stuck file): never block the work over it.
    if (!r || r.action === "allow") return;
    reason = r.reason;
    if (Date.now() >= until) break;
    sleep(pollMs);
  }
  // Off the waiting list (it no longer waits); the holder keeps Studio.
  update(file, (lease) => ({ ...norm(lease), waiting: norm(lease).waiting.filter((w) => w.agentId !== input.agent_id) }));
  deny(`${reason} Waited too long: do the work outside Studio first (Blender, files, library search), then try your Studio step again.`);
}

if (require.main === module) {
  try {
    main();
  } catch {
    // A broken lease never blocks the work.
  }
}

module.exports = { decide, release, clearChat, cancelledFor, update, LEAD_ONLY, READ, STALE_MS, WAIT_MS, HELPER_RULES };
