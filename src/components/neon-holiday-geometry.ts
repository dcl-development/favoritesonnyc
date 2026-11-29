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
  /** Tiny specular dots on holly berries (stroke only). */
  berryGlints?: HolidayStroke[];
};

const placed = placeNeonText(["gift", "cards"]);
const lastCard = placed.letters[placed.letters.length - 1]!;
const cardsRight =
  lastCard.x + (NEON_GLYPHS[lastCard.char]?.w ?? 11);
const textLeft = placed.letters[0]!.x;

function n(v: number): string {
  return v.toFixed(2);
}

/** Neon tube circle outline. */
function berry(cx: number, cy: number, r: number): string {
  return (
    `M ${n(cx - r)} ${n(cy)} ` +
    `C ${n(cx - r)} ${n(cy - r * 0.52)} ${n(cx - r * 0.48)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} ` +
    `C ${n(cx + r * 0.48)} ${n(cy - r)} ${n(cx + r)} ${n(cy - r * 0.52)} ${n(cx + r)} ${n(cy)} ` +
    `C ${n(cx + r)} ${n(cy + r * 0.52)} ${n(cx + r * 0.48)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} ` +
    `C ${n(cx - r * 0.48)} ${n(cy + r)} ${n(cx - r)} ${n(cy + r * 0.52)} ${n(cx - r)} ${n(cy)}`
  );
}

function glint(cx: number, cy: number, r = 0.32): string {
  return berry(cx, cy, r);
}

function mistletoeGeometry(): HolidayDecorGeometry {
  return { transform: "translate(0 0)", green: [], berries: [] };
}

/**
 * Classic three-leaf holly (reference: bot store holly-reference.png):
 * up-right, left, down-right; scalloped spiky outlines; triangle berry cluster.
 */
