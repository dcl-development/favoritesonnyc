import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Spinner, Stack, Text } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { AddIcon } from "@sanity/icons/Add";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { ChevronDownIcon } from "@sanity/icons/ChevronDown";
import { ChevronUpIcon } from "@sanity/icons/ChevronUp";
import { apiVersion } from "../env";
import { ItemSheet } from "./ItemSheet";
import { ITEMS_QUERY, mergeItems, patchAll, sortItems, type Item, type Section } from "./menuData";

function ItemBadges({ item }: { item: Item }) {
  return (
    <Flex gap={2} wrap="wrap">
      {!item.published ? (
        <Badge tone="caution">Not on the site yet, tap and Save</Badge>
      ) : item.hasDraft ? (
        <Badge tone="caution">Changes not on the site, tap and Save</Badge>
      ) : null}
      {item.status === "off" ? <Badge>Hidden</Badge> : null}
    </Flex>
  );
}

export function Menu({
  title,
  sections,
  onBack,
}: {
  title: string;
  sections: Section[];
  onBack: () => void;
}) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [moving, setMoving] = useState(false);
  const [sheet, setSheet] = useState<{ item: Item | null; section: Section } | null>(null);

  const load = useCallback(
    () =>
      client
        .fetch(ITEMS_QUERY, {}, { perspective: "raw" })
        .then((docs) => {
          const types = new Set(sections.map((s) => s.type));
          setItems(mergeItems(docs).filter((item) => types.has(item.type)));
        })
        .catch(() => toast.push({ status: "error", title: "Couldn’t load the menu. Try again." })),
    [client, toast, sections],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const rowsFor = (section: Section) =>
    sortItems((items ?? []).filter((it) => it.type === section.type && it.section === section.section));

  const edit = (item: Item) => {
    const section = sections.find((s) => s.type === item.type && s.section === item.section);
    if (section) setSheet({ item, section });
  };

  const add = (section: Section) => setSheet({ item: null, section });

  /** Bottom of a section (by key), among items of the open sheet's type. */
  const nextOrder = (key: string) => {
    const type = sheet?.section.type;
    const rows = (items ?? []).filter((it) => it.type === type && it.section === key);
    return rows.length ? Math.max(...rows.map((r) => r.order)) + 1 : 0;
  };

  const move = async (section: Section, index: number, by: -1 | 1) => {
    const rows = rowsFor(section);
    const next = [...rows];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    // Renumber the whole section 0, 1, 2… so ties and gaps can't make a move do nothing.
    const changes = next
      .map((item, order) => ({ item, order }))
      .filter(({ item, order }) => item.order !== order);
    setMoving(true);
    setItems(
      (list) =>
        list?.map((it) => {
          const hit = changes.find((c) => c.item.id === it.id);
          return hit ? { ...it, order: hit.order } : it;
        }) ?? list,
    );
    try {
      await patchAll(client, changes.map(({ item, order }) => ({ item, set: { order } })));
    } catch {
      toast.push({ status: "error", title: "Couldn’t move that. Try again." });
      void load();
    } finally {
      setMoving(false);
    }
  };

  return (
    <Stack gap={5}>
      <Flex>
        <Button icon={ArrowLeftIcon} text="Back" mode="bleed" onClick={onBack} />
      </Flex>

      <Stack gap={3}>
        <Text size={4} weight="bold">
          {title}
        </Text>
        <Text size={1} muted>
          Tap an item to change it. Arrows move it up or down. Everything saves straight to the
          site.
        </Text>
      </Stack>

      {!items ? (
        <Flex justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : (
        sections.map((section) => {
          const rows = rowsFor(section);
          return (
            <Stack key={section.template} gap={2}>
              <Box paddingX={1}>
                <Text size={1} weight="semibold" muted>
                  {section.title}
                </Text>
              </Box>
              <Card radius={3} border overflow="hidden">
                {rows.map((item, i) => (
                  <Card key={item.id} borderTop={i > 0}>
                    <Flex align="center">
                      <Card
                        as="button"
                        type="button"
                        onClick={() => edit(item)}
                        flex={1}
                        paddingX={4}
                        paddingY={3}
                        style={{ cursor: "pointer", textAlign: "left", border: 0, background: "none" }}
                      >
                        <Stack gap={2}>
                          <Text size={2} muted={item.status === "off"}>
                            {item.name}
                          </Text>
                          {item.price ? (
                            <Text size={1} muted>
                              {item.price}
                            </Text>
                          ) : null}
                          <ItemBadges item={item} />
                        </Stack>
                      </Card>
                      <Flex paddingRight={2}>
                        <Button
                          icon={ChevronUpIcon}
                          mode="bleed"
                          padding={3}
                          disabled={moving || i === 0}
                          onClick={() => void move(section, i, -1)}
                          aria-label={`Move ${item.name} up`}
                        />
                        <Button
                          icon={ChevronDownIcon}
                          mode="bleed"
                          padding={3}
                          disabled={moving || i === rows.length - 1}
                          onClick={() => void move(section, i, 1)}
                          aria-label={`Move ${item.name} down`}
                        />
                      </Flex>
                    </Flex>
                  </Card>
                ))}
                <Card borderTop={rows.length > 0}>
                  <Button
                    icon={AddIcon}
                    text={`Add to ${section.title.toLowerCase()}`}
                    mode="bleed"
                    tone="primary"
                    padding={4}
                    justify="flex-start"
                    style={{ width: "100%" }}
                    onClick={() => add(section)}
                  />
                </Card>
              </Card>
            </Stack>
          );
        })
      )}

      {sheet ? (
        <ItemSheet
          key={sheet.item?.id ?? `new-${sheet.section.template}`}
          item={sheet.item}
          section={sheet.section}
          sections={sections.filter((s) => s.type === sheet.section.type)}
          nextOrder={nextOrder}
          onClose={() => setSheet(null)}
          onSaved={() => {
            setSheet(null);
            void load();
          }}
        />
      ) : null}
    </Stack>
  );
}
