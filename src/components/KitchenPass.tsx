"use client";

import { useEffect, useRef } from "react";
import { StoneBand } from "./StoneBand";
import "./kitchen-pass.css";

export function KitchenPass() {
  const opening = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = opening.current;
    if (!host) return;
    const lifetime = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./kitchen-renderer").then(({ mountKitchen }) => {
        if (!lifetime.signal.aborted) return mountKitchen(host, lifetime.signal);
      }).catch(() => { /* The kitchen stays hidden. */ });
    }, { rootMargin: "1200px" });
    // Watch the wrapper: the opening inside it is clipped away until the view has drawn.
    observer.observe(host.closest(".kitchen-slot")!);
    return () => { observer.disconnect(); lifetime.abort(); };
  }, []);

  // Collapsed until the 3D view has drawn: a device that can't draw it well never sees this piece of wall.
  return <div className="kitchen-slot">
    <StoneBand />
    <div className="wall-region kitchen-region">
      <div id="kitchen" className="kitchen-pass" ref={opening} role="img" aria-label="A look through the kitchen pass at Favorite Son’s double-deck oven">
        <div className="kitchen-aperture">
          <canvas aria-hidden="true" />
          <div className="kitchen-oven-glow" aria-hidden="true" />
          <div className="kitchen-oven-dayflare" aria-hidden="true" />
        </div>
        <div className="kitchen-sill" />
      </div>
    </div>
  </div>;
}
