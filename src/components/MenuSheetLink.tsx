"use client";

import type { CSSProperties, ReactNode } from "react";
import { scrollToSection } from "@/lib/scroll-to";

/** The home page's neon menu sign: scrolls down to the menu pinned further down the wall. */
export function MenuSheetLink({
  className,
  label,
  style,
  children,
}: {
  className: string;
  label: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <a
      className={className}
      href="#menu"
      aria-label={label}
      style={style}
      onClick={(event) => {
        event.preventDefault();
        scrollToSection("menu");
      }}
    >
      {children}
    </a>
  );
}
