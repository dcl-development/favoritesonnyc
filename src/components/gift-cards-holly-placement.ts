import { NEON_GLYPHS, placeNeonText } from "./neon-glyphs";

const placed = placeNeonText(["gift", "cards"]);
const lastCard = placed.letters[placed.letters.length - 1]!;
const cardsRight = lastCard.x + (NEON_GLYPHS[lastCard.char]?.w ?? 11);

/** Pinned near the top-right of “cards”; sprig overlaps the final “s” slightly. */
export const HOLLY_PHOTO_ANCHOR_X = cardsRight - 5.5;
export const HOLLY_PHOTO_ANCHOR_Y = 1.5;

export const HOLLY_PHOTO_H = 27;
export const HOLLY_PHOTO_W = Math.round(HOLLY_PHOTO_H * (735 / 752));
/** Halfway between heavy overlap and clear gap: leaf tip kisses the “s” curve. */
export const HOLLY_PHOTO_X = (10.75 - HOLLY_PHOTO_W * 0.62) / 2;
export const HOLLY_PHOTO_Y = -11.5;