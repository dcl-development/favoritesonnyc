import { allergyNote, type Dish, type Pour, type Wine } from "@/content/menu";
import type { PortableTextBlock } from "@portabletext/react";
import { storyPhoto, type Photo } from "@/content/site";
import { normalizeHours, type Hours, type RawHours } from "@/lib/hours";
import { client } from "@/sanity/lib/client";
import { storyPhotoUrl, type StoryImageField } from "@/sanity/lib/image";
import {
  DISHES_QUERY,
  HOURS_QUERY,
  PHOTOS_QUERY,
  POURS_QUERY,
  STORY_QUERY,
  WINES_QUERY,
} from "@/sanity/lib/queries";
import type { PHOTOS_QUERY_RESULT } from "../../sanity.types";

const fetchOptions = { next: { revalidate: 60 } };

export type MenuBoard = {
  smallPlates: Dish[];
  redPies: Dish[];
  whitePies: Dish[];
  desserts: Dish[];
  empty: boolean;
};

export type DrinksBoard = {
  sparkling: Wine[];
  whiteWines: Wine[];
  redWines: Wine[];
  sweetWines: Wine[];
  cocktails: Pour[];
  beers: Pour[];
  empty: boolean;
};

function toDish(item: {
  name?: string | null;
  detail?: string | null;
  price?: string | null;
  nuts?: boolean | null;
  status?: string | null;
}): Dish | null {
  if (!item.name || !item.price) return null;
  return {
    name: item.name,
    detail: item.detail ?? undefined,
    price: item.price,
    nuts: item.nuts ?? undefined,
    status: item.status === "off" ? "off" : "on",
  };
}

function toWine(item: {
  name?: string | null;
  meta?: string | null;
  note?: string | null;
  glass?: number | null;
  bottle?: number | null;
  status?: string | null;
}): Wine | null {
  if (!item.name || !item.meta || !item.note || item.glass == null || item.bottle == null) {
    return null;
  }
  return {
    name: item.name,
    meta: item.meta,
    note: item.note,
    glass: item.glass,
    bottle: item.bottle,
    status: item.status === "off" ? "off" : "on",
  };
}

function toPour(item: {
  name?: string | null;
  detail?: string | null;
  price?: string | null;
  status?: string | null;
}): Pour | null {
  if (!item.name || !item.price) return null;
  return {
    name: item.name,
    detail: item.detail ?? "",
    price: item.price,
    status: item.status === "off" ? "off" : "on",
  };
}

export async function getMenu(): Promise<MenuBoard> {
  const dishes = await client.fetch(DISHES_QUERY, {}, fetchOptions);
  if (!dishes.length) {
    return {
      smallPlates: [],
      redPies: [],
      whitePies: [],
      desserts: [],
      empty: true,
    };
  }

  const board: MenuBoard = {
    smallPlates: [],
    redPies: [],
    whitePies: [],
    desserts: [],
    empty: false,
  };

  for (const dish of dishes) {
    const mapped = toDish(dish);
    if (!mapped) continue;
    if (dish.section === "smallPlates") board.smallPlates.push(mapped);
    if (dish.section === "redPies") board.redPies.push(mapped);
    if (dish.section === "whitePies") board.whitePies.push(mapped);
    if (dish.section === "desserts") board.desserts.push(mapped);
  }

  return board;
}

export async function getDrinks(): Promise<DrinksBoard> {
  const [wines, pours] = await Promise.all([
    client.fetch(WINES_QUERY, {}, fetchOptions),
    client.fetch(POURS_QUERY, {}, fetchOptions),
  ]);

  if (!wines.length && !pours.length) {
    return {
      sparkling: [],
      whiteWines: [],
      redWines: [],
      sweetWines: [],
      cocktails: [],
      beers: [],
      empty: true,
    };
  }

  const board: DrinksBoard = {
    sparkling: [],
    whiteWines: [],
    redWines: [],
    sweetWines: [],
    cocktails: [],
    beers: [],
    empty: false,
  };

  for (const wine of wines) {
    const mapped = toWine(wine);
    if (!mapped) continue;
    if (wine.section === "sparkling") board.sparkling.push(mapped);
    if (wine.section === "white") board.whiteWines.push(mapped);
    if (wine.section === "red") board.redWines.push(mapped);
    if (wine.section === "sweet") board.sweetWines.push(mapped);
  }

  for (const drink of pours) {
    const mapped = toPour(drink);
    if (!mapped) continue;
    if (drink.section === "cocktails") board.cocktails.push(mapped);
    if (drink.section === "beers") board.beers.push(mapped);
  }

  return board;
}

export type StoryPhoto = {
  src: string;
  alt: string;
  fromSanity: boolean;
};

const fallbackStoryPhoto: StoryPhoto = {
  src: storyPhoto.src,
  alt: storyPhoto.alt,
  fromSanity: false,
};

export type Story = {
  photo: StoryPhoto;
  text: PortableTextBlock[];
};

export async function getStory(): Promise<Story> {
  const story = await client.fetch(STORY_QUERY, {}, fetchOptions);
  const image = story?.image as (StoryImageField & { alt?: string | null }) | null | undefined;
  let photo = fallbackStoryPhoto;

  if (image?.asset?._ref) {
    const src = storyPhotoUrl(image);
    if (src) {
      photo = {
        src,
        alt: image.alt?.trim() || "Favorite Son",
        fromSanity: true,
      };
    }
  }

  return {
    photo,
    text: Array.isArray(story?.text) ? (story.text as PortableTextBlock[]) : [],
  };
}

export async function getPhotos(): Promise<Photo[]> {
  try {
    const photos = await client.fetch(PHOTOS_QUERY, {}, fetchOptions);
    if (!photos.length) return [];
    return photos.flatMap((photo: PHOTOS_QUERY_RESULT[number]) => {
      if (!photo.src) return [];
      // Label is optional (Danny adds photos from his phone). Alt falls back to the label.
      const label = photo.caption?.trim() ?? "";
      const alt = photo.alt?.trim() || (label ? `${label} at Favorite Son` : "Photo at Favorite Son");
      const { width, height } = photo;
      const ratio = width && height ? width / height : undefined;
      return [{ src: photo.src, alt, label, ratio }];
    });
  } catch {
    return [];
  }
}

export async function getHours(): Promise<Hours | null> {
  try {
    const hours = (await client.fetch(HOURS_QUERY, {}, fetchOptions)) as RawHours;
    return normalizeHours(hours);
  } catch (error) {
    console.warn(
      "[hours] Failed to fetch opening hours from Sanity; not showing hours on the site.",
      error,
    );
    return null;
  }
}

export { allergyNote };
