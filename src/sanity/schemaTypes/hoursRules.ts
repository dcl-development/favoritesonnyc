// Opening-hours rules shared by the Studio form (hours.ts) and the hub's hours screen.
import { TIME_OPTIONS } from "./hoursOptions";

export const DAYS = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
] as const;

export const SPECIAL_REMINDER = "Block them in Toast too, and add them to Google.";

export type Day = { closed?: boolean; opens?: string; closes?: string };
export type Special = Day & { _key?: string; date?: string; until?: string; note?: string };

export function checkTimes(value: Day | undefined) {
  if (!value || value.closed) return true;
  if (!value.opens || !value.closes) return "Pick an opening and a closing time, or turn on Closed.";
  if (value.closes <= value.opens) return "Closing time has to be after opening time.";
  return true;
}

export function prettyDate(date?: string) {
  if (!date) return "Pick a date";
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "Thu, Nov 26 – Sun, Nov 29, 2026" or "Thu, Nov 26, 2026". */
export function prettyRange(date?: string, until?: string) {
  if (!date) return "Pick a date";
  if (!until || until <= date) return prettyDate(date);
  const first = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return `${first} – ${prettyDate(until)}`;
}

export function shortTime(time?: string) {
  return TIME_OPTIONS.find((option) => option.value === time)?.title ?? "?";
}

/** The first overlap or duplicate among special dates, or null. `key` is the later entry's _key. */
export function overlapProblem(list: Special[]): { message: string; key: string } | null {
  const ranges = list
    .filter((entry) => entry.date)
    .map((entry) => ({
      key: entry._key ?? "",
      from: entry.date as string,
      to: entry.until && entry.until > (entry.date as string) ? entry.until : (entry.date as string),
    }))
    .sort((a, b) => a.from.localeCompare(b.from));
  for (let i = 1; i < ranges.length; i += 1) {
    const before = ranges[i - 1];
    const here = ranges[i];
    if (here.from <= before.to) {
      if (here.from === before.from && here.to === here.from && before.to === before.from) {
        return { message: `${prettyDate(here.from)} is in the list twice. Keep one.`, key: here.key };
      }
      return {
        message: `${prettyRange(here.from, here.to === here.from ? undefined : here.to)} overlaps ${prettyRange(before.from, before.to === before.from ? undefined : before.to)}. Each day can only be in the list once.`,
        key: here.key,
      };
    }
  }
  return null;
}
