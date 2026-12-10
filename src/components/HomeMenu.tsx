import type { CSSProperties } from "react";
import Link from "next/link";
import { FoodBoard } from "@/components/FoodBoard";
import { restaurant } from "@/content/site";
import type { MenuBoard } from "@/lib/cms";
import { tearStyle } from "@/lib/tear";

/**
 * The food menu, printed on a sheet of paper and taped to the home page wall, so scrolling past
 * the sign and the photos carries on into the menu. Wine and drinks stay on /menu.
 */
export function HomeMenu({ menu }: { menu: MenuBoard }) {
  return (
    <div className="wall-region wall-region-menu">
      <article
        id="menu"
        className="menu-sheet"
        aria-labelledby="home-menu-title"
        style={tearStyle("home-menu") as CSSProperties}
      >
        <header className="menu-sheet-head">
          <h2 id="home-menu-title" className="menu-sheet-title">
            menu
          </h2>
          <p className="section-note">{`${restaurant.notice.title}. ${restaurant.notice.body}`}</p>
        </header>
        <FoodBoard menu={menu} />
        <nav className="menu-sheet-foot" aria-label="more">
          <Link className="bracket-link" href="/menu#drinks">
            <span aria-hidden="true">[ </span>
            wine &amp; drinks
            <span aria-hidden="true"> ]</span>
          </Link>
          <a className="bracket-link" href={restaurant.reserve} target="_blank" rel="noopener">
            <span aria-hidden="true">[ </span>
            reservations
            <span aria-hidden="true"> ]</span>
          </a>
        </nav>
      </article>
    </div>
  );
}
