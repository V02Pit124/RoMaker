// RoMaker video breakdown.
//
// Studies a screen recording of a Roblox VFX / animation and writes a breakdown folder that an
// AI (or a person) can read to recreate the effect:
//   video.<ext>        copy of the source
//   breakdown.json     every number (series per frame, events, windows, phases, palette)
//   notes.md           the same, readable, plus a "Recreate it" checklist for Roblox
//   frames/*.jpg       full-quality frames at exact pts (1 per second + every unique frame of each window)
//   frames/thumbs/     small copies used to draw the sheet and the strips
//   window-<n>.jpg     every unique frame of window n, labelled
//   sheet.png          the composite sheet (timeline graph, events, windows, stills)
//
// Runs in Electron's main process: the sheet and the strips are drawn with an offscreen
// BrowserWindow (sheet.cjs). Everything before that also works in plain Node; there the images
// are skipped (breakdown.sheet = null, renderError says why) and the JSON/notes are still written.
//
// Needs ffmpeg and ffprobe on PATH (or ROMAKER_FFMPEG / ROMAKER_FFPROBE).
"use strict";

const path = require("node:path");
const fs = require("node:fs");
const fsp = fs.promises;
const { spawn } = require("node:child_process");

const FFMPEG = process.env.ROMAKER_FFMPEG || "ffmpeg";
const FFPROBE = process.env.ROMAKER_FFPROBE || "ffprobe";

// ---------------------------------------------------------------------------------------------
// Tunables. Pixel classes are absolute (they describe what a pixel looks like); event and window
// thresholds are adaptive: they start from the video's own distribution (median + k * MAD or a
// quantile) and are clamped between a floor (so a static video does not invent events from
// encoder noise) and a ceiling (so a video full of strong flashes still marks the strong ones).
// All "diff" values are mean absolute RGB differences (0..1) between a frame and the last unique
// frame before it; event logic runs on unique frames only, so duplicated frames (game rendering
// slower than the recorder) do not create fake spikes.
// ---------------------------------------------------------------------------------------------
const CFG = {
  analysisWidth: 192, // frames are analysed at this width (height keeps the aspect ratio)
  hueBins: 72, // 5 degree bins
  hueBand: 20, // "% dominant hue" counts pixels within +-20 degrees of the dominant hue

  // Pixel classes (0..1 values; luma is Rec.709 on the gamma-encoded RGB).
  whiteLuma: 0.82, // near-white: luma >= 0.82 and saturation <= 0.22 (also catches cream / pale washes)
  whiteSat: 0.22,
  massLuma: 0.72, // "bright mass": luma >= 0.72, or a bright saturated pixel (value >= 0.7, sat >= 0.45)
  massVal: 0.7,
  massSat: 0.45,
  hueSat: 0.35, // a pixel takes part in the hue measures when saturation >= 0.35 and value >= 0.30
  hueVal: 0.3,
  globalHueSat: 0.4, // the dominant hue of the whole video only uses vivid pixels (s >= 0.4, v >= 0.45),
  globalHueVal: 0.45, // weighted by value, so glowing VFX outweigh a dim environment
  paletteSat: 0.3, // palette pixels: (s >= 0.3 and v >= 0.55) or luma >= 0.75
  paletteVal: 0.55,
  paletteLuma: 0.75,
  darkVal: 0.25, // dark tone: value < 0.25 (pure black under 0.03 is ignored: letterbox, UI)

  // Duplicate frames: a frame is a duplicate of the last unique frame when almost no pixel changed
  // by more than 12/255 in any channel (<= 0.15% of pixels) and the mean difference is tiny.
  // Encoder noise on a repeated frame stays far below both.
  dupChannelDelta: 12,
  dupChangedFrac: 0.0015,
  dupMeanDiff: 0.004,

  // F flash: rise of luma (or 0.8 * rise of % near-white) against the darkest of the previous
  // 120 ms. Threshold = median + 6 MAD of that rise, clamped to [0.08, 0.25]. Marked on the
  // brightest frame of the rise. Two flashes closer than 150 ms are kept only when the
  // brightness dips between them by at least half the smaller rise (else the weaker one goes).
  flashLookback: 120,
  flashK: 6,
  flashMin: 0.08,
  flashMax: 0.25,
  flashNms: 150,
  flashRef: 0.45, // a rise of 0.45 = strength 1
  // Dark flash (anime "impact frame": black ink / inverted frame for 1-3 frames): luma drops
  // against the brightest of the previous 120 ms by >= max(0.10, 0.6 x the flash threshold) and
  // recovers at least 60% of the drop within 100 ms, starting from a bright frame (luma >= 0.3;
  // in a dark scene the dip between two bright pulses is not an impact frame). Reported as F
  // with dir "dark".
  darkBase: 0.3,
  darkMin: 0.1,
  darkFactor: 0.6,
  darkRecoverMs: 100,
  darkRecoverFrac: 0.6,

  // F also fires on smaller flashes in dark scenes (Weber-like): rise >= 0.05 and
  // rise / (darkest luma + 0.1) >= 0.4, so a burst in a night scene counts like a big flash in a
  // bright one.
  flashRelMinRise: 0.05,
  flashRel: 0.4,

  // S cut/jump: measured on a 16x8 block-average "layout signature", which is blind to fine fast
  // motion. layoutDiff >= median + 8 MAD (clamped to [0.10, 0.16]), >= 2.5x the median layoutDiff
  // of the 3 unique frames on each side (continuous fast motion has high neighbours, a cut
  // does not), and persistent: the frames in the next 100 ms stay at least half as far from the
  // frame before (a 1-2 frame white flash that returns to the same shot is an F, not an S). NMS 80 ms.
  cutK: 8,
  cutMin: 0.1,
  cutMax: 0.16,
  cutSpike: 2.5,
  cutPersist: 0.5,
  cutNms: 80,
  cutRef: 0.6,

  // T size: bright mass now minus bright mass 100 ms ago. |change| above median + 8 MAD,
  // clamped to [0.10, 0.30]. NMS 250 ms. dir = grow | shrink.
  sizeLookback: 100,
  sizeK: 8,
  sizeMin: 0.1,
  sizeMax: 0.3,
  sizeNms: 250,
  sizeRef: 0.5,

  // G hit: a sudden difference spike (>= 85th percentile of the video's diffs, >= 0.03, and
  // >= 1.8x the previous unique frame's diff) within 60 ms of an F, or within 100 ms of a
  // growing T. Marked on the spike frame: the first frame where the contact shows. NMS 100 ms.
  hitQuantile: 0.85,
  hitMin: 0.03,
  hitOnset: 1.8,
  hitFlashGap: 60,
  hitSizeGap: 100,
  hitNms: 100,

  // Native windows: activity = 0.55 diff + 0.25 size change + 0.20 flash, each normalised to the
  // video, on a 10 ms grid smoothed with a 60 ms gaussian. Peaks above max(0.15, 60th percentile)
  // grow while activity stays above half the peak; 0.3..1.5 s long; merged when less than 100 ms
  // apart; ranked by activity integral + event strength; at most 8 kept, the best 3 shown.
  gridMs: 10,
  windowSigma: 60,
  windowMinThr: 0.15,
  windowQuantile: 0.6,
  windowMinMs: 300,
  windowMaxMs: 1500,
  windowMergeGap: 100,
  windowMax: 8,
  windowShown: 3,
  windowPeakNms: 250,

  // Phases: impacts are anchored on G events (else strong F, else strong S/T), at most 6, each
  // at least 45% of the strongest; an impact spans 1 frame before its anchor to 250 ms after
  // (stretched over events that follow within 150 ms, at most 600 ms).
  impactMax: 6,
  impactRel: 0.45,
  impactNms: 400,
  impactAfter: 250,
  impactMaxMs: 600,
  minPhaseMs: 120, // shorter non-impact phases fold into a neighbour

  // Frames
  stillEvery: 1000, // one still per second (doubled for long videos so there are at most 60)
  maxStills: 60,
  fullMaxWidth: 1920, // extracted frames keep the source size up to this width
  thumbWidth: 480,
  jpegQ: 3, // ffmpeg -q:v (2 = best, 31 = worst)
};

// ---------------------------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------------------------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const r4 = (x) => Math.round(x * 10000) / 10000;
const r3 = (x) => Math.round(x * 1000) / 1000;
const pct = (x) => `${Math.round(x * 100)}%`;

function quantile(values, q) {
  const n = values.length;
  if (!n) return 0;
  const a = Float64Array.from(values).sort();
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.min(n - 1, lo + 1);
  return a[lo] + (a[hi] - a[lo]) * (pos - lo);
}
const median = (v) => quantile(v, 0.5);
function mad(v) {
  const m = median(v);
  return median(Array.from(v, (x) => Math.abs(x - m))) * 1.4826;
}
const mean = (v) => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0);

function parseRate(s) {
  if (!s || typeof s !== "string") return 0;
  const m = s.split(/[/:]/).map(Number);
  if (m.length === 2) return m[1] ? m[0] / m[1] : 0;
  return Number(s) || 0;
}

