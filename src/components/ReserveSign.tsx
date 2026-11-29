/** The reservations link as neon lettering: the letters themselves are the sign. */

import { placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";

const placed = placeNeonText(["reservations"]);
export const letters = placed.letters;
export const WIDTH = placed.width;
export const RESERVE_VIEW_W = placed.viewW;
export const VIEWBOX = {
  x: -6,
  y: -9,
  w: placed.viewW,
  h: 34,
};

export function ReserveSign() {
  return (
    <NeonWordSign
      segments={["reservations"]}
      filterId="reserve-halo"
      flickerAt={[2, 10]}
      highlight
    />
  );
}