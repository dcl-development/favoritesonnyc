"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { SanityImage } from "@/components/SanityImage";
import type { Photo } from "@/content/site";
import { isSanityImageSrc } from "@/lib/sanityImageLoader";

/** Slow drift along the string (px/s). One full loop takes roughly a minute on typical widths. */
const DRIFT_PX_PER_S = 22;
/** How long the strip rests, once it has stopped moving, before the drift takes over again. */
const RESUME_MS = 500;
/** How often to check whether the strip is still moving after the visitor lets go. */
const REST_POLL_MS = 80;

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
  const userPaused = useRef(false);
  const touching = useRef(false);
  const resumeTimer = useRef(0);
  const loopWidth = useRef(0);
  const motionRaf = useRef(0);
  const motionLastT = useRef(0);
  /** Where the drift wants the strip to be, in fractions of a pixel: browsers can round scrollLeft
      to whole pixels, which swallows a per-frame step of under half a pixel and stalls the drift. */
  const motionPos = useRef(0);
  const motionRead = useRef(0);
  const scrollVel = useRef(0);
  const scrollPrev = useRef(0);
  const resumeMotionRef = useRef<() => void>(() => {});

  // Tell each slide how much its string is scaled across and down, so the nails can be put back
  // to round (see .pie-nail). This is about the picture, not the motion, so it runs for everyone,
  // including visitors with reduced motion, and again when the screen is resized.
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const apply = () => {
      node.querySelectorAll<HTMLElement>(".pie-frame").forEach((frame) => {
        frame.style.setProperty("--str-sx", (frame.offsetWidth / SLOT).toFixed(3));
        frame.style.setProperty("--str-sy", stringScaleY(frame.offsetWidth).toFixed(3));
      });
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [photos]);

  useEffect(
    () => () => {
      window.cancelAnimationFrame(coast.current);
      window.cancelAnimationFrame(motionRaf.current);
      window.clearTimeout(settleTimer.current);
      window.clearTimeout(resumeTimer.current);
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

  /**
   * Hold the drift while the visitor is handling the strip, and for RESUME_MS after it has
   * actually stopped: a drag, a coast after letting go, a finger swipe and its momentum, a
   * trackpad swipe. Counting from the last bit of movement (not from the touch) keeps the pause
   * short however long they hold on, and stops the drift fighting a swipe that is still going.
   */
  function scheduleUserResume() {
    window.clearTimeout(resumeTimer.current);
    userPaused.current = true;
    const node = scroller.current;
    let last = node ? node.scrollLeft : 0;
    let restedMs = 0;
    const check = () => {
      const now = node ? node.scrollLeft : 0;
      const moving = Math.abs(now - last) > 0.5 || drag.current !== null || touching.current;
      last = now;
      restedMs = moving ? 0 : restedMs + REST_POLL_MS;
      if (restedMs >= RESUME_MS) {
        userPaused.current = false;
        node?.classList.remove("is-free");
        resumeMotionRef.current();
        return;
      }
      resumeTimer.current = window.setTimeout(check, REST_POLL_MS);
    };
    resumeTimer.current = window.setTimeout(check, REST_POLL_MS);
  }

  // A tap or click on a photo does nothing: the drift only holds once the strip is really moved.
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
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
      scheduleUserResume();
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
      return;
    }

    // With reduced motion there is no drift, so the strip still snaps to the nearest card.
    // Otherwise it just carries on from wherever the hand left it, after a short rest.
    if (prefersStill()) {
      settle(node);
      scheduleUserResume();
      return;
    }
    if (Math.abs(vel.current) < 0.6) {
      scheduleUserResume();
      return;
    }

    let v = vel.current;
    const tick = () => {
      v *= 0.88;
      node.scrollLeft += v;
      if (Math.abs(v) < 0.5) {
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
      } else if (node.scrollLeft < 0) {
        node.classList.add("is-free");
        node.scrollLeft += width;
        node.classList.remove("is-free");
      }
    };

    /**
     * The strings sag a little differently as the strip moves, and each card rides its string.
     * Everything this needs from the layout is read once (and again on resize), never inside the
     * per-frame loop: reading a position after writing a string forces the browser to lay the
     * page out again, once per card per frame. Only cards on screen are updated, and only when
     * something visibly changed, so a still strip does no work at all.
     */
    type FlexFrame = {
      left: number;
      width: number;
      a0: number;
      b0: number;
      c0: number;
      phase0: number;
      baseClip: number;
      /** How much the string is scaled down in height for a narrow slot (1 on a wide one). */
      scale: number;
      lines: SVGPathElement[];
      shadow: SVGPathElement | null;
      nail: SVGCircleElement | null;
      nailShadow: SVGEllipseElement | null;
      hang: HTMLElement | null;
      lastPath: string;
      lastFlex: number;
    };
    let flexFrames: FlexFrame[] = [];
    let viewW = 0;

    const collectFlex = () => {
      viewW = node.clientWidth;
      flexFrames = Array.from(node.querySelectorAll<HTMLElement>(".pie-frame")).flatMap((frame) => {
        const a0 = Number(frame.dataset.sagA);
        if (Number.isNaN(a0)) return [];
        return [
          {
            left: frame.offsetLeft,
            width: frame.offsetWidth,
            a0,
            b0: Number(frame.dataset.sagB),
            c0: Number(frame.dataset.sagC),
            phase0: Number(frame.dataset.flexPhase),
            baseClip: Number(frame.dataset.clipY),
            scale: stringScaleY(frame.offsetWidth),
            lines: Array.from(frame.querySelectorAll<SVGPathElement>(".pie-string-line, .pie-string-twist")),
            shadow: frame.querySelector<SVGPathElement>(".pie-string-shadow"),
            nail: frame.querySelector<SVGCircleElement>(".pie-nail"),
            nailShadow: frame.querySelector<SVGEllipseElement>(".pie-nail-shadow"),
            hang: frame.querySelector<HTMLElement>(".pie-hang"),
            lastPath: "",
            lastFlex: Number.NaN,
          },
        ];
      });
    };

    const flexStrings = () => {
      const scrollLeft = node.scrollLeft;
      const v = scrollVel.current;
      const velBias = Math.max(-2.8, Math.min(2.8, v * 0.12));

      for (const f of flexFrames) {
        // Off screen (with a little margin for the string's reach): leave it as it was.
        if (f.left + f.width < scrollLeft - 60 || f.left > scrollLeft + viewW + 60) continue;

        const along = (scrollLeft + f.left) * 0.0075 + f.phase0;
        const sagPulse = Math.sin(along) * 2.2 + Math.sin(along * 0.47 + 1.1) * 1.1;
        const nailPulse = Math.sin(along * 1.35) * 0.65;

        const a = f.a0 + nailPulse * 0.35;
        const b = f.b0 + Math.sin(along * 1.35 + 0.6) * 0.4;
        const c = f.c0 + sagPulse + velBias;
        const path = buildPath(a, b, c);

        if (path !== f.lastPath) {
          f.lastPath = path;
          for (const el of f.lines) el.setAttribute("d", path);
          f.shadow?.setAttribute("d", path);
          f.nail?.setAttribute("cy", String(a));
          f.nailShadow?.setAttribute("cy", String(a + 2));
        }

        if (f.hang) {
          const clipY = 0.25 * a + 0.5 * c + 0.25 * b;
          const clipFlex = Math.sin(along * 0.9) * 0.9 + velBias * 0.25;
          const flex = clipY - f.baseClip + clipFlex;
          // A translate, not `top`: moving the card this way needs no layout and no repaint.
          if (!(Math.abs(flex - f.lastFlex) < 0.03)) {
            f.lastFlex = flex;
            f.hang.style.translate = `0 ${(flex * f.scale).toFixed(2)}px`;
          }
        }
      }
    };

    // The sliver of a pixel the drift is between whole scroll positions, shown as a slide of the
    // track (a compositor-only change: no layout, no repaint).
    const track = node.querySelector<HTMLElement>(".pie-track");
    let subpixel = "";
    const setSubpixel = (frac: number) => {
      if (!track) return;
      const next = frac < 0.005 ? "" : `${(-frac).toFixed(3)}px 0`;
      if (next === subpixel) return;
      subpixel = next;
      track.style.translate = next;
    };

    const motionTick = (now: number) => {
      if (!motionLastT.current) motionLastT.current = now;
      const dt = Math.min(0.05, (now - motionLastT.current) / 1000);
      motionLastT.current = now;

      if (loopWidth.current <= 0) measureLoop();

      const blocked = autoBlocked();
      if (!blocked) {
        node.classList.add("is-conveyor");
        // If something else moved the strip (a drag, a wrap), carry on from where it is now.
        const from =
          Math.abs(node.scrollLeft - motionRead.current) <= 1.5 ? motionPos.current : node.scrollLeft;
        motionPos.current = from + DRIFT_PX_PER_S * dt;
        // scrollLeft only holds whole pixels (and a slow drift is under half a pixel a frame), so
        // setting it alone moves the page in 1px hops about every third frame, which makes
        // anything tilted shimmer. Scroll the whole part and slide the track the last fraction.
        node.scrollLeft = Math.floor(motionPos.current);
        motionRead.current = node.scrollLeft;
        const beforeWrap = node.scrollLeft;
        normalizeLoop();
        if (node.scrollLeft !== beforeWrap) {
          motionPos.current = node.scrollLeft;
          motionRead.current = node.scrollLeft;
        }
        setSubpixel(motionPos.current - Math.floor(motionPos.current));
      } else {
        node.classList.remove("is-conveyor");
        setSubpixel(0);
      }

      // Keep string flex in sync even while paused (drag / focus), from scroll nudges.

      // Speed of the strip, which sways the strings a little. While it drifts, use the drift's own
      // exact position: scrollLeft is rounded to whole pixels, so a smooth 22px/s reads as a
      // 0-or-1 pixel flicker every frame, and that noise was shaking every card up and down. A
      // jump of more than half a screen is the loop wrapping round, not movement.
      const pos = blocked ? node.scrollLeft : motionPos.current;
      let delta = pos - scrollPrev.current;
      if (Math.abs(delta) > 150) delta = 0;
      scrollVel.current = scrollVel.current * 0.9 + (delta / Math.max(dt, 0.001)) * 0.1;
      scrollPrev.current = pos;

      flexStrings();
      motionRaf.current = window.requestAnimationFrame(motionTick);
    };

    const startMotion = () => {
      motionLastT.current = 0;
      scrollPrev.current = node.scrollLeft;
      if (!motionRaf.current) {
        motionRaf.current = window.requestAnimationFrame(motionTick);
      }
    };

    const stopMotion = () => {
      window.cancelAnimationFrame(motionRaf.current);
      motionRaf.current = 0;
      motionLastT.current = 0;
      node.classList.remove("is-conveyor");
      setSubpixel(0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView.current = entries.some((entry) => entry.isIntersecting);
        if (inView.current) startMotion();
        else stopMotion();
      },
      { threshold: 0.15 },
    );
    observer.observe(node);

    const syncTabHidden = () => {
      document.documentElement.toggleAttribute("data-tab-hidden", document.hidden);
    };
    syncTabHidden();

    const onVisibility = () => {
      syncTabHidden();
      if (document.hidden) stopMotion();
      else if (inView.current) startMotion();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onFocusIn = () => {
      if (!node.matches(":focus-visible")) return;
      userPaused.current = true;
    };
    const onFocusOut = (event: FocusEvent) => {
      if (node.contains(event.relatedTarget as Node)) return;
      scheduleUserResume();
    };

    // A finger only holds the drift once it swipes the strip sideways; a tap leaves it moving.
    let touchStart: { x: number; y: number } | null = null;
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touchStart || !touch || touching.current) return;
      const dx = Math.abs(touch.clientX - touchStart.x);
      const dy = Math.abs(touch.clientY - touchStart.y);
      if (dx > 6 && dx > dy) {
        touching.current = true;
        scheduleUserResume();
      }
    };
    const onTouchEnd = () => {
      touchStart = null;
      if (!touching.current) return;
      touching.current = false;
      scheduleUserResume();
    };
    // Only a sideways scroll is the visitor moving the strip. Scrolling the page with the pointer
    // resting over it should not stop the drift.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) scheduleUserResume();
    };

    node.addEventListener("focusin", onFocusIn);
    node.addEventListener("focusout", onFocusOut);
    node.addEventListener("touchstart", onTouch, { passive: true });
    node.addEventListener("touchmove", onTouchMove, { passive: true });
    node.addEventListener("touchend", onTouchEnd, { passive: true });
    node.addEventListener("touchcancel", onTouchEnd, { passive: true });
    node.addEventListener("wheel", onWheel, { passive: true });

    measureLoop();
    collectFlex();
    const onResize = () => {
      measureLoop();
      collectFlex();
    };
    window.addEventListener("resize", onResize);
    resumeMotionRef.current = () => {
      if (inView.current && !document.hidden) startMotion();
    };

    const boot = () => {
      const rect = node.getBoundingClientRect();
      inView.current = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView.current) startMotion();
    };
    boot();
    window.requestAnimationFrame(boot);

    return () => {
      resumeMotionRef.current = () => {};
      stopMotion();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
      node.removeEventListener("touchstart", onTouch);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
      node.removeEventListener("touchcancel", onTouchEnd);
      node.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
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
      <ul
        className="pie-track"
        style={
          {
            "--pie-tall": `calc(var(--pw) / ${Math.sqrt(tallestRatio(photos)).toFixed(4)})`,
          } as React.CSSProperties
        }
      >
        {loopPhotos.map((photo, index) => {
          const next = loopPhotos[(index + 1) % loopPhotos.length];
          const hang = hangFor(photo, next);
          const shared = {
            src: photo.src,
            alt: photo.alt,
            fill: true as const,
            sizes: "(max-width: 900px) 25vw, 13.5rem",
            draggable: false,
          };
          return (
            <li
              className="pie-frame"
              style={
                {
                  "--k": Math.sqrt(ratioOf(photo)).toFixed(4),
                  "--maxw": longestWord(photo.label),
                } as React.CSSProperties
              }
              key={`${photo.src}-${index}`}
              aria-hidden={index >= count ? true : undefined}
              data-sag-a={hang.a}
              data-sag-b={hang.b}
              data-sag-c={hang.c}
              data-clip-y={hang.clipY}
              data-flex-phase={hang.flexPhase}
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
                <ellipse className="pie-nail-shadow" cx="1" cy={hang.leftY + 2} rx="2.9" ry="2.1" />
                <circle cx="0" cy={hang.leftY} r="2.7" fill={`url(#${ids.nail})`} className="pie-nail" />
              </svg>
              <div
                className="pie-hang"
                style={
                  {
                    "--clip-x": `${(hang.t * 100).toFixed(2)}%`,
                    "--clip-f": (hang.clipY / STRING_H).toFixed(4),
                    "--tilt": `${hang.tilt.toFixed(2)}deg`,
                    "--sway-dur": `${GUST_S}s`,
                    // The gust reaches each card a moment after the one before it. Copies of the
                    // strip repeat the same order, and a full run of cards takes exactly one gust
                    // period, so the wave carries on unbroken where the loop wraps.
                    "--sway-delay": `${(-(index % count) * (GUST_S / count) + hang.swayDelay).toFixed(2)}s`,
                    "--sway-rz": `${hang.swayRz.toFixed(2)}deg`,
                  } as React.CSSProperties
                }
              >
                <div className="pie-sway">
                  <Clothespin ids={ids} />
                  <figure className="pie-polaroid">
                    <div
                      className="pie-photo"
                      style={{ "--ratio": ratioOf(photo).toFixed(4) } as React.CSSProperties}
                    >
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

/** Length of the longest word in a caption, so a narrow card can size its text to fit it. */
function longestWord(label: string) {
  return Math.max(1, ...label.split(/\s+/).map((word) => word.length));
}

/** Photos keep their own shape, but never wider than 4:3 or taller than 3:4. */
const MIN_RATIO = 3 / 4;
const MAX_RATIO = 4 / 3;

function ratioOf(photo: Photo) {
  const ratio = photo.ratio && Number.isFinite(photo.ratio) ? photo.ratio : 1;
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio));
}

/**
 * Halfway between "every card the same width" and "every card the same height": a card's width is
 * the base width times the square root of its photo's shape, and its height the base width over
 * that root, so every print has the same area. Portraits come out narrower and landscapes wider,
 * and nothing gets very tall. The tallest card sets the strip's height; shorter ones just hang
 * with more air below.
 */
function tallestRatio(photos: Photo[]) {
  return photos.reduce((lowest, photo) => Math.min(lowest, ratioOf(photo)), MAX_RATIO);
}

/** Seconds for one breeze to roll along the whole string and come round again. */
const GUST_S = 9;

/**
 * The string is drawn on a canvas SLOT wide, then fitted to its slot. A phone's slot is much
 * narrower than SLOT, and if only the width were squeezed the curve would get steep and droopy
 * (and the nails would turn into thin ovals). So the string's height shrinks too, but not as
 * fast as its width: it keeps a little extra droop on a narrow slot so it still looks hung.
 * The height is STRING_H * min(1, (STRING_BASE_PX + STRING_PER_PX * slotWidth) / STRING_H),
 * which is full height at SLOT wide and about 58% of it at a 112px phone slot. CSS does the same
 * sum in `--str-h` (see .pie-string); this is the same number for the places that need it here.
 */
const STRING_BASE_PX = 23.8;
const STRING_PER_PX = 0.1606;
function stringScaleY(slotWidth: number) {
  return Math.min(1, (STRING_BASE_PX + STRING_PER_PX * slotWidth) / STRING_H);
}

/** Slide width in SVG units. The SVG stretches to the real slide width. */
const SLOT = 300;
/** Height of the string band in px. The SVG is drawn 1:1 vertically. */
const STRING_H = 72;

function buildPath(a: number, b: number, c: number) {
  return `M0 ${a.toFixed(1)} Q${SLOT / 2} ${c.toFixed(1)} ${SLOT} ${b.toFixed(1)}`;
}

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

/**
 * Each photo's resting angle is "random but permanent": it comes from a hash of the photo's own
 * address, so a photo always hangs the same way (on every visit, device and reload, and wherever
 * it sits in the order). This string is mixed into that hash. Change it to deal a new set of
 * angles; the current one was picked by trying a few thousand and keeping the set where
 * neighbours differ clearly, nothing is extreme and left and right are balanced.
 */
const ANGLE_SEED = "s970";

function hangFor(photo: Photo, next: Photo) {
  const seed = photo.src;
  const a = nailY(photo);
  const b = nailY(next);
  // Quadratic sag: control point below the nails. The low point sits about half this deep.
  const depth = between(seed, "sag", 40, 64);
  const c = (a + b) / 2 + depth;
  const path = buildPath(a, b, c);

  // Grip the string at the centre of each span so card spacing along the strip stays even.
  const t = 0.5;
  const clipY = (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t ** 2 * b;
  const dydt = 2 * (1 - t) * (c - a) + 2 * t * (b - c);
  const slope = (Math.atan2(dydt, SLOT) * 180) / Math.PI;

  // Rest angle: mostly hashed per photo (irregular), with a small nod to the string slope.
  const tilt =
    between(seed, "tilt" + ANGLE_SEED, -9, 9) +
    slope * 0.22 +
    between(seed, "nudge" + ANGLE_SEED, -2.2, 2.2);

  return {
    path,
    a,
    b,
    c,
    leftY: a,
    t,
    clipY,
    tilt,
    flexPhase: between(seed, "flex", 0, Math.PI * 2),
    // A little give-or-take on when the breeze arrives and how hard it pushes this card.
    swayDelay: between(seed, "delay", -0.3, 0.3),
    swayRz: between(seed, "rz", 1.1, 2.2),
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