import type { Metadata } from "next";
import { DashedRule } from "@/components/DashedRule";
import { FoodBoard } from "@/components/FoodBoard";
import { MenuJumps } from "@/components/MenuJumps";
import { MenuRow } from "@/components/MenuRow";
import { Reveal } from "@/components/Reveal";
import { Sheet } from "@/components/Sheet";
import { WineRow } from "@/components/WineRow";
import type { Wine } from "@/content/menu";
import { restaurant } from "@/content/site";
import { getDrinks, getMenu } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/menu",
  "menu",
  "Small plates, 14-inch sourdough pies, dolci, natural wine, cocktails, and beer at Favorite Son. Whole pies, six slices. Dine-in on Forest Avenue.",
);

function WineBlock({ title, wines }: { title: string; wines: Wine[] }) {
  if (wines.length === 0) return null;
  return (
    <section>
      <h3 className="section-title">{title}</h3>
      {wines.map((wine) => (
        <WineRow key={wine.name} {...wine} />
      ))}
    </section>
  );
}

export default async function MenuPage() {
  const [menu, drinks] = await Promise.all([getMenu(), getDrinks()]);

  const hasWines =
    drinks.sparkling.length > 0 ||
    drinks.whiteWines.length > 0 ||
    drinks.redWines.length > 0 ||
    drinks.sweetWines.length > 0;
  const hasCocktails = drinks.cocktails.length > 0;
  const hasBeers = drinks.beers.length > 0;

  return (
    <Sheet title="menu">
      <MenuJumps />
      <section id="food" className="menu-part">
        <p className="section-note">{`${restaurant.notice.title}. ${restaurant.notice.body}`}</p>
        <FoodBoard menu={menu} />
      </section>
      <DashedRule />
      <section id="drinks" className="menu-part">
        {drinks.empty ? (
          <>
            <h2 className="section-title">wine & drinks</h2>
            <p className="empty-copy">the list is blank tonight. ask the floor.</p>
          </>
        ) : !hasWines && !hasCocktails && !hasBeers ? (
          <>
            <h2 className="section-title">wine & drinks</h2>
            <p className="empty-copy">nothing on the list right now. ask the floor.</p>
          </>
        ) : (
          <>
            <Reveal>
              <h2 className="section-title">wine & drinks</h2>
              {hasWines ? (
                <>
                  <p className="price-key">glass / bottle</p>
                  <div className="wine-board">
                    <div>
                      <WineBlock title="sparkling" wines={drinks.sparkling} />
                      <WineBlock title="white & orange" wines={drinks.whiteWines} />
                    </div>
                    <div>
                      <WineBlock title="red" wines={drinks.redWines} />
                      <WineBlock title="sweet" wines={drinks.sweetWines} />
                    </div>
                  </div>
                </>
              ) : null}
            </Reveal>
            {hasWines && hasCocktails ? <DashedRule /> : null}
            {hasCocktails ? (
              <Reveal delay={1}>
                <h3 className="section-title">cocktails — $16</h3>
                <div className="menu-list">
                  {drinks.cocktails.map((drink) => (
                    <MenuRow key={drink.name} {...drink} />
                  ))}
                </div>
              </Reveal>
            ) : null}
            {(hasWines || hasCocktails) && hasBeers ? <DashedRule /> : null}
            {hasBeers ? (
              <Reveal delay={2}>
                <h3 className="section-title">beers</h3>
                <div className="menu-list">
                  {drinks.beers.map((beer) => (
                    <MenuRow key={beer.name} {...beer} />
                  ))}
                </div>
              </Reveal>
            ) : null}
          </>
        )}
      </section>
    </Sheet>
  );
}
