import { chromium } from "playwright";

const URL = process.env.HOME_URL || "http://127.0.0.1:3456/";

async function sampleFrames(page, frames = 24) {
  const samples = [];
  for (let i = 0; i < frames; i++) {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
    samples.push(
      await page.evaluate(() => {
        const board = document.querySelector(".sign-board");
        const hero = document.querySelector(".wall-region-hero");
        const stackRegion = document.querySelector(
          ".home .wall-region:not(.wall-region-hero):not(.wall-region-foot)",
        );
        return {
          board: board?.getBoundingClientRect().height ?? 0,
          hero: hero?.getBoundingClientRect().height ?? 0,
          stackRegion: stackRegion?.getBoundingClientRect().height ?? 0,
          boardInline: board?.style.height || "",
          heroMinInline: hero?.style.minHeight || "",
        };
      }),
    );
  }
  return samples;
}

function summarizeSweep(widths, key) {
  const heights = widths.map((row) => row[key]);
  let decreases = 0;
  for (let i = 1; i < heights.length; i++) {
    if (heights[i] < heights[i - 1] - 0.5) decreases++;
  }
  return { decreases, heights };
}

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  const ranges = [
    { from: 360, to: 760, label: "mobile" },
    { from: 900, to: 1400, label: "desktop" },
  ];

  const report = { frameOscillation: [], sweep: {} };

  for (const { from, to, label } of ranges) {
    const sweepRows = [];
    for (let w = from; w <= to; w++) {
      await page.setViewportSize({ width: w, height: 800 });
      const samples = await sampleFrames(page, 20);
      const boardHeights = [...new Set(samples.map((s) => s.board))];
      const heroHeights = [...new Set(samples.map((s) => s.hero))];
      const stackHeights = [...new Set(samples.map((s) => s.stackRegion))];
      const last = samples[samples.length - 1];
      if (boardHeights.length > 1 || heroHeights.length > 1 || stackHeights.length > 1) {
        report.frameOscillation.push({
          w,
          boardHeights,
          heroHeights,
          stackHeights,
          boardInline: samples.map((s) => s.boardInline),
          heroMinInline: samples.map((s) => s.heroMinInline),
        });
      }
      sweepRows.push({ w, ...last });
    }
    report.sweep[label] = {
      board: summarizeSweep(sweepRows, "board"),
      hero: summarizeSweep(sweepRows, "hero"),
      stackRegion: summarizeSweep(sweepRows, "stackRegion"),
      samplePoints: [from, Math.floor((from + to) / 2), to].map((w) =>
        sweepRows.find((r) => r.w === w),
      ),
    };
  }

  console.log(JSON.stringify(report, null, 2));
  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});