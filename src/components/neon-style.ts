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
  /** Unlit glass when the tube loses fill (shown under lit layers during flicker). */
  flickerStroke: "#2a0408",
  unlitGlass: "#2a0408",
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

/** Word signs: pie-style tube/core, tuned for crisper lettering. */
export const WORD_NEON = {
  tube: NEON_TUBE,
  unlitGlass: "#2a0408",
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