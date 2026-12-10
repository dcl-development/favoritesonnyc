/** Typewriter slab neon tube paths — baseline y=14, x-height y=4, ascender y=0, descender ~18. */

export type NeonGlyph = { w: number; d: string };

export const NEON_GLYPHS: Record<string, NeonGlyph> = {
  r: {
    w: 11,
    d: "M1.4 4.4 L4.6 4 V14 M1.2 14 H8.4 M4.6 8.6 C4.6 5.6 6.4 4 9.6 4 C10.2 4 10.6 4.1 11 4.2",
  },
  e: {
    w: 12,
    d: "M1.2 9 H10.8 C10.8 6 8.8 4 6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C8 14 9.6 13.2 10.8 11.8",
  },
  s: {
    w: 11,
    d: "M9.8 6 C8.8 4.6 7.6 4 6 4 C3.6 4 2.4 5.2 2.4 6.6 C2.4 8.2 4 8.8 6 9.2 C8 9.6 9.8 10.2 9.8 11.8 C9.8 13.2 8.4 14 6 14 C4.2 14 2.6 13.4 1.6 12.2",
  },
  v: { w: 13, d: "M0.8 4 H5.4 M8 4 H12.2 M3 4 L6.6 14 L10.2 4" },
  a: {
    w: 12,
    d: "M2 5.6 C3.2 4.4 4.6 4 6 4 C8.6 4 9.8 5.4 9.8 7.8 V13.4 C9.8 13.8 10.2 14 10.8 14 M9.8 9.4 H6.2 C3.6 9.4 2.2 10.4 2.2 12 C2.2 13.4 3.4 14 5.2 14 C7.6 14 9.8 12.8 9.8 11.2",
  },
  t: { w: 11, d: "M4.8 0.6 V11.6 C4.8 13.2 5.8 14 7.6 14 H9.6 M1 4 H8.4" },
  i: { w: 10, d: "M2 4.4 L5 4 V14 M1.2 14 H8.8 M5 0.4 V1.4" },
  l: { w: 10, d: "M2 4.4 L5 4 V14 M1.2 14 H8.8" },
  o: { w: 12, d: "M6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C9 14 10.8 12 10.8 9 C10.8 6 9 4 6 4 Z" },
  n: {
    w: 15,
    d: "M1.8 4.4 L5 4 V14 M1.2 14 H8.6 M5 8 C5 5.4 6.8 4 9 4 C11.4 4 12.6 5.4 12.6 8 V14 M10 14 H14.2",
  },
  m: {
    w: 23.6,
    d: "M1.8 4.4 L5 4 V14 M1.2 14 H8.6 M5 8 C5 5.4 6.8 4 8.8 4 C11.2 4 12.6 5.4 12.6 8 V14 M9.8 14 H15.4 M12.6 8 C12.6 5.4 14.4 4 16.6 4 C18.8 4 20.2 5.4 20.2 8 V14 M17.4 14 H22.6",
  },
  u: {
    w: 15,
    d: "M1 4 H5.4 M3.2 4 V10 C3.2 12.8 4.8 14 7.2 14 C9.6 14 11.8 12.6 11.8 10 M9.6 4 H14 M11.8 4 V14 M11.8 14 H14.2",
  },
  c: {
    w: 11,
    d: "M10.4 6 C9 4.4 7.4 4 5.8 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 5.8 14 C7.4 14 8.8 13 10.2 11.2",
  },
  f: {
    w: 11,
    d: "M4.6 14 V4 C4.6 1.4 6 0 8.4 0 C9.4 0 10.2 0.3 10.8 0.8 M1 4 H8.8 M1.2 14 H8.4",
  },
  g: {
    w: 13,
    d: "M10.8 9 C10.8 6 9 4 6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C9 14 10.8 12 10.8 9 M10.8 4 H13 M10.8 4 V16 C10.8 18.6 9 20 6 20 C4 20 2.6 19.4 1.8 18.4",
  },
  d: {
    w: 14,
    d: "M10.8 9 C10.8 6 9 4 6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C9 14 10.8 12 10.8 9 M8 0.4 L10.8 0 V14 M10.8 14 H13",
  },
};

export const NEON_GAP = 3.2;
export const NEON_VIEW_TOP = -9;
/** Shared canvas height (fits g descender); both neon links scale to the same px per unit. */
export const NEON_VIEW_H = 40;
export const NEON_VIEW_H_DESCENDER = NEON_VIEW_H;
export const NEON_VIEW_PAD = 6;

export type PlacedLetter = {
  char: string;
  index: number;
  x: number;
  d: string;
};

export function placeNeonText(
  segments: readonly string[],
  wordGap = 6,
): { letters: PlacedLetter[]; width: number; viewW: number } {
  let x = 0;
  const letters: PlacedLetter[] = [];
  let index = 0;
  for (let s = 0; s < segments.length; s++) {
    if (s > 0) x += wordGap;
    for (const char of segments[s]) {
      const glyph = NEON_GLYPHS[char];
      if (!glyph) continue;
      letters.push({ char, index, x, d: glyph.d });
      x += glyph.w + NEON_GAP;
      index += 1;
    }
  }
  const last = letters[letters.length - 1];
  const width = last.x + NEON_GLYPHS[last.char].w;
  const viewW = width + NEON_VIEW_PAD * 2;
  return { letters, width, viewW };
}