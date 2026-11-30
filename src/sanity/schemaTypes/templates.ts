import type { Template } from "sanity";

// `order` is passed by the hub's "Add" button so a new item lands at the bottom of its section.

export const schemaTemplates: Template[] = [
  {
    id: "dish-smallPlates",
    title: "Small plate",
    schemaType: "dish",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "smallPlates", status: "on", nuts: false, order: params?.order ?? 0 }),
  },
  {
    id: "dish-redPies",
    title: "Red pie",
    schemaType: "dish",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "redPies", status: "on", nuts: false, order: params?.order ?? 0 }),
  },
  {
    id: "dish-whitePies",
    title: "White pie",
    schemaType: "dish",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "whitePies", status: "on", nuts: false, order: params?.order ?? 0 }),
  },
  {
    id: "dish-desserts",
    title: "Dolci",
    schemaType: "dish",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "desserts", status: "on", nuts: false, order: params?.order ?? 0 }),
  },
  {
    id: "wine-sparkling",
    title: "Sparkling wine",
    schemaType: "wine",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "sparkling", status: "on", order: params?.order ?? 0 }),
  },
  {
    id: "wine-white",
    title: "White or orange wine",
    schemaType: "wine",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "white", status: "on", order: params?.order ?? 0 }),
  },
  {
    id: "wine-red",
    title: "Red wine",
    schemaType: "wine",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "red", status: "on", order: params?.order ?? 0 }),
  },
  {
    id: "wine-sweet",
    title: "Sweet wine",
    schemaType: "wine",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "sweet", status: "on", order: params?.order ?? 0 }),
  },
  {
    id: "pour-cocktails",
    title: "Cocktail",
    schemaType: "pour",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "cocktails", status: "on", order: params?.order ?? 0 }),
  },
  {
    id: "pour-beers",
    title: "Beer",
    schemaType: "pour",
    parameters: [{ name: "order", type: "number" }],
    value: (params?: { order?: number }) => ({ section: "beers", status: "on", order: params?.order ?? 0 }),
  },
];
