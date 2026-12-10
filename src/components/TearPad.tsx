"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { restaurant } from "@/content/site";
import { scrollToSection } from "@/lib/scroll-to";
import { tearStyle } from "@/lib/tear";

export type PadSheet = {
  /** Also the URL hash on /menu (#food, #drinks). */
  key: string;
  /** Printed at the top of the sheet. */
  title: string;
  /** Short name on the corner and the foot that tear the other sheet off to show this one. */
  tab: string;
  content: ReactNode;
};

/** How long a page takes to come off the wall (matches paper-rip in globals.css). */
const RIP_MS = 760;

/**
 * Menus taped to the wall like a tear-off pad: one sheet on top, the next one under it. The
 * curled top corner (or the link at the foot) rips the top sheet off the wall, and the sheet
 * under it is the other menu. The torn page goes back under the pad, so you can rip your way
 * back. The tape stays on the wall (it belongs to the pad, not the pages).
 *
 * With `syncHash` (on /menu) the hash follows the sheet on top, and /menu#drinks opens on the
 * drinks sheet: the page's inline script marks <html data-pad-top> before paint so CSS shows
 * the right sheet before this hydrates.
 */
export function TearPad({
  id,
  sheets,
  syncHash = false,
}: {
  id: string;
  sheets: PadSheet[];
  syncHash?: boolean;
}) {
  const [top, setTop] = useState(sheets[0].key);
  const [ripping, setRipping] = useState<string | null>(null);
  const pad = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    if (!syncHash) return;
    // The inline script's mark covers a fresh load; the hash itself covers arriving by a client-side link.
    const html = document.documentElement;
    const wanted = html.dataset.padTop ?? window.location.hash.slice(1);
    delete html.dataset.padTop;
    if (wanted && wanted !== top && sheets.some((sheet) => sheet.key === wanted)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the URL before paint
      setTop(wanted);
    }
    // Only on mount: later changes come from tearing or from hashchange below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // A hash typed or linked on the page (/menu#drinks while on /menu) tears to that sheet.
  const tearRef = useRef<() => void>(() => {});
  const topRef = useRef(top);
  useEffect(() => {
    topRef.current = top;
  });
  useEffect(() => {
    if (!syncHash) return;
    const onHash = () => {
      const wanted = window.location.hash.slice(1);
      if (wanted !== topRef.current && sheets.some((sheet) => sheet.key === wanted)) {
        tearRef.current();
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [syncHash, sheets]);

  const nextAfter = (key: string) => {
    const index = sheets.findIndex((sheet) => sheet.key === key);
    return sheets[(index + 1) % sheets.length];
  };

  const tear = () => {
    if (ripping || sheets.length < 2) return;
    const node = pad.current;
    const next = nextAfter(top).key;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Torn from the foot of a long sheet: bring the new page's top into view.
    if (node && node.getBoundingClientRect().top < 0) scrollToSection(id);
    if (syncHash) history.replaceState(null, "", `#${next}`);

    // The button pressed is on the page being torn off, which turns inert. Let go of its focus
    // first: a focused element going inert made the page jump on phones.
    if (document.activeElement instanceof HTMLElement && node?.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    setTop(next);
    if (!reduce) {
      setRipping(top);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setRipping(null), RIP_MS);
    }

    requestAnimationFrame(() => {
      node
        ?.querySelector<HTMLElement>(`[data-sheet="${next}"] .paper-title`)
        ?.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    tearRef.current = tear;
  });

  return (
    <div id={id} ref={pad} className="paper-stack tear-pad" data-sheets={sheets.length}>
      {sheets.map((sheet) => {
        const pos = sheet.key === ripping ? "ripping" : sheet.key === top ? "top" : "under";
        const next = nextAfter(sheet.key);
        const titleId = `${id}-${sheet.key}-title`;
        return (
          <article
            key={sheet.key}
            className="paper-sheet"
            data-sheet={sheet.key}
            data-pos={pos}
            aria-labelledby={titleId}
            inert={pos !== "top"}
            style={tearStyle(`pad-${sheet.key}`) as CSSProperties}
          >
            {sheets.length > 1 ? (
              <button
                type="button"
                className="peel"
                onClick={tear}
                aria-label={`tear off this page for ${next.tab}`}
              >
                <span className="peel-label" aria-hidden="true">
                  {next.tab}
                </span>
                <span className="peel-corner" aria-hidden="true">
                  <span className="peel-flap" />
                </span>
              </button>
            ) : null}
            <h2 id={titleId} className="paper-title" tabIndex={-1}>
              {sheet.title}
            </h2>
            {sheet.content}
            <nav className="paper-foot" aria-label="more">
              {sheets.length > 1 ? (
                <button type="button" className="bracket-link" onClick={tear}>
                  <span aria-hidden="true">[ </span>
                  {next.tab}
                  <span aria-hidden="true"> ]</span>
                </button>
              ) : null}
              <a className="bracket-link" href={restaurant.reserve} target="_blank" rel="noopener">
                <span aria-hidden="true">[ </span>
                reservations
                <span aria-hidden="true"> ]</span>
              </a>
            </nav>
          </article>
        );
      })}
    </div>
  );
}
