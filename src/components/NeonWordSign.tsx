import {
  NEON_VIEW_H,
  NEON_VIEW_PAD,
  NEON_VIEW_TOP,
  type PlacedLetter,
  placeNeonText,
} from "./neon-glyphs";

export type NeonWordSignProps = {
  segments: readonly string[];
  wordGap?: number;
  filterId: string;
  viewH?: number;
  /** Indices of letters that get data-flick a and b. */
  flickerAt?: readonly [number, number];
  /** Cursor-tracking tube glint (reservations only). */
  highlight?: boolean;
};

function Layer({
  letters,
  stroke,
  width,
  className,
  flickerAt,
}: {
  letters: PlacedLetter[];
  stroke: string;
  width: number;
  className?: string;
  flickerAt?: readonly [number, number];
}) {
  return (
    <g
      className={className}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {letters.map((letter) => (
        <path
          key={letter.index}
          d={letter.d}
          transform={`translate(${letter.x} 0)`}
          className="reserve-letter"
          style={{ ["--i" as string]: letter.index }}
          data-flick={
            flickerAt && letter.index === flickerAt[0]
              ? "a"
              : flickerAt && letter.index === flickerAt[1]
                ? "b"
                : undefined
          }
        />
      ))}
    </g>
  );
}

export function NeonWordSign({
  segments,
  wordGap = 6,
  filterId,
  viewH = NEON_VIEW_H,
  flickerAt,
  highlight = false,
}: NeonWordSignProps) {
  const { letters, width, viewW } = placeNeonText(segments, wordGap);

  return (
    <svg
      className="reserve-art"
      viewBox={`${-NEON_VIEW_PAD} ${NEON_VIEW_TOP} ${viewW} ${viewH}`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter
          id={filterId}
          x="-90"
          y="-90"
          width={width + 180}
          height={viewH + 180}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.6" result="b1" />
          <feColorMatrix
            in="b1"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 0.6  0 0 0 0 0.46  0 0 0 0.85 0"
            result="l1"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b2" />
          <feColorMatrix
            in="b2"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 0.24  0 0 0 0 0.16  0 0 0 1.25 0"
            result="l2"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.6" result="b3" />
          <feColorMatrix
            in="b3"
            type="matrix"
            values="0 0 0 0 0.95  0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 1.45 0"
            result="l3"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation="11.5" result="b4" />
          <feColorMatrix
            in="b4"
            type="matrix"
            values="0 0 0 0 0.86  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 1.2 0"
            result="l4"
          />
          <feMerge>
            <feMergeNode in="l4" />
            <feMergeNode in="l3" />
            <feMergeNode in="l2" />
            <feMergeNode in="l1" />
          </feMerge>
        </filter>
      </defs>
      <g className="reserve-tube">
        <g className="reserve-halo-level">
          <g filter={`url(#${filterId})`}>
            <Layer letters={letters} stroke="#ff2a3c" width={2.4} flickerAt={flickerAt} />
          </g>
        </g>
        <g opacity={0.8}>
          <Layer letters={letters} stroke="#7a0712" width={2.9} flickerAt={flickerAt} />
        </g>
        <Layer letters={letters} stroke="#e0101e" width={2.3} flickerAt={flickerAt} />
        <g className="reserve-core">
          <Layer letters={letters} stroke="#ffc4b8" width={0.8} flickerAt={flickerAt} />
        </g>
        {highlight ? (
          <g className="reserve-highlight">
            <g transform="translate(-0.5 -0.5)" opacity={0.6}>
              <Layer letters={letters} stroke="#f7fcff" width={0.5} flickerAt={flickerAt} />
            </g>
          </g>
        ) : null}
      </g>
    </svg>
  );
}