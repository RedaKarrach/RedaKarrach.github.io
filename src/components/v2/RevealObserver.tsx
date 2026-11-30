"use client";

import { useEffect } from "react";

const REVEAL_SELECTOR = ".reveal, .rise, .type-block";
const ROOT_MARGIN = "0px 0px -12% 0px";

/**
 * Adds `is-in` to `.reveal` elements and `type-in` to `.type-block` elements
 * the first time they scroll into view. One observer for the whole page.
 */
export function RevealObserver(): null {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-in", "type-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry) => {
            const el = entry.target as HTMLElement;
            el.classList.add(el.classList.contains("type-block") ? "type-in" : "is-in");
            io.unobserve(el);
          });
      },
      { rootMargin: ROOT_MARGIN },
    );
    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
