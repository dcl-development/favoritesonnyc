"use client";

import { createContext, useContext, type ReactNode } from "react";
import { hoursLabel, type Hours, type ServiceStatus } from "@/lib/hours";

const emptyStatus: ServiceStatus = { status: "" };

const HoursContext = createContext<Hours | null>(null);
const ServiceStatusContext = createContext<ServiceStatus>(emptyStatus);

export function HoursProvider({
  hours,
  serviceStatus: statusAtRender,
  children,
}: {
  hours: Hours | null;
  serviceStatus: ServiceStatus;
  children: ReactNode;
}) {
  return (
    <HoursContext.Provider value={hours}>
      <ServiceStatusContext.Provider value={statusAtRender}>{children}</ServiceStatusContext.Provider>
    </HoursContext.Provider>
  );
}

export function useHours() {
  return useContext(HoursContext);
}

/** Live status as of the server render (New York time). Seeds client hooks for hydration. */
export function useServiceStatusAtRender() {
  return useContext(ServiceStatusContext);
}

/** The short hours line (footer, 404). */
export function HoursLabel() {
  return <>{hoursLabel(useHours())}</>;
}
