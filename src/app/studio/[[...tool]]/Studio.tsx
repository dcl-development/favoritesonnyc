"use client";

import dynamic from "next/dynamic";
import config from "../../../../sanity.config";

const NextStudio = dynamic(
  () => import("next-sanity/studio").then((mod) => mod.NextStudio),
  { ssr: false },
);

export function Studio() {
  // Always light: Danny edits from his phone and the dark theme reads worse. Also hides the Appearance menu.
  return <NextStudio config={config} scheme="light" />;
}
