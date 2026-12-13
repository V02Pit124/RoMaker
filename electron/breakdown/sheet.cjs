// RoMaker video breakdown: sheet.png and window-<n>.jpg renderer.
//
// Builds an HTML page (inline CSS, an SVG timeline, <img> tags pointing at the extracted frame
// thumbnails) and photographs it with an offscreen Electron BrowserWindow. Must run in Electron's
// main process after app is ready (it waits for ready itself).
"use strict";

const path = require("node:path");
const fs = require("node:fs");
const fsp = fs.promises;
const { pathToFileURL } = require("node:url");

const WIDTH = 1600;

const C = {
  bg: "#0b0d10",
  panel: "#0f1217",
  line: "#1b2028",
  grid: "#1a1f27",
  text: "#e7eaf0",
  dim: "#7f8896",
  yellow: "#ffd23f",
  green: "#36e08f",
  orange: "#ff9f43",
  luma: "#c3c9d4",
  white: "#ffd23f",
  diff: "#ff4545",
  mass: "rgba(150,162,184,0.16)",
  massLine: "rgba(170,182,204,0.45)",
  ev: { G: "#ff5757", F: "#ffae2e", S: "#5aa7ff", T: "#c48bff" },
};

const PHASE_COLOURS = {
  idle: "#262c35",
  anticipation: "#3b3a24",
  "build-up": "#5b4813",
  impact: "#7d1f24",
  sustain: "#163c5f",
  lull: "#2a3446",
  dissipate: "#3c2b5e",
  aftermath: "#23282f",
};

const EVENT_NAMES = { G: "hit", F: "flash", S: "cut/jump", T: "size" };

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

