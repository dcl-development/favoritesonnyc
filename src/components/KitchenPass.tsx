"use client";

import { useEffect, useRef } from "react";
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
      }).catch(() => { /* The illustrated fallback stays visible. */ });
    }, { rootMargin: "180px" });
    observer.observe(host);
    return () => { observer.disconnect(); lifetime.abort(); };
  }, []);

  return <div id="kitchen" className="kitchen-pass" ref={opening} role="img" aria-label="A look through the kitchen pass at Favorite Son’s double-deck oven">
    <div className="kitchen-aperture">
      <div className="kitchen-poster" />
      <canvas aria-hidden="true" />
      <div className="kitchen-oven-glow" aria-hidden="true" />
      <div className="kitchen-oven-dayflare" aria-hidden="true" />
    </div>
    <div className="kitchen-sill" />
  </div>;
}
