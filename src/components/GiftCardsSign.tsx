import { NEON_VIEW_H, placeNeonText } from "./neon-glyphs";
import { NeonWordSign } from "./NeonWordSign";
import {
  GIFT_CARDS_HOLIDAY_DECOR,
  type GiftCardsHolidayVariant,
} from "./gift-cards-holiday";
import { GiftCardsHolidayDecor } from "./GiftCardsHolidayDecor";
import "./gift-cards-holiday.css";

const placed = placeNeonText(["gift", "cards"]);
export const GIFT_VIEW_W = placed.viewW;

const holiday: GiftCardsHolidayVariant | false = GIFT_CARDS_HOLIDAY_DECOR;

export function GiftCardsSign() {
  return (
    <NeonWordSign
      segments={["gift", "cards"]}
      filterId="gift-cards-halo"
      flickerAt={[1, 8]}
      highlight
      decor={
        holiday ? (
          <GiftCardsHolidayDecor
            variant={holiday}
            filterPrefix="gift-cards-halo"
            viewH={NEON_VIEW_H}
            signWidth={placed.width}
          />
        ) : null
      }
    />
  );
}