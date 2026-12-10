import { placeNeonText, type PlacedLetter } from "../neon-glyphs";
import { NEON_HIGHLIGHT } from "../neon-style";
import "./wall-records.css";

type NeonTubeStyle = {
  tube: string;
  edge: string;
  tubeWidth: number;
  edgeWidth: number;
  haloStrokeWidth: number;
  coreWidth: number;
  filamentStops: readonly { offset: string; stopColor: string }[];
  haloBlurPx: readonly number[];
  haloColorMatrix: readonly string[];
};

const RED: NeonTubeStyle = {
  tube: "#ff3a24",
  edge: "#b00810",
  tubeWidth: 2.35,
  edgeWidth: 2.9,
  haloStrokeWidth: 2.45,
  coreWidth: 0.62,
  filamentStops: [
    { offset: "0%", stopColor: "#fff4ea" },
    { offset: "50%", stopColor: "#ffe6d8" },
    { offset: "100%", stopColor: "#ffe6d8" },
  ],
  haloBlurPx: [0.5, 1.4, 3.85, 9.5] as const,
  haloColorMatrix: [
    "0 0 0 0 1  0 0 0 0 0.6  0 0 0 0 0.46  0 0 0 0.85 0",
    "0 0 0 0 1  0 0 0 0 0.24  0 0 0 0 0.16  0 0 0 1.25 0",
    "0 0 0 0 0.95  0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 1.45 0",
    "0 0 0 0 0.86  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 1.2 0",
  ] as const,
};

const GREEN: NeonTubeStyle = {
  tube: "#45ff94",
  edge: "#1a9a52",
  tubeWidth: 2.05,
  edgeWidth: 2.55,
  haloStrokeWidth: 2.15,
  coreWidth: 0.52,
  filamentStops: [
    { offset: "0%", stopColor: "#f2fff6" },
    { offset: "45%", stopColor: "#d8ffe8" },
    { offset: "100%", stopColor: "#e6fff0" },
  ],
  haloBlurPx: RED.haloBlurPx,
  haloColorMatrix: [
    "0 0 0 0 0.35  0 0 0 0 1  0 0 0 0 0.55  0 0 0 0.85 0",
    "0 0 0 0 0.18  0 0 0 0 0.78  0 0 0 0 0.38  0 0 0 1.2 0",
    "0 0 0 0 0.12  0 0 0 0 0.62  0 0 0 0 0.28  0 0 0 1.35 0",
    "0 0 0 0 0.1  0 0 0 0 0.5  0 0 0 0 0.22  0 0 0 1.1 0",
  ] as const,
};

const PROHIBITION = ["M60 9a51 51 0 1 0 0.01 0", "M19 21 L101 99"] as const;

function NeonFilter({ id, style }: { id: string; style: NeonTubeStyle }) {
  const filamentId = `${id}-filament`;
  return (
    <>
      <linearGradient id={filamentId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="120">
        {style.filamentStops.map((s) => (
          <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
        ))}
      </linearGradient>
      <filter id={id} x="-50" y="-50" width="220" height="220" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[0]} result="b1" />
        <feColorMatrix in="b1" type="matrix" values={style.haloColorMatrix[0]} result="l1" />
        <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[1]} result="b2" />
        <feColorMatrix in="b2" type="matrix" values={style.haloColorMatrix[1]} result="l2" />
        <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[2]} result="b3" />
        <feColorMatrix in="b3" type="matrix" values={style.haloColorMatrix[2]} result="l3" />
        <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[3]} result="b4" />
        <feColorMatrix in="b4" type="matrix" values={style.haloColorMatrix[3]} result="l4" />
        <feMerge>
          <feMergeNode in="l4" />
          <feMergeNode in="l3" />
          <feMergeNode in="l2" />
          <feMergeNode in="l1" />
        </feMerge>
      </filter>
    </>
  );
}

function LetterLayer({
  letters,
  stroke,
  width,
  pathClass,
}: {
  letters: readonly PlacedLetter[];
  stroke: string;
  width: number;
  pathClass: string;
}) {
  return (
    <g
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
          className={pathClass}
          transform={`translate(${letter.x} 0)`}
        />
      ))}
    </g>
  );
}

function TubeLetters({
  letters,
  pathClass,
  style,
  filterId,
}: {
  letters: readonly PlacedLetter[];
  pathClass: string;
  style: NeonTubeStyle;
  filterId: string;
}) {
  const filamentId = `${filterId}-filament`;
  return (
    <g className="reserve-tube">
      <g className="reserve-halo-level">
        <g filter={`url(#${filterId})`}>
          <LetterLayer letters={letters} stroke={style.tube} width={style.haloStrokeWidth} pathClass={pathClass} />
        </g>
      </g>
      <g opacity={0.92}>
        <LetterLayer letters={letters} stroke={style.edge} width={style.edgeWidth} pathClass={pathClass} />
      </g>
      <LetterLayer letters={letters} stroke={style.tube} width={style.tubeWidth} pathClass={pathClass} />
      <g className="reserve-core">
        <LetterLayer letters={letters} stroke={`url(#${filamentId})`} width={style.coreWidth} pathClass={pathClass} />
      </g>
      <g className="reserve-highlight" opacity={0.35}>
        <LetterLayer letters={letters} stroke={NEON_HIGHLIGHT} width={style.coreWidth * 0.85} pathClass={pathClass} />
      </g>
    </g>
  );
}

function TubePaths({
  paths,
  pathClass,
  style,
  filterId,
}: {
  paths: readonly string[];
  pathClass: string;
  style: NeonTubeStyle;
  filterId: string;
}) {
  const filamentId = `${filterId}-filament`;
  const layer = (stroke: string, w: number, extra?: string) => (
    <g
      fill="none"
      stroke={stroke}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={extra}
    >
      {paths.map((d) => (
        <path key={d} d={d} className={pathClass} />
      ))}
    </g>
  );
  return (
    <g className="reserve-tube">
      <g className="reserve-halo-level">
        <g filter={`url(#${filterId})`}>{layer(style.tube, style.haloStrokeWidth)}</g>
      </g>
      <g opacity={0.92}>{layer(style.edge, style.edgeWidth)}</g>
      {layer(style.tube, style.tubeWidth)}
      <g className="reserve-core">{layer(`url(#${filamentId})`, style.coreWidth)}</g>
    </g>
  );
}

/** Shop-style “no slices” neon: legible green “slices” in a red prohibition circle. */
export function NoSlicesNeonSign() {
  const { letters, viewW } = placeNeonText(["slices"]);
  const scale = 1.02;
  const textW = viewW * scale;
  const offsetX = (120 - textW) / 2;
  const offsetY = 41;

  return (
    <svg
      className="reserve-art wall-no-slices-art"
      viewBox="0 0 120 120"
      overflow="visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <NeonFilter id="wall-no-slices-red" style={RED} />
        <NeonFilter id="wall-no-slices-green" style={GREEN} />
      </defs>
      <TubePaths
        paths={PROHIBITION}
        pathClass="reserve-prohibition"
        style={RED}
        filterId="wall-no-slices-red"
      />
      <g className="wall-slices-text" transform={`translate(${offsetX} ${offsetY}) scale(${scale})`}>
        <TubeLetters
          letters={letters}
          pathClass="reserve-letter"
          style={GREEN}
          filterId="wall-no-slices-green"
        />
      </g>
    </svg>
  );
}