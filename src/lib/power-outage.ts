/** Brief whole-page blackout that snaps into the night (lamps-off) look without touching saved lamp state. */

export const POWER_OUTAGE_ATTR = "data-power-outage";
export const POWER_OUTAGE_SEQ_ATTR = "data-power-outage-seq";

const GAP_MIN_MS = 20_000;
const GAP_MAX_MS = 45_000;
const DEV_GAP_MIN_MS = 8_000;
const DEV_GAP_MAX_MS = 12_000;
const DEV_FIRST_MS = 2_000;

/** off → on → off → on, ~300–700ms total */
const FLICKER: ReadonlyArray<{ lit: boolean; ms: number }> = [
  { lit: false, ms: 110 },
  { lit: true, ms: 75 },
  { lit: false, ms: 95 },
  { lit: true, ms: 130 },
];

export function powerOutageActive(): boolean {
  return document.documentElement.hasAttribute(POWER_OUTAGE_ATTR);
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function userLampsOff(): boolean {
  return document.documentElement.dataset.lights === "off";
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function devMode(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("outage") === "1";
  } catch {
    return false;
  }
}

let running = false;

export function triggerPowerOutage(): void {
  if (running || reducedMotion() || userLampsOff()) return;
  const root = document.documentElement;
  running = true;
  root.setAttribute(POWER_OUTAGE_SEQ_ATTR, "");

  let i = 0;
  const step = () => {
    if (i >= FLICKER.length) {
      root.removeAttribute(POWER_OUTAGE_ATTR);
      root.removeAttribute(POWER_OUTAGE_SEQ_ATTR);
      running = false;
      return;
    }
    const { lit, ms } = FLICKER[i++];
    if (lit) root.removeAttribute(POWER_OUTAGE_ATTR);
    else root.setAttribute(POWER_OUTAGE_ATTR, "");
    window.setTimeout(step, ms);
  };
  step();
}

/** Schedule randomized blackouts on the home page. Returns cleanup. */
export function startPowerOutageScheduler(): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.location.pathname !== "/" || reducedMotion()) return () => {};

  const dev = devMode();
  if (dev) {
    (window as Window & { __fsTriggerPowerOutage?: () => void }).__fsTriggerPowerOutage =
      triggerPowerOutage;
  }
  let gapTimer = 0;
  let cancelled = false;

  const scheduleNext = () => {
    if (cancelled) return;
    const min = dev ? DEV_GAP_MIN_MS : GAP_MIN_MS;
    const max = dev ? DEV_GAP_MAX_MS : GAP_MAX_MS;
    gapTimer = window.setTimeout(() => {
      triggerPowerOutage();
      scheduleNext();
    }, randomBetween(min, max));
  };

  const firstDelay = dev ? DEV_FIRST_MS : randomBetween(GAP_MIN_MS, GAP_MAX_MS);
  gapTimer = window.setTimeout(() => {
    triggerPowerOutage();
    scheduleNext();
  }, firstDelay);

  return () => {
    cancelled = true;
    window.clearTimeout(gapTimer);
    document.documentElement.removeAttribute(POWER_OUTAGE_ATTR);
    document.documentElement.removeAttribute(POWER_OUTAGE_SEQ_ATTR);
    running = false;
  };
}