function hex2(n) {
  return Math.round(clamp(n, 0, 255)).toString(16).padStart(2, "0");
}
const rgbHex = (r, g, b) => `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase();
const hexRgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

function rgbToHsv(r, g, b) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: mx ? d / mx : 0, v: mx / 255 };
}

/** Plain colour name for a hue in degrees. */
function hueName(h) {
  h = ((h % 360) + 360) % 360;
  const names = [
    [15, "red"],
    [40, "orange"],
    [68, "yellow"],
    [95, "lime"],
    [150, "green"],
    [172, "teal"],
    [198, "cyan"],
    [222, "sky blue"],
    [255, "blue"],
    [285, "violet"],
    [320, "magenta"],
    [345, "pink"],
  ];
  for (const [lim, name] of names) if (h < lim) return name;
  return "red";
}

function colourName(hex) {
  const [r, g, b] = hexRgb(hex);
  const { h, s, v } = rgbToHsv(r, g, b);
  if (v < 0.18) return s > 0.4 ? `near-black ${hueName(h)}` : "near-black";
  if (s < 0.15) return v > 0.85 ? "white" : v > 0.5 ? "grey" : "dark grey";
  const base = hueName(h);
  if (s < 0.35 && v > 0.8) return `pale ${base}`;
  if (v < 0.45) return `dark ${base}`;
  return base;
}

function luminance(hex) {
  const [r, g, b] = hexRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function slugify(s) {
  const plain = Array.from(String(s).normalize("NFKD"))
    .filter((c) => c.charCodeAt(0) < 0x300 || c.charCodeAt(0) > 0x36f) // drop combining accents
    .join("");
  return (
    plain
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "video"
  );
}

/** Mean absolute difference (0..1) of two layout signatures. */
function sigDist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] > b[i] ? a[i] - b[i] : b[i] - a[i];
  return s / (a.length * 255);
}

function circDist(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// ---------------------------------------------------------------------------------------------
// Processes
// ---------------------------------------------------------------------------------------------
function runCapture(cmd, args) {
  return new Promise((resolve, reject) => {
    let p;
    try {
      p = spawn(cmd, args, { windowsHide: true });
    } catch (e) {
      reject(new Error(`${cmd} could not start (${e.message}). Is it installed and on PATH?`));
      return;
    }
    const out = [];
    const err = [];
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => err.push(d));
    p.on("error", (e) => reject(new Error(`${cmd} could not start (${e.code || e.message}). Is it installed and on PATH?`)));
    p.on("close", (code) => {
      const stdout = Buffer.concat(out).toString("utf8");
      const stderr = Buffer.concat(err).toString("utf8");
      if (code !== 0) {
        const tail = stderr.trim().split(/\r?\n/).slice(-4).join(" | ");
        const e = new Error(`${path.basename(cmd)} exited with code ${code}: ${tail}`);
        e.stderr = stderr;
        reject(e);
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

async function probeVideo(videoPath) {
  const { stdout } = await runCapture(FFPROBE, ["-v", "error", "-show_streams", "-show_format", "-of", "json", videoPath]);
  const j = JSON.parse(stdout);
  const streams = j.streams || [];
  const vs = streams.find((s) => s.codec_type === "video" && !(s.disposition && s.disposition.attached_pic));
  if (!vs) throw new Error("No video stream found in " + videoPath);
  const fps = parseRate(vs.r_frame_rate) || parseRate(vs.avg_frame_rate) || 30;
  const avgFps = parseRate(vs.avg_frame_rate) || fps;
  let rotation = 0;
  for (const sd of vs.side_data_list || []) if (sd.rotation != null) rotation = Number(sd.rotation) || 0;
  if (vs.tags && vs.tags.rotate) rotation = Number(vs.tags.rotate) || rotation;
  let width = vs.width;
  let height = vs.height;
  const sar = parseRate(vs.sample_aspect_ratio);
  if (sar && Math.abs(sar - 1) > 0.01) width = Math.round(width * sar);
  if (Math.abs(rotation) % 180 === 90) [width, height] = [height, width];
  const fmt = j.format || {};
  const duration = Number(vs.duration) || Number(fmt.duration) || 0;
  return {
    codec: vs.codec_name,
    width,
    height,
    fps,
    avgFps,
    nbFrames: Number(vs.nb_frames) || 0,
    duration,
    container: fmt.format_name,
    size: Number(fmt.size) || 0,
    hasAudio: streams.some((s) => s.codec_type === "audio"),
    rotation,
  };
}

// ---------------------------------------------------------------------------------------------
// Per-frame measures
// ---------------------------------------------------------------------------------------------
class FrameAnalyzer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.n = w * h;
    this.luma = [];
    this.white = [];
    this.mass = [];
    this.diff = []; // mean |RGB - last unique frame| / 255
    this.changed = []; // fraction of pixels with a channel delta > dupChannelDelta
    this.dup = [];
    this.hists = []; // per frame: Uint16Array(hueBins) of saturated pixels
    this.sigs = []; // per frame: 16x8 RGB layout signature (Uint8Array)
    this.globalHue = new Float64Array(CFG.hueBins);
    this.palCount = new Float64Array(4096);
    this.palSum = new Float64Array(4096 * 3);
    this.darkCount = new Float64Array(4096);
    this.darkSum = new Float64Array(4096 * 3);
    this.ref = null; // last unique frame (RGB): duplicates and diffs are measured against it
  }

  get count() {
    return this.luma.length;
  }

  /** 16x8 block-average RGB of a frame: the coarse layout, blind to fine motion (used for cuts). */
  signature(buf) {
    const { w, h } = this;
    const SW = 16;
    const SH = 8;
    const acc = new Float64Array(SW * SH * 3);
    const cnt = new Float64Array(SW * SH);
    for (let y = 0; y < h; y++) {
      const by = Math.min(SH - 1, Math.floor((y * SH) / h));
      for (let x = 0; x < w; x++) {
        const b = by * SW + Math.min(SW - 1, Math.floor((x * SW) / w));
        const i = (y * w + x) * 3;
        acc[b * 3] += buf[i];
        acc[b * 3 + 1] += buf[i + 1];
        acc[b * 3 + 2] += buf[i + 2];
        cnt[b]++;
      }
    }
    const sig = new Uint8Array(SW * SH * 3);
    for (let b = 0; b < SW * SH; b++) for (let c = 0; c < 3; c++) sig[b * 3 + c] = cnt[b] ? Math.round(acc[b * 3 + c] / cnt[b]) : 0;
    return sig;
  }

  push(buf) {
    const C = CFG;
    const n = this.n;
    const ref = this.ref;
    const hist = new Uint16Array(C.hueBins);
    const T = C.dupChannelDelta;
    let sumY = 0;
    let white = 0;
    let mass = 0;
    let dsum = 0;
    let changed = 0;
    for (let p = 0, i = 0; p < n; p++, i += 3) {
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      sumY += y;
      const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
      const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
      const v = mx / 255;
      const s = mx > 0 ? (mx - mn) / mx : 0;
      if (y >= C.whiteLuma && s <= C.whiteSat) white++;
      if (y >= C.massLuma || (v >= C.massVal && s >= C.massSat)) mass++;
      if (s >= C.hueSat && v >= C.hueVal) {
        const d = mx - mn;
        let h;
        if (mx === r) h = ((g - b) / d) % 6;
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
        hist[Math.floor(h / 5) % C.hueBins]++;
      }
      if (ref) {
        const dr = r > ref[i] ? r - ref[i] : ref[i] - r;
        const dg = g > ref[i + 1] ? g - ref[i + 1] : ref[i + 1] - g;
        const db = b > ref[i + 2] ? b - ref[i + 2] : ref[i + 2] - b;
        dsum += dr + dg + db;
        if (dr > T || dg > T || db > T) changed++;
      }
    }
    const meanY = sumY / n;
    const diff = ref ? dsum / (n * 3 * 255) : 0;
    const chFrac = ref ? changed / n : 1;
    const isDup = ref ? chFrac <= C.dupChangedFrac && diff <= C.dupMeanDiff : false;

    this.luma.push(meanY);
    this.white.push(white / n);
    this.mass.push(mass / n);
    this.diff.push(diff);
    this.changed.push(chFrac);
    this.dup.push(isDup);
    this.hists.push(hist);
    this.sigs.push(this.signature(buf));

    if (!isDup) {
      this.accumulate(buf);
      this.ref = buf;
    }
  }

  /** Palette, dark tone and global hue from unique frames only (duplicates would over-weight slow parts). */
  accumulate(buf) {
    const C = CFG;
    for (let i = 0, end = this.n * 3; i < end; i += 3) {
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      const mx = r > g ? (r > b ? r : b) : g > b ? g : b;
      const mn = r < g ? (r < b ? r : b) : g < b ? g : b;
      const v = mx / 255;
      const s = mx > 0 ? (mx - mn) / mx : 0;
      const bin = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      if (v < C.darkVal) {
        if (v > 0.03) {
          this.darkCount[bin]++;
          this.darkSum[bin * 3] += r;
          this.darkSum[bin * 3 + 1] += g;
          this.darkSum[bin * 3 + 2] += b;
        }
        continue;
      }
      const y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      if ((s >= C.paletteSat && v >= C.paletteVal) || y >= C.paletteLuma) {
        this.palCount[bin]++;
        this.palSum[bin * 3] += r;
        this.palSum[bin * 3 + 1] += g;
        this.palSum[bin * 3 + 2] += b;
      }
      if (s >= C.globalHueSat && v >= C.globalHueVal) {
        const d = mx - mn;
        let h;
        if (mx === r) h = ((g - b) / d) % 6;
        else if (mx === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
        this.globalHue[Math.floor(h / 5) % C.hueBins] += v;
      }
    }
  }
}

/** Greedy colour clustering of a 12-bit histogram: biggest bins first, merged within `radius` RGB. */
function clusterColours(count, sum, radius, max) {
  const order = [];
  for (let i = 0; i < count.length; i++) if (count[i] > 0) order.push(i);
  order.sort((a, b) => count[b] - count[a]);
  const clusters = [];
  let total = 0;
  for (const i of order) {
    const c = count[i];
    total += c;
    const r = sum[i * 3] / c;
    const g = sum[i * 3 + 1] / c;
    const b = sum[i * 3 + 2] / c;
    let best = null;
    let bestD = radius;
    for (const k of clusters) {
      const d = Math.hypot(k.r / k.n - r, k.g / k.n - g, k.b / k.n - b);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    if (best) {
      best.n += c;
      best.r += sum[i * 3];
      best.g += sum[i * 3 + 1];
      best.b += sum[i * 3 + 2];
    } else clusters.push({ n: c, r: sum[i * 3], g: sum[i * 3 + 1], b: sum[i * 3 + 2] });
  }
  clusters.sort((a, b) => b.n - a.n);
  return clusters.slice(0, max).map((k) => ({
    hex: rgbHex(k.r / k.n, k.g / k.n, k.b / k.n),
    share: total ? r4(k.n / total) : 0,
  }));
}

// ---------------------------------------------------------------------------------------------
// Decode: every frame, small, rgb24 through a pipe; per-frame pts from the showinfo filter.
// ---------------------------------------------------------------------------------------------
function decodeSmall(videoPath, sw, sh, expected, analyzer, onProgress, fpsMode) {
  return new Promise((resolve, reject) => {
    const args = [
      "-hide_banner",
      "-nostats",
      "-nostdin",
      "-loglevel",
      "info",
      "-i",
      videoPath,
      "-map",
      "0:v:0",
      "-vf",
      `showinfo,scale=${sw}:${sh}:flags=area,format=rgb24`,
      ...fpsMode,
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "pipe:1",
    ];
    let p;
    try {
      p = spawn(FFMPEG, args, { windowsHide: true });
    } catch (e) {
      reject(new Error(`ffmpeg could not start (${e.message}). Is it installed and on PATH?`));
      return;
    }
    const frameSize = sw * sh * 3;
    let buf = Buffer.allocUnsafe(frameSize);
    let fill = 0;
    const pts = [];
    const errLines = [];
    let lineBuf = "";
    let lastReport = 0;
    const re = /\bn:\s*(\d+)\s+pts:\s*(\S+)\s+pts_time:\s*(\S+)/;
    p.stdout.on("data", (chunk) => {
      let off = 0;
      while (off < chunk.length) {
        const take = Math.min(frameSize - fill, chunk.length - off);
        chunk.copy(buf, fill, off, off + take);
        fill += take;
        off += take;
        if (fill === frameSize) {
          analyzer.push(buf);
          buf = Buffer.allocUnsafe(frameSize);
          fill = 0;
          const c = analyzer.count;
          if (expected && c - lastReport >= 15) {
            lastReport = c;
            onProgress(Math.min(1, c / expected));
          }
        }
      }
    });
    const onLine = (line) => {
      const m = re.exec(line);
      if (m) {
        const t = Number(m[3]);
        pts[Number(m[1])] = Number.isFinite(t) ? t : NaN;
      } else if (line.trim() && !/showinfo/.test(line)) {
        errLines.push(line);
        if (errLines.length > 30) errLines.shift();
      }
    };
    p.stderr.on("data", (d) => {
      lineBuf += d.toString("utf8");
      let i;
      while ((i = lineBuf.indexOf("\n")) >= 0) {
        onLine(lineBuf.slice(0, i).replace(/\r$/, ""));
        lineBuf = lineBuf.slice(i + 1);
      }
    });
    p.on("error", (e) => reject(new Error(`ffmpeg could not start (${e.code || e.message}). Is it installed and on PATH?`)));
    p.on("close", (code) => {
      if (lineBuf) onLine(lineBuf);
      if (code !== 0) {
        const err = new Error(`ffmpeg decode failed (code ${code}): ${errLines.slice(-4).join(" | ")}`);
        err.stderr = errLines.join("\n");
        reject(err);
        return;
      }
      resolve(pts);
    });
  });
}

// ---------------------------------------------------------------------------------------------
// Frame extraction (full quality + thumbs) at exact frame indices: one decode pass per chunk,
// `select` on the decoded frame number n (the same numbering as the analysis pass, so VFR and
// duplicated frames are exact), image2 output renamed in order.
// ---------------------------------------------------------------------------------------------
function compressRanges(sorted) {
  const out = [];
  for (const n of sorted) {
    const last = out[out.length - 1];
    if (last && n === last[1] + 1) last[1] = n;
    else out.push([n, n]);
  }
  return out;
}

async function extractFrames(videoPath, items, outDir, fpsMode, onProgress) {
  // items: [{ n, name }] sorted by n, unique n
  const framesDir = path.join(outDir, "frames");
  const thumbsDir = path.join(framesDir, "thumbs");
  await fsp.mkdir(thumbsDir, { recursive: true });
  // Chunk so one filter expression stays well under the Windows command-line limit.
  const chunks = [];
  let cur = [];
  for (const it of items) {
    cur.push(it);
    if (compressRanges(cur.map((x) => x.n)).length >= 220) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  let done = 0;
  for (let ci = 0; ci < chunks.length; ci++) {
    const chunk = chunks[ci];
    const ranges = compressRanges(chunk.map((x) => x.n));
    const expr = ranges.map(([a, b]) => (a === b ? `eq(n\\,${a})` : `between(n\\,${a}\\,${b})`)).join("+");
    const tmpFull = path.join(framesDir, `_x${ci}_%06d.jpg`);
    const tmpThumb = path.join(thumbsDir, `_x${ci}_%06d.jpg`);
    // Full-range YUV for the JPEG encoder: recordings with an unknown colour range
    // (Roblox Studio's video_capture, for one) are refused by mjpeg otherwise.
    const fc =
      `[0:v]select=${expr},split=2[a][b];` +
      `[a]scale='min(${CFG.fullMaxWidth}\\,iw)':-2:flags=lanczos:out_range=full,format=yuvj420p[f];` +
      `[b]scale=${CFG.thumbWidth}:-2:flags=lanczos:out_range=full,format=yuvj420p[t]`;
    const args = [
      "-hide_banner",
      "-nostdin",
      "-loglevel",
      "error",
      "-y",
      "-i",
      videoPath,
      "-filter_complex",
      fc,
      "-map",
      "[f]",
      ...fpsMode,
      "-q:v",
      String(CFG.jpegQ),
      tmpFull,
      "-map",
      "[t]",
      ...fpsMode,
      "-q:v",
      "4",
      tmpThumb,
    ];
    await runCapture(FFMPEG, args);
    for (let k = 0; k < chunk.length; k++) {
      const num = String(k + 1).padStart(6, "0");
      const srcF = path.join(framesDir, `_x${ci}_${num}.jpg`);
      const srcT = path.join(thumbsDir, `_x${ci}_${num}.jpg`);
      const it = chunk[k];
      if (fs.existsSync(srcF)) await fsp.rename(srcF, path.join(framesDir, it.name));
      else it.missing = true;
      if (fs.existsSync(srcT)) await fsp.rename(srcT, path.join(thumbsDir, it.name));
    }
    done += chunk.length;
    onProgress(done / items.length);
  }
}

// ---------------------------------------------------------------------------------------------
// Analysis on the measured series
// ---------------------------------------------------------------------------------------------
function stepToGrid(gridN, step, times, values) {
  // value at grid time t = value of the last unique frame at or before t
  const out = new Float64Array(gridN);
  let k = 0;
  for (let i = 0; i < gridN; i++) {
    const t = i * step;
    while (k + 1 < times.length && times[k + 1] <= t) k++;
    out[i] = values[k];
  }
  return out;
}

function gaussSmooth(arr, sigmaSteps) {
  if (sigmaSteps < 0.5) return Float64Array.from(arr);
  const rad = Math.ceil(sigmaSteps * 3);
  const ker = [];
  for (let i = -rad; i <= rad; i++) ker.push(Math.exp(-(i * i) / (2 * sigmaSteps * sigmaSteps)));
  const n = arr.length;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    let ws = 0;
    for (let j = -rad; j <= rad; j++) {
      const x = i + j;
      if (x < 0 || x >= n) continue;
      const w = ker[j + rad];
      s += arr[x] * w;
      ws += w;
    }
    out[i] = ws ? s / ws : 0;
  }
  return out;
}

/** Non-maximum suppression: strongest first, drop anything within radiusMs of a kept one. */
function nms(cands, radiusMs) {
  const sorted = cands.slice().sort((a, b) => b.score - a.score);
  const kept = [];
  for (const c of sorted) if (!kept.some((k) => Math.abs(k.t - c.t) < radiusMs)) kept.push(c);
  return kept.sort((a, b) => a.t - b.t);
}

function detectEvents(U) {
  // U: unique-frame arrays { n, t, luma, white, diff, mass, sig, layout }
  const C = CFG;
  const K = U.t.length;
  if (K < 3) return { events: [], scores: { flash: new Array(K).fill(0), dmass: new Array(K).fill(0) }, thresholds: {} };

  // --- F flash
  const flash = new Array(K).fill(0);
  for (let k = 1; k < K; k++) {
    let minL = U.luma[k - 1];
    let minW = U.white[k - 1];
    for (let j = k - 1; j >= 0 && U.t[k] - U.t[j] <= C.flashLookback; j--) {
      if (U.luma[j] < minL) minL = U.luma[j];
      if (U.white[j] < minW) minW = U.white[j];
    }
    flash[k] = Math.max(0, U.luma[k] - minL, 0.8 * (U.white[k] - minW));
  }
  const thrF = clamp(median(flash) + C.flashK * mad(flash), C.flashMin, C.flashMax);
  const flashRel = new Array(K).fill(0);
  for (let k = 1; k < K; k++) {
    let minL = U.luma[k - 1];
    for (let j = k - 1; j >= 0 && U.t[k] - U.t[j] <= C.flashLookback; j--) if (U.luma[j] < minL) minL = U.luma[j];
    flashRel[k] = flash[k] >= C.flashRelMinRise ? flash[k] / (minL + 0.1) : 0;
  }
  const isFlash = (k) => flash[k] >= thrF || flashRel[k] >= C.flashRel;
  // dark flashes: sudden darkening that recovers quickly (impact frames)
  const thrDark = Math.max(C.darkMin, C.darkFactor * thrF);
  const darkDrop = new Array(K).fill(0);
  for (let k = 1; k < K; k++) {
    let maxL = U.luma[k - 1];
    for (let j = k - 1; j >= 0 && U.t[k] - U.t[j] <= C.flashLookback; j--) if (U.luma[j] > maxL) maxL = U.luma[j];
    const drop = maxL - U.luma[k];
    if (drop < thrDark || maxL < C.darkBase) continue;
    let rec = -Infinity;
    for (let j = k + 1; j < K && U.t[j] - U.t[k] <= C.darkRecoverMs; j++) if (U.luma[j] > rec) rec = U.luma[j];
    if (rec - U.luma[k] >= C.darkRecoverFrac * drop) darkDrop[k] = drop;
  }
  const fC = [];
  for (let k = 1; k < K; k++) {
    if (isFlash(k)) {
      if (k + 1 < K && isFlash(k + 1) && flash[k + 1] > flash[k]) continue; // keep the brightest frame of the rise
      fC.push({ t: U.t[k], k, score: Math.max(flash[k] / C.flashRef, flashRel[k] / 1.2), size: flash[k], kind: "bright" });
    } else if (darkDrop[k] > 0) {
      if (k + 1 < K && darkDrop[k + 1] > darkDrop[k]) continue; // keep the darkest frame of the dip
      fC.push({ t: U.t[k], k, score: darkDrop[k] / C.flashRef, size: darkDrop[k], kind: "dark" });
    }
  }
  // Close flashes survive together only when the brightness dips (or, for dark ones, recovers)
  // between them by half the smaller one: two separate pops, not one long flash.
  const separated = (a, b) => {
    if (a.kind !== b.kind) return true;
    const lo = Math.min(a.k, b.k);
    const hi = Math.max(a.k, b.k);
    if (hi - lo <= 1) return false;
    const need = 0.5 * Math.min(a.size, b.size);
    let ext = a.kind === "bright" ? Infinity : -Infinity;
    for (let j = lo + 1; j < hi; j++) ext = a.kind === "bright" ? Math.min(ext, U.luma[j]) : Math.max(ext, U.luma[j]);
    return a.kind === "bright"
      ? ext <= Math.min(U.luma[a.k], U.luma[b.k]) - need
      : ext >= Math.max(U.luma[a.k], U.luma[b.k]) + need;
  };
  const fKept = [];
  for (const c of fC.slice().sort((a, b) => b.score - a.score)) {
    if (fKept.some((k) => Math.abs(k.t - c.t) < C.flashNms && !separated(k, c))) continue;
    fKept.push(c);
  }
  const F = fKept
    .sort((a, b) => a.t - b.t)
    .map((c) => {
      const e = { t: c.t, k: c.k, type: "F", strength: r3(clamp(c.score, 0.05, 1)) };
      if (c.kind === "dark") e.dir = "dark";
      return e;
    });

  // --- S cut / jump (on the coarse layout signature)
  const D = U.diff;
  const Dr = D.slice(1);
  const L = U.layout; // layout difference to the previous unique frame
  const Lr = L.slice(1);
  const thrS = clamp(median(Lr) + C.cutK * mad(Lr), C.cutMin, C.cutMax);
  const sC = [];
  for (let k = 1; k < K; k++) {
    if (L[k] < thrS) continue;
    const nb = [];
    for (let j = k - 3; j <= k + 3; j++) if (j !== k && j >= 1 && j < K) nb.push(L[j]);
    if (nb.length && L[k] < C.cutSpike * Math.max(median(nb), 0.005)) continue;
    const after = [];
    for (let j = k + 1; j < K && U.t[j] - U.t[k] <= 100; j++) after.push(sigDist(U.sig[k - 1], U.sig[j]));
    if (after.length && median(after) < C.cutPersist * L[k]) continue;
    // the end of a short flash / impact frame returns to the shot from just before it: not a cut
    let back = false;
    for (let j = k - 2; j >= 0 && U.t[k] - U.t[j] <= 150 && !back; j--) back = sigDist(U.sig[j], U.sig[k]) < 0.35 * L[k];
    if (back) continue;
    sC.push({ t: U.t[k], k, score: L[k] });
  }
  const S = nms(sC, C.cutNms).map((c) => ({ t: c.t, k: c.k, type: "S", strength: r3(clamp(c.score / C.cutRef, 0.05, 1)) }));

  // --- T size
  const dmass = new Array(K).fill(0);
  for (let k = 1; k < K; k++) {
    let j = k - 1;
    while (j > 0 && U.t[k] - U.t[j] < C.sizeLookback) j--;
    dmass[k] = U.mass[k] - U.mass[j];
  }
  const adm = dmass.map(Math.abs);
  const thrT = clamp(median(adm) + C.sizeK * mad(adm), C.sizeMin, C.sizeMax);
  const tC = [];
  for (let k = 1; k < K; k++) {
    if (adm[k] < thrT) continue;
    if (k + 1 < K && adm[k + 1] > adm[k] && Math.sign(dmass[k + 1]) === Math.sign(dmass[k])) continue;
    tC.push({ t: U.t[k], k, score: adm[k], dir: dmass[k] > 0 ? "grow" : "shrink" });
  }
  const T = nms(tC, C.sizeNms).map((c) => ({
    t: c.t,
    k: c.k,
    type: "T",
    strength: r3(clamp(c.score / C.sizeRef, 0.05, 1)),
    dir: c.dir,
  }));

  // --- G hit
  const thrD = Math.max(C.hitMin, quantile(Dr, C.hitQuantile));
  const d99 = Math.max(quantile(Dr, 0.99), 0.05);
  const gC = [];
  for (let k = 1; k < K; k++) {
    if (D[k] < thrD) continue;
    if (D[k] < C.hitOnset * Math.max(D[k - 1], 0.005)) continue;
    const t = U.t[k];
    let partner = null;
    for (const f of F) if (f.t >= t - 20 && f.t - t <= C.hitFlashGap && (!partner || f.strength > partner.strength)) partner = f;
    for (const s of T)
      if (s.dir === "grow" && Math.abs(s.t - t) <= C.hitSizeGap && (!partner || s.strength > partner.strength)) partner = s;
    if (!partner) continue;
    gC.push({ t, k, score: 0.5 * clamp(D[k] / d99) + 0.5 * partner.strength });
  }
  const G = nms(gC, C.hitNms).map((c) => ({ t: c.t, k: c.k, type: "G", strength: r3(clamp(c.score, 0.05, 1)) }));

  const events = [...G, ...F, ...S, ...T];
  events.sort((a, b) => a.t - b.t || "GFST".indexOf(a.type) - "GFST".indexOf(b.type));
  return {
    events,
    scores: { flash, dmass },
    thresholds: { flash: r4(thrF), darkFlash: r4(thrDark), cut: r4(thrS), size: r4(thrT), hitDiff: r4(thrD) },
  };
}

function pickWindows(gridN, step, act, events, durMs) {
  const C = CFG;
  const thr = Math.max(C.windowMinThr, quantile(act, C.windowQuantile));
  const peaks = [];
  for (let i = 1; i < gridN - 1; i++) {
    if (act[i] >= thr && act[i] >= act[i - 1] && act[i] >= act[i + 1]) peaks.push({ t: i * step, i, score: act[i] });
  }
  const pk = nms(peaks, C.windowPeakNms).sort((a, b) => b.score - a.score);
  const wins = [];
  const maxSteps = Math.round(C.windowMaxMs / step);
  const minSteps = Math.round(C.windowMinMs / step);
  const taken = (i) => wins.some((w) => i >= w.a && i <= w.b);
  for (const p of pk) {
    if (wins.length >= C.windowMax * 2) break;
    if (taken(p.i)) continue;
    const lvl = Math.max(thr, 0.5 * p.score);
    let a = p.i;
    let b = p.i;
    while (b - a < maxSteps) {
      const canL = a - 1 >= 0 && act[a - 1] > lvl && !taken(a - 1);
      const canR = b + 1 < gridN && act[b + 1] > lvl && !taken(b + 1);
      if (!canL && !canR) break;
      if (canL && (!canR || act[a - 1] >= act[b + 1])) a--;
      else b++;
    }
    while (b - a < minSteps) {
      const canL = a - 1 >= 0 && !taken(a - 1);
      const canR = b + 1 < gridN && !taken(b + 1);
      if (!canL && !canR) break;
      if (canL && (!canR || act[a - 1] >= act[b + 1])) a--;
      else b++;
    }
    wins.push({ a, b, peak: p.score });
  }
  wins.sort((x, y) => x.a - y.a);
  const merged = [];
  for (const w of wins) {
    const last = merged[merged.length - 1];
    if (last && (w.a - last.b) * step < C.windowMergeGap && (w.b - last.a) * step <= C.windowMaxMs) {
      last.b = Math.max(last.b, w.b);
      last.peak = Math.max(last.peak, w.peak);
    } else merged.push({ ...w });
  }
  const weight = { G: 1.5, F: 1, S: 0.5, T: 0.75 };
  for (const w of merged) {
    let integ = 0;
    for (let i = w.a; i <= w.b; i++) integ += act[i] * step;
    let ev = 0;
    for (const e of events) if (e.t >= w.a * step && e.t <= w.b * step) ev += weight[e.type] * e.strength;
    w.start = w.a * step;
    w.end = Math.min(durMs, w.b * step);
    w.score = integ / 1000 + 0.5 * ev;
  }
  const top = merged.sort((x, y) => y.score - x.score).slice(0, C.windowMax);
  top.forEach((w, i) => (w.rank = i + 1));
  return { windows: top.sort((x, y) => x.start - y.start), threshold: thr };
}

/** Impact anchors: G events (else strong F, else strong S/T), scored with the events around them. */
function pickImpacts(events, durMs, frameMs) {
  const C = CFG;
  let anchors = events.filter((e) => e.type === "G");
  if (!anchors.length) anchors = events.filter((e) => e.type === "F" && e.strength >= 0.4);
  if (!anchors.length) anchors = events.filter((e) => (e.type === "S" || e.type === "T") && e.strength >= 0.6);
  const w = { G: 1, F: 0.8, S: 0.4, T: 0.5 };
  const cands = anchors.map((a) => {
    let score = a.strength;
    for (const e of events) if (e !== a && Math.abs(e.t - a.t) <= 150) score += 0.5 * w[e.type] * e.strength;
    return { t: a.t, score, anchor: a };
  });
  let kept = nms(cands, C.impactNms);
  const best = kept.reduce((m, c) => Math.max(m, c.score), 0);
  kept = kept
    .filter((c) => c.score >= C.impactRel * best)
    .sort((a, b) => b.score - a.score)
    .slice(0, C.impactMax)
    .sort((a, b) => a.t - b.t);
  const out = kept.map((c) => {
    const start = Math.max(0, c.t - frameMs);
    let end = c.t + C.impactAfter;
    // stretch over events that follow closely (the rest of the same beat)
    for (const e of events) if (e.t > c.t && e.t <= end + 150 && e.t - start <= C.impactMaxMs) end = Math.max(end, e.t + 100);
    return { start, end: Math.min(durMs, end, start + C.impactMaxMs), anchor: c.anchor, score: c.score };
  });
  for (let i = 0; i + 1 < out.length; i++) if (out[i].end > out[i + 1].start) out[i].end = out[i + 1].start;
  return out;
}

function buildPhases({ step, energy, events, durMs, frameMs }) {
  const C = CFG;
  const n = energy.length;
  const base = quantile(energy, 0.1);
  const peak = Math.max(quantile(energy, 0.98), base + 1e-6);
  const lo = base + 0.2 * (peak - base);
  let on = 0;
  while (on < n && energy[on] <= lo) on++;
  let off = n - 1;
  while (off > 0 && energy[off] <= lo) off--;
  let tOn = on < n ? on * step : 0;
  let tOff = off > 0 ? Math.min(durMs, (off + 1) * step) : durMs;
  if (tOff <= tOn) {
    tOn = 0;
    tOff = durMs;
  }
  const impacts = pickImpacts(events, durMs, frameMs);
  if (!impacts.length && quantile(energy, 0.98) < 0.05) {
    return { phases: [{ name: "idle", start: 0, end: durMs }], tOn: 0, tOff: durMs, impacts }; // nothing happens
  }
  if (impacts.length) {
    tOn = Math.min(tOn, impacts[0].start);
    tOff = Math.max(tOff, impacts[impacts.length - 1].end);
  }
  const idx = (t) => clamp(Math.round(t / step), 0, n - 1);
  const meanE = (a, b) => {
    let s = 0;
    let c = 0;
    for (let i = idx(a); i <= idx(b); i++) {
      s += energy[i];
      c++;
    }
    return c ? s / c : 0;
  };
  const mid = base + 0.5 * (peak - base);
  const phases = [];
  const push = (name, start, end) => {
    if (end - start > 0) phases.push({ name, start, end });
  };
  if (tOn > 0) push("idle", 0, tOn);
  if (!impacts.length) {
    // No clear hit: build-up to the energy peak, sustain while high, then dissipate.
    let pi = idx(tOn);
    for (let i = idx(tOn); i <= idx(tOff); i++) if (energy[i] > energy[pi]) pi = i;
    const tPeak = pi * step;
    push(meanE(tOn, tPeak) > mid ? "sustain" : "build-up", tOn, tPeak);
    let tSplit = tPeak;
    for (let i = pi; i <= idx(tOff); i++) if (energy[i] >= base + 0.5 * (energy[pi] - base)) tSplit = i * step;
    push("sustain", tPeak, tSplit);
    push("dissipate", tSplit, tOff);
  } else {
    if (impacts[0].start > tOn) {
      const a = tOn;
      const b = impacts[0].start;
      const rising = meanE((a + b) / 2, b) > meanE(a, (a + b) / 2) + 0.05 * (peak - base);
      push(rising ? "build-up" : "anticipation", a, b);
    }
    impacts.forEach((im, i) => {
      push(impacts.length > 1 ? `impact ${i + 1}` : "impact", im.start, im.end);
      const next = impacts[i + 1];
      if (next && next.start > im.end) {
        const a = im.end;
        const b = next.start;
        if (meanE(a, b) >= mid) push("sustain", a, b);
        else if (meanE((a + b) / 2, b) > meanE(a, (a + b) / 2) + 0.05 * (peak - base)) push("build-up", a, b);
        else push("lull", a, b);
      }
    });
    const last = impacts[impacts.length - 1];
    if (tOff > last.end) {
      let localMax = 0;
      for (let i = idx(last.end); i <= idx(tOff); i++) localMax = Math.max(localMax, energy[i]);
      const half = base + 0.5 * (localMax - base);
      let tSplit = last.end;
      for (let i = idx(last.end); i <= idx(tOff); i++) if (energy[i] >= half) tSplit = i * step;
      if (meanE(last.end, tSplit) < mid * 0.8) tSplit = last.end;
      push("sustain", last.end, tSplit);
      push("dissipate", tSplit, tOff);
    }
  }
  if (tOff < durMs) push("aftermath", tOff, durMs);

  // Fold slivers into the previous phase (or the next one at the start); never swallow an impact.
  const out = [];
  for (const p of phases) {
    const prev = out[out.length - 1];
    if (p.end - p.start < C.minPhaseMs && prev && !p.name.startsWith("impact")) prev.end = p.end;
    else out.push({ ...p });
  }
  if (out.length > 1 && out[0].end - out[0].start < C.minPhaseMs && !out[0].name.startsWith("impact")) {
    out[1].start = out[0].start;
    out.shift();
  }
  const final = [];
  for (const p of out) {
    const prev = final[final.length - 1];
    if (prev && prev.name === p.name && !p.name.startsWith("impact")) prev.end = p.end;
    else final.push(p);
  }
  return { phases: final, tOn, tOff, impacts };
}

// ---------------------------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------------------------
function seqStr(kind, values) {
  const n = values.length;
  const kps = values.map((v, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    return kind === "Number"
      ? `NumberSequenceKeypoint.new(${r3(t)}, ${r3(v)})`
      : `ColorSequenceKeypoint.new(${r3(t)}, Color3.fromHex("${v}"))`;
  });
  return `${kind}Sequence.new({ ${kps.join(", ")} })`;
}

function pickColours(bd) {
  const pal = bd.palette.length ? bd.palette : [{ hex: "#FFFFFF", share: 1 }];
  const hot = pal.slice().sort((a, b) => luminance(b.hex) - luminance(a.hex))[0].hex;
  const dom = bd.video.dominantHue;
  let main = null;
  let bestD = 999;
  for (const p of pal) {
    const [r, g, b] = hexRgb(p.hex);
    const hsv = rgbToHsv(r, g, b);
    if (hsv.s < 0.3) continue;
    const d = circDist(hsv.h, dom);
    if (d < bestD) {
      bestD = d;
      main = p.hex;
    }
  }
  return { hot, main: main || pal[0].hex, dark: bd.dark };
}

function buildNotes(bd, extra) {
  const v = bd.video;
  const L = [];
  const t0 = extra.tOn;
  const rel = (t) => {
    const d = Math.round(t - t0);
    return `${d >= 0 ? "+" : ""}${d}`;
  };
  L.push(`# Breakdown: ${v.name}`);
  L.push("");
  L.push(
    `${v.duration.toFixed(2)} s · ${v.width}x${v.height} · ${r3(v.fps)} fps ${v.vfr ? "VFR" : "CFR"} · ${v.frames} frames, ` +
      `${v.uniqueFrames} unique (≈ ${v.realFps.toFixed(1)} real fps${v.renderFps ? `, ≈ ${Math.round(v.renderFps)} fps during the action` : ""}) · ` +
      `dominant hue ${v.dominantHue}° (${hueName(v.dominantHue)})`
  );
  L.push("");
  L.push(
    `Files: \`sheet.png\` (overview), \`breakdown.json\` (all numbers), \`frames/\` (full-size frames), ` +
      `${bd.windows.map((w) => `\`${w.strip}\``).join(", ") || "no windows"} (every unique frame of each window).`
  );
  L.push(`Times are ms from the first frame. "rel" = ms after the first activity at ${Math.round(t0)} ms: use rel as your effect's own timeline.`);
  L.push("");
  L.push("## How to read");
  L.push("- **luma** (grey): mean brightness 0..1. **white** (yellow): share of near-white pixels (flashes, white cores, pale washes).");
  L.push(
    `- **hue** (drawn in its own colour): share of pixels within ±${CFG.hueBand}° of the dominant hue ${v.dominantHue}°. ` +
      "**diff** (red): mean change from the previous unique frame (motion, flashes, cuts). **mass** (shaded): share of bright/glowing pixels = on-screen size of the effect."
  );
  L.push(
    "- Events: **G** hit (sudden change + flash or growth: the contact frame), **F** flash (brightness spike, marked on its brightest frame; " +
      "`dark` = an impact frame that goes dark/inverted for 1–3 frames, underlined on the sheet), " +
      "**S** cut/jump (layout changes at once: camera cut, teleport, impact-frame swap), **T** size jump (bright mass grows/shrinks fast)."
  );
  L.push("- Windows: short spans of intense action, saved at native fps (every unique frame). `×N` = the frame stays on screen for N recorded frames (game slower than the recorder, or a hold).");
  L.push("");
  L.push("## Palette");
  L.push("| # | hex | share | name |");
  L.push("|---|---|---|---|");
  bd.palette.forEach((p, i) => L.push(`| ${i + 1} | \`${p.hex}\` | ${pct(p.share)} | ${colourName(p.hex)} |`));
  L.push(`| dark | \`${bd.dark}\` | | ${colourName(bd.dark)} |`);
  L.push("");
  L.push("## Phases");
  L.push("| phase | ms | rel ms | length | frame | summary |");
  L.push("|---|---|---|---|---|---|");
  for (const p of bd.phases) {
    L.push(`| ${p.name} | ${p.start}–${p.end} | ${rel(p.start)} … ${rel(p.end)} | ${p.end - p.start} ms | \`${p.frame}\` | ${p.summary} |`);
  }
  L.push("");
  L.push(`## Events (${bd.events.length})`);
  if (!bd.events.length) L.push("None above the thresholds.");
  else {
    L.push("| t ms | rel | type | strength | note |");
    L.push("|---|---|---|---|---|");
    const label = { G: "hit", F: "flash", S: "cut/jump", T: "size" };
    const note = (e) => (e.dir === "dark" ? "dark impact frame" : e.dir || "");
    for (const e of bd.events) L.push(`| ${e.t} | ${rel(e.t)} | ${e.type} ${label[e.type]} | ${e.strength.toFixed(2)} | ${note(e)} |`);
  }
  L.push("");
  const th = bd.thresholds || {};
  L.push(
    `Thresholds used (adaptive, see CFG in electron/breakdown/analyze.cjs): flash rise ${th.flash}, dark-flash drop ${th.darkFlash}, ` +
      `cut layout diff ${th.cut}, size change ${th.size}, hit diff ${th.hitDiff}.`
  );
  L.push("");
  L.push("## Native windows");
  if (!bd.windows.length) L.push("No span of intense action stood out.");
  else {
    L.push("| window | rank | ms | rel ms | frames | unique | strip | on sheet |");
    L.push("|---|---|---|---|---|---|---|---|");
    for (const w of bd.windows) {
      L.push(`| ${w.index} | ${w.rank} | ${w.start}–${w.end} | ${rel(w.start)} … ${rel(w.end)} | ${w.frames} | ${w.unique} | \`${w.strip}\` | ${w.shown ? "yes" : "no"} |`);
    }
  }
  if (bd.washes && bd.washes.length) {
    L.push("");
    L.push("## Full-screen washes");
    L.push("Spans where most of the screen is near-white or the dominant colour (impact frames / screen flashes / colour fills, not particles):");
    for (const w of bd.washes) {
      L.push(`- ${w.start}–${w.end} ms (rel ${rel(w.start)}, ${w.end - w.start} ms): ${w.kind}, colour \`${w.hex}\` (${colourName(w.hex)})`);
    }
  }
  L.push("");
  L.push("## Recreate it (Roblox checklist)");
  L.push("");
  L.push(...recipe(bd, extra));
  L.push("");
  return L.join("\n");
}

