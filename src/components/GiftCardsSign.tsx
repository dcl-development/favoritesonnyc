import { NEON_VIEW_H, placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";
import { GIFT_CARDS_HOLIDAY_DECOR } from "./gift-cards-holiday";
import { GiftCardsHollyPhoto } from "./GiftCardsHollyPhoto";
import "./gift-cards-holiday.css";

const placed = placeNeonText(["gift", "cards"]);
export const GIFT_VIEW_W = placed.viewW;

export function GiftCardsSign() {
  return (
    <NeonWordSign
      segments={["gift", "cards"]}
      filterId="gift-cards-halo"
      flickerAt={[1, 8]}
      highlight
      decor={GIFT_CARDS_HOLIDAY_DECOR ? <GiftCardsHollyPhoto /> : null}
    />
  );
}