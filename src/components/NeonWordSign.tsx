import type { ReactNode } from "react";
import {
  NEON_VIEW_H,
  NEON_VIEW_PAD,
  NEON_VIEW_TOP,
  type PlacedLetter,
  placeNeonText,
} from "./neon-glyphs";
import { NEON_HIGHLIGHT, WORD_NEON } from "./neon-style";

export type NeonWordSignProps = {
  segments: readonly string[];
  wordGap?: number;
  filterId: string;
  viewH?: number;
  /** Letter index that buzzes on the shared neon flicker schedule. */
  flickerAt?: number;
  /** Cursor-tracking tube glint (reservations only). */
  highlight?: boolean;
  /** Extra neon art inside the same viewBox (e.g. holiday decor on gift cards). */
  decor?: ReactNode;
};

function splitLetters(letters: readonly PlacedLetter[], flickerAt?: number) {
  if (flickerAt === undefined) {
    return { steady: letters, flicker: null as PlacedLetter | null };
  }
  const flicker = letters.find((l) => l.index === flickerAt) ?? null;
  const steady = letters.filter((l) => l.index !== flickerAt);
  return { steady, flicker };
}

function UnlitLayer({
  letters,
  stroke,
  width,
}: {
  letters: readonly PlacedLetter[];
  stroke: string;
  width: number;
}) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {letters.map((letter) => (
        <path
          key={letter.index}
          d={letter.d}
          transform={`translate(${letter.x} 0)`}
          className="reserve-letter-off"
        />
      ))}
    </g>
  );
}

function Layer({
  letters,
  stroke,
  width,
  className,
}: {
  letters: readonly PlacedLetter[];
  stroke: string;
  width: number;
  className?: string;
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
        />
      ))}
    </g>
  );
}

function ScheduledFlickerStack({
  letter,
  style,
  filamentId,
  filterId,
  highlight,
}: {
  letter: PlacedLetter;
  style: (typeof WORD_NEON);
  filamentId: string;
  filterId: string;
  highlight: boolean;
}) {
  const letters = [letter] as const;
  return (
  <g className="reserve-scheduled-flick">
    <UnlitLayer letters={letters} stroke={style.unlitGlass} width={style.edgeWidth} />
    <g className="reserve-halo-level">
      <g filter={`url(#${filterId})`}>
        <Layer letters={letters} stroke={style.tube} width={style.haloStrokeWidth} />
      </g>
    </g>
    <g opacity={style.edgeOpacity}>
      <Layer letters={letters} stroke={style.edge} width={style.edgeWidth} />
    </g>
    <Layer letters={letters} stroke={style.tube} width={style.tubeWidth} />
    <g className="reserve-core">
      <Layer letters={letters} stroke={`url(#${filamentId})`} width={style.coreWidth} />
    </g>
    {highlight ? (
      <g className="reserve-highlight">
        <g transform="translate(-0.5 -0.5)" opacity={style.highlightOpacity}>
          <Layer letters={letters} stroke={NEON_HIGHLIGHT} width={style.highlightWidth} />
        </g>
      </g>
    ) : null}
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
  decor,
}: NeonWordSignProps) {
  const { letters, width, viewW } = placeNeonText(segments, wordGap);
  const { steady, flicker } = splitLetters(letters, flickerAt);
  const filamentId = `${filterId}-filament`;
  const style = WORD_NEON;

  return (
    <svg
      className="reserve-art"
      viewBox={`${-NEON_VIEW_PAD} ${NEON_VIEW_TOP} ${viewW} ${viewH}`}
      overflow="visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={filamentId}
          gradientUnits="userSpaceOnUse"
          x1={-NEON_VIEW_PAD}
          y1={NEON_VIEW_TOP}
          x2={viewW}
          y2={viewH}
        >
          {style.filamentStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
          ))}
        </linearGradient>
        <filter
          id={filterId}
          x="-90"
          y="-90"
          width={width + 180}
          height={viewH + 180}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation={style.haloBlurPx[0]}
            result="b1"
          />
          <feColorMatrix
            in="b1"
            type="matrix"
            values={style.haloColorMatrix[0]}
            result="l1"
          />
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation={style.haloBlurPx[1]}
            result="b2"
          />
          <feColorMatrix
            in="b2"
            type="matrix"
            values={style.haloColorMatrix[1]}
            result="l2"
          />
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation={style.haloBlurPx[2]}
            result="b3"
          />
          <feColorMatrix
            in="b3"
            type="matrix"
            values={style.haloColorMatrix[2]}
            result="l3"
          />
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation={style.haloBlurPx[3]}
            result="b4"
          />
          <feColorMatrix
            in="b4"
            type="matrix"
            values={style.haloColorMatrix[3]}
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
        {steady.length > 0 ? (
          <>
            <g className="reserve-halo-level">
              <g filter={`url(#${filterId})`}>
                <Layer letters={steady} stroke={style.tube} width={style.haloStrokeWidth} />
              </g>
            </g>
            <g opacity={style.edgeOpacity}>
              <Layer letters={steady} stroke={style.edge} width={style.edgeWidth} />
            </g>
            <Layer letters={steady} stroke={style.tube} width={style.tubeWidth} />
            <g className="reserve-core">
              <Layer letters={steady} stroke={`url(#${filamentId})`} width={style.coreWidth} />
            </g>
            {highlight ? (
              <g className="reserve-highlight">
                <g transform="translate(-0.5 -0.5)" opacity={style.highlightOpacity}>
                  <Layer letters={steady} stroke={NEON_HIGHLIGHT} width={style.highlightWidth} />
                </g>
              </g>
            ) : null}
          </>
        ) : null}
        {flicker ? (
          <ScheduledFlickerStack
            letter={flicker}
            style={style}
            filamentId={filamentId}
            filterId={filterId}
            highlight={highlight}
          />
        ) : null}
        {decor}
      </g>
    </svg>
  );
}