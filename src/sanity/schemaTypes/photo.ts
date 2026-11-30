import { defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";

export const photo = defineType({
  name: "photo",
  title: "Homepage photo",
  type: "document",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "image",
      title: "Photo",
      type: "image",
      options: { hotspot: true },
      description: "Click the image to crop if needed.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "caption",
      title: "Label under the photo",
      type: "string",
      description: "Optional, short. Example: signature",
    }),
    defineField({
      name: "alt",
      title: "Describe the photo",
      type: "string",
      description:
        "Optional. For people who can’t see the image. Leave empty to use the label. Example: sausage and onion pie in the box.",
    }),
    defineField({
      name: "order",
      title: "Sort order",
      type: "number",
      description: "Lower number = earlier in the photo strip.",
      initialValue: 0,
      // Set from the hub's photo screen, so it stays out of the form.
      hidden: true,
      validation: (rule) => rule.required().integer(),
    }),
  ],
  orderings: [
    {
      title: "Strip order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "caption", media: "image" },
    prepare: ({ title, media }) => ({ title: title || "No label", media }),
  },
});
