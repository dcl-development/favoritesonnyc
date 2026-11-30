import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

mkdirSync("/opt/cursor/artifacts/flicker-dark", { recursive: true });

const py = `import json, sys
from PIL import Image

def best_neon(im, box, mode="center"):
    x0, y0, x1, y1 = [int(v) for v in box]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(im.width, x1), min(im.height, y1)
    d = im.load()
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    if mode == "edge":
        cx, cy = x0 + 3, (y0 + y1) // 2
    best = None
    rscan = 12 if mode == "center" else 8
    for dy in range(-rscan, rscan + 1):
        for dx in range(-rscan, rscan + 1):
            x, y = (cx + dx), (cy + dy)
            if x0 <= x < x1 and y0 <= y < y1:
                r, g, b = d[x, y][0], d[x, y][1], d[x, y][2]
                if r < 150:
                    continue
                if r < max(g, b) + 12:
                    continue
                score = r * 3 - g - b
                if best is None or score > best[0]:
                    best = (score, r, g, b)
    return [best[1], best[2], best[3]] if best else None

meta = json.loads(sys.argv[1])
path = sys.argv[2]
im = Image.open(path)
out = {}
for role in ("flicker", "neighbor"):
    out[role] = {
        "center": best_neon(im, meta[role]["box"], "center"),
        "edge": best_neon(im, meta[role]["box"], "edge"),
    }
print(json.dumps(out, indent=2))
`;

const browser = await chromium.launch();
const context = await browser.newContext({
  deviceScaleFactor: 2,
  viewport: { width: 1280, height: 900 },
});
await context.addInitScript(() => {
  try {
    sessionStorage.setItem("fs-reservation-notice", "1");
  } catch {
    /* ignore */
  }
});
const page = await context.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.evaluate(() => {
  document.documentElement.setAttribute("data-motion-ready", "");
  document.documentElement.classList.remove("lamps-off");
  document.querySelector("dialog.notice[open]")?.close();
});
await page.locator(".home-reserve-link .reserve-art").scrollIntoViewIfNeeded();
await page.waitForTimeout(20000); // rest: > pie burst (3.97s), before gift at 5.5s

async function capture(linkSel, flickIdx, neighIdx, prefix) {
  const svg = page.locator(`${linkSel} .reserve-art`);
  const letters = await page.evaluate(
    ({ linkSel, flickIdx, neighIdx }) => {
      const svgEl = document.querySelector(`${linkSel} .reserve-art`);
      const artBox = svgEl.getBoundingClientRect();
      const scale = 2;
      const letterBox = (idx) => {
        const path = [...svgEl.querySelectorAll("path.reserve-letter")].find(
          (p) => Number(p.style.getPropertyValue("--i")) === idx,
        );
        const b = path.getBoundingClientRect();
        const burst = path.classList.contains("reserve-worn-tube");
        return {
          idx,
          worn: burst,
          wornStrokeOpacity: burst ? getComputedStyle(path).strokeOpacity : null,
          box: [
            (b.left - artBox.left) * scale,
            (b.top - artBox.top) * scale,
            (b.right - artBox.left) * scale,
            (b.bottom - artBox.top) * scale,
          ],
        };
      };
      return { flicker: letterBox(flickIdx), neighbor: letterBox(neighIdx) };
    },
    { linkSel, flickIdx, neighIdx },
  );
  const pngPath = `/opt/cursor/artifacts/flicker-dark/${prefix}-neon-word.png`;
  await svg.screenshot({ path: pngPath, type: "png" });
  const r = spawnSync("python3", ["-c", py, JSON.stringify(letters), pngPath], {
    encoding: "utf8",
  });
  return { pngPath, letters, rgb: JSON.parse(r.stdout), pyErr: r.stderr };
}

const reserve = await capture(".home-reserve-link", 2, 11, "reservations");
const gift = await capture(".home-gift-cards-link", 8, 7, "gift-cards");

writeFileSync(
  "/opt/cursor/artifacts/flicker-dark/neon-tube-rgb.json",
  JSON.stringify({ reserve, gift, at: new Date().toISOString() }, null, 2),
);
console.log(JSON.stringify({ reserve, gift }, null, 2));
await browser.close();