function quantile(values, q) {
  if (!values.length) return 0;
  const a = Float64Array.from(values).sort();
  const pos = (a.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.min(a.length - 1, lo + 1);
  return a[lo] + (a[hi] - a[lo]) * (pos - lo);
}

function fontFace() {
  // The app ships JetBrains Mono (fontsource); use it when it is there, else system monospace.
  const file = path.join(__dirname, "..", "..", "node_modules", "@fontsource-variable", "jetbrains-mono", "files", "jetbrains-mono-latin-wght-normal.woff2");
  if (!fs.existsSync(file)) return "";
  return `@font-face{font-family:"JBM";src:url("${pathToFileURL(file).href}") format("woff2");font-weight:100 800;font-style:normal;}`;
}

function thumbOf(file) {
  return file.replace(/^frames\//, "frames/thumbs/");
}

function hueColour(h) {
  return `hsl(${Math.round(h)}, 92%, 60%)`;
}

function phaseKind(name) {
  return name.replace(/ \d+$/, "");
}

function tickStep(spanMs, widthPx) {
  const steps = [50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000];
  for (const s of steps) if ((s / spanMs) * widthPx >= 70) return s;
  return 120000;
}

function tickLabel(t, step) {
  if (step >= 1000) return `${Math.round(t / 1000)} s`;
  if (step >= 100) return `${(t / 1000).toFixed(step % 1000 === 0 ? 0 : step % 100 === 0 ? 1 : 2)} s`;
  return `${Math.round(t)} ms`;
}

/** Events that land on a frame or on the duplicates it stands for. */
function eventsOn(bd, f) {
  const end = f.n + Math.max(1, f.dup || 1);
  return bd.events.filter((e) => e.n >= f.n && e.n < end);
}

// ---------------------------------------------------------------------------------------------
// Timeline SVG
// ---------------------------------------------------------------------------------------------
function graphSvg(bd, o) {
  const { t0, t1, width, plotH, showWindows, showPhases, frameTicks } = o;
  const padL = 10;
  const padR = 10;
  const pw = width - padL - padR;
  const top = 30; // two rows of event letters above the plot
  const plotTop = top;
  const plotBot = top + plotH;
  const tickY = plotBot + 14;
  const winY = plotBot + 22;
  const winH = 13;
  const phaseY = (showWindows ? winY + winH : plotBot + 18) + 6;
  const phaseH = 17;
  let H = tickY + 8;
  if (showWindows) H = winY + winH + 6;
  if (showPhases) H = phaseY + phaseH + 6;
  const span = Math.max(1, t1 - t0);
  const X = (t) => padL + ((t - t0) / span) * pw;
  const Y = (v) => plotBot - 1 - clamp(v) * (plotH - 3);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${H}" viewBox="0 0 ${width} ${H}">`);
  out.push(`<rect x="${padL}" y="${plotTop}" width="${pw}" height="${plotH}" fill="${C.panel}" />`);

  // time grid
  const step = tickStep(span, pw);
  for (let t = Math.ceil(t0 / step) * step; t <= t1 + 0.5; t += step) {
    const x = X(t).toFixed(1);
    out.push(`<line x1="${x}" y1="${plotTop}" x2="${x}" y2="${plotBot}" stroke="${C.grid}" stroke-width="1" />`);
    if (+x < padL + pw - 40) out.push(`<text x="${(+x + 3).toFixed(1)}" y="${tickY}" fill="${C.dim}" font-size="11">${tickLabel(t, step)}</text>`);
  }
  for (const v of [0.25, 0.5, 0.75]) {
    out.push(`<line x1="${padL}" y1="${Y(v).toFixed(1)}" x2="${padL + pw}" y2="${Y(v).toFixed(1)}" stroke="${C.grid}" stroke-dasharray="2 4" stroke-width="1" />`);
  }

  // series in range, bucketed to at most ~2 points per pixel
  const pts = bd.series.filter((p) => p.t >= t0 - 40 && p.t <= t1 + 40);
  const uniq = bd.series.filter((p) => !p.dup);
  const dmax = Math.max(quantile(uniq.map((p) => p.diff), 0.99), 0.05);
  const buckets = [];
  const maxPts = pw * 2;
  if (pts.length > maxPts) {
    const per = pts.length / maxPts;
    for (let b = 0; b < maxPts; b++) {
      const seg = pts.slice(Math.floor(b * per), Math.max(Math.floor(b * per) + 1, Math.floor((b + 1) * per)));
      const avg = (k) => seg.reduce((s, p) => s + p[k], 0) / seg.length;
      buckets.push({
        t: avg("t"),
        luma: avg("luma"),
        white: avg("white"),
        hue: avg("hue"),
        mass: avg("mass"),
        diff: Math.max(...seg.map((p) => p.diff)),
        dup: seg.every((p) => p.dup) ? 1 : 0,
      });
    }
  } else buckets.push(...pts);
  const line = (key, colour, w, scale = 1, onlyUnique = false) => {
    const src = onlyUnique ? buckets.filter((p) => !p.dup) : buckets;
    if (!src.length) return "";
    const d = src.map((p, i) => `${i ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p[key] / scale).toFixed(1)}`).join("");
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" />`;
  };
  out.push(`<clipPath id="plot"><rect x="${padL}" y="${plotTop}" width="${pw}" height="${plotH}" /></clipPath><g clip-path="url(#plot)">`);
  if (buckets.length) {
    // bright mass: shaded area
    const area =
      `M${X(buckets[0].t).toFixed(1)} ${Y(0).toFixed(1)}` +
      buckets.map((p) => `L${X(p.t).toFixed(1)} ${Y(p.mass).toFixed(1)}`).join("") +
      `L${X(buckets[buckets.length - 1].t).toFixed(1)} ${Y(0).toFixed(1)}Z`;
    out.push(`<path d="${area}" fill="${C.mass}" />`);
    out.push(line("mass", C.massLine, 1));
  }
  out.push(line("diff", C.diff, 1.2, dmax, true));
  out.push(line("hue", hueColour(bd.video.dominantHue), 1.6));
  out.push(line("white", C.white, 1.5));
  out.push(line("luma", C.luma, 1.5));
  out.push(`</g>`);

  // frame ticks (zoomed views): one tick per recorded frame, bright = unique, dim = duplicate
  if (frameTicks) {
    for (const p of pts) {
      if (p.t < t0 || p.t > t1) continue;
      const x = X(p.t).toFixed(1);
      out.push(`<line x1="${x}" y1="${plotBot - (p.dup ? 4 : 8)}" x2="${x}" y2="${plotBot}" stroke="${p.dup ? "#4a5260" : "#dfe5ee"}" stroke-width="1" />`);
    }
  }

  // events: letters on two rows to avoid collisions, lines through the plot
  const lastX = [-1e9, -1e9];
  const evs = bd.events.filter((e) => e.t >= t0 && e.t <= t1).slice().sort((a, b) => a.t - b.t);
  for (const e of evs) {
    const x = X(e.t);
    let row = x - lastX[0] >= 11 ? 0 : x - lastX[1] >= 11 ? 1 : 0;
    lastX[row] = x;
    const ly = row === 0 ? 24 : 11;
    const col = C.ev[e.type];
    const op = (0.35 + 0.55 * e.strength).toFixed(2);
    out.push(`<line x1="${x.toFixed(1)}" y1="${ly + 3}" x2="${x.toFixed(1)}" y2="${plotBot}" stroke="${col}" stroke-opacity="${op}" stroke-width="1.2" ${e.dir === "dark" ? 'stroke-dasharray="3 2"' : ""}/>`);
    out.push(
      `<text x="${x.toFixed(1)}" y="${ly}" fill="${col}" font-size="12" font-weight="800" text-anchor="middle"${e.dir === "dark" ? ' text-decoration="underline"' : ""}>${e.type}</text>`
    );
  }

  // windows
  if (showWindows) {
    for (const w of bd.windows) {
      if (w.end < t0 || w.start > t1) continue;
      const x0 = Math.max(padL, X(w.start));
      const x1 = Math.min(padL + pw, X(w.end));
      const wpx = Math.max(3, x1 - x0);
      out.push(
        `<rect x="${x0.toFixed(1)}" y="${winY}" width="${wpx.toFixed(1)}" height="${winH}" rx="3" fill="${C.green}" fill-opacity="${w.shown ? 1 : 0.32}" />`
      );
      if (wpx >= 24) {
        out.push(
          `<text x="${(x0 + wpx / 2).toFixed(1)}" y="${winY + 10}" fill="${w.shown ? "#06210f" : "#a8f3cb"}" font-size="10.5" font-weight="800" text-anchor="middle">W${w.index}</text>`
        );
      }
    }
  }

  // phases
  if (showPhases) {
    for (const p of bd.phases) {
      if (p.end < t0 || p.start > t1) continue;
      const x0 = Math.max(padL, X(p.start));
      const x1 = Math.min(padL + pw, X(p.end));
      const wpx = Math.max(1, x1 - x0);
      out.push(`<rect x="${x0.toFixed(1)}" y="${phaseY}" width="${wpx.toFixed(1)}" height="${phaseH}" fill="${PHASE_COLOURS[phaseKind(p.name)] || "#2a3038"}" />`);
      out.push(`<line x1="${x0.toFixed(1)}" y1="${phaseY}" x2="${x0.toFixed(1)}" y2="${phaseY + phaseH}" stroke="${C.bg}" stroke-width="1.5" />`);
      const label = p.name.length * 6.6 + 8 <= wpx ? p.name : phaseKind(p.name).length * 6.6 + 8 <= wpx ? phaseKind(p.name) : p.name.startsWith("impact") && wpx >= 14 ? "!" : "";
      if (label) out.push(`<text x="${(x0 + 4).toFixed(1)}" y="${phaseY + 12.5}" fill="#e9edf3" font-size="10.5" font-weight="600">${esc(label)}</text>`);
    }
  }
  out.push(`</svg>`);
  return out.join("");
}

// ---------------------------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------------------------
function baseCss(bd) {
  const ar = `${bd.video.width} / ${bd.video.height}`;
  return `${fontFace()}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.bg};width:${WIDTH}px}
body{font-family:"JBM","JetBrains Mono","Cascadia Mono",Consolas,monospace;color:${C.text};padding:12px 8px 14px;-webkit-font-smoothing:antialiased}
.title{font-size:19px;font-weight:800;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.title .hue{display:inline-block;width:13px;height:13px;border-radius:3px;vertical-align:-1px;margin-left:6px;border:1px solid rgba(255,255,255,.25)}
.sub{display:flex;justify-content:space-between;align-items:center;gap:18px;margin:8px 2px 4px;font-size:11.5px;color:${C.dim};white-space:nowrap}
.chips{display:flex;gap:12px;align-items:center}
.chip{display:inline-flex;align-items:center;gap:5px}
.chip b{color:${C.text};font-weight:600}
.sw{width:15px;height:15px;border-radius:3px;border:1px solid rgba(255,255,255,.18);display:inline-block}
.legend{display:flex;gap:12px;align-items:center}
.legend i{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:3px;margin-right:4px}
.legend .ev{font-weight:800;margin-right:3px}
.graph{margin-top:4px;border:1px solid ${C.line};border-radius:6px;overflow:hidden;background:${C.bg}}
.graph svg{display:block;font-family:inherit}
.sec{color:${C.green};font-weight:800;font-size:14px;margin:16px 2px 7px}
.sec .dim{color:${C.dim};font-weight:500}
.sec .rank{color:${C.yellow};font-weight:700}
.grid{display:grid;gap:9px 6px}
.g5{grid-template-columns:repeat(5,1fr)}
.g6{grid-template-columns:repeat(6,1fr)}
.tile .lab{color:${C.yellow};font-weight:800;font-size:13px;margin:0 0 3px 1px;display:flex;gap:7px;align-items:baseline;white-space:nowrap;overflow:hidden}
.tile .lab .dup{color:${C.orange}}
.tile .lab .rel{color:${C.dim};font-weight:500;font-size:11px}
.tile .lab .e{font-size:10.5px;font-weight:800;padding:0 4px;border-radius:3px;color:#0b0d10;align-self:center}
.tile img{width:100%;aspect-ratio:${ar};object-fit:cover;display:block;border-radius:3px;background:#000}
.phase{background:${C.panel};border:1px solid ${C.line};border-radius:5px;padding:6px 6px 7px}
.phase .lab{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:800;margin-bottom:5px;white-space:nowrap}
.phase .lab .k{width:10px;height:10px;border-radius:2px;display:inline-block}
.phase .lab .ms{color:${C.yellow};font-weight:700;font-size:11.5px}
.phase img{width:100%;aspect-ratio:${ar};object-fit:cover;display:block;border-radius:3px;background:#000}
.phase .sum{font-size:10.5px;line-height:1.38;color:#aeb6c3;margin-top:5px}
.foot{margin:14px 2px 0;font-size:10.5px;color:#5d6673;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;
}

function header(bd) {
  const v = bd.video;
  const fps = Number.isInteger(v.fps) ? v.fps : v.fps.toFixed(2);
  const chips = bd.palette
    .map((p) => `<span class="chip"><span class="sw" style="background:${p.hex}"></span><b>${p.hex}</b>${Math.round(p.share * 100)}%</span>`)
    .join("");
  const legend = [
    `<span><i style="background:${C.luma}"></i>luma</span>`,
    `<span><i style="background:${C.white}"></i>% white</span>`,
    `<span><i style="background:${hueColour(v.dominantHue)}"></i>% hue ${v.dominantHue}°</span>`,
    `<span><i style="background:${C.diff}"></i>diff</span>`,
    `<span><i style="background:${C.massLine};height:8px;vertical-align:0"></i>bright mass</span>`,
    ...Object.entries(EVENT_NAMES).map(([k, n]) => `<span><span class="ev" style="color:${C.ev[k]}">${k}</span>${n}</span>`),
    `<span><span class="ev" style="color:${C.ev.F};text-decoration:underline">F</span>dark frame</span>`,
    `<span><i style="background:${C.green};height:8px;vertical-align:0"></i>native window</span>`,
  ].join("");
  return `<div class="title">${esc(v.name)} · ${v.duration.toFixed(2)} s · ${v.width}x${v.height} · ${fps} fps ${v.vfr ? "VFR" : "CFR"} · ${v.uniqueFrames} unique of ${v.frames} (≈ ${f1(v.realFps)} real fps) · hue ${v.dominantHue}° ${esc(v.dominantHueName || "")}<span class="hue" style="background:${hueColour(v.dominantHue)}"></span></div>
<div class="sub"><div class="chips">${chips}<span class="chip"><span class="sw" style="background:${bd.dark}"></span><b>${bd.dark}</b>dark</span></div><div class="legend">${legend}</div></div>`;
}

function tile(bd, f, opts = {}) {
  const evs = eventsOn(bd, f);
  const badges = evs
    .map((e) =>
      e.dir === "dark"
        ? `<span class="e" style="background:#1b1f26;color:${C.ev[e.type]};outline:1px solid ${C.ev[e.type]}" title="dark impact frame">${e.type}</span>`
        : `<span class="e" style="background:${C.ev[e.type]}">${e.type}</span>`
    )
    .join("");
  const rel = opts.relTo != null ? `<span class="rel">+${Math.round(f.t - opts.relTo)}</span>` : "";
  const src = opts.full ? f.file : thumbOf(f.file);
  return `<div class="tile"><div class="lab"><span>${f.t} ms</span>${f.dup > 1 ? `<span class="dup">×${f.dup}</span>` : ""}${rel}${badges}</div><img src="${esc(src)}"></div>`;
}

/** Five frames for the sheet: evenly spread, with the strongest hit/flash of the window swapped in. */
function pickFive(bd, frames) {
  if (frames.length <= 5) return frames;
  const idx = [0, 1, 2, 3, 4].map((i) => Math.round((i * (frames.length - 1)) / 4));
  let best = -1;
  let bestS = 0;
  frames.forEach((f, i) => {
    for (const e of eventsOn(bd, f)) {
      const s = (e.type === "G" ? 2 : e.type === "F" ? 1.5 : 1) * e.strength;
      if (s > bestS) {
        bestS = s;
        best = i;
      }
    }
  });
  if (best >= 0 && !idx.includes(best)) {
    let j = 1;
    for (let k = 1; k <= 3; k++) if (Math.abs(idx[k] - best) < Math.abs(idx[j] - best)) j = k;
    idx[j] = best;
    idx.sort((a, b) => a - b);
  }
  return [...new Set(idx)].map((i) => frames[i]);
}

function sheetHtml(bd) {
  const v = bd.video;
  const parts = [];
  parts.push(`<!doctype html><html><head><meta charset="utf-8"><style>${baseCss(bd)}</style></head><body>`);
  parts.push(header(bd));
  parts.push(`<div class="graph">${graphSvg(bd, { t0: 0, t1: v.durationMs || v.duration * 1000, width: WIDTH - 18, plotH: 150, showWindows: true, showPhases: true })}</div>`);

  const every = bd.stills.length > 1 ? Math.round((bd.stills[bd.stills.length - 1].t - bd.stills[0].t) / Math.max(1, bd.stills.length - 1) / 100) / 10 : 1;
  parts.push(`<div class="sec">${every <= 1.05 ? "1 fps" : `1 per ${every} s`} · ${bd.stills.length} stills <span class="dim">(nearest unique frame by pts; ×N = recorded frames it covers)</span></div>`);
  parts.push(`<div class="grid g5">${bd.stills.map((f) => tile(bd, f)).join("")}</div>`);

  const shown = bd.windows.filter((w) => w.shown);
  for (const w of shown) {
    const wf = bd.windowFrames.find((x) => x.window === w.index);
    if (!wf) continue;
    const five = pickFive(bd, wf.frames);
    const evs = bd.events.filter((e) => e.t >= w.start && e.t <= w.end);
    const evStr = ["G", "F", "S", "T"]
      .map((k) => [k, evs.filter((e) => e.type === k).length])
      .filter(([, c]) => c)
      .map(([k, c]) => `${c}${k}`)
      .join(" ");
    parts.push(
      `<div class="sec">Window ${w.index} · ${w.start}–${w.end} ms at native fps · ${w.unique} unique of ${w.frames} ` +
        `<span class="dim">(${five.length} here; all in ${w.strip}${evStr ? ` · events ${evStr}` : ""})</span> <span class="rank">#${w.rank}</span></div>`
    );
    parts.push(`<div class="grid g5">${five.map((f) => tile(bd, f, { relTo: w.start })).join("")}</div>`);
  }

  if (bd.phases.length) {
    parts.push(`<div class="sec">Phases <span class="dim">(representative frame each; numbers and the Roblox checklist in notes.md)</span></div>`);
    const cards = bd.phases.map((p) => {
      const col = PHASE_COLOURS[phaseKind(p.name)] || "#2a3038";
      const sum = p.summary.length > 230 ? p.summary.slice(0, 227) + "…" : p.summary;
      return `<div class="phase"><div class="lab"><span class="k" style="background:${col};outline:1px solid rgba(255,255,255,.25)"></span>${esc(p.name)}<span class="ms">${p.start}–${p.end} ms</span></div><img src="${esc(thumbOf(p.frame))}"><div class="sum">${esc(sum)}</div></div>`;
    });
    parts.push(`<div class="grid g5">${cards.join("")}</div>`);
  }

  const others = bd.windows.map((w) => `${w.strip} (${w.start}–${w.end})`).join(" · ");
  parts.push(`<div class="foot">RoMaker video breakdown · ${esc(new Date(bd.createdAt).toISOString().slice(0, 16).replace("T", " "))} · windows: ${esc(others || "none")}</div>`);
  parts.push(`</body></html>`);
  return parts.join("\n");
}

