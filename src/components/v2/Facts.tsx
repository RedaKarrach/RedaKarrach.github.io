"use client";

import { useEffect, useRef, type JSX } from "react";
import { techniques } from "@/content/coverage";
import { factsCopy, labs, tools } from "@/content/site";
import { useReducedMotion } from "@/lib/hooks";
import { useApp } from "@/lib/providers";

const COUNT_MS = 1100;
const IN_VIEW = 0.6;
const EASE_POWER = 3;
/** Ease-out cubic: the count slows as it lands. */
const ease = (t: number): number => 1 - (1 - t) ** EASE_POWER;

/**
 * A number that counts up once when it scrolls into view. The server renders
 * the final value, so it is right without JavaScript and with reduced motion.
 */
function Count({ to }: { readonly to: number }): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number): void => {
          const t = Math.min(1, (now - start) / COUNT_MS);
          el.textContent = String(Math.round(to * ease(t)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: IN_VIEW },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = String(to);
    };
  }, [to, reduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {to}
    </span>
  );
}

/**
 * Three numbers under the hero, each counted from the site's own data (the
 * tools list, the labs list, the coverage matrix) and linked to its section.
 */
export function Facts(): JSX.Element {
  const { tl } = useApp();
  const facts = [
    { href: "#tools", value: tools.length, label: factsCopy.tools },
    { href: "#labs", value: labs.length, label: factsCopy.labs },
    { href: "#coverage", value: techniques.length, label: factsCopy.techniques },
  ];
  return (
    <section aria-label={tl(factsCopy.aria)} className="border-line border-y">
      <ul className="divide-line mx-auto grid max-w-7xl px-5 sm:grid-cols-3 sm:divide-x md:px-8">
        {facts.map((fact) => (
          <li
            key={fact.href}
            className="border-line border-t first:border-t-0 sm:border-t-0 sm:px-8 sm:first:pl-0"
          >
            <a
              href={fact.href}
              className="group flex items-baseline gap-5 py-7 sm:flex-col sm:gap-2 sm:py-10"
            >
              <span className="foil wide text-[clamp(3.6rem,8vw,7rem)] leading-none">
                <Count to={fact.value} />
              </span>
              <span className="text-ivory group-hover:text-gold text-lg font-semibold transition-colors duration-300">
                {tl(fact.label)} <span aria-hidden="true">↓</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
