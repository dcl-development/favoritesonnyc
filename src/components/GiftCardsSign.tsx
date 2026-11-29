import { NEON_VIEW_H_DESCENDER, placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";

const placed = placeNeonText(["gift", "cards"]);
export const GIFT_VIEW_W = placed.viewW;
export const GIFT_VIEW_H = NEON_VIEW_H_DESCENDER;

export function GiftCardsSign() {
  return (
    <NeonWordSign
      segments={["gift", "cards"]}
      filterId="gift-cards-halo"
      viewH={NEON_VIEW_H_DESCENDER}
      flickerAt={[1, 8]}
      highlight={false}
    />
  );
}