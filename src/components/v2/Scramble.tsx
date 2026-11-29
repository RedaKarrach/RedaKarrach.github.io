"use client";

import { useEffect, useState, type JSX } from "react";
import { useReducedMotion } from "@/lib/hooks";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&/<>";
const FRAME_MS = 32;
const FRAMES_PER_CHAR = 2;
const START_DELAY_FRAMES = 6;

interface Props {
  readonly text: string;
  /** Extra frames before this line starts resolving, to stagger lines. */
  readonly delay?: number;
}

const randomGlyph = (): string => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/** Shows `text` resolving from random characters, left to right, once on mount. */
export function Scramble({ text, delay = 0 }: Props): JSX.Element {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (reduced) return;
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      const resolved = Math.floor((tick - START_DELAY_FRAMES - delay) / FRAMES_PER_CHAR);
      if (resolved >= text.length) {
        setShown(text);
        window.clearInterval(id);
        return;
      }
      setShown(
        [...text].map((ch, i) => (ch === " " || i < resolved ? ch : randomGlyph())).join(""),
      );
    }, FRAME_MS);
    return () => window.clearInterval(id);
  }, [text, delay, reduced]);

  return <span aria-hidden="true">{shown}</span>;
}
