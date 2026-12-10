import { DashedRule } from "@/components/DashedRule";
import { MenuRow } from "@/components/MenuRow";
import { Reveal } from "@/components/Reveal";
import { allergyNote, type MenuBoard } from "@/lib/cms";

/** The food half of the menu: small plates, pies, dolci. Shared by /menu and the home page sheet. */
export function FoodBoard({ menu }: { menu: MenuBoard }) {
  const hasSmallPlates = menu.smallPlates.length > 0;
  const hasRedPies = menu.redPies.length > 0;
  const hasWhitePies = menu.whitePies.length > 0;
  const hasPies = hasRedPies || hasWhitePies;
  const hasDolci = menu.desserts.length > 0;
  const hasFood = hasSmallPlates || hasPies || hasDolci;

  if (menu.empty) {
    return <p className="empty-copy">the board is blank tonight. ask the floor.</p>;
  }
  if (!hasFood) {
    return <p className="empty-copy">nothing on the board right now. ask the floor.</p>;
  }

  return (
    <>
      {hasSmallPlates ? (
        <Reveal>
          <h2 className="section-title">small plates</h2>
          <div className="menu-list">
            {menu.smallPlates.map((dish) => (
              <MenuRow key={dish.name} {...dish} />
            ))}
          </div>
        </Reveal>
      ) : null}
      {hasSmallPlates && hasPies ? <DashedRule /> : null}
      {hasPies ? (
        <Reveal delay={1}>
          <h2 className="section-title">
            sourdough pizza{" "}
            <span className="title-note">
              <span className="title-dash">– </span>14 inch – 6 slices
            </span>
          </h2>
          <div className="pie-columns">
            {hasRedPies ? (
              <section>
                <h3 className="column-label">red</h3>
                {menu.redPies.map((dish) => (
                  <MenuRow key={dish.name} {...dish} />
                ))}
              </section>
            ) : null}
            {hasWhitePies ? (
              <section>
                <h3 className="column-label">white</h3>
                {menu.whitePies.map((dish) => (
                  <MenuRow key={dish.name} {...dish} />
                ))}
              </section>
            ) : null}
          </div>
        </Reveal>
      ) : null}
      {(hasSmallPlates || hasPies) && hasDolci ? <DashedRule /> : null}
      {hasDolci ? (
        <Reveal delay={2}>
          <h2 className="section-title">dolci — all $9</h2>
          <div className="menu-list">
            {menu.desserts.map((dish) => (
              <MenuRow key={dish.name} {...dish} />
            ))}
          </div>
          <p className="allergy">*{allergyNote}</p>
        </Reveal>
      ) : null}
    </>
  );
}
