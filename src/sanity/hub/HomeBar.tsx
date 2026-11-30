import { useWorkspace, type NavbarProps } from "sanity";
import { useRouter } from "sanity/router";
import { Button, Card, Stack } from "@sanity/ui";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";

/** A plain "Home" bar above the Studio's own top bar on every screen except the hub. */
export function HomeBar(props: NavbarProps) {
  const router = useRouter();
  const { basePath } = useWorkspace();
  const onHub = (router.state as { tool?: string }).tool === "home";

  return (
    <Stack>
      {onHub ? null : (
        <Card borderBottom paddingX={2} paddingY={1} tone="primary">
          <Button
            icon={ArrowLeftIcon}
            text="Home"
            mode="bleed"
            onClick={() => router.navigateUrl({ path: `${basePath}/home` })}
          />
        </Card>
      )}
      {props.renderDefault(props)}
    </Stack>
  );
}