function recipe(bd, extra) {
  const L = [];
  const t0 = extra.tOn;
  const { hot, main, dark } = pickColours(bd);
  const dom = bd.video.dominantHue;
  const colourSeq = seqStr("Color", [hot, main, dark]);
  L.push(`Colours: hot core \`${hot}\`, body \`${main}\` (${hueName(dom)} ${dom}°), dark ink \`${dark}\`. Default ColorSequence: \`${colourSeq}\`.`);
  L.push("Glowing layers: `LightEmission = 1`, `LightInfluence = 0`, `Brightness` 2–5 on ParticleEmitters/Beams; Neon or SpecialMesh + white/greyscale texture tinted by Color.");
  L.push(`Timeline origin: the first activity at ${Math.round(t0)} ms of the video = t 0 of your effect. Drive it from one schedule (task.delay / a Heartbeat timeline) with these rel times.`);
  L.push("");
  const fmt = (t) => `${Math.round(t - t0)} ms`;
  // Whole-video building blocks
  const cuts = bd.events.filter((e) => e.type === "S");
  const darkF = bd.events.filter((e) => e.type === "F" && e.dir === "dark");
  const washes = bd.washes || [];
  const global = [];
  if (cuts.length >= 3) {
    global.push(
      `Cinematic: ${cuts.length} camera cuts (S at ${cuts.map((e) => fmt(e.t)).join(", ")}). Script the camera (Camera.CameraType = Scriptable, one CFrame/FieldOfView per shot, snap on the cut frame) and build each shot's layers separately; most cuts hide under a flash or an impact frame.`
    );
  }
  if (darkF.length) {
    global.push(
      `${darkF.length} dark impact frame(s) (F dark at ${darkF.map((e) => fmt(e.t)).join(", ")}): 1–3 frames of black ink spikes / inverted colours. In Roblox: a full-screen ScreenGui ImageLabel with an ink-spike texture, or ColorCorrectionEffect (Contrast +1, Saturation -1, Brightness -0.3) toggled for 1–3 frames, then a white flash.`
    );
  }
  if (washes.length) {
    const total = washes.reduce((s, w) => s + (w.end - w.start), 0);
    global.push(
      `${washes.length} full-screen washes (${total} ms in total, see the list above): screen-space, not particles. A ScreenGui Frame (BackgroundColor3 = wash colour, Transparency tweened) or ColorCorrectionEffect TintColor + Brightness, cut on the listed ms.`
    );
  }
  if (global.length) {
    L.push("### Global");
    for (const g of global) L.push(`- [ ] ${g}`);
    L.push("");
  }
  bd.phases.forEach((p, i) => {
    const d = p.end - p.start;
    const st = p.stats;
    const evs = bd.events.filter((e) => e.t >= p.start && e.t < p.end);
    L.push(`### ${i + 1}. ${p.name}: rel ${fmt(p.start)} → ${fmt(p.end)} (${d} ms) · see \`${p.frame}\``);
    const tSeq = seqStr("Number", st.massCurve.map((m) => clamp(1 - 0.9 * m, 0, 1)));
    const sSeq = seqStr("Number", st.massCurve.map((m) => 0.2 + 0.8 * Math.sqrt(m)));
    const items = [];
    const kind = p.name.replace(/ \d+$/, "");
    if (kind === "idle") {
      items.push("Nothing to build: the character is idle / the camera settles. Use it to place the caster and the effect origin.");
    } else if (kind === "anticipation" || kind === "build-up") {
      items.push(
        `Charge: converging motes (ParticleEmitter, Rate ramps 0 → 40/s over ${d} ms, Lifetime ${(d / 1000).toFixed(2)}–${((d / 1000) * 1.3).toFixed(2)} s, ` +
          `negative Speed or Acceleration towards the centre), colour \`${main}\` → \`${hot}\`.`
      );
      items.push(`Core glow: Neon ball / SpecialMesh sphere scaling with the bright-mass curve (normalised ${st.massCurve.map((x) => x.toFixed(2)).join(" → ")}): Size ≈ \`${sSeq}\`.`);
      items.push(`PointLight on the core: Brightness 0 → ${(1 + 4 * st.lumaMax).toFixed(1)}, Range 8 → 16 over ${d} ms, colour \`${main}\`.`);
      if (st.massTrend === "grows") items.push("The glow area grows through this phase: expand a ring or sphere mesh (SpecialMesh Scale) rather than only adding particles.");
    } else if (kind === "impact") {
      const g = evs.find((e) => e.type === "G") || evs.find((e) => e.type === "F") || evs[0];
      const tc = g ? g.t : p.start;
      items.push(
        `Contact at rel ${fmt(tc)}: flash card (ParticleEmitter:Emit(1), Lifetime 0.05–0.08 s = 1–2 frames, ` +
          `Size ${st.massMax > 0.5 ? "screen-filling 40–60" : "8–14"} studs, colour \`${hot}\`, LightEmission 1).`
      );
      items.push(`Shockwave: ring/crescent mesh (SpecialMesh ring or ground_ring, or a flipbook card) Scale 0.2 → ${st.massMax > 0.5 ? "6" : "3"} over 150–250 ms, Transparency 0 → 1 (ease out), colour \`${main}\`.`);
      items.push(`Spark burst: Emit(25–40) streak sparks, Speed 40–80, Drag 6–10, Lifetime 0.2–0.4 s, Orientation VelocityParallel, ColorSequence as above.`);
      items.push(`PointLight pulse: Brightness 8 → 0 over ${Math.min(d, 250)} ms, Range 20.`);
      const strong = g && g.strength > 0.6;
      items.push(
        `Camera shake ${strong ? "strong" : "medium"} (intensity ${g ? (0.3 + g.strength * 0.7).toFixed(2) : "0.3"}, ${Math.min(300, d + 100)} ms)` +
          `${evs.some((e) => e.type === "G") ? "; hit-stop 0.05–0.08 s on the attacker's AnimationTrack at contact" : ""}.`
      );
      const cuts = evs.filter((e) => e.type === "S");
      if (cuts.length) items.push(`Cut/jump at ${cuts.map((e) => `rel ${fmt(e.t)}`).join(", ")}: snap the Camera CFrame (or teleport the root) on that frame; hide the seam under the flash.`);
      if (st.washShare >= 0.3) {
        items.push(`Full-screen wash on ${pct(st.washShare)} of the frames (${st.washKind}): ScreenGui Frame (or ColorCorrectionEffect TintColor/Brightness) in \`${st.washHex}\`, held, then faded over 1–3 frames.`);
      }
      items.push(`Transparency over the phase (from the bright-mass curve): \`${tSeq}\`.`);
    } else if (kind === "sustain") {
      items.push(`Looping layers for ${d} ms: aura/body emitters Enabled (Rate 20–60/s, Lifetime 0.3–0.6 s, Size \`${sSeq}\`), disabled at rel ${fmt(p.end)}.`);
      items.push(`Streaks / slashes: Beam or Trail between Attachments (tapered Width0/Width1, TextureSpeed 1–3, FaceCamera), colour \`${main}\` with a \`${hot}\` core.`);
      items.push("Rotating crescents / rings: MeshPart or SpecialMesh with a flipbook or scrolling texture, spun each Heartbeat.");
      if (st.washShare >= 0.3) {
        items.push(`Screen washed in ${pct(st.washShare)} of the frames (${st.washKind}): ColorCorrectionEffect TintColor \`${st.washHex}\` / Brightness +0.2…+0.5, or a ScreenGui overlay, for the phase.`);
      }
      const cuts = evs.filter((e) => e.type === "S");
      if (cuts.length) items.push(`Camera cuts at ${cuts.map((e) => `rel ${fmt(e.t)}`).join(", ")}: cinematic shots (Camera CameraType Scriptable, CFrame snaps).`);
      const beats = evs.filter((e) => e.type !== "S");
      if (beats.length) items.push(`Beats inside: ${beats.map((e) => `${e.type}@${fmt(e.t)}`).join(", ")}: a small Emit burst + light flicker on each.`);
    } else if (kind === "lull") {
      items.push(`Short breath between beats (${d} ms): let the previous layers fade (Transparency → 1), keep a few lingering motes.`);
    } else if (kind === "dissipate") {
      items.push(`Fade everything out over ${d} ms; Transparency following the bright mass: \`${tSeq}\`.`);
      items.push(
        `Smoke / embers: Emit(10–20) puffs in \`${dark}\` with lighter tops, Lifetime ${(d / 1000).toFixed(2)}–${((d / 1000) * 1.5).toFixed(2)} s, ` +
          `RotSpeed ±60, Drag 2–4; disable the looping emitters at rel ${fmt(p.start)}.`
      );
      items.push(`PointLight Brightness → 0 over ${d} ms.`);
      const beats = evs.filter((e) => e.type === "G" || e.type === "F");
      if (beats.length) items.push(`Late beats still inside: ${beats.map((e) => `${e.type}@${fmt(e.t)}`).join(", ")}.`);
    } else if (kind === "aftermath") {
      items.push(`Residue for ${d} ms: ground decal / scorch (Decal Transparency 0.3 → 1), a few slow motes; clean up (Debris) after rel ${fmt(p.end)}.`);
    }
    items.push(`Numbers: ${p.summary}.`);
    for (const it of items) L.push(`- [ ] ${it}`);
    L.push("");
  });
  L.push("### Verify");
  L.push("- [ ] Record the recreation at the same camera distance and run the breakdown on it; compare F/G times (±1–2 frames), palette hexes, the bright-mass curve and the window strips side by side. Iterate until they match.");
  return L;
}

