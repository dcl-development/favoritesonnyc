import type { Metadata } from "next";
import { MenuPad } from "@/components/MenuPad";
import { Sheet } from "@/components/Sheet";
import { getDrinks, getMenu } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/menu",
  "menu",
  "Small plates, 14-inch sourdough pies, dolci, natural wine, cocktails, and beer at Favorite Son. Whole pies, six slices. Dine-in on Forest Avenue.",
);

/** /menu#drinks (and /drinks, which redirects there) opens with the drinks sheet on top. This runs
 *  before paint so the right sheet shows first; TearPad takes over when it hydrates. */
const openOnDrinks = `(()=>{try{if(location.hash==="#drinks")document.documentElement.dataset.padTop="drinks"}catch(e){}})();`;

export default async function MenuPage() {
  const [menu, drinks] = await Promise.all([getMenu(), getDrinks()]);

  return (
    <Sheet title="menu" bare>
      <h1 className="sr-only">menu</h1>
      <script dangerouslySetInnerHTML={{ __html: openOnDrinks }} />
      <MenuPad id="pad" menu={menu} drinks={drinks} syncHash />
    </Sheet>
  );
}
