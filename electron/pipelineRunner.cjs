// Drives the one-prompt pipeline (pipeline.cjs) with RoMaker's agent team: for each phase it opens a chat
// for the phase's member, sends the brief, waits for the turn to end, then has the Critic score the result
// and either moves on, sends the fixes back to the same chat, or waits for the owner. State lives in
// games/<id>/pipeline.json; every change is broadcast as "pipeline:changed".
//
// Overnight runs (roadmap 63–67, 73, 80):
// - a run the app, Studio or the CLI died in reads as "interrupted" and resumes in the phase's own chat
//   (by itself when the run's bake option `resume` is on: resumeAll at startup);
// - Claude usage and rate limits wait (backoff, or until the reset) and retry in the same chat;
// - cost and time caps per run and per phase stop the run cleanly with the reason;
// - RoMaker's own place (games/<id>/…) is saved after each passed phase, only if the owner allowed it;
// - visual phases restore a minimized Studio without focus first and minimize it again afterwards;
// - playtest and polish send console errors and failed checks to the Scripter, at most three rounds;
// - when the run ends, stops or waits, report/index.md and report.json are written and the owner notified.
const fs = require("node:fs");
const path = require("node:path");
const P = require("./pipeline.cjs");
const B = require("./bake.cjs");
const F = require("./fixLoop.cjs");
const R = require("./report.cjs");
const { gameDir, isGameId } = require("./gamePaths.cjs");

const ACTIVE = ["running", "review", "fixing"];
const PLACE = /\.rbxlx?$/i;
const MAX_RETRIES = 6; // usage limits and CLI crashes, per turn
const STUDIO_WAIT_MINUTES = 30; // a bake run waits this long for Studio to come back
// Moments the owner hears about (a notification and a fresh morning report).
const ATTENTION = ["done", "stopped", "failed", "interrupted", "paused"];

const CONTINUE_LIMIT = "The run was paused by Claude's usage limit and goes on now. Continue exactly where you stopped (check what is already done first), finish the phase, and end with your report.";
const CONTINUE_CRASH = "Claude Code stopped in the middle of your turn and was started again. Check what is already done in Studio and the files, finish the phase, and end with your report.";

function defaultSleep(ms, signal) {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, Math.max(0, ms));
    signal?.addEventListener("abort", done, { once: true });
  });
}

