// Studio went away while the agent worked (owner, 2026-12-07: Studio crashed during builds and the agent kept
// calling it). RoMaker looks at the connected Studios every 20 s while a chat turn runs; when the last one disappears
// it tells the running turns to stop Studio work and the owner (desktop and phone), and when one is back it tells the
// turns to check the place against the last snapshot and the game folder before going on.
const LOST = "[RoMaker: Roblox Studio disconnected (closed or crashed). Stop Studio calls now. Do what you can outside Studio (files in the game folder, Blender, plans). When RoMaker says Studio is back, go on.]";
const BACK = "[RoMaker: Roblox Studio is back. Call list_roblox_studios and get_studio_state, check that your last changes are still in the place (compare with the files in the game folder and the last snapshot; changes since the last save may be gone after a crash), redo what is missing, then go on.]";

/** One step of the watch: given the last state and the Studios now, what to do. */
function studioStep(prev, studios, busy) {
  const up = Array.isArray(studios) && studios.length > 0;
  if (prev === null) return { state: up, action: null };
  if (prev && !up && busy) return { state: false, action: "lost" };
  if (!prev && up) return { state: true, action: "back" };
  return { state: up, action: null };
}

function startStudioWatch({ listStudios, isBusy, noteRunning, tell, every = 20000 }) {
  let prev = null;
  let lostTold = false;
  const tick = async () => {
    let list = [];
    try {
      list = await listStudios();
    } catch {
      list = [];
    }
    const step = studioStep(prev, list, isBusy());
    prev = step.state;
    if (step.action === "lost") {
      lostTold = noteRunning(LOST).length > 0;
      tell({ title: "RoMaker: Roblox Studio disconnected", body: "Studio closed or crashed while the agent worked. Open the place again; the agent goes on without Studio meanwhile." });
    }
    if (step.action === "back" && lostTold) {
      noteRunning(BACK);
      lostTold = false;
    }
  };
  const timer = setInterval(tick, every);
  timer.unref?.();
  return () => clearInterval(timer);
}

module.exports = { LOST, BACK, studioStep, startStudioWatch };
