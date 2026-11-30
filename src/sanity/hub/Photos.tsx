import { useCallback, useEffect, useRef, useState } from "react";
import { useClient } from "sanity";
import {
  Badge,
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Grid,
  Spinner,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { AddIcon } from "@sanity/icons/Add";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { TrashIcon } from "@sanity/icons/Trash";
import { apiVersion } from "../env";
import { patchAll } from "./menuData";

// Homepage photos as an album: add from the camera roll, tap one to label, move, or remove.
// Everything here saves straight to the site; there's no Publish step for photos.

type Doc = { _id: string; caption?: string; order?: number; url?: string };

type Photo = {
  id: string;
  caption: string;
  order: number;
  url?: string;
  published: boolean;
  hasDraft: boolean;
};

const QUERY = `{
  "photos": *[_type == "photo"]{ _id, caption, order, "url": image.asset->url },
  "dishes": *[_type == "dish" && !(_id in path("drafts.**")) && status != "off"]{ name, section, order }
}`;

/** Pies first: most homepage photos are pies, labeled with the pie's menu name. */
const SECTION_RANK: Record<string, number> = { redPies: 0, whitePies: 1, smallPlates: 2, desserts: 3 };

function merge(docs: Doc[]): Photo[] {
  const byId = new Map<string, { live?: Doc; draft?: Doc }>();
  for (const doc of docs) {
    const isDraft = doc._id.startsWith("drafts.");
    const id = isDraft ? doc._id.slice("drafts.".length) : doc._id;
    if (id.includes(".")) continue;
    const entry = byId.get(id) ?? {};
    if (isDraft) entry.draft = doc;
    else entry.live = doc;
    byId.set(id, entry);
  }
  return [...byId.entries()]
    .map(([id, { live, draft }]) => {
      const doc = (draft ?? live) as Doc;
      return {
        id,
        caption: doc.caption?.trim() ?? "",
        order: doc.order ?? 0,
        url: doc.url,
        published: Boolean(live),
        hasDraft: Boolean(draft),
      };
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

function thumb(url: string | undefined, size: number) {
  return url ? `${url}?w=${size}&h=${size}&fit=crop&auto=format` : undefined;
}

function Square({ url, size }: { url?: string; size: number }) {
  return (
    <Box
      style={{
        aspectRatio: "1 / 1",
        borderRadius: 6,
        overflow: "hidden",
        background: "var(--card-muted-bg-color, #eee)",
      }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN thumbnail inside Studio
        <img
          src={thumb(url, size)}
          alt=""
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : null}
    </Box>
  );
}

export function Photos({ onBack }: { onBack: () => void }) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [dishes, setDishes] = useState<string[]>([]);
  const [uploading, setUploading] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      client
        .fetch<{ photos: Doc[]; dishes: { name?: string; section?: string; order?: number }[] }>(
          QUERY,
          {},
          { perspective: "raw" },
        )
        .then((result) => {
          const list = merge(result.photos);
          setPhotos(list);
          setDishes(
            result.dishes
              .filter((d) => d.name)
              .sort(
                (a, b) =>
                  (SECTION_RANK[a.section ?? ""] ?? 9) - (SECTION_RANK[b.section ?? ""] ?? 9) ||
                  (a.order ?? 0) - (b.order ?? 0),
              )
              .map((d) => d.name!.trim()),
          );
          return list;
        })
        .catch(() => {
          toast.push({ status: "error", title: "Couldn’t load the photos. Try again." });
          return null;
        }),
    [client, toast],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const open = (photo: Photo) => {
    setOpenId(photo.id);
    setLabel(photo.caption);
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = [...files];
    let order = photos?.length ? Math.max(...photos.map((p) => p.order)) + 1 : 0;
    let firstId: string | null = null;
    setUploading(list.length);
    try {
      for (const file of list) {
        const asset = await client.assets.upload("image", file, { filename: file.name });
        const doc = await client.create({
          _type: "photo",
          image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
          order: order++,
        });
        firstId ??= doc._id;
        setUploading((n) => n - 1);
      }
      toast.push({
        status: "success",
        title: list.length === 1 ? "Photo added" : `${list.length} photos added`,
        description: "They’re on the site within a minute.",
      });
    } catch {
      toast.push({ status: "error", title: "A photo didn’t upload. Try again." });
    } finally {
      setUploading(0);
      if (fileInput.current) fileInput.current.value = "";
      const fresh = await load();
      // Open the first new photo so he can label it (optional).
      const added = fresh?.find((p) => p.id === firstId);
      if (added) open(added);
    }
  };

  const current = photos?.find((p) => p.id === openId) ?? null;
  const index = current && photos ? photos.indexOf(current) : -1;

  const save = async () => {
    if (!current) return;
    setBusy(true);
    try {
      await patchAll(client, [{ item: current, set: { caption: label.trim() } }]);
      setPhotos((list) => list?.map((p) => (p.id === current.id ? { ...p, caption: label.trim() } : p)) ?? list);
      setOpenId(null);
      toast.push({ status: "success", title: "Saved", description: "The site updates within a minute." });
    } catch {
      toast.push({ status: "error", title: "Couldn’t save. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const move = async (by: -1 | 1) => {
    if (!photos || index < 0) return;
    const next = [...photos];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    const changes = next
      .map((photo, order) => ({ item: photo, order }))
      .filter(({ item, order }) => item.order !== order);
    setBusy(true);
    setPhotos(next.map((photo, order) => ({ ...photo, order })));
    try {
      await patchAll(client, changes.map(({ item, order }) => ({ item, set: { order } })));
    } catch {
      toast.push({ status: "error", title: "Couldn’t move that photo. Try again." });
      void load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!current) return;
    if (!window.confirm("Take this photo off the homepage? This can’t be undone.")) return;
    setBusy(true);
    try {
      const tx = client.transaction();
      if (current.hasDraft) tx.delete(`drafts.${current.id}`);
      if (current.published) tx.delete(current.id);
      await tx.commit();
      setPhotos((list) => list?.filter((p) => p.id !== current.id) ?? list);
      setOpenId(null);
      toast.push({ status: "success", title: "Photo removed", description: "The site updates within a minute." });
    } catch {
      toast.push({ status: "error", title: "Couldn’t remove that photo. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const used = new Set((photos ?? []).filter((p) => p.id !== openId).map((p) => p.caption.toLowerCase()));
  const suggestions = dishes.filter((name) => !used.has(name.toLowerCase())).slice(0, 12);

  return (
    <Stack gap={5}>
      <Flex>
        <Button icon={ArrowLeftIcon} text="Back" mode="bleed" onClick={onBack} />
      </Flex>

      <Stack gap={3}>
        <Text size={4} weight="bold">
          Homepage photos
        </Text>
        <Text size={1} muted>
          The photo strip on the homepage, in this order. New photos go on the site right away.
          Tap a photo to label it, move it, or take it off.
        </Text>
      </Stack>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => void addFiles(event.currentTarget.files)}
      />
      <Button
        icon={uploading ? Spinner : AddIcon}
        text={uploading ? `Uploading ${uploading}…` : "Add photos"}
        tone="primary"
        fontSize={2}
        padding={4}
        disabled={uploading > 0}
        onClick={() => fileInput.current?.click()}
      />

      {!photos ? (
        <Flex justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : (
        <Grid gridTemplateColumns={2} gap={3}>
          {photos.map((photo, i) => (
            <Card
              key={photo.id}
              as="button"
              type="button"
              padding={2}
              radius={3}
              onClick={() => open(photo)}
              style={{
                cursor: "pointer",
                textAlign: "left",
                border: "1px solid var(--card-border-color)",
                background: "var(--card-bg-color)",
              }}
            >
              <Stack gap={2}>
                <Square url={photo.url} size={360} />
                <Flex align="center" gap={2} paddingX={1} paddingBottom={1}>
                  <Text size={1} muted>
                    {i + 1}
                  </Text>
                  <Box flex={1}>
                    <Text size={1} muted={!photo.caption} textOverflow="ellipsis">
                      {photo.caption || "No label"}
                    </Text>
                  </Box>
                </Flex>
                {!photo.published || photo.hasDraft ? (
                  <Flex paddingX={1}>
                    <Badge tone="caution">Not published</Badge>
                  </Flex>
                ) : null}
              </Stack>
            </Card>
          ))}
        </Grid>
      )}

      {current ? (
        <Dialog
          id="photo-sheet"
          header={`Photo ${index + 1} of ${photos?.length ?? 0}`}
          onClose={() => setOpenId(null)}
          width={1}
        >
          <Box padding={4}>
            <Stack gap={4}>
              <Box style={{ maxWidth: 320, width: "100%", margin: "0 auto" }}>
                <Square url={current.url} size={640} />
              </Box>

              <Stack gap={3}>
                <Text size={1} weight="semibold">
                  Label under the photo (optional)
                </Text>
                <TextInput
                  value={label}
                  onChange={(event) => setLabel(event.currentTarget.value)}
                  placeholder="e.g. signature"
                  fontSize={2}
                  padding={3}
                />
                {suggestions.length ? (
                  <Flex gap={2} wrap="wrap">
                    {suggestions.map((name) => (
                      <Button
                        key={name}
                        text={name}
                        mode={label.trim().toLowerCase() === name.toLowerCase() ? "default" : "ghost"}
                        tone="primary"
                        fontSize={1}
                        padding={2}
                        onClick={() => setLabel(name)}
                      />
                    ))}
                  </Flex>
                ) : null}
              </Stack>

              <Button
                text="Save"
                tone="primary"
                fontSize={2}
                padding={4}
                disabled={busy || label.trim() === current.caption}
                onClick={() => void save()}
              />

              <Flex gap={2}>
                <Button
                  icon={ArrowLeftIcon}
                  text="Move earlier"
                  mode="ghost"
                  style={{ flex: 1 }}
                  disabled={busy || index <= 0}
                  onClick={() => void move(-1)}
                />
                <Button
                  iconRight={ArrowRightIcon}
                  text="Move later"
                  mode="ghost"
                  style={{ flex: 1 }}
                  disabled={busy || !photos || index >= photos.length - 1}
                  onClick={() => void move(1)}
                />
              </Flex>

              <Button
                icon={TrashIcon}
                text="Take off the homepage"
                mode="bleed"
                tone="critical"
                disabled={busy}
                onClick={() => void remove()}
              />
            </Stack>
          </Box>
        </Dialog>
      ) : null}
    </Stack>
  );
}
