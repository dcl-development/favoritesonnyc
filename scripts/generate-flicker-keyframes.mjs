/** node scripts/generate-flicker-keyframes.mjs — worn paths use stroke-opacity; unlit group uses opacity */

const CYCLE = 38;
const PIE_START = 0;
const GIFT_START = 5.5;
const RESERVE_START = 13;
const PIE_DUR = (10.624 / 100) * 14.2;
const HALF_DUR = ((20.76 - 14.085) / 100) * 14.2;
const DIM = 0.45;

const pct = (s) => (s / CYCLE) * 100;
const round = (n) => Math.round(n * 1000) / 1000;

const pieShape = [
  [0, "d"],
  [0.748, 1],
  [1.783, "d"],
  [2.204, 1],
  [3.135, "d"],
  [3.796, 1],
  [4.305, "d"],
  [4.679, 1],
  [5.809, "d"],
  [6.645, 1],
  [7.353, "d"],
  [7.815, 1],
  [8.849, "d"],
  [9.406, 1],
  [9.828, "d"],
  [10.624, 1],
];

const halfShape = [
  [14.085, "d"],
  [14.555, 1],
  [15.205, "d"],
  [15.47, 1],
  [16.055, "d"],
  [16.47, 1],
  [16.79, "d"],
  [17.025, 1],
  [17.735, "d"],
  [18.26, 1],
  [18.705, "d"],
  [18.995, 1],
  [19.645, "d"],
  [19.995, 1],
  [20.26, "d"],
  [20.76, 1],
];
const span = { start: 14.085, end: 20.76 };

function expandPieOpacity() {
  const width = PIE_DUR;
  const out = [];
  for (const [localPct, op] of pieShape) {
    out.push([round(pct(PIE_START + (localPct / 10.624) * width)), op]);
  }
  out.push([100, 1]);
  return out;
}

function expandHalf(startSec) {
  const oldW = span.end - span.start;
  const out = [
    [0, 1],
    [round(pct(startSec) - 0.001), 1],
  ];
  for (const [localPct, op] of halfShape) {
    const rel = (localPct - span.start) / oldW;
    out.push([round(pct(startSec + rel * HALF_DUR)), op]);
  }
  out.push([round(pct(startSec + HALF_DUR) + 0.001), 1]);
  out.push([100, 1]);
  return out;
}

function toCssOpacity(name, frames) {
  const lines = [];
  let i = 0;
  while (i < frames.length) {
    const op = frames[i][1];
    const v = op === "d" ? "var(--neon-flicker-dim)" : "1";
    const pcts = [frames[i++][0]];
    while (i < frames.length && frames[i][1] === op) pcts.push(frames[i++][0]);
    lines.push(`  ${pcts.join("%,\n  ")}% {\n    opacity: ${v};\n  }`);
  }
  return `@keyframes ${name} {\n${lines.join("\n")}\n}`;
}

function toCssStrokeLevel(name, frames) {
  const lines = [];
  let i = 0;
  while (i < frames.length) {
    const op = frames[i][1];
    const v = op === "d" ? DIM : 1;
    const pcts = [frames[i++][0]];
    while (i < frames.length && frames[i][1] === op) pcts.push(frames[i++][0]);
    lines.push(`  ${pcts.join("%,\n  ")}% {\n    stroke-opacity: ${v};\n  }`);
  }
  return `@keyframes ${name} {\n${lines.join("\n")}\n}`;
}

function toCssUnlit(name, frames) {
  const lines = [];
  let i = 0;
  while (i < frames.length) {
    const op = frames[i][1];
    const v = op === "d" ? 1 : 0;
    const pcts = [frames[i++][0]];
    while (i < frames.length && frames[i][1] === op) pcts.push(frames[i++][0]);
    lines.push(`  ${pcts.join("%,\n  ")}% {\n    opacity: ${v};\n  }`);
  }
  return `@keyframes ${name} {\n${lines.join("\n")}\n}`;
}

const pie = expandPieOpacity();
const gift = expandHalf(GIFT_START);
const reserve = expandHalf(RESERVE_START);

console.log(`/* Worn tube loop: ${CYCLE}s; pie ${PIE_START}s, gift ${GIFT_START}s, reserve ${RESERVE_START}s */`);
console.log(toCssOpacity("neon-flicker-cycle-pie", pie));
console.log(toCssStrokeLevel("neon-flicker-worn-gift", gift));
console.log(toCssStrokeLevel("neon-flicker-worn-reserve", reserve));
console.log(toCssUnlit("neon-flicker-unlit-gift", gift));
console.log(toCssUnlit("neon-flicker-unlit-reserve", reserve));
console.log(toCssOpacity("neon-flicker-letter-gift", gift));
console.log(toCssOpacity("neon-flicker-letter-reserve", reserve));