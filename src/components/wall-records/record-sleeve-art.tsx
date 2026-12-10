import type { ReactNode } from "react";

/** Invented 60s/70s-style sleeve art — no real albums or artists. */

type SleeveArtProps = { className?: string };

const NOISE = (
  <filter id="sleeve-wear" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
    <feColorMatrix
      in="n"
      type="matrix"
      values="0 0 0 0 .32 0 0 0 0 .26 0 0 0 0 .18 0 0 0 .35 0"
      result="grain"
    />
    <feBlend in="SourceGraphic" in2="grain" mode="multiply" />
  </filter>
);

function SleeveFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      role="presentation"
      aria-hidden
    >
      <defs>{NOISE}</defs>
      <rect
        x="1.5"
        y="1.5"
        width="97"
        height="97"
        rx="1.2"
        fill="#e8dfd0"
        filter="url(#sleeve-wear)"
      />
      <rect x="1.5" y="1.5" width="97" height="97" rx="1.2" fill="none" stroke="#c8bba8" strokeWidth="0.6" />
      <rect x="3" y="3" width="1.2" height="94" fill="rgba(255,252,245,0.55)" />
      {children}
    </svg>
  );
}

export function SleeveMidnightGroove({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="8" y="12" width="84" height="38" fill="#1a3d5c" />
      <circle cx="50" cy="31" r="14" fill="#e8c04a" opacity="0.92" />
      <path d="M36 31 L64 31 M50 17 L50 45" stroke="#1a3d5c" strokeWidth="2.2" />
      <rect x="8" y="54" width="84" height="34" fill="#2d1f4e" />
      <text
        x="50"
        y="74"
        textAnchor="middle"
        fill="#f0e6c8"
        fontSize="7.5"
        fontFamily="Georgia, 'Times New Roman', serif"
        letterSpacing="0.14em"
      >
        MIDNIGHT GROOVE
      </text>
    </SleeveFrame>
  );
}

export function SleeveCopperHaze({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="8" width="88" height="88" fill="#c45c2a" />
      <rect x="14" y="16" width="72" height="72" fill="#f2d4a8" opacity="0.15" />
      <circle cx="28" cy="28" r="11" fill="#2a1810" opacity="0.55" />
      <circle cx="72" cy="72" r="16" fill="#2a1810" opacity="0.45" />
      <path
        d="M10 50 Q50 18 90 50 Q50 82 10 50"
        fill="none"
        stroke="#3d2214"
        strokeWidth="2.5"
        opacity="0.65"
      />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fill="#fff5e6"
        fontSize="8"
        fontFamily="Helvetica, Arial, sans-serif"
        fontWeight="700"
        letterSpacing="0.08em"
      >
        COPPER HAZE
      </text>
    </SleeveFrame>
  );
}

export function SleeveVelvetStatic({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="8" y="10" width="84" height="80" fill="#4a1942" />
      <g opacity="0.88">
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={i}
            x={12 + i * 11}
            y="14"
            width="5"
            height="72"
            fill={i % 2 === 0 ? "#f4c9e8" : "#1a0a18"}
          />
        ))}
      </g>
      <rect x="8" y="78" width="84" height="12" fill="#2a1024" />
    </SleeveFrame>
  );
}

export function SleeveBasementWax({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="6" width="88" height="88" fill="#1e2a22" />
      <rect x="12" y="22" width="76" height="8" fill="#d9a441" />
      <rect x="12" y="38" width="52" height="8" fill="#6b8f71" />
      <rect x="12" y="54" width="64" height="8" fill="#c25b4a" />
      <circle cx="72" cy="62" r="18" fill="none" stroke="#efe3c4" strokeWidth="3" />
      <circle cx="72" cy="62" r="6" fill="#efe3c4" />
    </SleeveFrame>
  );
}

export function SleeveSunroomPsych({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="6" width="88" height="88" fill="#e8b84a" />
      <polygon points="50,14 86,86 14,86" fill="#c73e2a" opacity="0.92" />
      <polygon points="50,28 72,78 28,78" fill="#2a5a4a" opacity="0.88" />
      <circle cx="50" cy="48" r="9" fill="#f5eed8" />
      <text
        x="50"
        y="92"
        textAnchor="middle"
        fill="#2a1810"
        fontSize="5.5"
        fontFamily="Georgia, serif"
        letterSpacing="0.2em"
      >
        SUNROOM
      </text>
    </SleeveFrame>
  );
}

export function SleeveLowlightSession({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="8" y="8" width="84" height="84" fill="#2c3142" />
      <ellipse cx="50" cy="42" rx="32" ry="22" fill="#8aa4c4" opacity="0.75" />
      <rect x="18" y="58" width="64" height="22" rx="2" fill="#1a1e28" />
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fill="#d8e4f0"
        fontSize="6.5"
        fontFamily="Helvetica, Arial, sans-serif"
        letterSpacing="0.12em"
      >
        LOWLIGHT
      </text>
    </SleeveFrame>
  );
}

export const SLEEVE_VARIANTS = {
  midnightGroove: SleeveMidnightGroove,
  copperHaze: SleeveCopperHaze,
  velvetStatic: SleeveVelvetStatic,
  basementWax: SleeveBasementWax,
  sunroomPsych: SleeveSunroomPsych,
  lowlightSession: SleeveLowlightSession,
} as const;

export type SleeveVariant = keyof typeof SLEEVE_VARIANTS;