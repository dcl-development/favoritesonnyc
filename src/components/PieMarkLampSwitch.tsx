"use client";

import { useSyncExternalStore } from "react";
import { lampsOff, lampSwitchLabel, subscribeLights, toggleLights } from "@/lib/lights";
import { PieMark } from "./PieMark";

/** Home hero pie — same lights switch as the barn lamps (toggleLights). */
export function PieMarkLampSwitch() {
  const off = useSyncExternalStore(subscribeLights, lampsOff, () => false);

  return (
    <button
      type="button"
      className="pie-mark-switch"
      aria-pressed={!off}
      aria-label={lampSwitchLabel(off)}
      onClick={() => toggleLights()}
    >
      <PieMark className="pie-mark pie-mark-home" />
    </button>
  );
}