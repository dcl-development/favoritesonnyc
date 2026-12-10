"use client";

import { useEffect, useRef } from "react";
import { PIE_TUBE } from "@/marks/pie-geometry";
import { lampsOff, subscribeLights } from "@/lib/lights";

/**
 * Switches the page between "lit" and "moonlight". With the lights on this tint is nearly
 * clear, so the whole page is lit and easy to read. When the sign is tapped off, the tint
 * fades to a cool night colour over everything, with soft holes cut out around the one light
 * that never go out, the neon pie and every neon word sign, plus a faint moon in the top corner. Dark text stays
 * dark because the tint only multiplies. The pie is measured from the page, so it follows
 * the layout at any size.
 */
function wallSlicesNeonSvg(home: Element): SVGSVGElement | null {
  if (!window.matchMedia("(min-width: 1280px)").matches) return null;
  const el = home.querySelector(".wall-no-slices-sign .reserve-art");
  if (!(el instanceof SVGSVGElement)) return null;
  const box = el.getBoundingClientRect();
  if (box.width < 1 || box.height < 1) return null;
  return el;
}

/** Letter tubes share a group transform in the wall sign; NightVeil must include it. */
function wallSlicesLetterPaths(svg: SVGSVGElement): string {
  const textGroup = svg.querySelector(":scope > g.wall-slices-text");
  if (!textGroup) return "";
  const tube = textGroup.querySelector(".reserve-tube");
  if (!tube) return "";
  const raw = uniqueLetterPaths(tube, "path.reserve-letter");
  if (!raw) return "";
  const transform = textGroup.getAttribute("transform");
  if (!transform) return raw;
  return `<g transform="${transform}">${raw}</g>`;
}

function uniqueLetterPaths(wordEl: Element, selector: string): string {
  const seen = new Set<string>();
  const bits: string[] = [];
  wordEl.querySelectorAll(selector).forEach((node) => {
    if (!(node instanceof SVGPathElement)) return;
    const d = node.getAttribute("d");
    if (!d) return;
    const transform = node.getAttribute("transform") ?? "";
    const key = `${transform}\0${d}`;
    if (seen.has(key)) return;
    seen.add(key);
    bits.push(transform ? `<path transform="${transform}" d="${d}"/>` : `<path d="${d}"/>`);
  });
  return bits.join("");
}

