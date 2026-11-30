"use client";

import { useEffect, useRef, useState } from "react";
import { keepTogether, serviceStatus, type ServiceStatus } from "@/lib/hours";
import { useHours, useServiceStatusAtRender } from "./HoursProvider";

const CROSSFADE_MS = 180;

/** Live status from the hours, refreshed every minute (New York time). */
export function useServiceStatus(): ServiceStatus {
  const hours = useHours();
  const atRender = useServiceStatusAtRender();
  const [status, setStatus] = useState<ServiceStatus>(() => atRender);

  useEffect(() => {
    const update = () => setStatus(serviceStatus(hours));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours]);

  return status;
}

/** "open until 9", "opens fri at 4". Used by the sticky bar and the home sign. Never shows the notice. */
export function StatusLine() {
  const atRender = useServiceStatusAtRender();
  const service = useServiceStatus();
  const seed = keepTogether(atRender.status);
  const live = keepTogether(service.status);

  const [shown, setShown] = useState(seed);
  const [outgoing, setOutgoing] = useState<string | null>(null);
  const [crossfading, setCrossfading] = useState(false);
  const lastRef = useRef(seed);

  useEffect(() => {
    if (live === lastRef.current) return;

    const previous = lastRef.current;
    lastRef.current = live;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setOutgoing(null);
      setCrossfading(false);
      setShown(live);
      return;
    }

    setOutgoing(previous);
    setShown(live);
    setCrossfading(true);
  }, [live]);

  useEffect(() => {
    if (!crossfading) return;
    const id = window.setTimeout(() => {
      setOutgoing(null);
      setCrossfading(false);
    }, CROSSFADE_MS);
    return () => window.clearTimeout(id);
  }, [crossfading, shown]);

  return (
    <span className="hours-status">
      {outgoing ? (
        <span
          className={
            crossfading ? "hours-status-layer hours-status-out" : "hours-status-layer"
          }
          aria-hidden
        >
          {outgoing}
        </span>
      ) : null}
      <span
        className={crossfading ? "hours-status-layer hours-status-in" : "hours-status-layer"}
      >
        {shown}
      </span>
    </span>
  );
}