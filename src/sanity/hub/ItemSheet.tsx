import { useState, type ReactNode } from "react";
import { useClient } from "sanity";
import {
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Grid,
  Label,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { TrashIcon } from "@sanity/icons/Trash";
import { apiVersion } from "../env";
import type { Item, MenuType, Section } from "./menuData";

// One short form for a dish, wine, cocktail, or beer. Save goes straight to the site,
// like the switches and photos, so there's no Publish step and no forgotten drafts.

type Fields = {
  name: string;
  detail: string;
  price: string;
  meta: string;
  note: string;
  glass: string;
  bottle: string;
  section: string;
  nuts: boolean;
  on: boolean;
};

function fieldsFrom(item: Item | null, section: Section): Fields {
  const doc = item?.doc;
  return {
    name: doc?.name ?? "",
    detail: doc?.detail ?? "",
    price: doc?.price ?? "",
    meta: doc?.meta ?? "",
    note: doc?.note ?? "",
    glass: doc?.glass != null ? String(doc.glass) : "",
    bottle: doc?.bottle != null ? String(doc.bottle) : "",
    section: doc?.section ?? section.section,
    nuts: Boolean(doc?.nuts),
    on: (doc?.status ?? "on") !== "off",
  };
}

const money = (text: string) => {
  const value = Number(text.replace(/[$\s]/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
};

/** What's missing, in plain words. The site skips items without these. */
function problems(type: MenuType, f: Fields) {
  const missing: string[] = [];
  if (!f.name.trim()) missing.push("a name");
  if (type === "wine") {
    if (!f.meta.trim()) missing.push("the year / place / grapes line");
    if (!f.note.trim()) missing.push("a tasting note");
    if (money(f.glass) == null) missing.push("a glass price");
    if (money(f.bottle) == null) missing.push("a bottle price");
  } else if (!f.price.trim()) {
    missing.push("a price");
  }
  return missing;
}

/** "a name", "a name and a price", "a name, a note and a price". */
function listWords(words: string[]) {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={2}>
      <Label size={1} muted>
        {label}
      </Label>
      {children}
    </Stack>
  );
}

function SwitchRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <Card as="label" paddingY={2} style={{ cursor: "pointer" }}>
      <Flex align="center" gap={3}>
        <Box flex={1}>
          <Text size={2}>{label}</Text>
        </Box>
        <Switch checked={checked} onChange={(event) => onChange(event.currentTarget.checked)} />
      </Flex>
    </Card>
  );
}

