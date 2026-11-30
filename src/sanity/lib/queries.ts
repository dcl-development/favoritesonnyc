import { defineQuery } from "groq";

export const DISHES_QUERY = defineQuery(
  `*[_type == "dish" && status != "off"] | order(order asc, name asc) {
    _id, name, detail, price, section, nuts, status
  }`,
);

export const WINES_QUERY = defineQuery(
  `*[_type == "wine" && status != "off"] | order(order asc, name asc) {
    _id, name, meta, note, glass, bottle, section, status
  }`,
);

export const POURS_QUERY = defineQuery(
  `*[_type == "pour" && status != "off"] | order(order asc, name asc) {
    _id, name, detail, price, section, status
  }`,
);

export const STORY_QUERY = defineQuery(
  `*[_id == "story"][0]{
    text,
    image {
      alt,
      crop,
      hotspot,
      asset
    }
  }`,
);

export const HOURS_QUERY = defineQuery(
  `*[_id == "hours"][0]{
    monday, tuesday, wednesday, thursday, friday, saturday, sunday,
    specialDates[]{ date, until, closed, opens, closes, note }
  }`,
);

export const PHOTOS_QUERY = defineQuery(
  `*[_type == "photo" && defined(image.asset)] | order(order asc) {
    _id,
    caption,
    alt,
    "src": image.asset->url,
    "width": image.asset->metadata.dimensions.width,
    "height": image.asset->metadata.dimensions.height
  }`,
);
