"use client";

import { useEffect, useState } from "react";
import { keepTogether, serviceStatus, type ServiceStatus } from "@/lib/hours";
import { useHours, useServiceStatusAtRender } from "./HoursProvider";

export type LiveServiceStatus = ServiceStatus & {
  /** True after the client has computed live status (post-mount). */
  live: boolean;
};

/** Live status from the hours, refreshed every minute (New York time). */
export function useServiceStatus(): LiveServiceStatus {
  const hours = useHours();
  const atRender = useServiceStatusAtRender();
  const [status, setStatus] = useState<ServiceStatus>(() => atRender);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const update = () => setStatus(serviceStatus(hours));
    update();
    setLive(true);
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours]);

  return { ...status, live };
}

/** "open until 9", "opens fri at 4". Used by the sticky bar and the home sign. Never shows the notice. */
export function StatusLine() {
  const { status, live } = useServiceStatus();
  return (
    <span className={live ? "hours-status hours-status-live" : "hours-status hours-status-pending"}>
      {keepTogether(status)}
    </span>
  );
}
