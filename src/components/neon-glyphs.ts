/** Typewriter slab neon tube paths — baseline y=14, x-height y=4, ascender y=0. */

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
  o: { w: 12, d: "M6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C9 14 10.8 12 10.8 9 C10.8 6 9 4 6 4 Z" },
  n: {
    w: 15,
    d: "M1.8 4.4 L5 4 V14 M1.2 14 H8.6 M5 8 C5 5.4 6.8 4 9 4 C11.4 4 12.6 5.4 12.6 8 V14 M10 14 H14.2",
  },
  c: {
    w: 11,
    d: "M10.2 6.2 C8.8 4.4 7.2 4 5.4 4 C2.6 4 1.2 6 1.2 9 C1.2 12 2.6 14 5.4 14 C7.2 14 8.8 13 10.2 11.2",
  },
  f: {
    w: 11,
    d: "M5.4 0.2 V14 M1.2 14 H9.2 M1.2 4.2 H9.4 M5.4 0.2 C5.2 0.8 5.8 1.2 6.8 0.6",
  },
  g: {
    w: 12,
    d: "M1.8 4.4 L5 4 V14 M1.2 14 H8.2 M2 5.6 C3.2 4.4 4.6 4 6 4 C8.6 4 9.8 5.4 9.8 7.8 V11.2 M9.8 11.2 V14 M9.8 14 V17.6 C9.8 16.4 9 15.2 7.4 15.2 C5.8 15.2 4.6 16.2 3.6 17.4",
  },
  d: {
    w: 12,
    d: "M1.8 4.4 L5 4 V14 M1.2 14 H8.4 M2 5.6 C3.2 4.4 4.6 4 6 4 C8.6 4 9.8 5.4 9.8 7.8 V14 M9.6 4.2 L9.2 4 V14",
  },
};

export const NEON_GAP = 3.2;
export const NEON_VIEW_H = 34;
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