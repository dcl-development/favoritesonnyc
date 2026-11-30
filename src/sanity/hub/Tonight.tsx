import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Box, Button, Card, Flex, Spinner, Stack, Switch, Text } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { apiVersion } from "../env";
import { DRINKS, FOOD, ITEMS_QUERY, mergeItems, patchAll, sortItems, type Item } from "./menuData";

const GROUPS = [...FOOD, ...DRINKS];

export function Tonight({ onBack }: { onBack: () => void }) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(
    () =>
      client
        .fetch(ITEMS_QUERY, {}, { perspective: "raw" })
        // Published items only: one that was never published isn't on the site anyway.
        .then((docs) => setItems(mergeItems(docs).filter((item) => item.published)))
        .catch(() => toast.push({ status: "error", title: "Couldn’t load the menu. Try again." })),
    [client, toast],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async (item: Item) => {
    const status: Item["status"] = item.liveStatus === "off" ? "on" : "off";
    setSaving(item.id);
    const update = (it: Item) => (it.id === item.id ? { ...it, status, liveStatus: status } : it);
    setItems((list) => list?.map(update) ?? list);
    try {
      await patchAll(client, [{ item, set: { status } }]);
      toast.push({
        status: "success",
        title: `${item.name} is ${status === "on" ? "back on" : "hidden from"} the menu`,
        description: "The site updates within a minute.",
      });
    } catch {
      setItems((list) => list?.map((it) => (it.id === item.id ? item : it)) ?? list);
      toast.push({ status: "error", title: `Couldn’t save ${item.name}. Try again.` });
    } finally {
      setSaving(null);
    }
  };

  const hidden = items?.filter((item) => item.liveStatus === "off").length ?? 0;

  return (
    <Stack gap={5}>
      <Flex>
        <Button icon={ArrowLeftIcon} text="Back" mode="bleed" onClick={onBack} />
      </Flex>

      <Stack gap={3}>
        <Text size={4} weight="bold">
          Hide or show a menu item
        </Text>
        <Text size={1} muted>
          Turn a switch off to hide that item from the site. Turn it back on when you have it
          again. Each switch saves right away, no Publish needed.
          {hidden ? ` ${hidden} hidden right now.` : ""}
        </Text>
      </Stack>

      {!items ? (
        <Flex justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : (
        GROUPS.map((group) => {
          const rows = sortItems(
            items.filter((item) => item.type === group.type && item.section === group.section),
          );
          if (!rows.length) return null;
          return (
            <Stack key={group.template} gap={2}>
              <Box paddingX={1}>
                <Text size={1} weight="semibold" muted>
                  {group.title}
                </Text>
              </Box>
              <Card radius={3} border>
                {rows.map((item, i) => {
                  const on = item.liveStatus !== "off";
                  return (
                    <Card
                      key={item.id}
                      as="label"
                      paddingX={4}
                      paddingY={3}
                      borderTop={i > 0}
                      style={{ display: "block", cursor: "pointer" }}
                    >
                      <Flex align="center" gap={3}>
                        <Box flex={1}>
                          <Text size={2} muted={!on}>
                            {item.name}
                            {on ? "" : " · hidden"}
                          </Text>
                        </Box>
                        <Switch
                          checked={on}
                          disabled={saving === item.id}
                          onChange={() => void toggle(item)}
                          aria-label={`Show ${item.name} on the menu`}
                        />
                      </Flex>
                    </Card>
                  );
                })}
              </Card>
            </Stack>
          );
        })
      )}
    </Stack>
  );
}
