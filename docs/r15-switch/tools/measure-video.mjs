// Start, peak and end of an effect in a Studio recording (ffmpeg, 10 fps, greyscale 160 px wide).
//   base     = the first frame that is not black and comes after the camera cut in the first 1.2 s;
//   change   = mean |frame − base| per pixel  → the PEAK is the frame that differs most from the empty scene;
//   activity = mean |frame − previous frame|  → the END is the last frame still moving (≥ 10 % of the biggest move),
//              so a mark that stays on the floor does not count as "still playing";
//   START    = the first frame whose activity passes 10 % of the biggest move.
// Times are seconds from the first non-black frame. Usage as a CLI: node measure-video.mjs <file.mp4> ...
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export function measure(file) {
  const w = 160;
  const raw = execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-vf", `fps=10,scale=${w}:-2,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  const [pw, ph] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]).toString().trim().split(",").map(Number);
  let h = Math.round((ph / pw) * w);
  if (h % 2) h += 1;
  const size = w * h;
  const n = Math.floor(raw.length / size);
  const px = (i, p) => raw[i * size + p];
  const mean = (i) => {
    let s = 0;
    for (let p = 0; p < size; p += 4) s += px(i, p);
    return s / (size / 4);
  };
  let first = 0;
  while (first < n - 1 && mean(first) < 12) first++;
  // The first frames show the default player camera until the tool pins its view: start after that cut.
  const jump = (i) => {
    let s = 0;
    for (let p = 0; p < size; p += 4) s += Math.abs(px(i, p) - px(i - 1, p));
    return s / (size / 4);
  };
  for (let i = first + 1; i < Math.min(n, first + 12); i++) if (jump(i) > 12) first = i;
  const change = [];
  const activity = [];
  for (let i = first; i < n; i++) {
    let c = 0;
    let a = 0;
    for (let p = 0; p < size; p += 4) {
      c += Math.abs(px(i, p) - px(first, p));
      if (i > first) a += Math.abs(px(i, p) - px(i - 1, p));
    }
    change.push(c / (size / 4));
    activity.push(a / (size / 4));
  }
  const top = (arr) => arr.reduce((b, v, i) => (v > arr[b] ? i : b), 0);
  const peak = top(change);
  const maxAct = Math.max(...activity);
  const on = Math.max(0, activity.findIndex((v) => v >= maxAct * 0.1));
  let end = on;
  activity.forEach((v, i) => {
    if (v >= maxAct * 0.1) end = i;
  });
  const r1 = (v) => Math.round(v * 10) / 10;
  return {
    frames: change.length,
    blackLead: first / 10,
    start: on / 10,
    peak: peak / 10,
    end: end / 10,
    peakChange: r1(change[peak]),
    maxActivity: r1(maxAct),
    stillOnScreenAtEnd: r1(change[change.length - 1]),
    change: change.map((v) => Math.round(v)),
    activity: activity.map((v) => r1(v)),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const f of process.argv.slice(2)) {
    const m = measure(f);
    console.log(f, JSON.stringify({ start: m.start, peak: m.peak, end: m.end, peakChange: m.peakChange, maxActivity: m.maxActivity, leftover: m.stillOnScreenAtEnd }));
  }
}
