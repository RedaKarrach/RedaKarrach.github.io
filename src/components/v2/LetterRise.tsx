"use client";

import { useEffect, useRef, type JSX } from "react";

interface Props {
  readonly text: string;
  /** Index of this line's first letter across the whole name, so lines chain. */
  readonly offset?: number;
}

/** Splits `text` into letters that rise in one after another once mounted. */
export function LetterRise({ text, offset = 0 }: Props): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>(".letter").forEach((el, i) => {
      el.style.setProperty("--i", String(offset + i));
    });
    // Once a letter lands, drop its animation so hover can move it again.
    const settle = (e: AnimationEvent): void => {
      if (e.target instanceof HTMLElement) e.target.classList.add("is-done");
    };
    root.addEventListener("animationend", settle);
    root.classList.add("name-go");
    return () => root.removeEventListener("animationend", settle);
  }, [offset]);

  return (
    <span ref={ref} aria-hidden="true" className="inline-block">
      {[...text].map((ch, i) => (
        <span key={`${ch}-${i}`} className="letter">
          {ch}
        </span>
      ))}
    </span>
  );
}
