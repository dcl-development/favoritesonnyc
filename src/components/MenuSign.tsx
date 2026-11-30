/** The menu link as neon lettering, same tubes as reservations and gift cards. */

import { placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";

export const MENU_VIEW_W = placeNeonText(["menu"]).viewW;

export function MenuSign() {
  return <NeonWordSign segments={["menu"]} filterId="menu-halo" highlight />;
}
