import type { PointerEvent } from "react";

const CENTRE = 0.5;
const SPAN = 2;
const DIGITS = 3;

/**
 * Pointer tracking for elements styled with `.tilt` or `.parallax`: writes the
 * pointer position as CSS variables, which the stylesheet turns into a small 3D
 * tilt and an edge light. `--tx` and `--ty` run from -1 to 1 across the
 * element, `--mx` and `--my` are pixels for the light. Mouse only: a finger
 * scrolling past should not tip anything.
 */
export const trackTilt = (e: PointerEvent<HTMLElement>): void => {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width;
  const y = (e.clientY - box.top) / box.height;
  el.style.setProperty("--tx", ((x - CENTRE) * SPAN).toFixed(DIGITS));
  el.style.setProperty("--ty", ((y - CENTRE) * SPAN).toFixed(DIGITS));
  el.style.setProperty("--mx", `${Math.round(e.clientX - box.left)}px`);
  el.style.setProperty("--my", `${Math.round(e.clientY - box.top)}px`);
};

/** Lets the element settle back flat when the pointer leaves. */
export const resetTilt = (e: PointerEvent<HTMLElement>): void => {
  e.currentTarget.style.setProperty("--tx", "0");
  e.currentTarget.style.setProperty("--ty", "0");
};
