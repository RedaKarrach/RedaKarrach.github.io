"use client";

import { useEffect, useState, type JSX } from "react";
import { identity } from "@/content/identity";
import { focus, hero } from "@/content/site";
import { useApp } from "@/lib/providers";
import { Globe } from "./Globe";
import { LetterRise } from "./LetterRise";

const CLOCK_MS = 1000;
const NAME_LINES = ["Mohamed", "Reda", "Karrach"] as const;
/** First-letter index of each line, so the three lines rise as one sequence. */
const NAME_OFFSETS = NAME_LINES.map((_, i) =>
  NAME_LINES.slice(0, i).reduce((sum, l) => sum + l.length, 0),
);

const casablancaTime = (): string =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Casablanca",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());

function Clock(): JSX.Element {
  const [now, setNow] = useState("--:--:--");
  useEffect(() => {
    const tick = (): void => setNow(casablancaTime());
    tick();
    const id = window.setInterval(tick, CLOCK_MS);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now}</span>;
}

export function Hero(): JSX.Element {
  const { tl } = useApp();
  return (
    <section
      id="top"
      className="relative mx-auto grid min-h-dvh max-w-7xl items-center gap-10 px-5 pt-28 pb-16 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-6"
    >
      <div className="relative z-10">
        <p className="reveal cond text-gold text-xs tracking-[0.12em] uppercase">
          {tl(hero.status)}
        </p>

        <h1 className="wide mt-6 text-[clamp(3.4rem,8.4vw,7.2rem)] leading-[0.88] whitespace-nowrap">
          <span className="sr-only">{identity.name}</span>
          {NAME_LINES.map((line, i) => (
            <span
              key={line}
              className={`block ${i === NAME_LINES.length - 1 ? "text-gold" : "text-ivory"}`}
            >
              <LetterRise text={line} offset={NAME_OFFSETS[i]} />
            </span>
          ))}
        </h1>

        <p className="reveal d1 text-gold mt-8 text-xl font-semibold md:text-2xl">{tl(focus)}</p>
        <p className="reveal d2 text-soft mt-4 max-w-xl text-lg">{tl(hero.line)}</p>

        <div className="reveal d3 mt-10 flex flex-wrap items-center gap-3">
          <a
            href="#tools"
            className="group bg-ivory text-ink hover:bg-gold inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-bold transition"
          >
            {tl(hero.cta)}
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href={identity.cvPath}
            className="border-line-strong text-ivory hover:border-gold hover:text-gold inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm transition"
          >
            {tl(hero.cv)}
          </a>
          <a
            href={identity.github}
            target="_blank"
            rel="noreferrer"
            className="text-soft hover:text-gold px-3 py-3 text-sm underline-offset-4 transition hover:underline"
          >
            GitHub ↗
          </a>
          <a
            href={identity.linkedin}
            target="_blank"
            rel="noreferrer"
            className="text-soft hover:text-gold px-3 py-3 text-sm underline-offset-4 transition hover:underline"
          >
            LinkedIn ↗
          </a>
        </div>
      </div>

      <div className="reveal d1 relative mx-auto w-full max-w-[640px]">
        <Globe label={tl(hero.globeAria)} />
        <div className="cond text-dim pointer-events-none absolute top-4 left-2 text-[11px] leading-5">
          <p className="text-gold">CASABLANCA</p>
          <p>33.57°N · 7.59°W</p>
        </div>
        <div className="cond text-dim pointer-events-none absolute right-2 bottom-4 text-right text-[11px] leading-5">
          <p>{tl(hero.localTime)}</p>
          <p className="text-ivory text-base">
            <Clock />
          </p>
        </div>
        <p className="cond text-dim pointer-events-none absolute bottom-4 left-2 text-[11px]">
          ⟲ {tl(hero.hint)}
        </p>
      </div>

      <a
        href="#terminal"
        aria-label="Scroll"
        className="text-dim hover:text-gold absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] transition lg:flex"
      >
        SCROLL
        <span className="from-gold h-10 w-px bg-gradient-to-b to-transparent" aria-hidden="true" />
      </a>
    </section>
  );
}
