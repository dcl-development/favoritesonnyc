"use client";

import { useEffect } from "react";
import { startPowerOutageScheduler } from "@/lib/power-outage";

/** Random site-wide power flicker on the home page (see `src/lib/power-outage.ts`). */
export function PowerOutage() {
  useEffect(() => startPowerOutageScheduler(), []);
  return null;
}