import {
  GREEN_NEON,
  HOLIDAY_BERRY_NEON,
  MISTLETOE_BERRY_NEON,
  NEON_HIGHLIGHT,
} from "./neon-style";
import type { GiftCardsHolidayVariant } from "./gift-cards-holiday";
import { giftCardsHolidayGeometry } from "./neon-holiday-geometry";

type StrokePalette = {
  tube: string;
  edge: string;
  edgeOpacity: number;
  tubeWidth: number;
  edgeWidth: number;
  haloStrokeWidth: number;
  coreWidth: number;
  highlightWidth?: number;
  highlightOpacity?: number;
  filamentStops: readonly { offset: string; stopColor: string }[];
  haloBlurPx: readonly number[];
  haloColorMatrix: readonly string[];
};

function StrokeLayers({
  strokes,
  style,
  filamentId,
  filterId,
  flicker,
}: {
  strokes: { id: string; d: string }[];
  style: StrokePalette;
  filamentId: string;
  filterId: string;
  flicker?: string;
}) {
  const layer = (stroke: string, width: number, className?: string, opacity?: number) => (
    <g
      className={className}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    >
      {strokes.map((s) => (
        <path
          key={s.id}
          d={s.d}
          className="reserve-letter"
          data-flick={flicker}
        />
      ))}
    </g>
  );

  return (
  <>
      <g className="reserve-halo-level">
        <g filter={`url(#${filterId})`}>
          {layer(style.tube, style.haloStrokeWidth, undefined, undefined)}
        </g>
      </g>
      {layer(style.edge, style.edgeWidth, undefined, style.edgeOpacity)}
      {layer(style.tube, style.tubeWidth)}
      <g className="reserve-core">
        {layer(`url(#${filamentId})`, style.coreWidth)}
      </g>
      {style.highlightWidth != null && style.highlightOpacity != null ? (
        <g className="reserve-highlight">
          <g transform="translate(-0.5 -0.5)" opacity={style.highlightOpacity}>
            {layer(NEON_HIGHLIGHT, style.highlightWidth)}
          </g>
        </g>
      ) : null}
    </>
  );
}

function HolidayFilter({
  filterId,
  style,
  width,
  viewH,
}: {
  filterId: string;
  style: StrokePalette;
  width: number;
  viewH: number;
}) {
  return (
    <filter
      id={filterId}
      x="-90"
      y="-90"
      width={width + 180}
      height={viewH + 180}
      filterUnits="userSpaceOnUse"
      colorInterpolationFilters="sRGB"
    >
      {style.haloBlurPx.map((blur, i) => (
        <feGaussianBlur
          key={`blur-${i}`}
          in="SourceAlpha"
          stdDeviation={blur}
          result={`b${i}`}
        />
      ))}
      {style.haloBlurPx.map((_, i) => (
        <feColorMatrix
          key={`cm-${i}`}
          in={`b${i}`}
          type="matrix"
          values={style.haloColorMatrix[i]}
          result={`l${i}`}
        />
      ))}
      <feMerge>
        {([3, 2, 1, 0] as const).map((i) => (
          <feMergeNode key={i} in={`l${i}`} />
        ))}
      </feMerge>
    </filter>
  );
}

export function GiftCardsHolidayDecor({
  variant,
  filterPrefix,
  viewH,
  signWidth,
}: {
  variant: GiftCardsHolidayVariant;
  filterPrefix: string;
  viewH: number;
  signWidth: number;
}) {
  const geom = giftCardsHolidayGeometry(variant);
  const greenFilter = `${filterPrefix}-holiday-green`;
  const greenFilament = `${filterPrefix}-holiday-green-core`;
  const berryStyle =
    variant === "mistletoe" ? MISTLETOE_BERRY_NEON : HOLIDAY_BERRY_NEON;
  const berryFilter = `${filterPrefix}-holiday-berry`;
  const berryFilament = `${filterPrefix}-holiday-berry-core`;

  return (
    <g className="gift-cards-holiday" transform={geom.transform} aria-hidden="true">
      <defs>
        <linearGradient id={greenFilament} gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="24" y2="16">
          {GREEN_NEON.filamentStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
          ))}
        </linearGradient>
        <linearGradient id={berryFilament} gradientUnits="userSpaceOnUse" x1="0" y1="-4" x2="20" y2="12">
          {berryStyle.filamentStops.map((s) => (
            <stop key={s.offset} offset={s.offset} stopColor={s.stopColor} />
          ))}
        </linearGradient>
        <HolidayFilter filterId={greenFilter} style={GREEN_NEON} width={signWidth} viewH={viewH} />
        <HolidayFilter
          filterId={berryFilter}
          style={berryStyle}
          width={signWidth}
          viewH={viewH}
        />
      </defs>
      <StrokeLayers
        strokes={geom.green}
        style={GREEN_NEON}
        filamentId={greenFilament}
        filterId={greenFilter}
        flicker="c"
      />
      <StrokeLayers
        strokes={geom.berries}
        style={variant === "mistletoe" ? MISTLETOE_BERRY_NEON : HOLIDAY_BERRY_NEON}
        filamentId={berryFilament}
        filterId={berryFilter}
        flicker="c"
      />
      {geom.berryGlints?.length ? (
        <g className="reserve-highlight" opacity={0.85}>
          {geom.berryGlints.map((s) => (
            <path
              key={s.id}
              d={s.d}
              className="reserve-letter"
              fill="none"
              stroke={NEON_HIGHLIGHT}
              strokeWidth={0.35}
              strokeLinecap="round"
              data-flick="c"
            />
          ))}
        </g>
      ) : null}
    </g>
  );
}