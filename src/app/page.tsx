import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { KitchenPass } from "@/components/KitchenPass";
import { Footer } from "@/components/Footer";
import { PieStrip } from "@/components/PieStrip";
import { MenuPad } from "@/components/MenuPad";
import { MenuSheetLink } from "@/components/MenuSheetLink";
import { GiftCardsSign, GIFT_VIEW_W } from "@/components/GiftCardsSign";
import { RESERVE_VIEW_W, ReserveSign } from "@/components/ReserveSign";
import { MENU_VIEW_W, MenuSign } from "@/components/MenuSign";
import { NightVeil } from "@/components/NightVeil";
import { Reveal } from "@/components/Reveal";
import { SignStrips } from "@/components/SignStrips";
import { StoneBand } from "@/components/StoneBand";
import { WallAlign } from "@/components/WallAlign";
import { WallRecordsKitchen } from "@/components/wall-records/WallRecordsKitchen";
import { WallRecordsMenu } from "@/components/wall-records/WallRecordsMenu";
import { menuLink, restaurant } from "@/content/site";
import { getDrinks, getMenu, getPhotos } from "@/lib/cms";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  // getMenu and getDrinks throw when Sanity is unreachable. The home page then leaves that sheet
  // out of the pad (like the photo strip); with neither, the neon menu sign goes to /menu, which
  // has its own error screen.
  const [photos, menu, drinks] = await Promise.all([
    getPhotos(),
    getMenu().catch(() => null),
    getDrinks().catch(() => null),
  ]);
  const hasPad = Boolean(menu || drinks);
  const menuSignStyle = {
    "--neon-view-w": MENU_VIEW_W,
    "--neon-reserve-view-w": RESERVE_VIEW_W,
  } as CSSProperties;

  return (
    <main className="home wall-page">
      <h1 className="sr-only">{restaurant.legalName}, Staten Island</h1>
      <NightVeil />
      <WallAlign />
      <div className="wall-region wall-region-hero">
        <SignStrips />
      </div>
      <StoneBand />
      <div className="wall-region wall-region-stack">
        <div className="home-stack">
        <div className="home-reserve">
          <nav className="home-menu" aria-label="pages">
            {hasPad ? (
              <MenuSheetLink
                className="home-menu-link"
                label={menuLink.label}
                style={menuSignStyle}
              >
                <MenuSign />
              </MenuSheetLink>
            ) : (
              <Link
                className="home-menu-link"
                href={menuLink.href}
                aria-label={menuLink.label}
                style={menuSignStyle}
              >
                <MenuSign />
              </Link>
            )}
          </nav>
          <a
            className="home-reserve-link"
            data-flicker-at="2"
            href={restaurant.reserve}
            target="_blank"
            rel="noopener"
            aria-label="reservations"
            style={
              {
                "--neon-reserve-view-w": RESERVE_VIEW_W,
                "--neon-view-w": RESERVE_VIEW_W,
              } as CSSProperties
            }
          >
            <ReserveSign />
          </a>
          <a
            className="home-gift-cards-link"
            data-flicker-at="8"
            href={restaurant.giftCards}
            target="_blank"
            rel="noopener"
            aria-label="gift cards"
            style={
              {
                "--neon-view-w": GIFT_VIEW_W,
                "--neon-reserve-view-w": RESERVE_VIEW_W,
              } as CSSProperties
            }
          >
            <GiftCardsSign />
          </a>
          <a className="reserve-tip" href={`tel:${restaurant.phoneTel}`}>
            <span>
              parties of 8+? call us, the room’s small but we’ll try to fit you.
            </span>
          </a>
        </div>
        <div className="home-copy">
          <p>14-inch sourdough pies.</p>
          <p>{restaurant.notice.title}.</p>
        </div>
        </div>
      </div>
      {photos.length > 0 ? (
        <>
          <StoneBand />
          <div className="wall-region wall-region-photos">
            <Reveal>
              <PieStrip photos={photos} />
            </Reveal>
          </div>
        </>
      ) : null}
      {hasPad ? (
        <>
          <StoneBand />
          <div className="wall-region wall-region-sheet">
            <WallRecordsMenu />
            <MenuPad id="menu" menu={menu} drinks={drinks} />
          </div>
        </>
      ) : null}
      <StoneBand />
      <div className="wall-region kitchen-region">
        <WallRecordsKitchen />
        <KitchenPass />
      </div>
      <StoneBand />
      <div className="wall-region wall-region-foot">
        <div className="home-foot">
          <Footer />
        </div>
      </div>
    </main>
  );
}
