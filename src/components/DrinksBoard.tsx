import { DashedRule } from "@/components/DashedRule";
import { MenuRow } from "@/components/MenuRow";
import { Reveal } from "@/components/Reveal";
import { WineRow } from "@/components/WineRow";
import type { Wine } from "@/content/menu";
import type { DrinksBoard as Drinks } from "@/lib/cms";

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

/** Wine, cocktails and beer. The sheet it sits on carries the "wine & drinks" title. */
export function DrinksBoard({ drinks }: { drinks: Drinks }) {
  const hasWines =
    drinks.sparkling.length > 0 ||
    drinks.whiteWines.length > 0 ||
    drinks.redWines.length > 0 ||
    drinks.sweetWines.length > 0;
  const hasCocktails = drinks.cocktails.length > 0;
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
