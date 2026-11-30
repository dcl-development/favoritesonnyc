import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";

const TOL = 0.02;

async function sample(page) {
  return page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return Number.parseFloat(getComputedStyle(el).opacity);
    };
    return {
      pie: pick(".pie-mark-home .pie-flicker"),
      gift: pick(".home-gift-cards-link .reserve-flicker-path"),
      reserve: pick(".home-reserve-link .reserve-flicker-path"),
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
    if (inBurst && !dipped && litStreak >= EXIT_LIT_MS) {
      inBurst = false;
    }
  }
  return starts;
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.waitForSelector(".pie-mark-home");
await page.evaluate(() => document.documentElement.setAttribute("data-motion-ready", ""));
await page.waitForTimeout(100);

const t0 = Date.now();
const samples = [];
for (let i = 0; i <= 600; i++) {
  if (i > 0) await page.waitForTimeout(50);
  const op = await sample(page);
  samples.push({ t: (Date.now() - t0) / 1000, ...op });
}

const report = {
  cycle: 14.2,
  expected: { pie: [0, 14.2, 28.4], gift: [2, 16.2, 30.2], reserve: [3, 17.2, 31.2] },
  observed: {
    pie: burstStarts(samples, "pie").slice(0, 6),
    gift: burstStarts(samples, "gift").slice(0, 6),
    reserve: burstStarts(samples, "reserve").slice(0, 6),
  },
};

mkdirSync("/opt/cursor/artifacts/flicker-dark", { recursive: true });
writeFileSync("/opt/cursor/artifacts/flicker-dark/timeline.json", JSON.stringify(report, null, 2));
await browser.close();
console.log(JSON.stringify(report, null, 2));
