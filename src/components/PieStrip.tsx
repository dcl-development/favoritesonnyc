"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { SanityImage } from "@/components/SanityImage";
import type { Photo } from "@/content/site";
import { isSanityImageSrc } from "@/lib/sanityImageLoader";

const AUTO_MS = 3600;
const RESUME_MS = 3000;

export function PieStrip({ photos }: { photos: Photo[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const coast = useRef(0);
  const settleTimer = useRef(0);
  const settleGen = useRef(0);
  const vel = useRef(0);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    lastX: number;
    lastT: number;
    locked: boolean;
    pointer: number;
  } | null>(null);
  const inView = useRef(false);
  const hoverPaused = useRef(false);
  const userPaused = useRef(false);
  const advanceTimer = useRef(0);
  const resumeTimer = useRef(0);
  const loopWidth = useRef(0);
  const normalizeTimer = useRef(0);
  const scheduleAutoRef = useRef<() => void>(() => {});

  useEffect(
    () => () => {
      window.cancelAnimationFrame(coast.current);
      window.clearTimeout(settleTimer.current);
      window.clearTimeout(advanceTimer.current);
      window.clearTimeout(resumeTimer.current);
      window.clearTimeout(normalizeTimer.current);
    },
    [],
  );

  function prefersStill() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function nearest(node: HTMLDivElement) {
    const origin = node.getBoundingClientRect().left;
    let best = node.scrollLeft;
    let bestDist = Infinity;
    node.querySelectorAll<HTMLElement>(".pie-frame").forEach((frame) => {
      const target = node.scrollLeft + (frame.getBoundingClientRect().left - origin);
      const dist = Math.abs(frame.getBoundingClientRect().left - origin);
      if (dist < bestDist) {
        bestDist = dist;
        best = target;
      }
    });
    return best;
  }

  function settle(node: HTMLDivElement) {
    const token = ++settleGen.current;
    const left = nearest(node);
    const behavior = prefersStill() ? "auto" : "smooth";
    node.scrollTo({ left, behavior });
    window.clearTimeout(settleTimer.current);
    if (behavior === "auto") {
      node.classList.remove("is-free");
      return;
    }
    const done = () => {
      if (token !== settleGen.current) return;
      settleGen.current += 1;
      node.classList.remove("is-free");
      node.removeEventListener("scrollend", done);
    };
    node.addEventListener("scrollend", done);
    settleTimer.current = window.setTimeout(done, 700);
  }

  function scheduleUserResume() {
    window.clearTimeout(resumeTimer.current);
    userPaused.current = true;
    window.clearTimeout(advanceTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      userPaused.current = false;
      scheduleAutoRef.current();
    }, RESUME_MS);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    scheduleUserResume();
    if (event.pointerType !== "mouse") return;
    const node = scroller.current;
    if (!node) return;
    window.cancelAnimationFrame(coast.current);
    window.clearTimeout(settleTimer.current);
    settleGen.current += 1;
    node.classList.add("is-free");
    vel.current = 0;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      left: node.scrollLeft,
      lastX: event.clientX,
      lastT: performance.now(),
      locked: false,
      pointer: event.pointerId,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const node = scroller.current;
    if (!current || !node || event.pointerType !== "mouse") return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;

    if (!current.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        node.classList.remove("is-free");
        return;
      }
      current.locked = true;
      node.setPointerCapture(current.pointer);
    }

    node.scrollLeft = current.left - dx;
    const now = performance.now();
    const dt = now - current.lastT || 16;
    vel.current = Math.max(-28, Math.min(28, ((current.lastX - event.clientX) / dt) * 16));
    current.lastX = event.clientX;
    current.lastT = now;
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const node = scroller.current;
    drag.current = null;
    if (!current?.locked || !node || event.pointerType !== "mouse") {
      node?.classList.remove("is-free");
      scheduleUserResume();
      return;
    }

    if (prefersStill() || Math.abs(vel.current) < 0.6) {
      settle(node);
      scheduleUserResume();
      return;
    }

    let v = vel.current;
    const tick = () => {
      v *= 0.88;
      node.scrollLeft += v;
      if (Math.abs(v) < 0.5) {
        settle(node);
        scheduleUserResume();
        return;
      }
      coast.current = window.requestAnimationFrame(tick);
    };
    coast.current = window.requestAnimationFrame(tick);
  }

  useEffect(() => {
    if (prefersStill() || photos.length < 2) return;
    const node = scroller.current;
    if (!node) return;
    const count = photos.length;

    const measureLoop = () => {
      const frames = node.querySelectorAll<HTMLElement>(".pie-frame");
      if (frames.length < count * 2) return;
      const first = frames[0];
      const loopStart = frames[count];
      if (!first || !loopStart) return;
      loopWidth.current = loopStart.offsetLeft - first.offsetLeft;
    };

    const autoBlocked = () =>
      hoverPaused.current ||
      userPaused.current ||
      document.hidden ||
      !inView.current ||
      node.classList.contains("is-free") ||
      drag.current !== null;

    const normalizeLoop = () => {
      const width = loopWidth.current;
      if (width <= 0) return;
      if (node.scrollLeft >= width - 2) {
        node.classList.add("is-free");
        node.scrollLeft -= width;
        node.classList.remove("is-free");
      }
    };

    const advance = () => {
      if (autoBlocked()) return;
      measureLoop();
      const frames = node.querySelectorAll<HTMLElement>(".pie-frame");
      if (frames.length < 2) return;
      const origin = node.getBoundingClientRect().left;
      let closestIdx = 0;
      let bestDist = Infinity;
      frames.forEach((frame, index) => {
        const dist = Math.abs(frame.getBoundingClientRect().left - origin);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = index;
        }
      });
      const nextIdx = (closestIdx + 1) % frames.length;
      const nextFrame = frames[nextIdx];
      const left = node.scrollLeft + (nextFrame.getBoundingClientRect().left - origin);
      node.scrollTo({ left, behavior: "smooth" });
      window.clearTimeout(normalizeTimer.current);
      const after = () => {
        normalizeLoop();
        node.removeEventListener("scrollend", after);
      };
      node.addEventListener("scrollend", after);
      normalizeTimer.current = window.setTimeout(after, 900);
    };

    const scheduleAutoAdvance = () => {
      window.clearTimeout(advanceTimer.current);
      if (autoBlocked()) return;
      advanceTimer.current = window.setTimeout(() => {
        advance();
        scheduleAutoAdvance();
      }, AUTO_MS);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView.current = entries.some((entry) => entry.isIntersecting);
        if (inView.current && !autoBlocked()) scheduleAutoAdvance();
        else window.clearTimeout(advanceTimer.current);
      },
      { threshold: 0.15 },
    );
    observer.observe(node);

    const onVisibility = () => {
      if (document.hidden) window.clearTimeout(advanceTimer.current);
      else if (!autoBlocked()) scheduleAutoAdvance();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onEnter = () => {
      hoverPaused.current = true;
      window.clearTimeout(advanceTimer.current);
    };
    const onLeave = () => {
      hoverPaused.current = false;
      scheduleUserResume();
    };

    const onFocusIn = () => {
      userPaused.current = true;
      window.clearTimeout(advanceTimer.current);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (node.contains(event.relatedTarget as Node)) return;
      scheduleUserResume();
    };

    const onTouch = () => scheduleUserResume();
    const onWheel = () => scheduleUserResume();

    node.addEventListener("mouseenter", onEnter);
    node.addEventListener("mouseleave", onLeave);
    node.addEventListener("focusin", onFocusIn);
    node.addEventListener("focusout", onFocusOut);
    node.addEventListener("touchstart", onTouch, { passive: true });
    node.addEventListener("wheel", onWheel, { passive: true });

    measureLoop();
    window.addEventListener("resize", measureLoop);
    scheduleAutoRef.current = scheduleAutoAdvance;
    scheduleAutoAdvance();

    return () => {
      scheduleAutoRef.current = () => {};
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      node.removeEventListener("mouseenter", onEnter);
      node.removeEventListener("mouseleave", onLeave);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
      node.removeEventListener("touchstart", onTouch);
      node.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", measureLoop);
      window.clearTimeout(advanceTimer.current);
    };
  }, [photos]);

  const ids = useSceneIds();

  if (photos.length === 0) return null;

  const count = photos.length;
  const loopPhotos = count > 1 ? [...photos, ...photos] : photos;

  return (
    <div
      className="pie-strip"
      ref={scroller}
      role="region"
      aria-label="photos"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <SceneDefs ids={ids} />
      <ul className="pie-track">
        {loopPhotos.map((photo, index) => {
          const next = loopPhotos[(index + 1) % loopPhotos.length];
          const hang = hangFor(photo, next);
          const shared = {
            src: photo.src,
            alt: photo.alt,
            fill: true as const,
            sizes: "(max-width: 388px) 58vw, 13.5rem",
            draggable: false,
          };
          return (
            <li
              className="pie-frame"
              key={`${photo.src}-${index}`}
              aria-hidden={index >= count ? true : undefined}
            >
              <svg
                className="pie-string"
                viewBox={`0 0 ${SLOT} ${STRING_H}`}
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <path className="pie-string-shadow" d={hang.path} transform="translate(0 4)" />
                <path className="pie-string-line" d={hang.path} />
                <path className="pie-string-twist" d={hang.path} />
                <ellipse className="pie-nail-shadow" cx="1.2" cy={hang.leftY + 2.4} rx="3.6" ry="2.6" />
                <circle cx="0" cy={hang.leftY} r="3.4" fill={`url(#${ids.nail})`} className="pie-nail" />
              </svg>
              <div
                className="pie-hang"
                style={
                  {
                    "--clip-x": `${(hang.t * 100).toFixed(2)}%`,
                    "--clip-y": `${hang.clipY.toFixed(1)}px`,
                    "--tilt": `${hang.tilt.toFixed(2)}deg`,
                    "--sway-dur": `${hang.swayDur.toFixed(2)}s`,
                    "--sway-delay": `${hang.swayDelay.toFixed(2)}s`,
                    "--sway-amp": `${hang.swayAmp.toFixed(2)}deg`,
                  } as React.CSSProperties
                }
              >
                <div className="pie-sway">
                  <Clothespin ids={ids} />
                  <figure className="pie-polaroid">
                    <div className="pie-photo">
                      {isSanityImageSrc(photo.src) ? (
                        <SanityImage {...shared} />
                      ) : (
                        <Image {...shared} alt={photo.alt} />
                      )}
                    </div>
                    {/* No-break space keeps unlabeled photos the same height as the rest. */}
                    <figcaption>{photo.label || "\u00a0"}</figcaption>
                  </figure>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- the string scene ----------
   Each slide is one span of string, tacked to the wall with a nail at its left edge and
   sagging to the next nail. The polaroid is clipped somewhere along the sag, so it tips with
   the string at that point, plus a little wobble of its own. Everything comes from a hash of
   the photo, so a photo always hangs the same way and server and client agree. */

/** Slide width in SVG units. The SVG stretches to the real slide width. */
const SLOT = 300;
/** Height of the string band in px. The SVG is drawn 1:1 vertically. */
const STRING_H = 72;

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

function between(seed: string, salt: string, lo: number, hi: number) {
  return lo + hash(`${salt}:${seed}`) * (hi - lo);
}

function nailY(photo: Photo) {
  return between(photo.src, "nail", 8, 20);
}

function hangFor(photo: Photo, next: Photo) {
  const seed = photo.src;
  const a = nailY(photo);
  const b = nailY(next);
  // Quadratic sag: control point below the nails. The low point sits about half this deep.
  const depth = between(seed, "sag", 40, 64);
  const c = (a + b) / 2 + depth;
  const path = `M0 ${a.toFixed(1)} Q${SLOT / 2} ${c.toFixed(1)} ${SLOT} ${b.toFixed(1)}`;

  // Where along the span the clothespin grips. Never dead centre, so nothing hangs dead level.
  const side = hash(`side:${seed}`) < 0.5 ? -1 : 1;
  const t = 0.5 + side * between(seed, "off", 0.05, 0.12);
  const clipY = (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t ** 2 * b;
  const dydt = 2 * (1 - t) * (c - a) + 2 * t * (b - c);
  const slope = (Math.atan2(dydt, SLOT) * 180) / Math.PI;

  // The pin grips the card, so it follows the string, but gravity pulls it partway back.
  const tilt = slope * 0.75 + between(seed, "wobble", -3.2, 3.2);

  return {
    path,
    leftY: a,
    t,
    clipY,
    tilt,
    swayDur: between(seed, "dur", 5.2, 7.8),
    swayDelay: -between(seed, "delay", 0, 7),
    swayAmp: between(seed, "amp", 0.6, 1.3),
  };
}

type SceneIds = ReturnType<typeof useSceneIds>;

function useSceneIds() {
  const base = useId();
  return {
    wood: `${base}-wood`,
    woodBack: `${base}-wood-back`,
    shade: `${base}-shade`,
    steel: `${base}-steel`,
    nail: `${base}-nail`,
  };
}

/** Gradients shared by every pin and nail on the strip, defined once. */
function SceneDefs({ ids }: { ids: SceneIds }) {
  return (
    <svg className="pie-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* Across the leg: a rounded stick of wood, lit from the upper left. */}
        <linearGradient id={ids.wood} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#a8773f" />
          <stop offset="0.22" stopColor="#d9ac72" />
          <stop offset="0.5" stopColor="#e3bc86" />
          <stop offset="0.8" stopColor="#c8955a" />
          <stop offset="1" stopColor="#93653a" />
        </linearGradient>
        <linearGradient id={ids.woodBack} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#7d552d" />
          <stop offset="1" stopColor="#5f4024" />
        </linearGradient>
        {/* Down the leg: a touch darker toward the jaw, which sits in the card's shadow. */}
        <linearGradient id={ids.shade} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3a2410" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={ids.steel} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e4e8ea" />
          <stop offset="0.35" stopColor="#a9afb3" />
          <stop offset="0.7" stopColor="#6c7276" />
          <stop offset="1" stopColor="#4c5155" />
        </linearGradient>
        <radialGradient id={ids.nail} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#c3bdb4" />
          <stop offset="0.45" stopColor="#7c756c" />
          <stop offset="1" stopColor="#3b3631" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/* A wooden clothespin seen from the front. Long handles on top (where you squeeze), the
   steel spring as the pivot, then the short jaw. The string runs through the notch just
   under the spring and the jaw tips bite the top edge of the card. Drawn 1:1 in px:
   the notch (the hang point) is at y = PIN_NOTCH. */
const LEG =
  "M1.9 2.2 Q1.9 0.6 3.5 0.6 H9.5 Q11.1 0.6 11.1 2.2 L10.6 27.6 Q9.2 30 10.6 32.4 L10.1 42.2 Q9.9 44.6 7.7 44.6 H5.3 Q3.1 44.6 2.9 42.2 L2.4 32.4 Q3.8 30 2.4 27.6 Z";

function Clothespin({ ids }: { ids: SceneIds }) {
  return (
    <svg className="pie-pin" viewBox="0 0 13 46" aria-hidden="true" focusable="false">
      {/* The back leg, peeking out behind the front one. */}
      <path d={LEG} transform="translate(0.9 0.5)" fill={`url(#${ids.woodBack})`} />
      <path d={LEG} fill={`url(#${ids.wood})`} className="pie-pin-leg" />
      <path d={LEG} fill={`url(#${ids.shade})`} />
      {/* Grain. */}
      <path
        d="M4.4 2 C4.1 8 4.9 13 4.5 19 M8.7 2.4 C9 7 8.3 12 8.8 18.5 M6.3 34 C6.1 37 6.6 40 6.3 43"
        className="pie-pin-grain"
      />
      {/* The seam where the two legs meet: open below the notch, where the jaw is. */}
      <path d="M6.5 36 V44.4" className="pie-pin-seam" />
      {/* The spring's arm lies in a groove up the handle and hooks over the top. */}
      <path d="M6.5 22 V6.5 Q6.5 5 7.8 5" className="pie-pin-wire" />
      <path d="M6.1 22 V6.8" className="pie-pin-wire-glint" />
      {/* The coil, wrapped around both legs, sitting just above the notch. */}
      <rect x="0.7" y="21.6" width="11.6" height="5.4" rx="2.2" fill={`url(#${ids.steel})`} className="pie-pin-coil" />
      <path d="M1.4 23.2 L11.6 22.4 M1.4 25 L11.6 24.2 M1.4 26.8 L11.6 26" className="pie-pin-turns" />
    </svg>
  );
}
