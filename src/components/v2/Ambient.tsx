"use client";

import { useEffect, useRef, type JSX } from "react";

/** Only for a real mouse, and never when the visitor asked for less motion. */
const FINE_POINTER =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
/** Elements the ring swells over. */
const HOT = "a, button, [role='tab'], canvas, input";
/** How much of the remaining distance the ring covers each frame. */
const EASE = 0.18;
const SETTLED = 0.1;
const HALF = 0.5;

/**
 * The page's living backdrop and its cursor ring.
 *
 * Backdrop: a wine light and a field of gold dots, both centred on the pointer,
 * so the grid only shows where you look. The pointer position is written to
 * `--cx` / `--cy` on <html> and the stylesheet does the rest.
 *
 * Ring: a thin gold circle that trails the pointer and swells over anything
 * clickable. The native cursor stays, so nothing depends on the ring.
 */
export function Ambient(): JSX.Element {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches) return;
    const root = document.documentElement;
    const target = { x: window.innerWidth * HALF, y: window.innerHeight * HALF };
    const at = { ...target };
    let frame = 0;

    const draw = (): void => {
      at.x += (target.x - at.x) * EASE;
      at.y += (target.y - at.y) * EASE;
      el.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      const moving = Math.abs(target.x - at.x) > SETTLED || Math.abs(target.y - at.y) > SETTLED;
      frame = moving ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      root.style.setProperty("--cx", `${e.clientX}px`);
      root.style.setProperty("--cy", `${e.clientY}px`);
      el.classList.add("is-on");
      el.classList.toggle("is-hot", e.target instanceof Element && e.target.closest(HOT) !== null);
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onLeave = (): void => el.classList.remove("is-on");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="ambient-spot" />
        <div className="ambient-grid" />
      </div>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
