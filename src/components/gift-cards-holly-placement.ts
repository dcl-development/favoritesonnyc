import { NEON_GLYPHS, placeNeonText } from "./neon-glyphs";

const placed = placeNeonText(["gift", "cards"]);
const lastCard = placed.letters[placed.letters.length - 1]!;
const cardsRight = lastCard.x + (NEON_GLYPHS[lastCard.char]?.w ?? 11);

/** Pinned near the top-right of “cards”; sprig overlaps the final “s” slightly. */
export const HOLLY_PHOTO_ANCHOR_X = cardsRight - 5.5;
export const HOLLY_PHOTO_ANCHOR_Y = 1.5;

export const HOLLY_PHOTO_H = 27;
export const HOLLY_PHOTO_W = Math.round(HOLLY_PHOTO_H * (735 / 752));
/** Halfway between heavy overlap and clear gap, nudged for base rotation. */
export const HOLLY_PHOTO_X = -6.4;
/** Clockwise so the “s” nests in the notch between two leaves. */
export const HOLLY_PHOTO_BASE_ROTATE_DEG = 28;
export const HOLLY_PHOTO_Y = -20.25;
/** Rotation pivot near the berry cluster (local image coords). */
export const HOLLY_PHOTO_PIVOT_X = HOLLY_PHOTO_X + HOLLY_PHOTO_W * 0.54;
export const HOLLY_PHOTO_PIVOT_Y = HOLLY_PHOTO_Y + HOLLY_PHOTO_H * 0.44;