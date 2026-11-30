import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { BottleIcon } from "@sanity/icons/Bottle";
import { ClockIcon } from "@sanity/icons/Clock";
import { IceCreamIcon } from "@sanity/icons/IceCream";
import { ImageIcon } from "@sanity/icons/Image";
import { LemonIcon } from "@sanity/icons/Lemon";

function dishList(
  S: StructureBuilder,
  title: string,
  section: string,
  templateId: string,
) {
  return S.listItem()
    .title(title)
    .icon(LemonIcon)
    .schemaType("dish")
    .child(
      S.documentTypeList("dish")
        .title(title)
        .filter('_type == "dish" && section == $section')
        .params({ section })
        .initialValueTemplates([S.initialValueTemplateItem(templateId)])
        .defaultOrdering([{ field: "order", direction: "asc" }]),
    );
}

function wineList(
  S: StructureBuilder,
  title: string,
  section: string,
  templateId: string,
) {
  return S.listItem()
    .title(title)
    .icon(BottleIcon)
    .schemaType("wine")
    .child(
      S.documentTypeList("wine")
        .title(title)
        .filter('_type == "wine" && section == $section')
        .params({ section })
        .initialValueTemplates([S.initialValueTemplateItem(templateId)])
        .defaultOrdering([{ field: "order", direction: "asc" }]),
    );
}

function pourList(
  S: StructureBuilder,
  title: string,
  section: string,
  templateId: string,
) {
  return S.listItem()
    .title(title)
    .icon(IceCreamIcon)
    .schemaType("pour")
    .child(
      S.documentTypeList("pour")
        .title(title)
        .filter('_type == "pour" && section == $section')
        .params({ section })
        .initialValueTemplates([S.initialValueTemplateItem(templateId)])
        .defaultOrdering([{ field: "order", direction: "asc" }]),
    );
}

/**
 * Sanity user ids that see every list here. Everyone else (Danny, and any staff added later)
 * edits from the Home hub, so their list only has Our Story, the one thing the hub opens a
 * Sanity form for. Roles can't tell us apart: on the free plan every member is an Administrator.
 * Find an id with `npx sanity users list`.
 */
export const FULL_STRUCTURE_USERS = new Set(["pewmvUlUw"]); // Jake

export const structure: StructureResolver = (S, context) => {
  if (!FULL_STRUCTURE_USERS.has(context.currentUser?.id ?? "")) {
    return S.list()
      .title("All content")
      .items([
        S.listItem()
          .title("Our story")
          .icon(ImageIcon)
          .id("story")
          .child(S.document().schemaType("story").documentId("story").title("Our story")),
      ]);
  }
  return fullStructure(S);
};

const fullStructure = (S: StructureBuilder) =>
  S.list()
    .title("All content")
    .items([
      S.listItem()
        .title("Opening hours")
        .icon(ClockIcon)
        .id("hours")
        .child(
          S.document().schemaType("hours").documentId("hours").title("Opening hours"),
        ),
      S.listItem()
        .title("Food menu")
        .icon(LemonIcon)
        .id("food")
        .child(
          S.list()
            .title("Food menu")
            .items([
              dishList(S, "Small plates", "smallPlates", "dish-smallPlates"),
              dishList(S, "Red pies", "redPies", "dish-redPies"),
              dishList(S, "White pies", "whitePies", "dish-whitePies"),
              dishList(S, "Dolci", "desserts", "dish-desserts"),
            ]),
        ),
      S.listItem()
        .title("Wine & drinks")
        .icon(BottleIcon)
        .id("drinks")
        .child(
          S.list()
            .title("Wine & drinks")
            .items([
              wineList(S, "Sparkling", "sparkling", "wine-sparkling"),
              wineList(S, "White & orange", "white", "wine-white"),
              wineList(S, "Red", "red", "wine-red"),
              wineList(S, "Sweet", "sweet", "wine-sweet"),
              S.divider(),
              pourList(S, "Cocktails", "cocktails", "pour-cocktails"),
              pourList(S, "Beer", "beers", "pour-beers"),
            ]),
        ),
      S.listItem()
        .title("Homepage photos")
        .icon(ImageIcon)
        .id("photos")
        .schemaType("photo")
        .child(
          S.documentTypeList("photo")
            .title("Homepage photos")
            .defaultOrdering([{ field: "order", direction: "asc" }]),
        ),
      S.listItem()
        .title("Our story")
        .icon(ImageIcon)
        .id("story")
        .child(
          S.document().schemaType("story").documentId("story").title("Our story"),
        ),
    ]);