function stripHtml(bd, w, wf) {
  const v = bd.video;
  const evs = bd.events.filter((e) => e.t >= w.start && e.t <= w.end);
  const evList = evs.map((e) => `<span style="color:${C.ev[e.type]};font-weight:800">${e.type}</span> ${e.t}`).join(" · ");
  const parts = [];
  parts.push(`<!doctype html><html><head><meta charset="utf-8"><style>${baseCss(bd)}</style></head><body>`);
  parts.push(
    `<div class="title">Window ${w.index} · ${w.start}–${w.end} ms (${w.end - w.start} ms) · ${w.unique} unique of ${w.frames} at native fps · rank ${w.rank} of ${bd.windows.length}</div>`
  );
  parts.push(`<div class="sub"><div>${esc(v.name)} · ${v.width}x${v.height} · ${v.fps} fps · +ms = time since the window start</div><div>${evList || "no events"}</div></div>`);
  const pad = Math.max(40, (w.end - w.start) * 0.04);
  parts.push(
    `<div class="graph">${graphSvg(bd, { t0: Math.max(0, w.start - pad), t1: Math.min(v.durationMs, w.end + pad), width: WIDTH - 18, plotH: 110, showWindows: false, showPhases: true, frameTicks: true })}</div>`
  );
  parts.push(`<div class="sec" style="margin-top:12px">All unique frames <span class="dim">(×N = stays N recorded frames)</span></div>`);
  parts.push(`<div class="grid g6">${wf.frames.map((f) => tile(bd, f, { relTo: w.start })).join("")}</div>`);
  parts.push(`</body></html>`);
  return parts.join("\n");
}

