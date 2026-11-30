import { useWorkspace, type NavbarProps } from "sanity";
import { useRouter } from "sanity/router";
import { Button, Card, Stack } from "@sanity/ui";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { hubReturn } from "./returnTo";

/**
 * A plain back bar above the Studio's own top bar on every screen except the hub.
 * It names the hub page he came from ("Back to food menu"), or Home.
 */
export function HomeBar(props: NavbarProps) {
  const router = useRouter();
  const { basePath } = useWorkspace();
  const onHub = (router.state as { tool?: string }).tool === "home";
  const back = onHub ? null : (hubReturn(basePath) ?? { path: `${basePath}/home`, label: "Home" });

  return (
    <Stack>
      {back ? (
        <Card borderBottom padding={2} tone="primary">
          <Button
            icon={ArrowLeftIcon}
            text={back.label}
            mode="bleed"
            tone="primary"
            fontSize={2}
            padding={3}
            onClick={() => router.navigateUrl({ path: back.path })}
          />
        </Card>
      ) : null}
      {props.renderDefault(props)}
    </Stack>
  );
}
