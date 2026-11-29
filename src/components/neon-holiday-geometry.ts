import { NEON_GLYPHS, placeNeonText } from "./neon-glyphs";
import type { GiftCardsHolidayVariant } from "./gift-cards-holiday";

export type HolidayStroke = {
  id: string;
  d: string;
};

export type HolidayDecorGeometry = {
  transform: string;
  green: HolidayStroke[];
  berries: HolidayStroke[];
};

const placed = placeNeonText(["gift", "cards"]);
const lastCard = placed.letters[placed.letters.length - 1]!;
const cardsRight =
  lastCard.x + (NEON_GLYPHS[lastCard.char]?.w ?? 11);
const textLeft = placed.letters[0]!.x;

/** Neon-style round berry (tube outline). */
function berry(cx: number, cy: number, r: number): string {
  return (
    `M ${cx - r} ${cy} ` +
    `C ${cx - r} ${cy - r * 0.52} ${cx - r * 0.48} ${cy - r} ${cx} ${cy - r} ` +
    `C ${cx + r * 0.48} ${cy - r} ${cx + r} ${cy - r * 0.52} ${cx + r} ${cy} ` +
    `C ${cx + r} ${cy + r * 0.52} ${cx + r * 0.48} ${cy + r} ${cx} ${cy + r} ` +
    `C ${cx - r * 0.48} ${cy + r} ${cx - r} ${cy + r * 0.52} ${cx - r} ${cy}`
  );
}

/** Scale ~1.35× x-height for readable silhouettes at 390px. */
const SCALE = 1.15;

function mistletoeGeometry(): HolidayDecorGeometry {
  const gapPastCards = 15;
  const anchorX = cardsRight + gapPastCards;
  const anchorY = 0;
  const jx = 2;
  const jy = 4 * SCALE;

  const sx = (n: number) => n * SCALE;
  const px = (x: number, y: number) => `${(jx + x).toFixed(2)} ${(jy + y).toFixed(2)}`;

  return {
    transform: `translate(${anchorX.toFixed(2)} ${anchorY.toFixed(2)})`,
    green: [
      { id: "wire", d: `M ${jx} ${jy - sx(3)} L ${jx + sx(3)} ${jy - sx(3)}` },
      { id: "stem", d: `M ${jx + sx(3)} ${jy - sx(3)} L ${jx + sx(3)} ${jy}` },
      {
        id: "leaf-l-outline",
        d:
          `M ${px(0, 0)} ` +
          `C ${px(-2.2, 0)} ${px(-7.5, 2)} ${px(-10, 7.5)} ` +
          `C ${px(-11, 10.5)} ${px(-9, 12.8)} ${px(-5.5, 11.8)} ` +
          `C ${px(-2.5, 10.5)} ${px(-0.4, 7)} ${px(0, 3.5)} ` +
          `C ${px(0, 2)} ${px(0, 0)} ${px(0, 0)}`,
      },
      {
        id: "leaf-r-outline",
        d:
          `M ${px(0, 0)} ` +
          `C ${px(2.2, 0)} ${px(7.5, 2)} ${px(10, 7.5)} ` +
          `C ${px(11, 10.5)} ${px(9, 12.8)} ${px(5.5, 11.8)} ` +
          `C ${px(2.5, 10.5)} ${px(0.4, 7)} ${px(0, 3.5)} ` +
          `C ${px(0, 2)} ${px(0, 0)} ${px(0, 0)}`,
      },
      {
        id: "leaf-l-midrib",
        d: `M ${px(0, 1)} C ${px(-3.8, 3.2)} ${px(-7, 6.8)} ${px(-8, 10.5)}`,
      },
      {
        id: "leaf-r-midrib",
        d: `M ${px(0, 1)} C ${px(3.8, 3.2)} ${px(7, 6.8)} ${px(8, 10.5)}`,
      },
    ],
    berries: [
      { id: "b0", d: berry(jx + sx(3), jy + sx(2.2), 1.55 * SCALE) },
      { id: "b1", d: berry(jx + sx(3) - sx(2.3), jy + sx(3.6), 1.45 * SCALE) },
      { id: "b2", d: berry(jx + sx(3) + sx(2.3), jy + sx(3.6), 1.45 * SCALE) },
    ],
  };
}

