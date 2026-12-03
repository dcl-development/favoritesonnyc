"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { keepTogether, serviceStatus, type ServiceStatus } from "@/lib/hours";
import { useHours, useServiceStatusAtRender } from "./HoursProvider";

const CROSSFADE_MS = 180;

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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
  const reduce = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);

  useEffect(() => {
    if (live === lastRef.current) return;

    const previous = lastRef.current;
    lastRef.current = live;

    if (reduce) return;

    setOutgoing(previous);
    setShown(live);
    setCrossfading(true);
  }, [live, reduce]);

  useEffect(() => {
    if (!crossfading) return;
    const id = window.setTimeout(() => {
      setOutgoing(null);
      setCrossfading(false);
    }, CROSSFADE_MS);
    return () => window.clearTimeout(id);
  }, [crossfading, shown]);

  const displayShown = reduce ? live : shown;
  const displayOutgoing = reduce ? null : outgoing;
  const displayCrossfading = reduce ? false : crossfading;

  return (
    <span className="hours-status">
      {displayOutgoing ? (
        <span
          className={
            displayCrossfading ? "hours-status-layer hours-status-out" : "hours-status-layer"
          }
          aria-hidden
        >
          {displayOutgoing}
        </span>
      ) : null}
      <span
        className={
          displayCrossfading ? "hours-status-layer hours-status-in" : "hours-status-layer"
        }
      >
        {displayShown}
      </span>
    </span>
  );
}