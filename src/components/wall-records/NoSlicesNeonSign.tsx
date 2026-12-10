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
  tubeWidth: 2.1,
  edgeWidth: 2.6,
  haloStrokeWidth: 2.2,
  coreWidth: 0.55,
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
  tube: "#42f58c",
  edge: "#1a9a52",
  tubeWidth: 1.65,
  edgeWidth: 2.05,
  haloStrokeWidth: 1.75,
  coreWidth: 0.45,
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

/** Red prohibition ring and slash */
const PROHIBITION = [
  "M50 13a37 37 0 1 0 0.01 0",
  "M22 28 L78 74",
] as const;

/** Hand-drawn script "slices" — invented lettering, no real logo */
const SLICES_SCRIPT = [
  "M24 54 C20 44 30 38 38 42 C44 45 36 58 28 54 C24 50 30 44 36 48",
  "M40 52 C40 42 48 38 54 44 C58 48 56 56 48 56 C44 56 42 52 44 48",
  "M58 40 L62 54 M60 40 L60 54",
  "M66 42 C72 40 78 46 76 52 C74 58 66 58 68 50 C70 44 76 46 78 52",
  "M80 54 C86 52 90 46 86 42 C82 38 78 44 80 50",
  "M92 54 C98 52 100 46 96 42 C92 38 88 44 90 50",
] as const;

function NeonFilter({
  id,
  style,
}: {
  id: string;
  style: NeonTubeStyle;
}) {
  const filamentId = `${id}-filament`;
  return (
    <>
      <linearGradient id={filamentId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100">
        {style.filamentStops.map((s) => (
          <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
        ))}
      </linearGradient>
      <filter id={id} x="-40" y="-40" width="180" height="180" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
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

function TubeGroup({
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
      <g className="reserve-highlight" opacity={0.35}>
        {layer(NEON_HIGHLIGHT, style.coreWidth * 0.85)}
      </g>
    </g>
  );
}

/** Shop-style “no slices” neon: green script in a red prohibition circle. */
export function NoSlicesNeonSign() {
  return (
    <svg
      className="reserve-art wall-no-slices-art"
      viewBox="0 0 100 100"
      overflow="visible"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <NeonFilter id="wall-no-slices-red" style={RED} />
        <NeonFilter id="wall-no-slices-green" style={GREEN} />
      </defs>
      <TubeGroup
        paths={PROHIBITION}
        pathClass="reserve-prohibition"
        style={RED}
        filterId="wall-no-slices-red"
      />
      <g transform="translate(0 2) scale(0.92) translate(4 2)">
        <TubeGroup
          paths={SLICES_SCRIPT}
          pathClass="reserve-letter"
          style={GREEN}
          filterId="wall-no-slices-green"
        />
      </g>
    </svg>
  );
}