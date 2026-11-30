import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";

const CYCLE = 38;
const TOL = 0.02;

async function sample(page) {
  return page.evaluate(() => {
    const pickBurst = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const style = getComputedStyle(el);
      const stroke = Number.parseFloat(style.strokeOpacity);
      return Number.isFinite(stroke) ? stroke : Number.parseFloat(style.opacity);
    };
    return {
      pie: pickBurst(".pie-mark-home .pie-flicker"),
      gift: pickBurst(".home-gift-cards-link path.reserve-worn-tube"),
      reserve: pickBurst(".home-reserve-link path.reserve-worn-tube"),
    };
  });
}

function burstStarts(samples, key) {
  const starts = [];
  let inBurst = false;
  let litStreak = 0;
  const REST = 1 - TOL;
  const EXIT_LIT_MS = 450;

  for (const row of samples) {
    const v = row[key];
    if (v === null) continue;
    const dipped = v < REST;
    if (!dipped) litStreak += 50;
    else litStreak = 0;
    if (!inBurst && dipped) {
      starts.push(Math.round(row.t * 1000) / 1000);
      inBurst = true;
    }
    if (inBurst && !dipped && litStreak >= EXIT_LIT_MS) inBurst = false;
  }
  return starts;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.evaluate(() => document.documentElement.setAttribute("data-motion-ready", ""));
await page.waitForTimeout(100);

const t0 = Date.now();
const samples = [];
for (let i = 0; i <= 800; i++) {
  if (i > 0) await page.waitForTimeout(50);
  const op = await sample(page);
  samples.push({ t: (Date.now() - t0) / 1000, ...op });
}

const report = {
  cycle: CYCLE,
  expected: { pie: [0, CYCLE], gift: [5.5, 5.5 + CYCLE], reserve: [13, 13 + CYCLE] },
  observed: {
    pie: burstStarts(samples, "pie").slice(0, 4),
    gift: burstStarts(samples, "gift").slice(0, 4),
    reserve: burstStarts(samples, "reserve").slice(0, 4),
  },
};

mkdirSync("/opt/cursor/artifacts/flicker-dark", { recursive: true });
writeFileSync("/opt/cursor/artifacts/flicker-dark/timeline.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();