import { DrinksBoard } from "@/components/DrinksBoard";
import { FoodBoard } from "@/components/FoodBoard";
import { TearPad, type PadSheet } from "@/components/TearPad";
import { restaurant } from "@/content/site";
import type { DrinksBoard as Drinks, MenuBoard } from "@/lib/cms";

/**
 * The menu as a tear-off pad: food on top, wine & drinks under it. Used on the home page wall
 * and on /menu. A board that failed to load from Sanity is left out of the pad.
 */
export function MenuPad({
  id,
  menu,
  drinks,
  syncHash = false,
}: {
  id: string;
  menu: MenuBoard | null;
  drinks: Drinks | null;
  syncHash?: boolean;
}) {
  const sheets: PadSheet[] = [];
  if (menu) {
    sheets.push({
      key: "food",
      title: "menu",
      tab: "food",
      content: (
        <>
          <p className="section-note paper-lede">{`${restaurant.notice.title}. ${restaurant.notice.body}`}</p>
          <FoodBoard menu={menu} />
        </>
      ),
    });
  }
  if (drinks) {
    sheets.push({
      key: "drinks",
      title: "wine & drinks",
      tab: "wine & drinks",
      content: <DrinksBoard drinks={drinks} />,
    });
  }
  if (!sheets.length) return null;
  return <TearPad id={id} sheets={sheets} syncHash={syncHash} />;
}
