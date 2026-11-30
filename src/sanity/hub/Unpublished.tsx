import { useEffect, useState } from "react";
import { useClient } from "sanity";
import { useRouter } from "sanity/router";
import { Card, Flex, Stack, Text } from "@sanity/ui";
import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { apiVersion } from "../env";
import { leaveHub } from "./returnTo";

const TYPES = ["dish", "wine", "pour", "photo", "story", "hours"];

const HUB_SCREEN: Record<string, string> = {
  dish: "food",
  wine: "drinks",
  pour: "drinks",
  photo: "photos",
  hours: "hours",
};

const QUERY = `{
  "drafts": *[_id in path("drafts.**") && _type in $types]{ _id, _type, name, caption },
  "live": *[!(_id in path("drafts.**")) && _type in $types]._id
}`;

type Draft = { _id: string; _type: string; name?: string; caption?: string };

function label(draft: Draft) {
  if (draft._type === "hours") return "Opening hours";
  if (draft._type === "story") return "Our story";
  if (draft._type === "photo") return draft.caption?.trim() || "Homepage photo";
  return draft.name?.trim() || "New menu item";
}

/** Yellow notice on Home listing edits that were saved but never published. Hidden when there are none. */
export function Unpublished() {
  const client = useClient({ apiVersion });
  const router = useRouter();
  const [rows, setRows] = useState<{ id: string; type: string; label: string; isNew: boolean }[]>([]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = () =>
      client
        .fetch<{ drafts: Draft[]; live: string[] }>(QUERY, { types: TYPES }, { perspective: "raw" })
        .then(({ drafts, live }) => {
          if (!active) return;
          const published = new Set(live);
          setRows(
            drafts.map((draft) => {
              const id = draft._id.slice("drafts.".length);
              return { id, type: draft._type, label: label(draft), isNew: !published.has(id) };
            }),
          );
        })
        .catch(() => undefined);

    void load();

    // One listener (not one per document). A change can arrive a moment before queries see it,
    // so wait briefly, then look again. Without this, Home right after Publish still shows the
    // draft until a refresh.
    const sub = client
      .listen(`*[_type in $types]`, { types: TYPES }, { includeResult: false, visibility: "query" })
      .subscribe(() => {
        clearTimeout(timer);
        timer = setTimeout(() => void load(), 500);
      });

    return () => {
      active = false;
      clearTimeout(timer);
      sub.unsubscribe();
    };
  }, [client]);

  if (!rows.length) return null;

  return (
    <Card padding={4} radius={3} tone="caution" border>
      <Stack gap={4}>
        <Flex align="center" gap={3}>
          <Text size={2}>
            <WarningOutlineIcon />
          </Text>
          <Stack gap={2} flex={1}>
            <Text size={2} weight="semibold">
              {rows.length === 1
                ? "1 change isn’t on the site yet"
                : `${rows.length} changes aren’t on the site yet`}
            </Text>
            <Text size={1} muted>
              {rows.length === 1 ? "Open it and press Publish." : "Open each one and press Publish."}
            </Text>
          </Stack>
        </Flex>
        <Stack gap={2}>
          {rows.map((row) => (
            <Card
              key={row.id}
              as="button"
              type="button"
              padding={3}
              radius={2}
              onClick={() => {
                // Everything but Our Story is fixed on its hub page; Our Story in its form.
                const screen = HUB_SCREEN[row.type];
                if (screen) {
                  router.navigate({ screen });
                  window.scrollTo(0, 0);
                  return;
                }
                leaveHub();
                router.navigateIntent("edit", { id: row.id, type: row.type });
              }}
              style={{
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
                border: "1px solid var(--card-border-color)",
                background: "var(--card-bg-color)",
              }}
            >
              <Flex align="center" gap={3}>
                <Stack gap={2} flex={1}>
                  <Text size={2}>{row.label}</Text>
                  <Text size={1} muted>
                    {row.isNew ? "New, never published" : "Edited, not published"}
                  </Text>
                </Stack>
                <Text size={2} muted>
                  <ArrowRightIcon />
                </Text>
              </Flex>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
