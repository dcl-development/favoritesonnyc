import { useCurrentUser, useWorkspace, type NavbarProps } from "sanity";
import { useRouter } from "sanity/router";
import { Button, Card, Stack } from "@sanity/ui";
import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft";
import { hubReturn } from "./returnTo";
import { FULL_STRUCTURE_USERS } from "../structure";

/**
 * A plain back bar above the Studio's own top bar on every screen except the hub.
 * It names the hub page he came from ("Back to food menu"), or Home.
 * Also hides the search icon for everyone but Jake: search opens the stock forms.
 */
export function HomeBar(props: NavbarProps) {
  const router = useRouter();
  const { basePath } = useWorkspace();
  const user = useCurrentUser();
  const hideSearch = !FULL_STRUCTURE_USERS.has(user?.id ?? "");
  const onHub = (router.state as { tool?: string }).tool === "home";
  const back = onHub ? null : (hubReturn(basePath) ?? { path: `${basePath}/home`, label: "Home" });

  return (
    <Stack>
      {hideSearch ? <style>{`button[aria-label="Open search"]{display:none!important}`}</style> : null}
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
