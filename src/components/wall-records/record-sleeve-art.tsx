import type { ReactNode } from "react";

/** Invented 60s/70s-style sleeve art — no real albums or artists. */

type SleeveArtProps = { className?: string };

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
      <rect x="1" y="1" width="98" height="98" rx="1.5" fill="#e5dbc8" />
      <rect x="1" y="1" width="98" height="98" rx="1.5" fill="none" stroke="#c4b49c" strokeWidth="0.8" />
      <rect x="2.5" y="2.5" width="2" height="95" fill="rgba(255,252,245,0.5)" />
      <rect x="0" y="0" width="100" height="100" fill="url(#sleeve-grain)" opacity="0.22" />
      <defs>
        <filter id="sleeve-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" />
          <feColorMatrix values="0 0 0 0 .3 0 0 0 0 .24 0 0 0 0 .16 0 0 0 .4 0" />
        </filter>
      </defs>
      {children}
    </svg>
  );
}

export function SleeveMidnightGroove({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="8" width="88" height="42" fill="#163a5e" />
      <circle cx="50" cy="29" r="18" fill="#e4b832" />
      <path d="M32 29 H68 M50 11 V47" stroke="#163a5e" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="6" y="54" width="88" height="38" fill="#2a1648" />
      <rect x="14" y="66" width="72" height="10" rx="1" fill="#f0e2b8" opacity="0.85" />
    </SleeveFrame>
  );
}

export function SleeveCopperHaze({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="4" y="4" width="92" height="92" fill="#c95624" />
      <circle cx="26" cy="26" r="16" fill="#2a1408" opacity="0.5" />
      <circle cx="76" cy="76" r="22" fill="#2a1408" opacity="0.42" />
      <path
        d="M6 50 Q50 12 94 50 Q50 88 6 50"
        fill="none"
        stroke="#3d1a0c"
        strokeWidth="4"
        opacity="0.55"
      />
      <rect x="22" y="44" width="56" height="14" rx="2" fill="#fff0d8" opacity="0.9" />
    </SleeveFrame>
  );
}

export function SleeveVelvetStatic({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="8" width="88" height="84" fill="#421238" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={10 + i * 14}
          y="12"
          width="8"
          height="76"
          fill={i % 2 === 0 ? "#f2b8dc" : "#1a0816"}
        />
      ))}
      <rect x="6" y="78" width="88" height="14" fill="#220818" />
    </SleeveFrame>
  );
}

export function SleeveBasementWax({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="4" y="4" width="92" height="92" fill="#1a2620" />
      <rect x="10" y="20" width="80" height="12" fill="#d9a441" />
      <rect x="10" y="38" width="54" height="12" fill="#6b8f71" />
      <rect x="10" y="56" width="66" height="12" fill="#c25b4a" />
      <circle cx="74" cy="66" r="20" fill="none" stroke="#efe3c4" strokeWidth="4.5" />
      <circle cx="74" cy="66" r="7" fill="#efe3c4" />
    </SleeveFrame>
  );
}

export function SleeveSunroomPsych({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="4" y="4" width="92" height="92" fill="#e2a838" />
      <polygon points="50,10 90,88 10,88" fill="#b83022" />
      <polygon points="50,26 74,78 26,78" fill="#245848" />
      <circle cx="50" cy="46" r="12" fill="#f8f0da" />
    </SleeveFrame>
  );
}

export function SleeveLowlightSession({ className }: SleeveArtProps) {
  return (
    <SleeveFrame className={className}>
      <rect x="6" y="6" width="88" height="88" fill="#242a3c" />
      <ellipse cx="50" cy="40" rx="34" ry="24" fill="#8aa4c4" opacity="0.82" />
      <rect x="16" y="56" width="68" height="26" rx="3" fill="#12151e" />
      <rect x="24" y="64" width="52" height="8" rx="1" fill="#d0dce8" opacity="0.75" />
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