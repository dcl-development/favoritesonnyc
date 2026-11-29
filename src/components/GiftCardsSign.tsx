/** Gift cards link as neon lettering: same tube construction as ReserveSign, without the
 *  cursor-tracking highlight. A couple of letters use spill-flicker-half on its own schedule. */

import { GLYPHS as baseGlyphs } from "./ReserveSign";

type Glyph = { w: number; d: string };

const GLYPHS: Record<string, Glyph> = {
  ...baseGlyphs,
  g: {
    w: 12,
    d: "M9.6 9 C9.6 6.2 8 4 6 4 C3 4 1.2 6 1.2 9 C1.2 12 3 14 6 14 C8 14 9.4 13 10.2 11.4 M10.2 11.4 V17.2 M9.4 17.2 H11.2",
  },
  f: {
    w: 10,
    d: "M4.6 0.6 V14 M1.2 4.2 H8.4 M5.4 8.8 C5.4 6.4 6.8 4.6 9.2 4.6",
  },
  c: {
    w: 11,
    d: "M9.4 6 C8.2 4.4 6.8 4 5.2 4 C2.4 4 1.2 6 1.2 9 C1.2 12 2.4 14 5.2 14 C6.8 14 8.2 13.2 9.4 11.4",
  },
  d: {
    w: 12,
    d: "M2 5.6 C3.2 4.4 4.6 4 6 4 C8.6 4 9.8 5.4 9.8 7.8 V14 M9.8 4.2 V14",
  },
};

const GAP = 3.2;
const WORD_GAP = 6;

const WORDS = ["gift", "cards"] as const;

export const giftLetters = (() => {
  let x = 0;
  const out: { char: string; index: number; x: number; d: string }[] = [];
  let index = 0;
  for (let w = 0; w < WORDS.length; w++) {
    if (w > 0) x += WORD_GAP;
    for (const char of WORDS[w]) {
      const glyph = GLYPHS[char];
      out.push({ char, index, x, d: glyph.d });
      x += glyph.w + GAP;
      index += 1;
    }
  }
  return out;
})();

const last = giftLetters[giftLetters.length - 1];
const LAST_W = GLYPHS[last.char].w;
export const GIFT_WIDTH = last.x + LAST_W;
export const GIFT_VIEWBOX = { x: -6, y: -9, w: GIFT_WIDTH + 12, h: 36 };

function Layer({ stroke, width, className }: { stroke: string; width: number; className?: string }) {
  return (
    <g
      className={className}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {giftLetters.map((letter) => (
        <path
          key={letter.index}
          d={letter.d}
          transform={`translate(${letter.x} 0)`}
          className="gift-cards-letter"
          style={{ ["--i" as string]: letter.index }}
          data-flick={letter.char === "i" && letter.index === 1 ? "a" : letter.char === "s" && letter.index === 8 ? "b" : undefined}
        />
      ))}
    </g>
  );
}

export function GiftCardsSign() {
  return (
    <svg
      className="gift-cards-art"
      viewBox={`${GIFT_VIEWBOX.x} ${GIFT_VIEWBOX.y} ${GIFT_VIEWBOX.w} ${GIFT_VIEWBOX.h}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter
          id="gift-cards-halo"
          x="-90"
          y="-90"
          width={GIFT_WIDTH + 180}
          height="216"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.6" result="b1" />
          <feColorMatrix in="b1" type="matrix" values="0 0 0 0 1  0 0 0 0 0.6  0 0 0 0 0.46  0 0 0 0.85 0" result="l1" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b2" />
          <feColorMatrix in="b2" type="matrix" values="0 0 0 0 1  0 0 0 0 0.24  0 0 0 0 0.16  0 0 0 1.25 0" result="l2" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.6" result="b3" />
          <feColorMatrix in="b3" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 1.45 0" result="l3" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="11.5" result="b4" />
          <feColorMatrix in="b4" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 1.2 0" result="l4" />
          <feMerge>
            <feMergeNode in="l4" />
            <feMergeNode in="l3" />
            <feMergeNode in="l2" />
            <feMergeNode in="l1" />
          </feMerge>
        </filter>
      </defs>
      <g className="gift-cards-tube">
        <g className="gift-cards-halo-level">
          <g filter="url(#gift-cards-halo)">
            <Layer stroke="#ff2a3c" width={2.4} />
          </g>
        </g>
        <g opacity={0.8}>
          <Layer stroke="#7a0712" width={2.9} />
        </g>
        <Layer stroke="#e0101e" width={2.3} />
        <g className="gift-cards-core">
          <Layer stroke="#ffc4b8" width={0.8} />
        </g>
      </g>
    </svg>
  );
}