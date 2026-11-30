import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { HomeIcon } from "@sanity/icons/Home";
import { route } from "sanity/router";
import { HomeBar } from "./src/sanity/hub/HomeBar";
import { returnAfterPublish } from "./src/sanity/hub/returnAfterPublish";
import { Hub } from "./src/sanity/hub/Hub";
import { dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { schemaTemplates } from "./src/sanity/schemaTypes/templates";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  name: "favoriteson",
  title: "favorite son",
  projectId,
  dataset,
  basePath: "/studio",
  releases: {
    enabled: false,
  },
  scheduledDrafts: {
    enabled: false,
  },
  tasks: {
    enabled: false,
  },
  announcements: {
    enabled: false,
  },
  plugins: [
    structureTool({
      title: "All content",
      structure,
    }),
  ],
  // The hub comes first so it's what opens at /studio.
  tools: (prev) => [
    {
      name: "home",
      title: "Home",
      icon: HomeIcon,
      component: Hub,
      router: route.create("/", [route.create("/:screen")]),
    },
    ...prev,
  ],
  studio: { components: { navbar: HomeBar } },
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter(
        (template) => !["dish", "wine", "pour"].includes(template.schemaType),
      ),
      ...schemaTemplates,
    ],
  },
  document: {
    newDocumentOptions: (prev, { creationContext }) => {
      // No global "Create" menu: new items are added from inside each list, already filed.
      if (creationContext.type === "global") return [];
      return prev;
    },
    actions: (prev, { schemaType }) => {
      // After Publish, go back to the hub page he came from.
      const next = prev.map((action) =>
        action.action === "publish" ? returnAfterPublish(action) : action,
      );
      if (schemaType === "story" || schemaType === "hours") {
        return next.filter((action) => action.action !== "duplicate");
      }
      return next;
    },
  },
});
