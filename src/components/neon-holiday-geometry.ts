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

/** Mistletoe: short hang line off the top-right of “cards”, sprig below. */
function mistletoeGeometry(): HolidayDecorGeometry {
  const hookX = cardsRight - 1.2;
  const hookY = -2;
  return {
    transform: `translate(${hookX.toFixed(2)} ${hookY.toFixed(2)})`,
    green: [
      { id: "stem", d: "M0 -6 L0 1" },
      { id: "leaf-a", d: "M0 0 C-3.5 2.5 -4.5 7 -2 10.5" },
      { id: "leaf-b", d: "M0.5 -1 C3.5 1.5 5 6 2.5 9.5" },
      { id: "leaf-c", d: "M0 1 C-2 5 -1.5 8.5 1 11" },
    ],
    berries: [
      {
        id: "b0",
        d: "M-2.5 6.5 C-2.5 5.1 -1.2 4.2 0.2 5 C1.4 5.8 1.5 7.5 0.2 8.2 C-1 8.8 -2.5 7.9 -2.5 6.5 Z",
      },
      {
        id: "b1",
        d: "M2.2 7.2 C2.2 5.9 3.4 5 4.6 5.8 C5.6 6.5 5.7 8 4.5 8.6 C3.3 9.1 2.2 8.4 2.2 7.2 Z",
      },
      {
        id: "b2",
        d: "M0 4.2 C0 3 1.1 2.2 2.2 3 C3.1 3.6 3.1 5 2.1 5.5 C1.1 6 0 5.3 0 4.2 Z",
      },
    ],
  };
}

/** Holly: two spiky leaves tucked at the top-left of the sign text. */
function hollyGeometry(): HolidayDecorGeometry {
  const anchorX = textLeft - 1;
  const anchorY = -1;
  return {
    transform: `translate(${anchorX.toFixed(2)} ${anchorY.toFixed(2)})`,
    green: [
      {
        id: "leaf-l",
        d: "M1 3 L5 -5 L8.5 1 L6 4.5 L4 3",
      },
      {
        id: "leaf-r",
        d: "M10 4 L14 -3 L17.5 3 L15 6.5 L12.5 4.5",
      },
    ],
    berries: [
      {
        id: "hb0",
        d: "M7.5 1.5 C7.5 0.2 8.7 -0.6 9.8 0.2 C10.8 0.9 10.8 2.4 9.6 3 C8.5 3.5 7.5 2.8 7.5 1.5 Z",
      },
      {
        id: "hb1",
        d: "M9.2 -0.8 C9.2 -1.9 10.2 -2.6 11.2 -1.9 C12  -1.3 12 -0.1 11 -0.4 C10.2 -0.6 9.2 -1.1 9.2 -0.8 Z",
      },
      {
        id: "hb2",
        d: "M11.5 2.2 C11.5 1.1 12.5 0.4 13.5 1.1 C14.3 1.7 14.3 2.9 13.3 3.2 C12.5 3.4 11.5 2.9 11.5 2.2 Z",
      },
    ],
  };
}

export function giftCardsHolidayGeometry(
  variant: GiftCardsHolidayVariant,
): HolidayDecorGeometry {
  return variant === "mistletoe" ? mistletoeGeometry() : hollyGeometry();
}