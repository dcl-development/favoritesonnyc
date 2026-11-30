import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { HomeLook } from "@/components/HomeLook";
import { PieStrip } from "@/components/PieStrip";
import { GiftCardsSign, GIFT_VIEW_W } from "@/components/GiftCardsSign";
import { RESERVE_VIEW_W, ReserveSign } from "@/components/ReserveSign";
import { MENU_VIEW_W, MenuSign } from "@/components/MenuSign";
import { NightVeil } from "@/components/NightVeil";
import { Reveal } from "@/components/Reveal";
import { SignStrips } from "@/components/SignStrips";
import { StoneBand } from "@/components/StoneBand";
import { WallAlign } from "@/components/WallAlign";
import { menuLink, restaurant } from "@/content/site";
import { getPhotos } from "@/lib/cms";
import { lookBootScript } from "@/lib/looks";
import "./looks.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const photos = await getPhotos();

  return (
    <main className="home">
      <h1 className="sr-only">{restaurant.legalName}, Staten Island</h1>
      <script dangerouslySetInnerHTML={{ __html: lookBootScript }} />
      <HomeLook />
      <NightVeil />
      <WallAlign />
      <div className="wall-region wall-region-hero">
        <SignStrips />
      </div>
      <StoneBand />
      <div className="wall-region wall-region-stack">
        <div className="home-stack">
        <nav className="home-menu" aria-label="pages">
          <Link
            className="home-menu-link"
            href={menuLink.href}
            aria-label={menuLink.label}
            style={
              {
                "--neon-view-w": MENU_VIEW_W,
                "--neon-reserve-view-w": RESERVE_VIEW_W,
              } as CSSProperties
            }
          >
            <MenuSign />
          </Link>
        </nav>
        <div className="home-reserve">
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
          <p>whole pies, 14 inches, cut into six.</p>
          <p>{restaurant.notice.title}.</p>
        </div>
        </div>
      </div>
      {photos.length > 0 ? (
        <>
          <StoneBand />
          <div className="wall-region">
            <Reveal>
              <PieStrip photos={photos} />
            </Reveal>
          </div>
        </>
      ) : null}
      <StoneBand />
      <div className="wall-region wall-region-foot">
        <div className="home-foot">
          <Footer />
        </div>
      </div>
    </main>
  );
}
