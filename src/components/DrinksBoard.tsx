import { DashedRule } from "@/components/DashedRule";
import { MenuRow } from "@/components/MenuRow";
import { Reveal } from "@/components/Reveal";
import { WineRow } from "@/components/WineRow";
import type { Wine } from "@/content/menu";
import type { DrinksBoard as Drinks } from "@/lib/cms";

function WineBlock({
  title,
  wines,
  priceKey = false,
}: {
  title: string;
  wines: Wine[];
  priceKey?: boolean;
}) {
  if (wines.length === 0) return null;
  return (
    <section>
      {priceKey ? (
        <div className="wine-head">
          <h3 className="section-title">{title}</h3>
          <p className="price-key">glass / bottle</p>
        </div>
      ) : (
        <h3 className="section-title">{title}</h3>
      )}
      {wines.map((wine) => (
        <WineRow key={wine.name} {...wine} />
      ))}
    </section>
  );
}

/** Wine, cocktails and beer. The sheet it sits on carries the "wine & drinks" title. */
export function DrinksBoard({ drinks }: { drinks: Drinks }) {
  const hasWines =
    drinks.sparkling.length > 0 ||
    drinks.whiteWines.length > 0 ||
    drinks.redWines.length > 0 ||
    drinks.sweetWines.length > 0;
  const hasCocktails = drinks.cocktails.length > 0;
  // "glass / bottle" goes on the first wine heading that shows (sparkling, unless it is empty).
  const firstWine = [drinks.sparkling, drinks.whiteWines, drinks.redWines, drinks.sweetWines].find(
    (list) => list.length > 0,
  );
  const hasBeers = drinks.beers.length > 0;

  if (drinks.empty) {
    return <p className="empty-copy">the list is blank tonight. ask the floor.</p>;
  }
  if (!hasWines && !hasCocktails && !hasBeers) {
    return <p className="empty-copy">nothing on the list right now. ask the floor.</p>;
  }

  return (
    <>
      {hasWines ? (
        <Reveal>
          <div className="wine-board">
            <div>
              <WineBlock title="sparkling" wines={drinks.sparkling} priceKey={firstWine === drinks.sparkling} />
              <WineBlock title="white & orange" wines={drinks.whiteWines} priceKey={firstWine === drinks.whiteWines} />
            </div>
            <div>
              <WineBlock title="red" wines={drinks.redWines} priceKey={firstWine === drinks.redWines} />
              <WineBlock title="sweet" wines={drinks.sweetWines} priceKey={firstWine === drinks.sweetWines} />
            </div>
          </div>
        </Reveal>
      ) : null}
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
  );
}
