import { defineField, defineType } from "sanity";
import { IceCreamIcon } from "@sanity/icons/IceCream";

const sectionLabels: Record<string, string> = {
  cocktails: "Cocktails",
  beers: "Beer",
};

export const pour = defineType({
  name: "pour",
  title: "Cocktail or beer",
  type: "document",
  icon: IceCreamIcon,
  fields: [
    defineField({
      name: "status",
      title: "Available tonight?",
      type: "string",
      description:
        "Don't show keeps the item here; delete it if it's off the menu for good.",
      options: {
        list: [
          { title: "Yes — show on the menu", value: "on" },
          { title: "No — don't show on the menu", value: "off" },
        ],
        layout: "radio",
      },
      initialValue: "on",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "detail",
      title: "Ingredients / note",
      type: "string",
      description: "Optional. Leave blank for beer if you want.",
    }),
    defineField({
      name: "price",
      title: "Price",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "section",
      title: "Cocktail or beer?",
      type: "string",
      options: {
        list: [
          { title: "Cocktails", value: "cocktails" },
          { title: "Beer", value: "beers" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      description: "Lower number = higher on the list. 0, then 1, then 2…",
      initialValue: 0,
      // Set by the up/down arrows in the hub, so it stays out of the form.
      hidden: true,
      validation: (rule) => rule.required().integer(),
    }),
  ],
  preview: {
    select: { title: "name", detail: "detail", section: "section", status: "status" },
    prepare({ title, detail, section, status }) {
      const part = sectionLabels[section] ?? section;
      return {
        title: status === "off" ? `${title} (don't show)` : title,
        subtitle: [part, detail].filter(Boolean).join(" · "),
      };
    },
  },
});
