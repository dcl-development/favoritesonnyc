import { placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";

const placed = placeNeonText(["gift", "cards"]);
export const GIFT_VIEW_W = placed.viewW;

export function GiftCardsSign() {
  return (
    <NeonWordSign
      segments={["gift", "cards"]}
      filterId="gift-cards-halo"
      flickerAt={[1, 8]}
      highlight={false}
    />
  );
}