export function ItemSheet({
  item,
  section,
  sections,
  nextOrder,
  onClose,
  onSaved,
}: {
  /** null = adding a new item to `section`. */
  item: Item | null;
  section: Section;
  /** The sections this item could move to (same type). */
  sections: Section[];
  /** Bottom-of-section position for a given section, for new or moved items. */
  nextOrder: (section: string) => number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const type = section.type;
  const [f, setF] = useState<Fields>(() => fieldsFrom(item, section));
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const missing = problems(type, f);
  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const text = (key: keyof Fields, placeholder: string, inputMode?: "decimal") => (
    <TextInput
      value={f[key] as string}
      onChange={(event) => set(key, event.currentTarget.value as never)}
      placeholder={placeholder ? `e.g. ${placeholder}` : undefined}
      inputMode={inputMode}
      fontSize={2}
      padding={3}
    />
  );

  const save = async () => {
    setTried(true);
    if (missing.length) return;
    const values: Record<string, unknown> = {
      name: f.name.trim(),
      section: f.section,
      status: f.on ? "on" : "off",
    };
    const unset: string[] = [];
    if (type === "wine") {
      Object.assign(values, {
        meta: f.meta.trim(),
        note: f.note.trim(),
        glass: money(f.glass),
        bottle: money(f.bottle),
      });
    } else {
      values.price = f.price.trim().replace(/^\$/, "");
      if (f.detail.trim()) values.detail = f.detail.trim();
      else unset.push("detail");
      if (type === "dish") values.nuts = f.nuts;
    }
    // Moved to another section: put it at the bottom of that one.
    if (!item || item.section !== f.section) values.order = nextOrder(f.section);

    setBusy(true);
    try {
      if (!item) {
        await client.create({ _type: type, ...values });
      } else {
        // Saving is publishing: update the live copy (or create it), and clear any leftover draft.
        const tx = client.transaction();
        if (item.published) {
          tx.patch(item.id, (p) => p.set(values).unset(unset));
        } else {
          const base = Object.fromEntries(
            Object.entries(item.doc).filter(([key, v]) => !key.startsWith("_") && v != null && !unset.includes(key)),
          );
          tx.createOrReplace({ order: item.order, ...base, ...values, _id: item.id, _type: type });
        }
        if (item.hasDraft) tx.delete(`drafts.${item.id}`);
        await tx.commit();
      }
      toast.push({
        status: "success",
        title: item ? `${values.name} saved` : `${values.name} added`,
        description: f.on ? "The site updates within a minute." : "It’s hidden until you turn Show on the menu back on.",
      });
      onSaved();
    } catch {
      toast.push({ status: "error", title: "Couldn’t save. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!item) return;
    if (!window.confirm(`Delete “${item.name}” from the menu for good? To take it off for now, turn off Show on the menu instead.`)) return;
    setBusy(true);
    try {
      const tx = client.transaction();
      if (item.hasDraft) tx.delete(`drafts.${item.id}`);
      if (item.published) tx.delete(item.id);
      await tx.commit();
      toast.push({ status: "success", title: `${item.name} deleted`, description: "The site updates within a minute." });
      onSaved();
    } catch {
      toast.push({ status: "error", title: "Couldn’t delete. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const noun = type === "wine" ? "wine" : type === "pour" ? (f.section === "beers" ? "beer" : "cocktail") : "dish";

  return (
    <Dialog
      id="item-sheet"
      header={item ? item.name : `New ${noun}`}
      onClose={onClose}
      width={1}
    >
      <Box padding={4}>
        <Stack gap={4}>
          <Field label="Name">{text("name", type === "wine" ? "producer, “wine”" : "signature")}</Field>

          {type === "wine" ? (
            <>
              <Field label="Year, place, grapes">{text("meta", "2023, sicily · 11.5% · catarratto")}</Field>
              <Field label="Tasting note">{text("note", "dry, wild cherry, bracing")}</Field>
              <Grid gridTemplateColumns={2} gap={3}>
                <Field label="Glass $">{text("glass", "14", "decimal")}</Field>
                <Field label="Bottle $">{text("bottle", "56", "decimal")}</Field>
              </Grid>
            </>
          ) : (
            <>
              <Field label={type === "dish" ? "Ingredients" : "Ingredients (optional)"}>
                {text("detail", type === "dish" ? "tomato, mozz, sausage, onion" : "")}
              </Field>
              <Field label="Price">{text("price", type === "dish" ? "26 or 5/ball" : "14")}</Field>
            </>
          )}

          {sections.length > 1 ? (
            <Field label="Section">
              <Select
                value={f.section}
                onChange={(event) => set("section", event.currentTarget.value)}
                fontSize={2}
                padding={3}
              >
                {sections.map((s) => (
                  <option key={s.section} value={s.section}>
                    {s.title}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          <Stack gap={1}>
            {type === "dish" ? (
              <SwitchRow label="Contains nuts (adds *)" checked={f.nuts} onChange={(v) => set("nuts", v)} />
            ) : null}
            <SwitchRow label="Show on the menu" checked={f.on} onChange={(v) => set("on", v)} />
          </Stack>

          {tried && missing.length ? (
            <Card padding={3} radius={2} tone="critical">
              <Text size={1}>Add {listWords(missing)} first.</Text>
            </Card>
          ) : null}

          <Button
            text={item ? "Save" : "Add to the menu"}
            tone="primary"
            fontSize={2}
            padding={4}
            disabled={busy}
            loading={busy}
            onClick={() => void save()}
          />

          {item ? (
            <Button
              icon={TrashIcon}
              text="Delete for good"
              mode="bleed"
              tone="critical"
              disabled={busy}
              onClick={() => void remove()}
            />
          ) : null}
        </Stack>
      </Box>
    </Dialog>
  );
}
