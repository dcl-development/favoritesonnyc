"use client";

import { useEffect } from "react";
import { scrollToSection } from "@/lib/scroll-to";

const ids = ["food", "drinks"] as const;

export function MenuJumps() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!ids.includes(id as (typeof ids)[number])) return;
    const frame = requestAnimationFrame(() => scrollToSection(id));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <nav className="menu-jumps" aria-label="on this page">
      {ids.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(event) => {
            event.preventDefault();
            scrollToSection(id);
          }}
        >
          {id === "food" ? "food" : "wine & drinks"}
        </a>
      ))}
    </nav>
  );
}
