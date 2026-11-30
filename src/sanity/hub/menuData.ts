import type { SanityClient } from "sanity";

export type MenuType = "dish" | "wine" | "pour";

export type Section = { type: MenuType; section: string; title: string; template: string };

/** Same order and labels as the menu page. `template` ids live in schemaTypes/templates.ts. */
export const FOOD: Section[] = [
  { type: "dish", section: "smallPlates", title: "Small plates", template: "dish-smallPlates" },
  { type: "dish", section: "redPies", title: "Red pies", template: "dish-redPies" },
  { type: "dish", section: "whitePies", title: "White pies", template: "dish-whitePies" },
  { type: "dish", section: "desserts", title: "Dolci", template: "dish-desserts" },
];

export const DRINKS: Section[] = [
  { type: "wine", section: "sparkling", title: "Sparkling", template: "wine-sparkling" },
  { type: "wine", section: "white", title: "White & orange", template: "wine-white" },
  { type: "wine", section: "red", title: "Red", template: "wine-red" },
  { type: "wine", section: "sweet", title: "Sweet", template: "wine-sweet" },
  { type: "pour", section: "cocktails", title: "Cocktails", template: "pour-cocktails" },
  { type: "pour", section: "beers", title: "Beer", template: "pour-beers" },
];

export type Doc = {
  _id: string;
  _type: MenuType;
  name?: string;
  section?: string;
  status?: "on" | "off";
  order?: number;
  price?: string;
  glass?: number;
  bottle?: number;
  detail?: string;
  nuts?: boolean;
  meta?: string;
  note?: string;
};

/** One menu item, with its live copy and unpublished edit (if any) folded together. */
export type Item = {
  id: string;
  type: MenuType;
  name: string;
  section: string;
  order: number;
  price: string;
  /** What the site shows now. Undefined if it was never published. */
  liveStatus?: "on" | "off";
  /** Status in the newest version (the unpublished edit if there is one). */
  status: "on" | "off";
  published: boolean;
  hasDraft: boolean;
  /** The newest copy's editable fields, for the edit sheet. */
  doc: Doc;
};

export const ITEMS_QUERY = `*[_type in ["dish", "wine", "pour"]]{
  _id, _type, name, section, status, order, price, glass, bottle, detail, nuts, meta, note
}`;

function priceOf(doc: Doc) {
  if (doc._type !== "wine") return doc.price ?? "";
  return [doc.glass, doc.bottle].filter(Boolean).join(" / ");
}

export function mergeItems(docs: Doc[]): Item[] {
  const byId = new Map<string, { live?: Doc; draft?: Doc }>();
  for (const doc of docs) {
    const isDraft = doc._id.startsWith("drafts.");
    const id = isDraft ? doc._id.slice("drafts.".length) : doc._id;
    // Skip release/version copies; this studio doesn't use them.
    if (id.includes(".")) continue;
    const entry = byId.get(id) ?? {};
    if (isDraft) entry.draft = doc;
    else entry.live = doc;
    byId.set(id, entry);
  }
  return [...byId.entries()].map(([id, { live, draft }]) => {
    const doc = (draft ?? live) as Doc;
    return {
      id,
      type: doc._type,
      name: doc.name?.trim() || "Untitled",
      section: doc.section ?? "",
      order: doc.order ?? 0,
      price: priceOf(doc),
      liveStatus: live ? (live.status ?? "on") : undefined,
      status: doc.status ?? "on",
      published: Boolean(live),
      hasDraft: Boolean(draft),
      doc,
    };
  });
}

export function sortItems(items: Item[]) {
  return [...items].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

/** Set fields on every copy of an item (live and unpublished), so a later Publish can't undo it. */
export function patchAll(
  client: SanityClient,
  changes: {
    item: Pick<Item, "id" | "published" | "hasDraft">;
    set: Record<string, unknown>;
    unset?: string[];
  }[],
) {
  const tx = client.transaction();
  for (const { item, set, unset = [] } of changes) {
    if (item.published) tx.patch(item.id, (p) => p.set(set).unset(unset));
    if (item.hasDraft) tx.patch(`drafts.${item.id}`, (p) => p.set(set).unset(unset));
  }
  return tx.commit();
}