function flickerIndexFor(wordEl: Element): number | null {
  const link = wordEl.closest(".home-reserve-link, .home-gift-cards-link");
  const raw = link?.getAttribute("data-flicker-at");
  if (raw == null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function letterPathsByStack(wordEl: Element, scheduled: boolean): string {
  const flickerAt = flickerIndexFor(wordEl);
  const seen = new Set<string>();
  const bits: string[] = [];
  wordEl.querySelectorAll("path.reserve-letter").forEach((node) => {
    if (!(node instanceof SVGPathElement)) return;
    const isScheduled =
      flickerAt !== null && Number(node.style.getPropertyValue("--i")) === flickerAt;
    if (isScheduled !== scheduled) return;
    const d = node.getAttribute("d");
    if (!d) return;
    const transform = node.getAttribute("transform") ?? "";
    const key = `${transform}\0${d}`;
    if (seen.has(key)) return;
    seen.add(key);
    bits.push(transform ? `<path transform="${transform}" d="${d}"/>` : `<path d="${d}"/>`);
  });
  return bits.join("");
}

export function NightVeil() {
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = veil.current;
    const home = node?.parentElement;
    if (!node || !home) return;

    let frame = 0;
    let built = false;
    let idleId: number | undefined;
    let idleTimeout: ReturnType<typeof setTimeout> | undefined;

    const paint = () => {
      frame = 0;
      const base = home.getBoundingClientRect();
      if (!base.width) return;

      const layers: string[] = [];

      // The two neon signs never go out. Their light is cut out of the night tint in the shape of
      // the tubes themselves (the pie's rings, the lettering), blurred in three widths, so the
      // glow wraps each letter instead of bursting from a centre.
      const pieEl = home.querySelector(".pie-mark-home");
      const pieBox = pieEl?.getBoundingClientRect();
      const wordEls = home.querySelectorAll(
        ".home-menu-link .reserve-art, .home-reserve-link .reserve-art, .home-gift-cards-link .reserve-art",
      );
      // Two things are drawn from the tube paths, in screen pixels:
      //  - a tight hole in the tint, so the tubes themselves stay bright;
      //  - a red glow laid on top of the dark (screen blend), wide to narrow, so the light
      //    wraps every letter and ring. No pale patch: the glow is the neon's own colour.
      const holeLevels = [{ blur: 1.4, opacity: 1, extra: 3 }];
      const glowLevels = [
        { blur: 26, opacity: 0.5, extra: 6 },
        { blur: 10, opacity: 0.7, extra: 3 },
        { blur: 3.5, opacity: 0.95, extra: 1 },
      ];
      type Lv = { blur: number; opacity: number; extra: number };
      const nested = (
        id: string,
        box: DOMRect,
        viewBox: string,
        unitsPerPx: number,
        width: number,
        paths: string,
        levels: Lv[],
        color: string,
      ) => {
        if (!paths) return "";
        const filters = levels
          .map(
            (l, i) =>
              `<filter id="${id}${i}" x="-50%" y="-500%" width="200%" height="1100%"><feGaussianBlur stdDeviation="${(l.blur * unitsPerPx).toFixed(2)}"/></filter>`,
          )
          .join("");
        const groups = levels
          .map(
            (l, i) =>
              `<g filter="url(#${id}${i})" opacity="${l.opacity}" fill="none" stroke="${color}" stroke-width="${(width + l.extra * unitsPerPx).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`,
          )
          .join("");
        return `<svg x="${(box.left - base.left).toFixed(1)}" y="${(box.top - base.top).toFixed(1)}" width="${box.width.toFixed(1)}" height="${box.height.toFixed(1)}" viewBox="${viewBox}" overflow="visible"><defs>${filters}</defs>${groups}</svg>`;
      };
      const signs: Array<(levels: Lv[], color: string, tag: string) => string> = [];
      if (pieBox && pieBox.width) {
        const paths = [PIE_TUBE.ring, PIE_TUBE.slice, PIE_TUBE.crust]
          .map((t) => `<path d="${t.d}"/>`)
          .join("");
        signs.push((levels, color, tag) =>
          nested(`p${tag}`, pieBox, "0 0 286 320", 286 / pieBox.width, 11 * 1.125, paths, levels, color),
        );
      }
      wordEls.forEach((wordEl, wordIndex) => {
        const wordBox = wordEl.getBoundingClientRect();
        if (!wordBox.width) return;
        const svg = wordEl as SVGSVGElement;
        const vb = svg.viewBox.baseVal;
        const paths = uniqueLetterPaths(wordEl, "path.reserve-letter");
        if (!paths) return;
        signs.push((levels, color, tag) =>
          nested(
            `w${wordIndex}${tag}`,
            wordBox,
            `${vb.x} ${vb.y} ${vb.width} ${vb.height}`,
            vb.width / wordBox.width,
            2.6,
            paths,
            levels,
            color,
          ),
        );
      });
      const wallNeonSvg = wallSlicesNeonSvg(home);
      if (wallNeonSvg) {
        const wallBox = wallNeonSvg.getBoundingClientRect();
        const vb = wallNeonSvg.viewBox.baseVal;
        const view = `${vb.x} ${vb.y} ${vb.width} ${vb.height}`;
        const scale = vb.width / wallBox.width;
        const prohibitionPaths = uniqueLetterPaths(wallNeonSvg, "path.reserve-prohibition");
        const slicesPaths = wallSlicesLetterPaths(wallNeonSvg);
        if (prohibitionPaths) {
          signs.push((levels, color, tag) =>
            nested(`wnp${tag}`, wallBox, view, scale, 2.4, prohibitionPaths, levels, color),
          );
        }
        if (slicesPaths) {
          signs.push((levels, color, tag) =>
            nested(`wnl${tag}`, wallBox, view, scale, 1.9, slicesPaths, levels, color),
          );
        }
      }
      const w = Math.round(base.width);
      const h = Math.round(base.height);
      const asImage = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
      const kitchenEl = home.querySelector("#kitchen .kitchen-aperture");
      const kitchenBox = kitchenEl?.getBoundingClientRect();
      const kitchenHole =
        kitchenBox && kitchenBox.width
          ? `<rect x="${(kitchenBox.left - base.left).toFixed(1)}" y="${(kitchenBox.top - base.top).toFixed(1)}" width="${kitchenBox.width.toFixed(1)}" height="${kitchenBox.height.toFixed(1)}" rx="3" fill="#000"/>`
          : "";
      const kitchenGlowEl = home.querySelector<HTMLElement>(".night-glow-kitchen");
      if (kitchenGlowEl && kitchenBox && kitchenBox.width) {
        const kx = kitchenBox.left - base.left;
        const ky = kitchenBox.top - base.top;
        const kw = kitchenBox.width;
        const kh = kitchenBox.height;
        kitchenGlowEl.style.left = `${kx.toFixed(1)}px`;
        kitchenGlowEl.style.top = `${ky.toFixed(1)}px`;
        kitchenGlowEl.style.width = `${kw.toFixed(1)}px`;
        kitchenGlowEl.style.height = `${kh.toFixed(1)}px`;
        kitchenGlowEl.style.backgroundImage = [
          "radial-gradient(ellipse 82% 70% at 50% 38%, rgba(255, 118, 48, 0.30) 0%, transparent 72%)",
          "radial-gradient(ellipse 68% 58% at 50% 52%, rgba(255, 86, 32, 0.12) 0%, transparent 78%)",
        ].join(", ");
      } else if (kitchenGlowEl) {
        kitchenGlowEl.style.backgroundImage = "none";
        kitchenGlowEl.style.width = "0";
        kitchenGlowEl.style.height = "0";
      }
      const signHoles = signs.length ? signs.map((draw) => draw(holeLevels, "#000", "h")).join("") : "";
      const allHoles = `${kitchenHole}${signHoles}`;
      if (allHoles) {
        layers.push(
          asImage(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
              `<defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/>${allHoles}</mask></defs>` +
              `<rect width="${w}" height="${h}" fill="#000" mask="url(#m)"/></svg>`,
          ),
        );
      }
      if (signs.length) {

        const glowSvg = (body: string) =>
          asImage(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
          );

        const steadyEl = home.querySelector<HTMLElement>(".night-glow-steady");
        const pieFlickerEl = home.querySelector<HTMLElement>(".night-glow-pie-flicker");
        const letterFlickerEls = home.querySelectorAll<HTMLElement>(".night-glow-letter-flick");

        const steadyParts: string[] = [];
        if (pieBox && pieBox.width) {
          const ringPaths = `<path d="${PIE_TUBE.ring.d}"/>`;
          steadyParts.push(
            nested(`ps`, pieBox, "0 0 286 320", 286 / pieBox.width, 11 * 1.125, ringPaths, glowLevels, "#ff2a18"),
          );
          const flickerPaths = [PIE_TUBE.slice, PIE_TUBE.crust].map((t) => `<path d="${t.d}"/>`).join("");
          if (pieFlickerEl) {
            pieFlickerEl.style.backgroundImage = glowSvg(
              nested(`pf`, pieBox, "0 0 286 320", 286 / pieBox.width, 11 * 1.125, flickerPaths, glowLevels, "#ff2a18"),
            );
          }
        }

        wordEls.forEach((wordEl, wordIndex) => {
          const wordBox = wordEl.getBoundingClientRect();
          if (!wordBox.width) return;
          const svg = wordEl as SVGSVGElement;
          const vb = svg.viewBox.baseVal;
          const steadyPaths = uniqueLetterPaths(wordEl, "path.reserve-letter");
          if (steadyPaths) {
            steadyParts.push(
              nested(
                `ws${wordIndex}`,
                wordBox,
                `${vb.x} ${vb.y} ${vb.width} ${vb.height}`,
                vb.width / wordBox.width,
                2.6,
                steadyPaths,
                glowLevels,
                "#ff2a18",
              ),
            );
          }
        });

        const wallNeonSvg = wallSlicesNeonSvg(home);
        if (wallNeonSvg) {
          const wallBox = wallNeonSvg.getBoundingClientRect();
          const vb = wallNeonSvg.viewBox.baseVal;
          const view = `${vb.x} ${vb.y} ${vb.width} ${vb.height}`;
          const scale = vb.width / wallBox.width;
          const prohibitionPaths = uniqueLetterPaths(wallNeonSvg, "path.reserve-prohibition");
          const slicesPaths = wallSlicesLetterPaths(wallNeonSvg);
          if (prohibitionPaths) {
            steadyParts.push(
              nested("wnps", wallBox, view, scale, 2.4, prohibitionPaths, glowLevels, "#ff2a18"),
            );
          }
          if (slicesPaths) {
            steadyParts.push(
              nested("wnls", wallBox, view, scale, 1.9, slicesPaths, glowLevels, "#42f58c"),
            );
          }
        }

        if (steadyEl && steadyParts.length) {
          steadyEl.style.backgroundImage = glowSvg(steadyParts.join(""));
        }

        letterFlickerEls.forEach((el) => {
          const sign = el.dataset.sign;
          if (!sign) return;
          const wordEl = home.querySelector(
            sign === "gift" ? ".home-gift-cards-link .reserve-art" : ".home-reserve-link .reserve-art",
          );
          if (!wordEl) {
            el.style.backgroundImage = "none";
            return;
          }
          const wordBox = wordEl.getBoundingClientRect();
          if (!wordBox.width) return;
          const svg = wordEl as SVGSVGElement;
          const vb = svg.viewBox.baseVal;
          const paths = letterPathsByStack(wordEl, true);
          if (!paths) {
            el.style.backgroundImage = "none";
            return;
          }
          el.style.backgroundImage = glowSvg(
            nested(
              `wl${sign}`,
              wordBox,
              `${vb.x} ${vb.y} ${vb.width} ${vb.height}`,
              vb.width / wordBox.width,
              2.6,
              paths,
              glowLevels,
              "#ff2a18",
            ),
          );
        });
      }

      // The moon: a faint cool wash from the top right, so nothing is ever pitch dark.
      layers.push("radial-gradient(circle 52rem at 100% 0, rgba(0,0,0,0.5) 0%, #000 100%)");

      const image = layers.join(", ");
      node.style.maskImage = image;
      node.style.setProperty("-webkit-mask-image", image);
      node.style.maskRepeat = "no-repeat";
      node.style.setProperty("-webkit-mask-repeat", "no-repeat");
    };

    const ensureBuilt = () => {
      if (built) return;
      built = true;
      if (idleId != null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
        idleId = undefined;
      }
      if (idleTimeout != null) {
        clearTimeout(idleTimeout);
        idleTimeout = undefined;
      }
      paint();
    };

    const schedule = () => {
      if (!built) return;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const unsubLights = subscribeLights(() => {
      if (lampsOff()) ensureBuilt();
    });

    if (lampsOff()) {
      ensureBuilt();
    } else {
      const whenIdle = () => ensureBuilt();
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(whenIdle);
      }
      idleTimeout = setTimeout(whenIdle, 2000);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(home);
    const lightsAttr = new MutationObserver(() => {
      if (lampsOff()) ensureBuilt();
      schedule();
    });
    lightsAttr.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lights"] });
    window.addEventListener("resize", schedule);
    // Fonts and photos can shift the layout after first paint.
    window.addEventListener("load", schedule);
    document.fonts?.ready.then(schedule);

    return () => {
      unsubLights();
      if (idleId != null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (idleTimeout != null) clearTimeout(idleTimeout);
      cancelAnimationFrame(frame);
      observer.disconnect();
      lightsAttr.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
    };
  }, []);

  return (
    <>
      <div ref={veil} className="night-veil" aria-hidden="true" />
      <div className="night-glow night-glow-steady" aria-hidden="true" />
      <div className="night-glow night-glow-pie-flicker" aria-hidden="true" />
      <div className="night-glow night-glow-letter-flick" data-sign="reserve" aria-hidden="true" />
      <div className="night-glow night-glow-letter-flick" data-sign="gift" aria-hidden="true" />
      <div className="night-glow night-glow-kitchen" aria-hidden="true" />
    </>
  );
}