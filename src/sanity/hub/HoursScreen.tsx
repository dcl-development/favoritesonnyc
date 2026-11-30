import { useCallback, useEffect, useState, type ChangeEvent } from "react";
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
  Spinner,
  Stack,
  Switch,
  Text,
  TextInput,
} from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { AddIcon } from "@sanity/icons/Add";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { TrashIcon } from "@sanity/icons/Trash";
import { nyNow } from "@/lib/hours";
import { SYNC_NOTE } from "../components/DayHoursInput";
import { TIME_OPTIONS } from "../schemaTypes/hoursOptions";
import {
  DAYS,
  checkTimes,
  overlapProblem,
  prettyRange,
  shortTime,
  type Day,
  type Special,
} from "../schemaTypes/hoursRules";
import { apiVersion } from "../env";

// Opening hours in the hub: special dates (holidays, days off) first since that's the
// common change, then the usual week. Everything saves straight to the site.

type DayKey = (typeof DAYS)[number][0];
type Week = Record<DayKey, Day>;
type HoursDoc = Partial<Week> & { _id: string; specialDates?: Special[] };

const FALLBACK: Day = { closed: false, opens: "16:00", closes: "21:00" };

function weekFrom(doc: HoursDoc | undefined): Week {
  return Object.fromEntries(
    DAYS.map(([key]) => [key, { ...FALLBACK, ...doc?.[key] }]),
  ) as Week;
}

function whenLabel(entry: Day) {
  return entry.closed
    ? "Closed"
    : `${shortTime(entry.opens)} – ${shortTime(entry.closes)}`;
}

function newKey() {
  return Math.random().toString(36).slice(2, 12);
}

function TimeSelect({
  value,
  onChange,
  label,
}: {
  value?: string;
  onChange: (next: string) => void;
  label: string;
}) {
  return (
    <Select
      aria-label={label}
      value={value ?? ""}
      onChange={(event: ChangeEvent<HTMLSelectElement>) =>
        onChange(event.currentTarget.value)
      }
      fontSize={2}
      padding={3}
    >
      <option value="">–</option>
      {TIME_OPTIONS.map((time) => (
        <option key={time.value} value={time.value}>
          {time.title}
        </option>
      ))}
    </Select>
  );
}

