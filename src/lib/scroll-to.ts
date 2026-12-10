/**
 * Scrolls to an element on the page, clear of the sticky bar, and writes the hash without adding
 * a history entry. Smooth unless the visitor asks for reduced motion. Shared by the menu jump links
 * and the home page's neon menu sign.
 */
export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;

  const bar = document.querySelector(".sticky-bar");
  const barHeight = bar?.getBoundingClientRect().height ?? 0;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - barHeight - 8);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.scrollTo({
    top,
    behavior: reduce ? "auto" : "smooth",
  });

  const hash = `#${id}`;
  if (window.location.hash !== hash) {
    history.replaceState(null, "", hash);
  }
}
