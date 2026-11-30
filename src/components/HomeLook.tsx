"use client";

import { useEffect, useState } from "react";
import { LOOKS, currentLook, setLook, type LookId } from "@/lib/looks";

/**
 * The light layers for the experimental looks (they draw nothing unless <html data-look> is
 * set) and a small picker. The picker shows on preview deployments and locally, and in
 * production only once someone has opened the page with ?look=..., so regular visitors never
 * see it.
 */
export function HomeLook() {
  const [look, setLookState] = useState<LookId>("");
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    // Read once on mount: the boot script has already applied any saved or ?look choice.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLookState(currentLook());
    const notProd = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";
    setShowPicker(notProd || new URLSearchParams(window.location.search).has("look") || currentLook() !== "");
  }, []);

  return (
    <>
      <div className="look-sky" aria-hidden />
      <div className="look-sun" aria-hidden />
      <div className="look-shafts" aria-hidden />
      {showPicker ? (
        <div className="look-picker" role="group" aria-label="try a look">
          <span className="look-picker-title">look</span>
          {LOOKS.map((l) => (
            <button
              key={l.id || "default"}
              type="button"
              aria-pressed={look === l.id}
              onClick={() => {
                setLook(l.id);
                setLookState(l.id);
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