function SpecialSheet({
  entry,
  others,
  onClose,
  onSave,
  onDelete,
}: {
  entry: Special;
  others: Special[];
  onClose: () => void;
  onSave: (next: Special) => Promise<void>;
  onDelete: (() => Promise<void>) | null;
}) {
  const [draft, setDraft] = useState<Special>(entry);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<Special>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    const next: Special = {
      ...draft,
      note: draft.note?.trim() || undefined,
      until: draft.until || undefined,
    };
    if (!next.date) return setError("Pick a date.");
    if (next.until && next.until <= next.date)
      return setError(
        "“Until” has to be after the first date. Leave it empty for one day.",
      );
    const times = checkTimes(next);
    if (times !== true) return setError(times);
    const overlap = overlapProblem([...others, next]);
    if (overlap) return setError(overlap.message);
    setBusy(true);
    try {
      await onSave(next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      id="special-sheet"
      header={onDelete ? "Special date" : "New special date"}
      onClose={onClose}
      width={1}
    >
      <Box padding={4}>
        <Stack gap={4}>
          <Grid gridTemplateColumns={2} gap={3}>
            <Stack gap={2}>
              <Label size={1} muted>
                Date
              </Label>
              <TextInput
                type="date"
                value={draft.date ?? ""}
                onChange={(event) => set({ date: event.currentTarget.value })}
                fontSize={2}
                padding={3}
              />
            </Stack>
            <Stack gap={2}>
              <Label size={1} muted>
                Until (optional)
              </Label>
              <TextInput
                type="date"
                min={draft.date}
                value={draft.until ?? ""}
                onChange={(event) => set({ until: event.currentTarget.value })}
                fontSize={2}
                padding={3}
              />
            </Stack>
          </Grid>

          <Card as="label" paddingY={2} style={{ cursor: "pointer" }}>
            <Flex align="center" gap={3}>
              <Box flex={1}>
                <Text size={2}>Closed all day</Text>
              </Box>
              <Switch
                checked={Boolean(draft.closed)}
                onChange={(event) => {
                  const closed = event.currentTarget.checked;
                  set(
                    closed
                      ? { closed }
                      : {
                          closed,
                          opens: draft.opens ?? "16:00",
                          closes: draft.closes ?? "21:00",
                        },
                  );
                }}
              />
            </Flex>
          </Card>

          {draft.closed ? null : (
            <Grid gridTemplateColumns={2} gap={3}>
              <Stack gap={2}>
                <Label size={1} muted>
                  Opens
                </Label>
                <TimeSelect
                  label="Opens"
                  value={draft.opens}
                  onChange={(opens) => set({ opens })}
                />
              </Stack>
              <Stack gap={2}>
                <Label size={1} muted>
                  Closes
                </Label>
                <TimeSelect
                  label="Closes"
                  value={draft.closes}
                  onChange={(closes) => set({ closes })}
                />
              </Stack>
            </Grid>
          )}

          <Stack gap={2}>
            <Label size={1} muted>
              Note for the sign (optional)
            </Label>
            <TextInput
              value={draft.note ?? ""}
              maxLength={25}
              placeholder="e.g. thanksgiving"
              onChange={(event) => set({ note: event.currentTarget.value })}
              fontSize={2}
              padding={3}
            />
          </Stack>

          {error ? (
            <Card padding={3} radius={2} tone="critical">
              <Text size={1}>{error}</Text>
            </Card>
          ) : null}

          <Button
            text="Save"
            tone="primary"
            fontSize={2}
            padding={4}
            loading={busy}
            onClick={() => void save()}
          />

          {onDelete ? (
            <Button
              icon={TrashIcon}
              text="Remove this date"
              mode="bleed"
              tone="critical"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void onDelete().finally(() => setBusy(false));
              }}
            />
          ) : null}
        </Stack>
      </Box>
    </Dialog>
  );
}