// ---------------------------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------------------------

/**
 * Analyse a video and write a breakdown folder.
 * @param {string} videoPath
 * @param {{ outDir: string, onProgress?: (p: {stage: string, pct: number}) => void, render?: boolean }} opts
 *   onProgress stages: probe, decode, analyse, extract, render, done; pct is overall 0..100.
 *   render = false skips sheet.png and the window strips (also skipped automatically outside Electron).
 * @returns {Promise<object>} the breakdown (the object written to breakdown.json)
 */
async function analyzeVideo(videoPath, { outDir, onProgress = () => {}, render = true } = {}) {
  if (!outDir) throw new Error("analyzeVideo: outDir is required");
  videoPath = path.resolve(videoPath);
  outDir = path.resolve(outDir);
  if (!fs.existsSync(videoPath)) throw new Error("Video not found: " + videoPath);
  const report = (stage, p) => {
    try {
      onProgress({ stage, pct: Math.round(clamp(p, 0, 100) * 10) / 10 });
    } catch {
      /* a broken listener must not stop the analysis */
    }
  };
  const started = Date.now();

  // ---- probe
  report("probe", 0);
  const info = await probeVideo(videoPath);
  await fsp.mkdir(outDir, { recursive: true });
  // Clear what a previous run left: only files this tool names (never a whole folder).
  const ours = /^(f\d{5,}_\d{6,}ms|_x\d+_\d{6,})\.jpg$/;
  for (const dir of [path.join(outDir, "frames"), path.join(outDir, "frames", "thumbs")]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of await fsp.readdir(dir)) if (ours.test(f)) await fsp.rm(path.join(dir, f), { force: true });
  }
  for (const f of await fsp.readdir(outDir)) {
    if (/^window-\d+\.jpg$/.test(f) || /^\..*\.render\.html$/.test(f)) await fsp.rm(path.join(outDir, f), { force: true });
  }
  report("probe", 2);

  // ---- decode
  const sw = CFG.analysisWidth;
  const sh = Math.max(2, Math.round((sw * info.height) / info.width / 2) * 2);
  const expected = info.nbFrames || Math.round(info.duration * info.fps) || 0;
  let fpsMode = ["-fps_mode", "passthrough"];
  let fa = new FrameAnalyzer(sw, sh);
  let ptsSec;
  report("decode", 3);
  const onDecode = (f) => report("decode", 3 + 55 * f);
  try {
    ptsSec = await decodeSmall(videoPath, sw, sh, expected, fa, onDecode, fpsMode);
  } catch (e) {
    if (!/fps_mode/.test(e.stderr || e.message)) throw e;
    fpsMode = ["-vsync", "passthrough"]; // ffmpeg older than 5.1
    fa = new FrameAnalyzer(sw, sh);
    ptsSec = await decodeSmall(videoPath, sw, sh, expected, fa, onDecode, fpsMode);
  }
  const N = fa.count;
  if (N < 1) throw new Error("No frames could be decoded from " + videoPath);
  report("decode", 58);

  // ---- analyse
  report("analyse", 60);
  // Timestamps: per-frame pts from showinfo (VFR safe), relative to the first frame; holes are
  // filled at the container rate and kept strictly increasing.
  const frameDur = 1000 / (info.fps || 30);
  const times = new Array(N);
  let first = NaN;
  for (let i = 0; i < N && !Number.isFinite(first); i++) if (Number.isFinite(ptsSec[i])) first = ptsSec[i];
  if (!Number.isFinite(first)) first = 0;
  for (let i = 0; i < N; i++) {
    const s = ptsSec[i];
    let t = Number.isFinite(s) ? (s - first) * 1000 : i > 0 ? times[i - 1] + frameDur : 0;
    if (i > 0 && t <= times[i - 1]) t = times[i - 1] + 0.001;
    times[i] = t;
  }
  const intervals = [];
  for (let i = 1; i < N; i++) intervals.push(times[i] - times[i - 1]);
  const medInt = intervals.length ? median(intervals) : frameDur;
  const durMs = Math.max(times[N - 1] + (medInt || frameDur), info.duration * 1000 || 0);
  const vfr =
    intervals.length > 2 &&
    (quantile(intervals, 0.95) - quantile(intervals, 0.05) > 0.25 * medInt || Math.abs(info.avgFps - info.fps) > 0.05 * info.fps);

  // Dominant hue: circularly smoothed global histogram, refined by a weighted circular mean around the peak.
  const B = CFG.hueBins;
  const gh = fa.globalHue;
  const sm = new Float64Array(B);
  for (let i = 0; i < B; i++) sm[i] = gh[(i - 2 + B) % B] + 2 * gh[(i - 1 + B) % B] + 3 * gh[i] + 2 * gh[(i + 1) % B] + gh[(i + 2) % B];
  let pk = 0;
  for (let i = 1; i < B; i++) if (sm[i] > sm[pk]) pk = i;
  let sx = 0;
  let sy = 0;
  for (let j = -3; j <= 3; j++) {
    const b = (pk + j + B) % B;
    const a = (((b + 0.5) * 360) / B) * (Math.PI / 180);
    sx += gh[b] * Math.cos(a);
    sy += gh[b] * Math.sin(a);
  }
  let domHue = Math.round(((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360);
  if (!Number.isFinite(domHue) || (sx === 0 && sy === 0)) domHue = 0;
  const bandBins = [];
  for (let b = 0; b < B; b++) if (circDist(((b + 0.5) * 360) / B, domHue) <= CFG.hueBand) bandBins.push(b);
  const hueShare = fa.hists.map((h) => {
    let s = 0;
    for (const b of bandBins) s += h[b];
    return s / fa.n;
  });

  // Unique frames and how many recorded frames each one covers (×N).
  const uIdx = [];
  for (let i = 0; i < N; i++) if (!fa.dup[i]) uIdx.push(i);
  const runLen = new Array(N).fill(1);
  const owner = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    owner[i] = fa.dup[i] ? owner[i - 1] : i;
    if (fa.dup[i]) runLen[owner[i]]++;
  }
  const U = {
    n: uIdx,
    t: uIdx.map((i) => times[i]),
    luma: uIdx.map((i) => fa.luma[i]),
    white: uIdx.map((i) => fa.white[i]),
    diff: uIdx.map((i) => fa.diff[i]),
    mass: uIdx.map((i) => fa.mass[i]),
    sig: uIdx.map((i) => fa.sigs[i]),
  };
  U.layout = U.sig.map((s, k) => (k ? sigDist(U.sig[k - 1], s) : 0));
  const uPos = new Map(uIdx.map((n, k) => [n, k]));
  const uniqueFrames = uIdx.length;
  const realFps = uniqueFrames / (durMs / 1000);

  const { events: rawEvents, scores, thresholds } = detectEvents(U);
  const events = rawEvents.map((e) => {
    const o = { t: Math.round(e.t), type: e.type, strength: e.strength };
    if (e.dir) o.dir = e.dir;
    o.n = U.n[e.k];
    return o;
  });

  // Activity per unique frame -> 10 ms grid.
  const Dn = Math.max(quantile(U.diff.slice(1), 0.95), 0.02);
  const Mn = Math.max(quantile(scores.dmass.map(Math.abs), 0.95), 0.05);
  const act = U.t.map((_, k) =>
    clamp(
      0.55 * clamp(U.diff[k] / Dn, 0, 1.5) + 0.25 * clamp(Math.abs(scores.dmass[k]) / Mn, 0, 1.5) + 0.2 * clamp(scores.flash[k] / 0.3, 0, 1.5),
      0,
      1.5
    )
  );
  const step = CFG.gridMs;
  const gridN = Math.max(2, Math.floor(durMs / step) + 1);
  const actGrid = gaussSmooth(stepToGrid(gridN, step, U.t, act), CFG.windowSigma / step);
  const { windows: rawWins } = pickWindows(gridN, step, actGrid, events, durMs);

  // Render fps during the action: median interval between unique frames inside windows.
  const movingInts = [];
  for (let k = 1; k < U.t.length; k++) {
    const t = U.t[k];
    if (rawWins.some((w) => t >= w.start && t <= w.end)) movingInts.push(U.t[k] - U.t[k - 1]);
  }
  const renderFps = movingInts.length > 4 ? 1000 / median(movingInts) : 0;

  // Energy for phases: smoothed activity + how much glow is on screen compared with the quiet parts.
  const massGrid = gaussSmooth(stepToGrid(gridN, step, U.t, U.mass), 80 / step);
  const actSlow = gaussSmooth(stepToGrid(gridN, step, U.t, act), 120 / step);
  const baseMass = quantile(massGrid, 0.1);
  const topMass = Math.max(quantile(massGrid, 0.98), baseMass + 0.02);
  const topAct = Math.max(quantile(actSlow, 0.98), 0.1);
  const energy = new Float64Array(gridN);
  for (let i = 0; i < gridN; i++) energy[i] = 0.6 * clamp(actSlow[i] / topAct) + 0.4 * clamp((massGrid[i] - baseMass) / (topMass - baseMass));
  const { phases: rawPhases, tOn } = buildPhases({ step, energy, events, durMs, frameMs: medInt });

  // Full-screen washes: >= 2 unique frames in a row where near-white (>= 50%) or the dominant hue (>= 60%) covers the screen.
  const isWash = (i) => fa.white[i] >= 0.5 || hueShare[i] >= 0.6;
  const washes = [];
  {
    let cur = null;
    for (let k = 0; k < U.t.length; k++) {
      if (isWash(U.n[k])) {
        if (!cur) cur = { start: U.t[k], end: U.t[k], ks: [] };
        cur.end = k + 1 < U.t.length ? U.t[k + 1] : durMs;
        cur.ks.push(k);
      } else if (cur) {
        if (cur.ks.length >= 2) washes.push(cur);
        cur = null;
      }
    }
    if (cur && cur.ks.length >= 2) washes.push(cur);
    for (const w of washes) {
      w.whiteShare = mean(w.ks.map((k) => fa.white[U.n[k]]));
      w.kind = w.whiteShare >= 0.5 ? "white/pale wash" : `${hueName(domHue)} wash`;
    }
  }

  // Palette + dark tone.
  const palette = clusterColours(fa.palCount, fa.palSum, 52, 5);
  const darkList = clusterColours(fa.darkCount, fa.darkSum, 40, 1);
  const dark = darkList.length ? darkList[0].hex : "#101018";
  const brightest = (palette.slice().sort((a, b) => luminance(b.hex) - luminance(a.hex))[0] || { hex: "#FFFFFF" }).hex;
  const hueHex = pickColours({ palette, dark, video: { dominantHue: domHue } }).main;
  for (const w of washes) w.hex = w.whiteShare >= 0.5 ? brightest : hueHex;

  // ---- frames to extract
  const fileFor = (i) => `f${String(i).padStart(5, "0")}_${String(Math.round(times[i])).padStart(6, "0")}ms.jpg`;
  const want = new Map(); // frame index -> file name
  const need = (i) => {
    if (!want.has(i)) want.set(i, fileFor(i));
    return "frames/" + want.get(i);
  };
  const nearestFrame = (t) => {
    let lo = 0;
    let hi = N - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (times[m] < t) lo = m + 1;
      else hi = m;
    }
    if (lo > 0 && Math.abs(times[lo - 1] - t) <= Math.abs(times[lo] - t)) lo--;
    return lo;
  };

  // Stills: the frame nearest each second, snapped to the unique frame it shows (×N = its run).
  let stillEvery = CFG.stillEvery;
  while (durMs / stillEvery > CFG.maxStills) stillEvery *= 2;
  const stills = [];
  const seenStill = new Set();
  const addStill = (u) => {
    if (seenStill.has(u)) return;
    seenStill.add(u);
    stills.push({ t: Math.round(times[u]), file: need(u), dup: runLen[u], n: u });
  };
  for (let t = 0; t < durMs; t += stillEvery) addStill(owner[nearestFrame(t)]);
  addStill(owner[N - 1]);

  // Windows: every unique frame inside; ×N clipped to the window.
  const windows = [];
  const windowFrames = [];
  rawWins.forEach((w) => {
    const idx = [];
    for (let i = 0; i < N; i++) if (times[i] >= w.start && times[i] <= w.end) idx.push(i);
    if (!idx.length) return;
    const index = windows.length + 1;
    const lastI = idx[idx.length - 1];
    const uniq = idx.filter((i, j) => j === 0 || !fa.dup[i]);
    windows.push({
      index,
      start: Math.round(times[idx[0]]),
      end: Math.round(times[lastI]),
      frames: idx.length,
      unique: uniq.length,
      strip: `window-${index}.jpg`,
      shown: w.rank <= CFG.windowShown,
      rank: w.rank,
    });
    windowFrames.push({
      window: index,
      frames: uniq.map((u) => {
        let d = 1;
        while (u + d <= lastI && fa.dup[u + d]) d++;
        return { t: Math.round(times[u]), file: need(u), dup: d, n: u };
      }),
    });
  });
  // re-rank the kept windows 1..n (a window can vanish above if it had no frame)
  windows
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .forEach((w, i) => {
      w.rank = i + 1;
      w.shown = i < CFG.windowShown;
    });

  // Phases: stats, summary, representative frame.
  const phases = rawPhases.map((p) => {
    const ks = [];
    for (let k = 0; k < U.t.length; k++) if (U.t[k] >= p.start && U.t[k] < p.end) ks.push(k);
    if (!ks.length) {
      let k = 0;
      while (k + 1 < U.t.length && U.t[k + 1] <= p.start) k++;
      ks.push(k);
    }
    const fi = ks.map((k) => U.n[k]);
    const lum = fi.map((i) => fa.luma[i]);
    const wh = fi.map((i) => fa.white[i]);
    const hs = fi.map((i) => hueShare[i]);
    const ms = fi.map((i) => fa.mass[i]);
    const ph = new Float64Array(B);
    for (const i of fi) for (let b = 0; b < B; b++) ph[b] += fa.hists[i][b];
    let pb = 0;
    for (let b = 1; b < B; b++) if (ph[b] > ph[pb]) pb = b;
    const phTotal = ph.reduce((s, x) => s + x, 0);
    const phHue = Math.round(((pb + 0.5) * 360) / B);
    const satShare = phTotal / (fi.length * fa.n);
    const mMax = Math.max(...ms, 1e-6);
    const massCurve = [0, 0.25, 0.5, 0.75, 1].map((q) => r3(ms[Math.min(ms.length - 1, Math.round(q * (ms.length - 1)))] / mMax));
    const m0 = ms[0];
    const m1 = ms[ms.length - 1];
    const massTrend = m1 - m0 > 0.08 ? "grows" : m0 - m1 > 0.08 ? "shrinks" : "steady";
    const evs = events.filter((e) => e.t >= p.start && e.t < p.end);
    const counts = { G: 0, F: 0, S: 0, T: 0 };
    for (const e of evs) counts[e.type]++;
    const washShare = fi.filter(isWash).length / fi.length;
    const pw = washes.filter((w) => w.end > p.start && w.start < p.end);
    const washKind = washShare >= 0.3 && pw.length ? pw.slice().sort((a, b) => b.ks.length - a.ks.length)[0].kind : "";
    const washHex = washKind ? (washKind.startsWith("white") ? brightest : hueHex) : null;

    // representative frame: the anchor for impacts, the most charged moment of a build-up,
    // the start of a dissipation, the middle otherwise
    const kind = p.name.replace(/ \d+$/, "");
    let rep = ks[Math.floor(ks.length / 2)];
    if (kind === "impact") {
      const rank = { G: 3, F: 2, S: 1, T: 1 };
      const best = evs.slice().sort((a, b) => rank[b.type] * b.strength - rank[a.type] * a.strength)[0];
      if (best && uPos.has(best.n)) rep = uPos.get(best.n);
    } else if (kind === "build-up" || kind === "anticipation") rep = ks[Math.floor(ks.length * 0.8)];
    else if (kind === "dissipate") rep = ks[Math.floor(ks.length * 0.2)];

    const parts = [];
    parts.push(`brightness ${mean(lum).toFixed(2)} avg (${Math.min(...lum).toFixed(2)}–${Math.max(...lum).toFixed(2)})`);
    if (mean(wh) >= 0.01) parts.push(`${pct(mean(wh))} near-white`);
    parts.push(`${hueName(domHue)} ${domHue}° on ${pct(mean(hs))} of the screen`);
    if (satShare > 0.05 && circDist(phHue, domHue) > 30) parts.push(`own main colour ${hueName(phHue)} ${phHue}° (${pct(satShare)} saturated)`);
    parts.push(`bright mass ${pct(m0)} → ${pct(m1)} (peak ${pct(Math.max(...ms))}, ${massTrend})`);
    const evStr = Object.entries(counts)
      .filter(([, c]) => c)
      .map(([k, c]) => `${c}${k}`)
      .join(" ");
    if (evStr) parts.push(`events ${evStr}`);
    if (washShare >= 0.3) parts.push(`full-screen ${washKind || "wash"} in ${pct(washShare)} of frames`);
    return {
      name: p.name,
      start: Math.round(p.start),
      end: Math.round(p.end),
      summary: parts.join("; "),
      frame: need(U.n[rep]),
      stats: {
        lumaMean: r3(mean(lum)),
        lumaMax: r3(Math.max(...lum)),
        whiteMean: r3(mean(wh)),
        hueMean: r3(mean(hs)),
        hue: phHue,
        massStart: r3(m0),
        massEnd: r3(m1),
        massMax: r3(Math.max(...ms)),
        massTrend,
        massCurve,
        events: counts,
        washShare: r3(washShare),
        washKind,
        washHex,
      },
    };
  });

  // Series (every recorded frame).
  const series = new Array(N);
  for (let i = 0; i < N; i++) {
    series[i] = {
      t: r3(times[i]),
      luma: r4(fa.luma[i]),
      white: r4(fa.white[i]),
      hue: r4(hueShare[i]),
      diff: r4(fa.diff[i]),
      mass: r4(fa.mass[i]),
      dup: fa.dup[i] ? 1 : 0,
    };
  }
  report("analyse", 64);

  // ---- extract
  report("extract", 65);
  const items = [...want.entries()].sort((a, b) => a[0] - b[0]).map(([n, name]) => ({ n, name }));
  await extractFrames(videoPath, items, outDir, fpsMode, (f) => report("extract", 65 + 18 * f));
  const ext = (path.extname(videoPath) || ".mp4").toLowerCase();
  const videoFile = `video${ext}`;
  const videoDest = path.join(outDir, videoFile);
  if (path.resolve(videoDest).toLowerCase() !== videoPath.toLowerCase()) await fsp.copyFile(videoPath, videoDest);
  report("extract", 84);

  const breakdown = {
    version: 1,
    video: {
      file: videoFile,
      name: path.basename(videoPath, path.extname(videoPath)),
      source: videoPath,
      duration: r3(durMs / 1000),
      durationMs: Math.round(durMs),
      width: info.width,
      height: info.height,
      codec: info.codec,
      fps: r3(info.fps),
      vfr: Boolean(vfr),
      frames: N,
      uniqueFrames,
      realFps: r3(realFps),
      renderFps: r3(renderFps),
      dominantHue: domHue,
      dominantHueName: hueName(domHue),
      activityStart: Math.round(tOn),
    },
    palette,
    dark,
    series,
    events,
    windows,
    stills,
    windowFrames,
    phases,
    washes: washes.map((w) => ({ start: Math.round(w.start), end: Math.round(w.end), kind: w.kind, hex: w.hex })),
    thresholds,
    sheet: "sheet.png",
    notes: "notes.md",
    createdAt: new Date().toISOString(),
  };

  // ---- notes
  await fsp.writeFile(path.join(outDir, "notes.md"), buildNotes(breakdown, { tOn }), "utf8");

  // ---- render
  report("render", 85);
  if (render) {
    try {
      const { renderSheet, renderWindowStrips } = require("./sheet.cjs");
      await renderWindowStrips(breakdown, outDir, (f) => report("render", 85 + 8 * f));
      breakdown.sheet = await renderSheet(breakdown, outDir);
    } catch (e) {
      breakdown.sheet = null;
      breakdown.renderError = String((e && e.message) || e);
    }
  } else breakdown.sheet = null;
  report("render", 99);

  breakdown.elapsedMs = Date.now() - started;
  await fsp.writeFile(path.join(outDir, "breakdown.json"), JSON.stringify(breakdown), "utf8");
  report("done", 100);
  return breakdown;
}

module.exports = {
  analyzeVideo,
  probeVideo,
  slugify,
  hueName,
  colourName,
  CFG,
  _internal: { FrameAnalyzer, decodeSmall, detectEvents, buildPhases, pickWindows },
};