// ---------------------------------------------------------------------------------------------
// Capture
// ---------------------------------------------------------------------------------------------
async function captureHtml(html, outDir, outFile, { format = "png", quality = 90 } = {}) {
  const electron = require("electron");
  if (typeof electron === "string" || !electron.BrowserWindow) throw new Error("the sheet renderer needs Electron's main process");
  const { app, BrowserWindow } = electron;
  if (!app.isReady()) await app.whenReady();
  const tmp = path.join(outDir, `.${path.basename(outFile, path.extname(outFile))}.render.html`);
  await fsp.writeFile(tmp, html, "utf8");
  const win = new BrowserWindow({
    show: false,
    width: WIDTH,
    height: 900,
    useContentSize: true,
    frame: false,
    resizable: true,
    skipTaskbar: true,
    enableLargerThanScreen: true,
    backgroundColor: C.bg,
    webPreferences: {
      offscreen: true,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });
  try {
    win.webContents.setAudioMuted(true);
    await win.loadFile(tmp);
    const height = await win.webContents.executeJavaScript(
      `(async () => {
        await Promise.all([...document.images].map((i) => i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })));
        await Promise.all([...document.images].map((i) => i.decode ? i.decode().catch(() => null) : null));
        if (document.fonts) await document.fonts.ready;
        return Math.ceil(document.body.getBoundingClientRect().height);
      })()`
    );
    const h = Math.max(100, Math.min(16000, height));
    win.setContentSize(WIDTH, h);
    await win.webContents.executeJavaScript("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))))");
    let img = await win.webContents.capturePage({ x: 0, y: 0, width: WIDTH, height: h });
    if (img.isEmpty()) {
      await new Promise((r) => setTimeout(r, 400));
      img = await win.webContents.capturePage({ x: 0, y: 0, width: WIDTH, height: h });
    }
    if (img.isEmpty()) throw new Error("capturePage returned an empty image");
    const size = img.getSize();
    if (size.width !== WIDTH) img = img.resize({ width: WIDTH, quality: "best" });
    const data = format === "jpg" ? img.toJPEG(quality) : img.toPNG();
    await fsp.writeFile(path.join(outDir, outFile), data);
    return outFile;
  } finally {
    if (!win.isDestroyed()) win.destroy();
    await fsp.rm(tmp, { force: true });
  }
}

/** Render sheet.png into outDir; returns "sheet.png". */
async function renderSheet(breakdown, outDir) {
  return captureHtml(sheetHtml(breakdown), outDir, "sheet.png", { format: "png" });
}

/** Render window-<n>.jpg for every window (all unique frames, labelled, with a zoomed timeline). */
async function renderWindowStrips(breakdown, outDir, onProgress = () => {}) {
  const out = [];
  for (let i = 0; i < breakdown.windows.length; i++) {
    const w = breakdown.windows[i];
    const wf = breakdown.windowFrames.find((x) => x.window === w.index);
    if (!wf) continue;
    out.push(await captureHtml(stripHtml(breakdown, w, wf), outDir, w.strip, { format: "jpg", quality: 88 }));
    onProgress((i + 1) / breakdown.windows.length);
  }
  return out;
}

module.exports = { renderSheet, renderWindowStrips, sheetHtml, stripHtml };