function createRunner({ hub, store, root, send = () => {}, onGame = () => {}, studio = null, window: studioWindow = null, notify = () => {}, sleep = defaultSleep }) {
  const runs = new Map(); // gameId → { promise, chatId, abort, budgetHit }
  const dirOf = (gameId) => gameDir(root, gameId);
  const fileOf = (gameId) => path.join(dirOf(gameId), "pipeline.json");
  const optionsFile = (gameId) => path.join(dirOf(gameId), "director.json");

  function read(gameId) {
    try {
      return JSON.parse(fs.readFileSync(fileOf(gameId), "utf8"));
    } catch {
      return null;
    }
  }

  function write(gameId, state) {
    const prev = read(gameId);
    const file = fileOf(gameId);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.part`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 1));
    fs.renameSync(tmp, file);
    send("pipeline:changed", { gameId, state });
    attention(gameId, prev, state);
    return state;
  }

  /* ---------- The morning report and notifications (67) ---------- */

  const key = (s) => (s ? `${s.status}|${s.waiting || ""}|${s.stopReason?.kind || ""}` : "");

  function buildReport(gameId, state) {
    let game = { id: gameId, name: "Game" };
    try {
      game = { ...store.getGame(gameId), id: gameId };
    } catch {}
    return R.buildReport({ state, game, media: R.collectMedia(root, gameId, state.createdAt || 0), options: options(gameId), now: Date.now() });
  }

  function attention(gameId, prev, state) {
    if (!ATTENTION.includes(state.status) || key(prev) === key(state)) return;
    let report = null;
    try {
      report = buildReport(gameId, state);
      if (state.bake?.report !== false) R.writeReport(root, gameId, report);
    } catch {}
    // The owner's own Stop is not news.
    if (state.status === "stopped" && !state.stopReason) return;
    if (state.bake?.notify === false) return;
    const t = report?.totals;
    const reason = state.stopReason?.text || (state.status === "failed" ? state.phases.find((p) => p.status === "failed")?.error : "") || "";
    try {
      notify({
        gameId,
        title: `${report?.game || "RoMaker"}: ${R.statusWords(state)}`,
        body: [t ? `${t.done}/${t.total} phases · $${t.cost.toFixed(2)} · ${t.minutes} min.` : "", reason, report ? "The morning report is on the Director page." : ""].filter(Boolean).join(" "),
      });
    } catch {}
  }

  /** The state; a run the app was closed in the middle of reads as interrupted (Resume goes on from there). */
  function get(gameId) {
    const s = read(gameId);
    // (A phase "review" while paused is the owner's decision waiting, not a dead run.)
    if (s && !runs.has(gameId) && s.status === "running") {
      const cur = s.phases.find((p) => ACTIVE.includes(p.status));
      const where = cur ? `${cur.label} was ${cur.status === "review" ? "with the Critic" : cur.status === "fixing" ? "being fixed" : "running"}` : "the run was going";
      return write(gameId, P.interrupt(s, { reason: `RoMaker, Studio or Claude Code closed while ${where}.` }));
    }
    return s;
  }

  /* ---------- Per-game options: may RoMaker save this game's place (65) ---------- */

  function options(gameId) {
    try {
      const o = JSON.parse(fs.readFileSync(optionsFile(gameId), "utf8"));
      return { savePlace: o.savePlace === true };
    } catch {
      return { savePlace: false };
    }
  }

  function setOptions(gameId, patch = {}) {
    const next = { ...options(gameId), ...("savePlace" in patch ? { savePlace: patch.savePlace === true } : {}) };
    fs.mkdirSync(dirOf(gameId), { recursive: true });
    fs.writeFileSync(optionsFile(gameId), JSON.stringify(next, null, 1));
    return next;
  }

  /* ---------- Chat turns: limits, crashes and the budget ---------- */

  /** One chat turn: resolves when Claude finishes (or stops), with its cost, time, any error and limit info. */
  function turn(gameId, phaseId, chatId, text) {
    return new Promise((resolve) => {
      const run = runs.get(gameId);
      const t0 = Date.now();
      let error = null;
      let limits = null;
      let timer = null;
      const on = (ev) => {
        if (ev.chatId !== chatId) return;
        if (ev.kind === "error") error = ev.message || "Error";
        if (ev.kind === "limits") limits = ev.info || null;
        if (ev.kind === "done") {
          hub.events.off("event", on);
          clearTimeout(timer);
          const ms = Number(ev.durationMs) > 0 ? Number(ev.durationMs) : Date.now() - t0;
          resolve({ cost: Number(ev.cost) || 0, ms, error: ev.stopped ? error || "Stopped" : error, crashed: Boolean(ev.stopped), limits });
        }
      };
      hub.events.on("event", on);
      if (run) run.chatId = chatId;
      // A turn longer than the time left in the budget is stopped when the cap is reached.
      const s = read(gameId);
      const left = s && phaseId ? P.timeLeft(s, phaseId) : Infinity;
      if (Number.isFinite(left)) {
        timer = setTimeout(() => {
          const now = read(gameId);
          const over = now && P.budgetCheck(P.addUsage(now, phaseId, { ms: Date.now() - t0 }), phaseId);
          if (run) run.budgetHit = over || { scope: "phase", phase: phaseId, text: "The time cap was reached." };
          try {
            hub.stop(chatId);
          } catch {}
        }, Math.max(0, left));
      }
      try {
        hub.sendMessage(chatId, text);
      } catch (e) {
        hub.events.off("event", on);
        clearTimeout(timer);
        resolve({ cost: 0, ms: 0, error: e.message, crashed: false, limits: null });
      }
    });
  }

  /**
   * A turn with the overnight rules: usage counted on the phase, usage limits and CLI crashes retried in the
   * same chat after a wait, the budget checked. Returns { error } or { halted: true } when the run stopped.
   */
  async function ask(gameId, phaseId, chatId, text) {
    const run = runs.get(gameId);
    let msg = text;
    let tries = 0;
    for (;;) {
      const r = await turn(gameId, phaseId, chatId, msg);
      let s = read(gameId);
      if (!s) return { halted: true };
      s = write(gameId, P.addUsage(s, phaseId, { cost: r.cost, ms: r.ms }));
      if (run?.budgetHit) {
        const hit = run.budgetHit;
        run.budgetHit = null;
        if (s.status === "running") write(gameId, P.stopFor(s, { kind: "budget", ...hit }));
        return { halted: true };
      }
      if (s.status !== "running") return { halted: true };
      const limited = B.isLimitError(r.error) || B.limitRejected(r.limits);
      if (limited || r.crashed) {
        if (tries >= MAX_RETRIES) return { error: `${r.error || "Claude's usage limit"} (gave up after ${MAX_RETRIES} retries)` };
        tries++;
        const wait = limited ? B.backoffMs(tries, { resetAt: B.limitResetAt(r.error, r.limits) }) : B.backoffMs(tries, { base: 15_000 });
        const what = limited ? "Claude's usage limit" : "Claude Code stopped";
        write(gameId, P.note(P.setHold(s, { kind: limited ? "limit" : "crash", until: Date.now() + wait, text: what }), `${what}: waiting ${Math.max(1, Math.round(wait / 60000))} min, then going on (retry ${tries} of ${MAX_RETRIES})`));
        const t0 = Date.now();
        await sleep(wait, run?.abort.signal);
        s = read(gameId);
        if (!s || s.status !== "running") return { halted: true };
        write(gameId, P.addUsage(P.setHold(s, null), phaseId, { waitMs: Date.now() - t0 }));
        msg = limited ? CONTINUE_LIMIT : CONTINUE_CRASH;
        continue;
      }
      const over = P.budgetCheck(s, phaseId);
      if (over) {
        write(gameId, P.stopFor(s, { kind: "budget", ...over }));
        return { halted: true };
      }
      return { error: r.error };
    }
  }

  function lastReply(chatId) {
    try {
      const msgs = hub.getChat(chatId).messages || [];
      const last = [...msgs].reverse().find((m) => m.role === "assistant");
      return (last?.blocks || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    } catch {
      return "";
    }
  }

  const chatExists = (chatId) => {
    try {
      return Boolean(chatId && hub.getChat(chatId));
    } catch {
      return false;
    }
  };

  function plan(gameId) {
    try {
      return JSON.parse(fs.readFileSync(path.join(dirOf(gameId), "plan.json"), "utf8"));
    } catch {
      return null;
    }
  }

  /** The Director's plan names the game (when it still has the placeholder name) and fills an empty pitch. */
  function adoptPlan(gameId) {
    const p = plan(gameId);
    if (!p || typeof p !== "object") return;
    try {
      const g = store.getGame(gameId);
      const next = { ...g };
      if (typeof p.name === "string" && p.name.trim() && (!g.name || /^new game$/i.test(g.name))) next.name = p.name.trim().slice(0, 60);
      if (typeof p.genre === "string" && !g.genre) next.genre = p.genre.slice(0, 60);
      if (typeof p.pitch === "string" && !g.pitch) next.pitch = p.pitch.slice(0, 300);
      if (!g.brief && Array.isArray(p.coreLoop)) next.brief = `${p.pitch || ""}\nCore loop: ${p.coreLoop.join(" → ")}\nFull plan: plan.md in the game folder.`.trim();
      store.saveGame(next);
      onGame(gameId);
    } catch {}
  }

  const placeOf = (gameId) => {
    try {
      const place = store.getGame(gameId)?.placeFile;
      return place ? (path.isAbsolute(place) ? place : path.join(root, place)) : "";
    } catch {
      return "";
    }
  };

  /** A copy of the saved place file before a phase (Studio's unsaved changes are not in it). */
  function checkpoint(gameId, phase, index) {
    try {
      const place = placeOf(gameId);
      if (!place || !PLACE.test(place) || !fs.existsSync(place)) return null;
      const dir = path.join(dirOf(gameId), "checkpoints");
      fs.mkdirSync(dir, { recursive: true });
      const name = `${String(index + 1).padStart(2, "0")}-${phase.id}-${Date.now()}${path.extname(place).toLowerCase()}`;
      fs.copyFileSync(place, path.join(dir, name));
      return `games/${gameId}/checkpoints/${name}`;
    } catch {
      return null;
    }
  }

  /* ---------- Studio: is it there, which one, window, screenshots, console, saving (65, 66, 73) ---------- */

  async function studioList() {
    try {
      const list = await studio.studios();
      return Array.isArray(list) ? list : [];
    } catch {
      return null;
    }
  }

  /** The Studio with this game's place open, else the first one (read-only uses only). */
  async function studioTarget(gameId) {
    const list = await studioList();
    if (!list || !list.length) return null;
    return B.studioForPlace(list, placeOf(gameId)) || list[0];
  }

  /** Every phase after the design needs Studio. A bake run waits for it; a normal run stops and says so. */
  async function studioReady(gameId, phase) {
    if (!studio || phase.id === "design") return true;
    const run = runs.get(gameId);
    for (let waited = 0; ; waited++) {
      const list = await studioList();
      let s = read(gameId);
      if (!s || !["ready", "running"].includes(s.status)) return false;
      if (list && list.length) {
        if (s.hold?.kind === "studio") write(gameId, P.setHold(s, null));
        return true;
      }
      if (!s.bake?.on || waited >= STUDIO_WAIT_MINUTES) {
        const text = waited
          ? `Roblox Studio was not open for ${waited} min, so ${phase.label} could not start. Open the game's place in Studio, then press Continue.`
          : `Roblox Studio is not open (or its MCP connection is off), so ${phase.label} could not start. Open the game's place in Studio, then press Continue.`;
        write(gameId, P.stopFor(s, { kind: "studio", text, phase: phase.id }));
        return false;
      }
      if (s.hold?.kind !== "studio") s = write(gameId, P.setHold(s, { kind: "studio", until: null, text: "Waiting for Roblox Studio to open" }));
      await sleep(60_000, run?.abort.signal);
    }
  }

  /** Shows a minimized Studio without focus for a visual phase; true when it has to be minimized again. */
  async function showStudio(phase) {
    if (!studioWindow || !B.VISUAL_PHASES.includes(phase.id)) return false;
    try {
      return Boolean((await studioWindow.restore())?.wasMinimized);
    } catch {
      return false;
    }
  }

  async function hideStudio(restored) {
    if (!restored) return;
    try {
      await studioWindow.minimize();
    } catch {}
  }

  /** An edit-time screenshot after a visual phase, for the morning report (report/media/NN-phase.png). */
  async function snapshot(gameId, s, phase) {
    if (!studio || !B.VISUAL_PHASES.includes(phase.id)) return;
    try {
      const target = await studioTarget(gameId);
      if (!target) return;
      const cap = await studio.call("screen_capture", { capture_id: `RoMaker_${phase.id}_${Date.now()}`, studio_id: target.id }, 30000);
      const img = cap?.images?.[0];
      if (!img?.data) return;
      const dir = path.join(dirOf(gameId), "report", "media");
      fs.mkdirSync(dir, { recursive: true });
      const index = s.phases.findIndex((p) => p.id === phase.id);
      fs.writeFileSync(path.join(dir, `${String(index + 1).padStart(2, "0")}-${phase.id}.png`), Buffer.from(img.data, "base64"));
    } catch {}
  }

  async function consoleText(gameId) {
    if (!studio) return null;
    try {
      const target = await studioTarget(gameId);
      if (!target) return null;
      return (await studio.call("get_console_output", { studio_id: target.id }, 30000))?.text || "";
    } catch {
      return null;
    }
  }

  /** Saves the game's place after a passed phase: only when allowed, only RoMaker's own, only where it is open. */
  async function savePlace(gameId, phaseId) {
    if (!studio || !options(gameId).savePlace) return;
    let saved = null;
    let text;
    try {
      const place = placeOf(gameId);
      if (!B.placeIsOwn(root, gameId, place)) text = `Not saved: the game's place file is not RoMaker's own (games/${gameId}/), so only you save it.`;
      else {
        const target = B.studioForPlace((await studioList()) || [], place);
        if (!target) text = "Not saved: no open Studio has this game's place file open.";
        else {
          const r = await studio.call("save_place", { studio_id: target.id }, 120000);
          saved = r?.json?.status || (String(r?.text || "").match(/Saved|NotNeeded|NeedsUserAction|Busy|Failed/) || ["Saved"])[0];
          text = `Place save: ${saved}${r?.json?.message ? ` (${r.json.message})` : ""}`;
        }
      }
    } catch (e) {
      text = `Not saved: ${e.message}`;
    }
    const s = read(gameId);
    if (!s) return;
    const label = s.phases.find((p) => p.id === phaseId)?.label || phaseId;
    write(gameId, P.note(saved ? P.patchPhase(s, phaseId, { saved }) : s, `${label}: ${text}`));
  }

  /**
   * The fix loop (73): console errors new since the phase began and the failed checks of the report go to
   * the Scripter with the log, at most three rounds. Returns the loop record, undefined (nothing to fix) or
   * null (the run stopped meanwhile).
   */
  async function fixLoop(gameId, phase, baseline, report) {
    if (!studio || !F.FIX_PHASES.includes(phase.id)) return undefined;
    let before = baseline || "";
    let current = await consoleText(gameId);
    if (current == null) current = before;
    let errors = F.consoleErrors(F.newOutput(before, current));
    let checks = F.failedChecks(report);
    if (!errors.length && !checks.length) return undefined;
    let s = read(gameId);
    let chatId = s.phases.find((p) => p.id === phase.id)?.fixChatId;
    if (!chatExists(chatId)) {
      const name = store.getGame(gameId)?.name || "game";
      chatId = hub.createChat({ mode: "crew", gameId, title: `Fixes · ${phase.label} · ${name}`, member: "scripter" }).id;
      write(gameId, P.patchPhase(s, phase.id, { fixChatId: chatId }));
    }
    let rounds = 0;
    while (rounds < F.MAX_ROUNDS) {
      rounds++;
      write(gameId, P.note(read(gameId), `${phase.label}: fix loop round ${rounds} of ${F.MAX_ROUNDS} (${errors.length} console errors, ${checks.length} failed checks) → Scripter`));
      const brief = F.fixBrief({ phase, round: rounds, errors, checks, log: F.newOutput(before, current), plan: path.join(dirOf(gameId), "plan.md") });
      const r = await ask(gameId, phase.id, chatId, brief);
      if (r.halted || !still(gameId, phase.id, "running")) return null;
      const after = await consoleText(gameId);
      before = current;
      current = after == null ? current : after;
      errors = F.consoleErrors(F.newOutput(before, current));
      checks = F.failedChecks(lastReply(chatId));
      if (r.error) checks = [...checks, `The Scripter stopped: ${r.error}`];
      if (!errors.length && !checks.length) {
        const loop = { rounds, resolved: true, remaining: [] };
        write(gameId, P.patchPhase(read(gameId), phase.id, { fixLoop: loop }));
        return loop;
      }
    }
    const loop = { rounds, resolved: false, remaining: [...errors, ...checks].slice(0, 20) };
    write(gameId, P.note(P.patchPhase(read(gameId), phase.id, { fixLoop: loop }), `${phase.label}: fix loop ended after ${rounds} rounds with ${loop.remaining.length} open`));
    return loop;
  }

  /* ---------- Briefs ---------- */

  function briefFor(gameId, s, phase) {
    const dir = dirOf(gameId);
    const index = s.phases.findIndex((p) => p.id === phase.id);
    const part = plan(gameId)?.phases?.[phase.id];
    const earlier = s.phases
      .slice(0, index)
      .filter((p) => p.status === "done" && p.summary)
      .map((p) => `- ${p.label}: ${p.summary.replace(/\s+/g, " ").slice(0, 400)}`);
    return [
      `Phase "${phase.label}" (${index + 1} of ${s.phases.length}) of RoMaker's one-prompt run for this game.`,
      `The owner's prompt: """${s.prompt}"""`,
      phase.id === "design"
        ? `Write the plan: ${path.join(dir, "plan.json")} and ${path.join(dir, "plan.md")}, as your page describes.`
        : `The plan is ${path.join(dir, "plan.md")} and plan.json; your part is phases.${phase.id}${part ? `:\n${JSON.stringify(part, null, 1).slice(0, 3000)}` : " (read it there)."}`,
      earlier.length ? `What the earlier phases reported:\n${earlier.join("\n")}` : "",
      B.unattendedRules(phase.id),
      F.FIX_PHASES.includes(phase.id) ? 'End your report with a ```checks``` block: a JSON list of {"check", "passed", "note"} for every check you ran.' : "",
      "Do your phase now, check it, and end with your report.",
    ]
      .filter(Boolean)
      .join("\n\n");
  }

  const resumeFor = (phase) =>
    [
      `RoMaker was cut off while you worked on the "${phase.label}" phase (the app, Studio or Claude Code stopped). The run goes on now.`,
      "Check what is already done in Studio and in the files, finish the phase, check it, and end with your report.",
      B.unattendedRules(phase.id),
    ]
      .filter(Boolean)
      .join("\n\n");

  function reviewFor(gameId, s, phase) {
    const dir = dirOf(gameId);
    return [
      `Review phase "${phase.label}" of this game's one-prompt run (round ${phase.attempts}).`,
      `The owner's prompt: """${s.prompt}"""`,
      phase.id === "design"
        ? `The phase wrote the plan: ${path.join(dir, "plan.md")} and plan.json. Check it is complete, buildable and fun.`
        : `The plan: ${path.join(dir, "plan.md")} and plan.json (phases.${phase.id}).`,
      `The ${phase.member}'s report:\n"""\n${phase.summary || "(no report)"}\n"""`,
      "Look at the real result (Studio, files), score it 1–10 against the plan and your page, and end with the ```review``` block.",
    ].join("\n\n");
  }

  const fixFor = (phase) =>
    [`The Critic scored this ${phase.score}/10 (8 passes).${phase.review ? ` ${phase.review}` : ""}`, "Fix these, check again, and end with your report:", ...phase.fixes.map((f, i) => `${i + 1}. ${f}`)].join("\n");

  const still = (gameId, id, status, chatId) => {
    const s = read(gameId);
    const p = s?.phases.find((x) => x.id === id);
    return s && s.status === "running" && p && p.status === status && (!chatId || p.chatId === chatId || p.criticChatId === chatId) ? s : null;
  };

  /* ---------- Phases ---------- */

  async function work(gameId, phase, fix) {
    if (!(await studioReady(gameId, phase))) return;
    let s = read(gameId);
    // The owner may have stopped the run while it waited.
    if (!s || !["ready", "running"].includes(s.status)) return;
    let chatId = phase.chatId;
    let resumed = false;
    if (fix) s = P.startFix(s, phase.id);
    else if (phase.resume && chatExists(phase.chatId)) {
      resumed = true;
      s = P.startPhase(s, phase.id, { chatId });
    } else {
      const index = s.phases.findIndex((p) => p.id === phase.id);
      const name = store.getGame(gameId)?.name || "game";
      chatId = hub.createChat({ mode: phase.mode, gameId, title: `${phase.label} · ${name}`, member: phase.mode === "crew" ? phase.member : null }).id;
      s = P.startPhase(s, phase.id, { chatId, checkpoint: checkpoint(gameId, phase, index) });
    }
    write(gameId, s);
    const restored = await showStudio(phase);
    try {
      const baseline = F.FIX_PHASES.includes(phase.id) ? await consoleText(gameId) : null;
      const text = fix ? fixFor(phase) : resumed ? resumeFor(phase) : briefFor(gameId, s, phase);
      const r = await ask(gameId, phase.id, chatId, text);
      if (r.halted || !still(gameId, phase.id, "running", chatId)) return;
      let summary = lastReply(chatId);
      if (!r.error) {
        await snapshot(gameId, s, phase);
        const loop = await fixLoop(gameId, phase, baseline, summary);
        if (loop === null) return;
        if (loop) summary = `${summary}\n\n${F.loopNote(loop)}`;
      }
      s = still(gameId, phase.id, "running", chatId);
      if (!s) return;
      write(gameId, P.finishWork(s, phase.id, { summary, error: r.error }));
      if (phase.id === "design" && !r.error) adoptPlan(gameId);
    } finally {
      await hideStudio(restored);
    }
  }

  async function critique(gameId, phase) {
    let s = read(gameId);
    let chatId = phase.criticChatId;
    if (!chatExists(chatId)) {
      const name = store.getGame(gameId)?.name || "game";
      chatId = hub.createChat({ mode: "crew", gameId, title: `Critic · ${phase.label} · ${name}`, member: "critic" }).id;
      s = write(gameId, P.patchPhase(s, phase.id, { criticChatId: chatId }));
    }
    const restored = await showStudio(phase);
    try {
      let r = await ask(gameId, phase.id, chatId, reviewFor(gameId, s, phase));
      if (r.halted || !still(gameId, phase.id, "review", chatId)) return;
      let verdict = P.parseReview(lastReply(chatId));
      if (!verdict && !r.error) {
        r = await ask(gameId, phase.id, chatId, "Answer again with only the ```review``` block (valid JSON with score, summary and fixes).");
        if (r.halted || !still(gameId, phase.id, "review", chatId)) return;
        verdict = P.parseReview(lastReply(chatId));
      }
      s = read(gameId);
      if (verdict) s = P.applyReview(s, phase.id, { ...verdict, criticChatId: chatId });
      else s = P.holdForOwner(s, phase.id, { reason: r.error ? `The Critic stopped: ${r.error}` : "The Critic gave no score. Look at the phase yourself, then accept it or run it again." });
      write(gameId, s);
    } finally {
      await hideStudio(restored);
    }
    if (read(gameId)?.phases.find((p) => p.id === phase.id)?.status === "done") await savePlace(gameId, phase.id);
  }

  async function loop(gameId) {
    for (;;) {
      const s = read(gameId);
      if (!s || !["ready", "running"].includes(s.status)) return;
      const fixing = s.phases.find((p) => p.status === "fixing");
      const reviewing = s.phases.find((p) => p.status === "review");
      const next = fixing || reviewing ? null : P.nextPhase(s);
      if (!fixing && !reviewing && !next) return;
      // A run resumed over its budget stops again before it spends more.
      const over = P.budgetCheck(s, (fixing || reviewing || next).id);
      if (over) {
        write(gameId, P.stopFor(s, { kind: "budget", ...over }));
        return;
      }
      if (fixing) await work(gameId, fixing, true);
      else if (reviewing) await critique(gameId, reviewing);
      else await work(gameId, next, false);
    }
  }

  function kick(gameId) {
    if (runs.has(gameId)) return;
    const run = { chatId: null, abort: new AbortController(), budgetHit: null };
    run.promise = loop(gameId)
      .catch((e) => {
        const s = read(gameId);
        if (s) write(gameId, { ...s, status: "failed", log: [...s.log, { at: Date.now(), text: `Runner error: ${e.message}` }] });
      })
      .finally(() => runs.delete(gameId));
    runs.set(gameId, run);
  }

  /**
   * A new run from a prompt, or (no prompt) going on with the current one. With `bake`, the run is the
   * overnight autopilot: never stops for approval, resumes after a crash, notifies, has a budget.
   */
  function start(gameId, { prompt, stopAt, bake } = {}) {
    let s = get(gameId);
    const baked = bake ? B.normalizeBake(bake) : null;
    const bakeOpts = baked ? { on: true, resume: baked.resume, notify: baked.notify, report: true } : null;
    if (prompt) {
      if (runs.has(gameId)) throw new Error("A run is already going for this game. Stop it first.");
      s = P.createPipeline({ prompt, stopAt: baked ? "never" : stopAt || "design", budget: baked?.budget, bake: bakeOpts });
    } else if (!s) throw new Error("Say what game to make.");
    else {
      if (baked) s = { ...P.setBudget(P.setBake(s, bakeOpts), baked.budget), stopAt: "never" };
      s = P.approve(s);
    }
    write(gameId, s);
    kick(gameId);
    return read(gameId);
  }

  /** Changes the bake options or the budget of the current run (the owner can raise a cap mid-run). */
  function setBake(gameId, { budget, ...bake } = {}) {
    let s = get(gameId);
    if (!s) throw new Error("No run for this game.");
    if (Object.keys(bake).length) s = P.setBake(s, bake);
    if (budget) s = P.setBudget(s, { ...s.budget, ...budget });
    return write(gameId, s);
  }

  /** After a restart: runs that were cut off and have resume on go on by themselves. */
  function resumeAll(gameIds = []) {
    const resumed = [];
    for (const id of gameIds) {
      try {
        if (!isGameId(id) || runs.has(id)) continue;
        const s = get(id);
        if (s?.status === "interrupted" && s.bake?.resume) {
          start(id, {});
          resumed.push(id);
        }
      } catch {}
    }
    return resumed;
  }

  function approve(gameId) {
    const s = get(gameId);
    if (!s) throw new Error("No run for this game.");
    write(gameId, P.approve(s));
    kick(gameId);
    return read(gameId);
  }

  function stop(gameId) {
    const s = read(gameId);
    if (!s) return null;
    const stopped = write(gameId, P.stop(s));
    const run = runs.get(gameId);
    run?.abort.abort();
    const ids = new Set([run?.chatId, ...s.phases.filter((p) => ACTIVE.includes(p.status)).flatMap((p) => [p.chatId, p.criticChatId, p.fixChatId])].filter(Boolean));
    for (const id of ids) {
      try {
        hub.stop(id);
      } catch {}
    }
    return stopped;
  }

  function rerun(gameId, phaseId) {
    const s = get(gameId);
    if (!s) throw new Error("No run for this game.");
    if (runs.has(gameId)) throw new Error("Stop the run before running a phase again.");
    return write(gameId, P.rerun(s, phaseId));
  }

  /** The last morning report (report.json), or null. */
  const report = (gameId) => R.readReport(root, gameId);

  /** Resolves when this game's run loop has ended (tests, quitting). */
  const idle = (gameId) => runs.get(gameId)?.promise || Promise.resolve();

  return { get, start, approve, stop, rerun, setBake, resumeAll, report, options, setOptions, idle, busy: (gameId) => runs.has(gameId) };
}

module.exports = { createRunner };