function hollyGeometry(): HolidayDecorGeometry {
  const gapBeforeG = 3.2;
  /** ~g height with descender (glyph to y≈20); cluster fits in ~19u. */
  const S = 1.05;
  const hubX = 0;
  const hubY = 0;

  /** up-right (reference ~1–2 o'clock) */
  const leafUp = [
    `M ${n(hubX)} ${n(hubY)}`,
    `C ${n(1.4 * S)} ${n(-2.8 * S)} ${n(2.8 * S)} ${n(-1.4 * S)} ${n(4.2 * S)} ${n(-3.8 * S)}`,
    `L ${n(5.6 * S)} ${n(-2.4 * S)}`,
    `C ${n(6.9 * S)} ${n(-4.6 * S)} ${n(8.2 * S)} ${n(-3 * S)} ${n(9.4 * S)} ${n(-5.2 * S)}`,
    `L ${n(10.6 * S)} ${n(-3.6 * S)}`,
    `C ${n(11.4 * S)} ${n(-6.2 * S)} ${n(11.8 * S)} ${n(-10.5 * S)} ${n(9.2 * S)} ${n(-14.2 * S)}`,
    `C ${n(9.8 * S)} ${n(-11.8 * S)} ${n(8.4 * S)} ${n(-10.8 * S)} ${n(9 * S)} ${n(-12.6 * S)}`,
    `L ${n(7.2 * S)} ${n(-9.8 * S)}`,
    `C ${n(5.8 * S)} ${n(-11.6 * S)} ${n(4.5 * S)} ${n(-9.4 * S)} ${n(3.2 * S)} ${n(-11 * S)}`,
    `L ${n(1.8 * S)} ${n(-8 * S)}`,
    `C ${n(0.9 * S)} ${n(-10 * S)} ${n(0.4 * S)} ${n(-6.2 * S)} ${n(hubX)} ${n(hubY)}`,
    "Z",
  ].join(" ");

  /** left (reference ~9 o'clock) */
  const leafLeft = [
    `M ${n(hubX)} ${n(hubY)}`,
    `C ${n(-2.8 * S)} ${n(-1.8 * S)} ${n(-4.6 * S)} ${n(-0.4 * S)} ${n(-6.2 * S)} ${n(-2.2 * S)}`,
    `L ${n(-7.8 * S)} ${n(-0.8 * S)}`,
    `C ${n(-9.4 * S)} ${n(-2.6 * S)} ${n(-11.2 * S)} ${n(-0.9 * S)} ${n(-12.8 * S)} ${n(-2.6 * S)}`,
    `L ${n(-14.2 * S)} ${n(-1 * S)}`,
    `C ${n(-15.8 * S)} ${n(-2.8 * S)} ${n(-17.4 * S)} ${n(-0.2 * S)} ${n(-17.8 * S)} ${n(0.6 * S)}`,
    `C ${n(-16.2 * S)} ${n(-1.2 * S)} ${n(-14.6 * S)} ${n(-2.4 * S)} ${n(-13.2 * S)} ${n(-1 * S)}`,
    `L ${n(-11.6 * S)} ${n(-2.6 * S)}`,
    `C ${n(-10 * S)} ${n(-0.9 * S)} ${n(-8.2 * S)} ${n(-2.6 * S)} ${n(-6.6 * S)} ${n(-1.1 * S)}`,
    `L ${n(-5 * S)} ${n(-2.6 * S)}`,
    `C ${n(-3.2 * S)} ${n(-0.8 * S)} ${n(-1.6 * S)} ${n(-1.8 * S)} ${n(hubX)} ${n(hubY)}`,
    "Z",
  ].join(" ");

  /** down-right (reference ~4–5 o'clock) */
  const leafDown = [
    `M ${n(hubX)} ${n(hubY)}`,
    `C ${n(2.4 * S)} ${n(1.6 * S)} ${n(3.9 * S)} ${n(3.2 * S)} ${n(5.4 * S)} ${n(2.4 * S)}`,
    `L ${n(6.8 * S)} ${n(3.8 * S)}`,
    `C ${n(8.2 * S)} ${n(2.6 * S)} ${n(9.7 * S)} ${n(4.4 * S)} ${n(11.1 * S)} ${n(3.1 * S)}`,
    `L ${n(12.4 * S)} ${n(4.5 * S)}`,
    `C ${n(13.2 * S)} ${n(3.4 * S)} ${n(14 * S)} ${n(8.2 * S)} ${n(14.2 * S)} ${n(12.2 * S)}`,
    `C ${n(12.6 * S)} ${n(9.8 * S)} ${n(11 * S)} ${n(10.4 * S)} ${n(11.6 * S)} ${n(8.6 * S)}`,
    `L ${n(9.8 * S)} ${n(10 * S)}`,
    `C ${n(8.2 * S)} ${n(8.2 * S)} ${n(6.8 * S)} ${n(9.8 * S)} ${n(5.4 * S)} ${n(8.1 * S)}`,
    `L ${n(3.9 * S)} ${n(9.4 * S)}`,
    `C ${n(2.2 * S)} ${n(7.6 * S)} ${n(0.9 * S)} ${n(4 * S)} ${n(hubX)} ${n(hubY)}`,
    "Z",
  ].join(" ");

  const b0x = -1.15 * S;
  const b1x = 1.15 * S;
  const b2x = 0;
  const bTopY = -0.75 * S;
  const bBotY = 1.05 * S;
  const br = 1.5 * S;

  const anchorX = textLeft - 17 * S - gapBeforeG;
  const anchorY = 4;

  return {
    transform: `translate(${n(anchorX)} ${n(anchorY)})`,
    green: [
      { id: "leaf-up", d: leafUp },
      { id: "leaf-left", d: leafLeft },
      { id: "leaf-down", d: leafDown },
      {
        id: "rib-up",
        d: `M ${n(hubX)} ${n(hubY)} L ${n(8.6 * S)} ${n(-13.2 * S)}`,
      },
      {
        id: "rib-left",
        d: `M ${n(hubX)} ${n(hubY)} L ${n(-16.8 * S)} ${n(0.4 * S)}`,
      },
      {
        id: "rib-down",
        d: `M ${n(hubX)} ${n(hubY)} L ${n(13.2 * S)} ${n(11.2 * S)}`,
      },
    ],
    berries: [
      { id: "hb0", d: berry(b0x, bTopY, br) },
      { id: "hb1", d: berry(b1x, bTopY, br) },
      { id: "hb2", d: berry(b2x, bBotY, br) },
    ],
    berryGlints: [
      { id: "hg0", d: glint(b0x - 0.38 * S, bTopY - 0.4 * S) },
      { id: "hg1", d: glint(b1x - 0.38 * S, bTopY - 0.4 * S) },
      { id: "hg2", d: glint(b2x - 0.38 * S, bBotY - 0.4 * S) },
    ],
  };
}

export function giftCardsHolidayGeometry(
  variant: GiftCardsHolidayVariant,
): HolidayDecorGeometry {
  return variant === "mistletoe" ? mistletoeGeometry() : hollyGeometry();
}