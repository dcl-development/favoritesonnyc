import { useEffect, useState, type ComponentType } from "react";
import { useClient, useWorkspace } from "sanity";
import { useRouter } from "sanity/router";
import { Button, Card, Container, Flex, Stack, Text } from "@sanity/ui";
import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { BottleIcon } from "@sanity/icons/Bottle";
import { ClockIcon } from "@sanity/icons/Clock";
import { EyeClosedIcon } from "@sanity/icons/EyeClosed";
import { ImageIcon } from "@sanity/icons/Image";
import { LaunchIcon } from "@sanity/icons/Launch";
import { LemonIcon } from "@sanity/icons/Lemon";
import { UserIcon } from "@sanity/icons/User";
import { restaurant } from "@/content/site";
import {
  dateSpan,
  hoursOn,
  normalizeHours,
  nyNow,
  rangeLabel,
  upcomingSpecials,
  type Hours,
  type RawHours,
} from "@/lib/hours";
import { HOURS_QUERY } from "../lib/queries";
import { apiVersion } from "../env";
import { Tonight } from "./Tonight";
import { Menu } from "./Menu";
import { Photos } from "./Photos";
import { HoursScreen } from "./HoursScreen";
import { Unpublished } from "./Unpublished";
import { backOnHub, leaveHub } from "./returnTo";
import { DRINKS, FOOD } from "./menuData";

const SCREENS = ["tonight", "food", "drinks", "photos", "hours"] as const;
type Screen = (typeof SCREENS)[number];

type Task = {
  title: string;
  hint: string;
  icon: ComponentType;
  /** A hub screen, or a structure pane id (see structure.ts). */
  to: string;
};

const TASKS: Task[] = [
  {
    title: "Hide or show a menu item",
    hint: "Sold out or not serving it? Hide it with one tap.",
    icon: EyeClosedIcon,
    to: "tonight",
  },
  {
    title: "Close a day or change hours",
    hint: "Holidays, days off, or a different time.",
    icon: ClockIcon,
    to: "hours",
  },
  {
    title: "Food menu",
    hint: "Add a dish, change a price or ingredients.",
    icon: LemonIcon,
    to: "food",
  },
  {
    title: "Wine & drinks",
    hint: "Add a bottle, cocktail, or beer.",
    icon: BottleIcon,
    to: "drinks",
  },
  {
    title: "Homepage photos",
    hint: "Add, swap, reorder, or remove photos in the strip.",
    icon: ImageIcon,
    to: "photos",
  },
  {
    title: "Our story",
    hint: "The two paragraphs and the photo.",
    icon: UserIcon,
    to: "story",
  },
];

function TonightLine({ hours }: { hours: Hours | null }) {
  if (!hours) return <Text muted>Loading hours…</Text>;
  const today = nyNow().date;
  const now = hoursOn(hours, today);
  const next = upcomingSpecials(hours, today).find((entry) => entry.date > today);
  return (
    <Stack gap={3}>
      <Text size={2} weight="semibold">
        {now.closed ? "Closed today" : `Open today ${rangeLabel(now)}`}
        {now.special?.note ? ` · ${now.special.note}` : ""}
      </Text>
      {next ? (
        <Text size={1} muted>
          Next special date: {dateSpan(next)}, {rangeLabel(next)}
          {next.note ? ` · ${next.note}` : ""}
        </Text>
      ) : null}
    </Stack>
  );
}

export function Hub() {
  const client = useClient({ apiVersion });
  const router = useRouter();
  const { basePath } = useWorkspace();
  // Screen lives in the URL (/studio/home/food), so the phone's back gesture works.
  const screen = (router.state as { screen?: string }).screen;
  const show = (next?: Screen) => {
    router.navigate(next ? { screen: next } : {});
    window.scrollTo(0, 0);
  };
  const [hours, setHours] = useState<Hours | null>(null);

  useEffect(() => backOnHub(), [screen]);

  useEffect(() => {
    let live = true;
    client
      .fetch<RawHours>(HOURS_QUERY, {}, { perspective: "published" })
      .then((raw) => live && setHours(normalizeHours(raw ?? undefined)))
      .catch(() => live && setHours(null));
    return () => {
      live = false;
    };
    // Reload when he comes back to Home, so "Open today" reflects what he just changed.
  }, [client, screen]);

  const open = (to: string) => {
    if (SCREENS.includes(to as Screen)) return show(to as Screen);
    leaveHub();
    router.navigateUrl({ path: `${basePath}/structure/${to}` });
  };

  return (
    <Card padding={[3, 4, 5]} sizing="border" style={{ minHeight: "100%" }}>
      <Container width={1}>
        {screen === "tonight" ? (
          <Tonight onBack={() => show()} />
        ) : screen === "food" ? (
          <Menu title="Food menu" sections={FOOD} onBack={() => show()} />
        ) : screen === "hours" ? (
          <HoursScreen onBack={() => show()} />
        ) : screen === "photos" ? (
          <Photos onBack={() => show()} />
        ) : screen === "drinks" ? (
          <Menu title="Wine & drinks" sections={DRINKS} onBack={() => show()} />
        ) : (
          <Stack gap={5}>
            <Flex align="center" justify="space-between" gap={3} wrap="wrap">
              <Text size={4} weight="bold">
                favorite son
              </Text>
              <Button
                as="a"
                href={restaurant.url}
                target="_blank"
                rel="noopener noreferrer"
                icon={LaunchIcon}
                text="View site"
                mode="ghost"
              />
            </Flex>

            <Card padding={4} radius={3} tone="primary" border>
              <TonightLine hours={hours} />
            </Card>

            <Stack gap={3}>
              {TASKS.map((task) => (
                <Card
                  key={task.to}
                  as="button"
                  type="button"
                  onClick={() => open(task.to)}
                  padding={4}
                  radius={3}
                  border
                  // Card as="button" drops its own border and background; put them back.
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    width: "100%",
                    border: "1px solid var(--card-border-color)",
                    background: "var(--card-bg-color)",
                  }}
                >
                  <Flex align="center" gap={4}>
                    <Text size={3}>
                      <task.icon />
                    </Text>
                    <Stack gap={2} flex={1}>
                      <Text size={2} weight="semibold">
                        {task.title}
                      </Text>
                      <Text size={1} muted>
                        {task.hint}
                      </Text>
                    </Stack>
                    <Text size={2} muted>
                      <ArrowRightIcon />
                    </Text>
                  </Flex>
                </Card>
              ))}
            </Stack>

            <Unpublished />

            <Stack gap={3}>
              <Text size={1} muted>
                Changes save straight to the site and show up within a minute. Our Story is the one
                exception: press Publish at the bottom there.
              </Text>
              <Text size={1} muted>
                Changed hours? Update Google and Toast too. They don’t change from here.
              </Text>
            </Stack>
          </Stack>
        )}
      </Container>
    </Card>
  );
}