export function HoursScreen({ onBack }: { onBack: () => void }) {
  const client = useClient({ apiVersion });
  const toast = useToast();
  const [loaded, setLoaded] = useState<{
    published: boolean;
    hasDraft: boolean;
  } | null>(null);
  const [week, setWeek] = useState<Week>(() => weekFrom(undefined));
  const [savedWeek, setSavedWeek] = useState<Week>(() => weekFrom(undefined));
  const [specials, setSpecials] = useState<Special[]>([]);
  const [open, setOpen] = useState<Special | null>(null);
  const [busy, setBusy] = useState(false);
  const today = nyNow().date;

  const load = useCallback(
    () =>
      client
        .fetch<HoursDoc[]>(
          `*[_id in ["hours", "drafts.hours"]]`,
          {},
          { perspective: "raw" },
        )
        .then((docs) => {
          const live = docs.find((d) => d._id === "hours");
          const draft = docs.find((d) => d._id === "drafts.hours");
          // Start from an unpublished edit if one exists; saving here puts it live.
          const doc = draft ?? live;
          const w = weekFrom(doc);
          setWeek(w);
          setSavedWeek(w);
          setSpecials(
            (doc?.specialDates ?? []).map((s) => ({
              ...s,
              _key: s._key ?? newKey(),
            })),
          );
          setLoaded({ published: Boolean(live), hasDraft: Boolean(draft) });
        })
        .catch(() =>
          toast.push({
            status: "error",
            title: "Couldn’t load the hours. Try again.",
          }),
        ),
    [client, toast],
  );

  useEffect(() => {
    void load();
  }, [load]);

  /** Write the whole hours document live, and clear any leftover draft. */
  const write = async (nextWeek: Week, nextSpecials: Special[]) => {
    const fields = {
      ...nextWeek,
      specialDates: nextSpecials.map(
        ({ _key, date, until, closed, opens, closes, note }) => {
          const entry: Record<string, unknown> = {
            _key,
            _type: "specialDate",
            date,
            closed: Boolean(closed),
          };
          if (until) entry.until = until;
          if (!closed) Object.assign(entry, { opens, closes });
          if (note) entry.note = note;
          return entry;
        },
      ),
    };
    const tx = client.transaction();
    if (loaded?.published) tx.patch("hours", (p) => p.set(fields));
    else tx.createOrReplace({ _id: "hours", _type: "hours", ...fields });
    if (loaded?.hasDraft) tx.delete("drafts.hours");
    await tx.commit();
    setLoaded({ published: true, hasDraft: false });
  };

  const saved = (title: string) =>
    toast.push({
      status: "success",
      title,
      description: SYNC_NOTE,
      duration: 8000,
    });

  const weekProblems = DAYS.map(([key, title]) => {
    const result = checkTimes(week[key]);
    return result === true ? null : `${title}: ${result}`;
  }).filter(Boolean) as string[];
  const weekDirty = JSON.stringify(week) !== JSON.stringify(savedWeek);

  const saveWeek = async () => {
    if (weekProblems.length) return;
    setBusy(true);
    try {
      await write(week, specials);
      setSavedWeek(week);
      saved("Weekly hours saved");
    } catch {
      toast.push({ status: "error", title: "Couldn’t save. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const saveSpecial = async (entry: Special) => {
    const next = [...specials.filter((s) => s._key !== entry._key), entry].sort(
      (a, b) => (a.date ?? "").localeCompare(b.date ?? ""),
    );
    try {
      // Weekly edits that weren't saved yet stay unsaved: write the last saved week.
      await write(savedWeek, next);
      setSpecials(next);
      setOpen(null);
      saved("Special date saved");
    } catch {
      toast.push({ status: "error", title: "Couldn’t save. Try again." });
    }
  };

  const removeSpecial = async (entry: Special) => {
    if (
      !window.confirm(
        `Remove ${prettyRange(entry.date, entry.until)}? Its usual hours come back.`,
      )
    )
      return;
    const next = specials.filter((s) => s._key !== entry._key);
    try {
      await write(savedWeek, next);
      setSpecials(next);
      setOpen(null);
      saved("Special date removed");
    } catch {
      toast.push({ status: "error", title: "Couldn’t remove it. Try again." });
    }
  };

  const setDay = (key: DayKey, patch: Partial<Day>) =>
    setWeek((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const upcoming = specials.filter((s) => (s.until || s.date || "") >= today);
  const pastCount = specials.length - upcoming.length;

  return (
    <Stack gap={5}>
      <Flex>
        <Button
          icon={ArrowLeftIcon}
          text="Back"
          mode="bleed"
          onClick={onBack}
        />
      </Flex>

      <Stack gap={3}>
        <Text size={4} weight="bold">
          Opening hours
        </Text>
        <Card padding={3} radius={2} tone="caution" border>
          <Text size={1}>{SYNC_NOTE}</Text>
        </Card>
      </Stack>

      {!loaded ? (
        <Flex justify="center" padding={5}>
          <Spinner muted />
        </Flex>
      ) : (
        <>
          <Stack gap={2}>
            <Box paddingX={1}>
              <Text size={1} weight="semibold" muted>
                Holidays and days off
              </Text>
            </Box>
            <Card radius={3} border overflow="hidden">
              {upcoming.map((entry, i) => (
                <Card
                  key={entry._key}
                  as="button"
                  type="button"
                  borderTop={i > 0}
                  paddingX={4}
                  paddingY={3}
                  onClick={() => setOpen(entry)}
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    width: "100%",
                    border: 0,
                    background: "none",
                  }}
                >
                  <Flex align="center" gap={3}>
                    <Stack gap={2} flex={1}>
                      <Text size={2}>
                        {prettyRange(entry.date, entry.until)}
                      </Text>
                      <Text size={1} muted>
                        {whenLabel(entry)}
                        {entry.note ? ` · ${entry.note}` : ""}
                      </Text>
                    </Stack>
                    <Text size={2} muted>
                      <ArrowRightIcon />
                    </Text>
                  </Flex>
                </Card>
              ))}
              <Card borderTop={upcoming.length > 0}>
                <Button
                  icon={AddIcon}
                  text="Close a day or change its hours"
                  mode="bleed"
                  tone="primary"
                  padding={4}
                  justify="flex-start"
                  style={{ width: "100%" }}
                  onClick={() =>
                    setOpen({ _key: newKey(), date: today, closed: true })
                  }
                />
              </Card>
            </Card>
            {pastCount ? (
              <Box paddingX={1}>
                <Text size={1} muted>
                  {pastCount === 1
                    ? "1 past date is"
                    : `${pastCount} past dates are`}{" "}
                  off the site already.
                </Text>
              </Box>
            ) : null}
          </Stack>

          <Stack gap={2}>
            <Box paddingX={1}>
              <Text size={1} weight="semibold" muted>
                Every week
              </Text>
            </Box>
            <Card radius={3} border>
              {DAYS.map(([key, title], i) => {
                const day = week[key];
                return (
                  <Card key={key} borderTop={i > 0} padding={3}>
                    <Stack gap={3}>
                      <Flex align="center" gap={3}>
                        <Box flex={1}>
                          <Text size={2} weight="semibold">
                            {title}
                          </Text>
                        </Box>
                        <Flex
                          as="label"
                          align="center"
                          gap={2}
                          style={{ cursor: "pointer" }}
                        >
                          <Text size={1} muted>
                            Closed
                          </Text>
                          <Switch
                            checked={Boolean(day.closed)}
                            onChange={(event) =>
                              setDay(key, {
                                closed: event.currentTarget.checked,
                              })
                            }
                          />
                        </Flex>
                      </Flex>
                      {day.closed ? null : (
                        <Grid gridTemplateColumns={2} gap={2}>
                          <TimeSelect
                            label={`${title} opens`}
                            value={day.opens}
                            onChange={(opens) => setDay(key, { opens })}
                          />
                          <TimeSelect
                            label={`${title} closes`}
                            value={day.closes}
                            onChange={(closes) => setDay(key, { closes })}
                          />
                        </Grid>
                      )}
                    </Stack>
                  </Card>
                );
              })}
            </Card>

            {weekProblems.length ? (
              <Card padding={3} radius={2} tone="critical">
                <Stack gap={2}>
                  {weekProblems.map((problem) => (
                    <Text key={problem} size={1}>
                      {problem}
                    </Text>
                  ))}
                </Stack>
              </Card>
            ) : null}

            {weekDirty ? (
              // Pinned to the bottom so it's in reach right after changing Monday.
              <Card
                padding={3}
                radius={3}
                shadow={2}
                style={{ position: "sticky", bottom: 12, zIndex: 1 }}
              >
                <Flex gap={2}>
                  <Button
                    text="Undo"
                    mode="ghost"
                    padding={4}
                    disabled={busy}
                    onClick={() => setWeek(savedWeek)}
                  />
                  <Box flex={1}>
                    <Button
                      text="Save weekly hours"
                      tone="primary"
                      fontSize={2}
                      padding={4}
                      style={{ width: "100%" }}
                      loading={busy}
                      disabled={weekProblems.length > 0}
                      onClick={() => void saveWeek()}
                    />
                  </Box>
                </Flex>
              </Card>
            ) : null}
          </Stack>
        </>
      )}

      {open ? (
        <SpecialSheet
          key={open._key}
          entry={open}
          others={specials.filter((s) => s._key !== open._key)}
          onClose={() => setOpen(null)}
          onSave={saveSpecial}
          onDelete={
            specials.some((s) => s._key === open._key)
              ? () => removeSpecial(open)
              : null
          }
        />
      ) : null}
    </Stack>
  );
}