function hollyGeometry(): HolidayDecorGeometry {
  const anchorX = textLeft - 24;
  const anchorY = -2;
  const bx = 11 * SCALE;
  const by = 10 * SCALE;

  const leafL =
    `M ${bx} ${by} ` +
    `L ${bx - 4 * SCALE} ${by + 0.6 * SCALE} L ${bx - 5 * SCALE} ${by - 2.8 * SCALE} ` +
    `L ${bx - 7.2 * SCALE} ${by - 1.6 * SCALE} L ${bx - 7.8 * SCALE} ${by - 5 * SCALE} ` +
    `L ${bx - 10.5 * SCALE} ${by - 3.2 * SCALE} L ${bx - 9.2 * SCALE} ${by - 7.2 * SCALE} ` +
    `L ${bx - 11.8 * SCALE} ${by - 9.2 * SCALE} L ${bx - 8.2 * SCALE} ${by - 10.8 * SCALE} ` +
    `L ${bx - 6.5 * SCALE} ${by - 7.2 * SCALE} L ${bx - 4.8 * SCALE} ${by - 10.2 * SCALE} ` +
    `L ${bx - 2.8 * SCALE} ${by - 6.8 * SCALE} L ${bx - 1.2 * SCALE} ${by - 9.8 * SCALE} ` +
    `L ${bx + 0.2 * SCALE} ${by - 5.2 * SCALE} L ${bx} ${by}`;

  const leafR =
    `M ${bx} ${by} ` +
    `L ${bx + 4 * SCALE} ${by + 0.6 * SCALE} L ${bx + 5 * SCALE} ${by - 2.8 * SCALE} ` +
    `L ${bx + 7.2 * SCALE} ${by - 1.6 * SCALE} L ${bx + 7.8 * SCALE} ${by - 5 * SCALE} ` +
    `L ${bx + 10.5 * SCALE} ${by - 3.2 * SCALE} L ${bx + 9.2 * SCALE} ${by - 7.2 * SCALE} ` +
    `L ${bx + 11.8 * SCALE} ${by - 9.2 * SCALE} L ${bx + 8.2 * SCALE} ${by - 10.8 * SCALE} ` +
    `L ${bx + 6.5 * SCALE} ${by - 7.2 * SCALE} L ${bx + 4.8 * SCALE} ${by - 10.2 * SCALE} ` +
    `L ${bx + 2.8 * SCALE} ${by - 6.8 * SCALE} L ${bx + 1.2 * SCALE} ${by - 9.8 * SCALE} ` +
    `L ${bx - 0.2 * SCALE} ${by - 5.2 * SCALE} L ${bx} ${by}`;

  return {
    transform: `translate(${anchorX.toFixed(2)} ${anchorY.toFixed(2)})`,
    green: [
      { id: "leaf-l", d: leafL },
      { id: "leaf-r", d: leafR },
      {
        id: "leaf-l-rib",
        d: `M ${bx} ${by - 0.6 * SCALE} L ${bx - 6.2 * SCALE} ${by - 7.5 * SCALE} L ${bx - 8 * SCALE} ${by - 9.8 * SCALE}`,
      },
      {
        id: "leaf-r-rib",
        d: `M ${bx} ${by - 0.6 * SCALE} L ${bx + 6.2 * SCALE} ${by - 7.5 * SCALE} L ${bx + 8 * SCALE} ${by - 9.8 * SCALE}`,
      },
    ],
    berries: [
      { id: "hb0", d: berry(bx, by - SCALE, 1.5 * SCALE) },
      { id: "hb1", d: berry(bx - 1.9 * SCALE, by + 1.3 * SCALE, 1.4 * SCALE) },
      { id: "hb2", d: berry(bx + 1.9 * SCALE, by + 1.3 * SCALE, 1.4 * SCALE) },
    ],
  };
}

export function giftCardsHolidayGeometry(
  variant: GiftCardsHolidayVariant,
): HolidayDecorGeometry {
  return variant === "mistletoe" ? mistletoeGeometry() : hollyGeometry();
}