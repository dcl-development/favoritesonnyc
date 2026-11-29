import {
  HOLLY_PHOTO_ANCHOR_X,
  HOLLY_PHOTO_ANCHOR_Y,
  HOLLY_PHOTO_BASE_ROTATE_DEG,
  HOLLY_PHOTO_H,
  HOLLY_PHOTO_PIVOT_X,
  HOLLY_PHOTO_PIVOT_Y,
  HOLLY_PHOTO_W,
  HOLLY_PHOTO_X,
  HOLLY_PHOTO_Y,
} from "./gift-cards-holly-placement";

export function GiftCardsHollyPhoto() {
  const baseRotate = `rotate(${HOLLY_PHOTO_BASE_ROTATE_DEG} ${HOLLY_PHOTO_PIVOT_X.toFixed(2)} ${HOLLY_PHOTO_PIVOT_Y.toFixed(2)})`;

  return (
    <g
      className="gift-cards-holiday-photo-mount"
      transform={`translate(${HOLLY_PHOTO_ANCHOR_X.toFixed(2)} ${HOLLY_PHOTO_ANCHOR_Y.toFixed(2)})`}
      aria-hidden="true"
    >
      <g transform={baseRotate}>
        <g className="gift-cards-holiday-photo">
          <image
            href="/holiday/holly-reference.webp"
            x={HOLLY_PHOTO_X}
            y={HOLLY_PHOTO_Y}
            width={HOLLY_PHOTO_W}
            height={HOLLY_PHOTO_H}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      </g>
    </g>
  );
}