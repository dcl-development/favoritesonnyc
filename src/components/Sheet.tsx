import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { restaurant } from "@/content/site";
import { tearStyle } from "@/lib/tear";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { PieMark } from "./PieMark";
import { StoneBand } from "./StoneBand";
import { WallAlign } from "./WallAlign";

/**
 * An inner page, on the same painted block wall as the home page: the name and the page links
 * on the wall at the top, the page itself on a sheet of paper taped up under a stone band, and
 * the footer on its own piece of wall. `bare` skips the sheet for pages that bring their own
 * paper (the menu's tear-off pad).
 */
export function Sheet({
  title,
  kicker,
  footer = true,
  bare = false,
  children,
}: {
  title: string;
  kicker?: string;
  footer?: boolean;
  bare?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="wall-page inner-page">
      <WallAlign />
      <div className="wall-region wall-region-mast">
        <header className="wall-mast">
          <Link href="/" className="mast-brand">
            <PieMark className="pie-mark pie-mark-tiny" />
            favorite son
          </Link>
          <p className="mast-kicker">{kicker ?? restaurant.line}</p>
          <Nav />
        </header>
      </div>
      <StoneBand />
      <div className="wall-region wall-region-sheet">
        {bare ? (
          children
        ) : (
          <div className="paper-stack">
            <article
              className="paper-sheet"
              style={tearStyle(`page-${title}`) as CSSProperties}
            >
              <h1 className="paper-title">{title}</h1>
              {children}
            </article>
          </div>
        )}
      </div>
      {footer ? (
        <>
          <StoneBand />
          <div className="wall-region wall-region-foot">
            <div className="home-foot">
              <Footer />
            </div>
          </div>
        </>
      ) : null}
    </main>
  );
}
