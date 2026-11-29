/** Shared neon palette and layer weights for PieMark and NeonWordSign. */

export const NEON_TUBE = "#ff3a24" as const;
export const NEON_HIGHLIGHT = "#f7fcff" as const;

/** Hot core fill along the pie filament and word cores. */
export const NEON_FILAMENT_STOPS = [
  { offset: "0%", stopColor: "#fff4ea" },
  { offset: "34%", stopColor: "#ffe6d8" },
  { offset: "58%", stopColor: "#fff0e4" },
  { offset: "100%", stopColor: "#ffe6d8" },
] as const;

/** Pie glass tube gradient (unchanged look). */
export const PIE_GLASS_STOPS = [
  { offset: "0%", stopColor: "#ff4630" },
  { offset: "22%", stopColor: "#f0201a" },
  { offset: "46%", stopColor: "#ff4a34" },
  { offset: "68%", stopColor: "#ec1c16" },
  { offset: "84%", stopColor: "#ff3a28" },
  { offset: "100%", stopColor: "#ff4630" },
] as const;

export const PIE_NEON = {
  tubeHalo: NEON_TUBE,
  glassStops: PIE_GLASS_STOPS,
  filamentStops: NEON_FILAMENT_STOPS,
  bendHot: "#ff241c",
  bendHotOpacity: 0.55,
  coreBendFill: "#ffd6d0",
  coreStrokeWidth: 3.15,
  highlightOpacity: 0.55,
  highlightStrokeWidth: 2,
  glintStroke: "#fff",
  flickerStroke: "#2a0408",
  glowFlood: [
    { blurScale: 3, color: "#8c0610", opacity: 0.4 },
    { blurScale: 6.5, color: "#c01018", opacity: 0.2 },
    { blurScale: 10, color: "#e0141c", opacity: 0.11 },
  ],
  haloBlurPx: [3, 9, 24, 60] as const,
  haloColorMatrix: [
    "0 0 0 0 1  0 0 0 0 0.6  0 0 0 0 0.46  0 0 0 0.85 0",
    "0 0 0 0 1  0 0 0 0 0.24  0 0 0 0 0.16  0 0 0 1.25 0",
    "0 0 0 0 0.95  0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 1.45 0",
    "0 0 0 0 0.86  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 1.2 0",
  ] as const,
} as const;

/** Vivid green holiday tubing (leaves); pale core reads as lit filament. */
export const GREEN_FILAMENT_STOPS = [
  { offset: "0%", stopColor: "#eefff0" },
  { offset: "40%", stopColor: "#c8ffd0" },
  { offset: "100%", stopColor: "#d8ffe0" },
] as const;

export const GREEN_NEON = {
  tube: "#39ff5c",
  edge: "#0a7a1c",
  edgeOpacity: 0.92,
  tubeWidth: 2.2,
  edgeWidth: 2.8,
  haloStrokeWidth: 2.1,
  coreWidth: 0.58,
  highlightWidth: 0.45,
  highlightOpacity: 0.48,
  filamentStops: GREEN_FILAMENT_STOPS,
  /** Tighter than word signs so leaf edges stay crisp at small sizes. */
  haloBlurPx: [0.35, 1.05, 2.75, 7] as const,
  haloColorMatrix: [
    "0 0 0 0 0.22  0 0 0 0 1  0 0 0 0 0.36  0 0 0 0.85 0",
    "0 0 0 0 0.12  0 0 0 0 0.95  0 0 0 0 0.22  0 0 0 1.25 0",
    "0 0 0 0 0.1  0 0 0 0 0.82  0 0 0 0 0.18  0 0 0 1.45 0",
    "0 0 0 0 0.08  0 0 0 0 0.7  0 0 0 0 0.14  0 0 0 1.2 0",
  ] as const,
} as const;

/** Pale tubing for mistletoe berries (not pie red). */
export const MISTLETOE_BERRY_NEON = {
  tube: "#f4fff6",
  edge: "#8aa892",
  edgeOpacity: 0.85,
  tubeWidth: 1.9,
  edgeWidth: 2.35,
  haloStrokeWidth: 1.95,
  coreWidth: 0.5,
  filamentStops: [
    { offset: "0%", stopColor: "#ffffff" },
    { offset: "50%", stopColor: "#f0fff4" },
    { offset: "100%", stopColor: "#e8fff0" },
  ] as const,
  haloBlurPx: GREEN_NEON.haloBlurPx,
  haloColorMatrix: GREEN_NEON.haloColorMatrix,
} as const;

/** Word signs: pie-style tube/core, tuned for crisper lettering. */
export const WORD_NEON = {
  tube: NEON_TUBE,
  /** Darker rim so thin strokes stay readable in daylight. */
  edge: "#b00810",
  edgeOpacity: 0.92,
  tubeWidth: 2.3,
  edgeWidth: 2.9,
  haloStrokeWidth: 2.4,
  coreWidth: 0.6,
  highlightWidth: 0.5,
  highlightOpacity: 0.55,
  filamentStops: NEON_FILAMENT_STOPS,
  /** Tighter halos than pie default word filter (was 0.6 / 1.7 / 4.6 / 11.5). */
  haloBlurPx: [0.5, 1.4, 3.85, 9.5] as const,
  haloColorMatrix: PIE_NEON.haloColorMatrix,
} as const;

/** Holly berries: word-red tubing, modest halo at berry scale. */
export const HOLIDAY_BERRY_NEON = {
  tube: WORD_NEON.tube,
  edge: WORD_NEON.edge,
  edgeOpacity: WORD_NEON.edgeOpacity,
  tubeWidth: 2,
  edgeWidth: 2.5,
  haloStrokeWidth: 2.05,
  coreWidth: 0.52,
  filamentStops: WORD_NEON.filamentStops,
  haloBlurPx: GREEN_NEON.haloBlurPx,
  haloColorMatrix: WORD_NEON.haloColorMatrix,
} as const;