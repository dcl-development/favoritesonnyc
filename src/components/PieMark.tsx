import { useId } from "react";
import { PIE_TUBE } from "@/marks/pie-geometry";
import { NEON_HIGHLIGHT, PIE_NEON } from "./neon-style";

// Paths in src/marks/pie-mark.svg are true arcs and straight lines.
// Color, core, and glow are a style on top of that locked geometry.
// Stroke, core, halo, and highlight are 12.5% heavier than the locked widths.
const WEIGHT = 1.125;
const TUBES = [PIE_TUBE.ring, PIE_TUBE.slice, PIE_TUBE.crust] as const;
const SLICE_CRUST = [PIE_TUBE.slice, PIE_TUBE.crust] as const;

// Corners and open ends run a little hotter than the straight runs.
const BENDS = [
  [132.28, 195.77],
  [241.69, 126.61],
  [157.64, 56.65],
  [165.77, 6.08],
  [275.66, 98.53],
  [258.79, 112.3],
  [159.73, 34.21],
  [249.05, 140.48],
  [140.81, 62.07],
] as const;

type PieTube = (typeof TUBES)[number];

function Tubes({
  stroke,
  width,
  tubes = TUBES,
}: {
  stroke: string;
  width?: number;
  tubes?: readonly PieTube[];
}) {
  return (
    <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
      {tubes.map((tube) => (
        <path key={tube.d} d={tube.d} strokeWidth={(width ?? tube.width) * WEIGHT} />
      ))}
    </g>
  );
}

export function PieMark({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const glowId = `pie-glow-${uid}`;
  const glassId = `pie-glass-${uid}`;
  const filamentId = `pie-filament-${uid}`;
  const haloId = `pie-halo-${uid}`;
  const style = PIE_NEON;

  return (
    <svg
      className={className}
      viewBox="0 0 286 320"
      fill="none"
      overflow="visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={glassId} gradientUnits="userSpaceOnUse" x1="18" y1="24" x2="268" y2="308">
          {style.glassStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
          ))}
        </linearGradient>
        <linearGradient id={filamentId} gradientUnits="userSpaceOnUse" x1="36" y1="12" x2="246" y2="286">
          {style.filamentStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
          ))}
        </linearGradient>
        <filter
          id={glowId}
          x="-42"
          y="-46"
          width="372"
          height="412"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.glowFlood[0].blurScale * WEIGHT} result="tight" />
          <feFlood floodColor={style.glowFlood[0].color} floodOpacity={style.glowFlood[0].opacity} result="tightInk" />
          <feComposite in="tightInk" in2="tight" operator="in" result="tightGlow" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.glowFlood[1].blurScale * WEIGHT} result="mid" />
          <feFlood floodColor={style.glowFlood[1].color} floodOpacity={style.glowFlood[1].opacity} result="midInk" />
          <feComposite in="midInk" in2="mid" operator="in" result="midGlow" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.glowFlood[2].blurScale * WEIGHT} result="soft" />
          <feFlood floodColor={style.glowFlood[2].color} floodOpacity={style.glowFlood[2].opacity} result="softInk" />
          <feComposite in="softInk" in2="soft" operator="in" result="softGlow" />
          <feMerge>
            <feMergeNode in="softGlow" />
            <feMergeNode in="midGlow" />
            <feMergeNode in="tightGlow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter
          id={haloId}
          x="-360"
          y="-360"
          width="1006"
          height="1040"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[0]} result="b1" />
          <feColorMatrix
            in="b1"
            type="matrix"
            values={style.haloColorMatrix[0]}
            result="l1"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[1]} result="b2" />
          <feColorMatrix
            in="b2"
            type="matrix"
            values={style.haloColorMatrix[1]}
            result="l2"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[2]} result="b3" />
          <feColorMatrix
            in="b3"
            type="matrix"
            values={style.haloColorMatrix[2]}
            result="l3"
          />
          <feGaussianBlur in="SourceAlpha" stdDeviation={style.haloBlurPx[3]} result="b4" />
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
      <g className="pie-halo-level">
        <g filter={`url(#${haloId})`}>
          <Tubes stroke={style.tubeHalo} tubes={[PIE_TUBE.ring]} />
        </g>
        <g className="pie-halo" filter={`url(#${haloId})`}>
          <Tubes stroke={style.tubeHalo} tubes={[PIE_TUBE.slice, PIE_TUBE.crust]} />
        </g>
      </g>
      <g className="pie-tube-off">
        <Tubes stroke={style.unlitGlass} tubes={SLICE_CRUST} />
      </g>
      <svg viewBox="0 0 286 320" x="0" y="0" width="286" height="320" overflow="visible" filter={`url(#${glowId})`}>
        <Tubes stroke={`url(#${glassId})`} tubes={[PIE_TUBE.ring]} />
        <g className="pie-flicker">
          <Tubes stroke={`url(#${glassId})`} tubes={SLICE_CRUST} />
          {BENDS.map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={5 * WEIGHT}
              fill={style.bendHot}
              opacity={style.bendHotOpacity}
            />
          ))}
        </g>
      </svg>
      <g className="pie-core">
        <Tubes stroke={`url(#${filamentId})`} width={style.coreStrokeWidth} tubes={[PIE_TUBE.ring]} />
        <g className="pie-flicker">
          <Tubes stroke={`url(#${filamentId})`} width={style.coreStrokeWidth} tubes={SLICE_CRUST} />
          {BENDS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={1.7 * WEIGHT} fill={style.coreBendFill} />
          ))}
        </g>
      </g>
      <g className="pie-highlight">
        <g transform={`translate(${-2.8 * WEIGHT} ${-2.8 * WEIGHT})`}>
          <g opacity={style.highlightOpacity}>
            <Tubes stroke={NEON_HIGHLIGHT} width={style.highlightStrokeWidth} tubes={[PIE_TUBE.ring]} />
            <g className="pie-flicker">
              <Tubes stroke={NEON_HIGHLIGHT} width={style.highlightStrokeWidth} tubes={SLICE_CRUST} />
            </g>
          </g>
          <path
            className="pie-glint"
            d={PIE_TUBE.ring.d}
            fill="none"
            stroke={style.glintStroke}
            strokeWidth={4 * WEIGHT}
            strokeLinecap="round"
            strokeDasharray="36 780"
          />
        </g>
      </g>
    </svg>
  );
}