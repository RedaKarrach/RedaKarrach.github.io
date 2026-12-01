"use client";

import { useEffect, useState, type JSX } from "react";
import { identity } from "@/content/identity";
import { focus, hero, tools } from "@/content/site";
import { useApp } from "@/lib/providers";
import { resetTilt, trackTilt } from "@/lib/tilt";
import { Globe } from "./Globe";
import { LetterRise } from "./LetterRise";

const CLOCK_MS = 1000;
/** Intrinsic size of the square portrait files in /public/profile. */
const PORTRAIT_PX = 800;
const PORTRAIT_THUMB_PX = 200;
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

export function Clock(): JSX.Element {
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
      {/* Slow lights behind the hero, in the palette's wine and gold. */}
      <div className="aurora aurora-wine" aria-hidden="true" />
      <div className="aurora aurora-gold" aria-hidden="true" />

      <div className="hero-exit relative z-10">
        <div className="reveal flex items-center gap-4">
          {/* On phones the face comes first; the globe with the large portrait is further down. */}
          <picture className="shrink-0 lg:hidden">
            <source type="image/avif" srcSet="/profile/reda-200.avif" />
            <img
              src="/profile/reda-200.webp"
              width={PORTRAIT_THUMB_PX}
              height={PORTRAIT_THUMB_PX}
              alt={tl(hero.portraitAlt)}
              decoding="async"
              className="portrait-thumb size-[4.75rem] rounded-full object-cover"
            />
          </picture>
          <p className="text-gold font-semibold">{tl(hero.status)}</p>
        </div>

        <h1 className="wide mt-6 text-[clamp(3.4rem,8.4vw,7.2rem)] leading-[0.88] whitespace-nowrap">
          <span className="sr-only">{identity.name}</span>
          {NAME_LINES.map((line, i) => (
            <span
              key={line}
              className={`block ${i === NAME_LINES.length - 1 ? "name-foil text-gold" : "text-ivory"}`}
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
            className="lift group bg-ivory text-ink hover:bg-gold inline-flex items-center gap-3 rounded-md px-6 py-3 text-sm font-bold"
          >
            {tl(hero.cta)}
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href={identity.cvPath}
            className="lift border-line-strong text-ivory hover:border-gold hover:text-gold inline-flex items-center gap-2 rounded-md border px-6 py-3 text-sm font-semibold"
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

      <div
        className="hero-exit parallax reveal d1 relative mx-auto w-full max-w-[640px]"
        onPointerMove={trackTilt}
        onPointerLeave={resetTilt}
      >
        <Globe label={tl(hero.globeAria)} />
        {/*
          The portrait lives inside the globe: the globe's own circle clips it at
          the bottom and sides, and its upper outline fades into the dots, so it
          has no frame of its own. Drags pass through it to the globe.
        */}
        <div className="portrait-disc pointer-events-none absolute inset-0">
          <picture>
            <source
              type="image/webp"
              srcSet="/profile/reda-cut-480.webp 480w, /profile/reda-cut-800.webp 800w"
              sizes="(min-width: 1024px) 480px, 80vw"
            />
            <img
              src="/profile/reda-cut-800.webp"
              width={PORTRAIT_PX}
              height={PORTRAIT_PX}
              alt={tl(hero.portraitAlt)}
              decoding="async"
              className="portrait-img absolute top-[13%] left-[10%] w-[80%]"
            />
          </picture>
        </div>
        {/* The five tools circle the globe; each name jumps to its showcase. */}
        <ul className="orbit hidden sm:block" aria-label={tl(hero.orbitAria)}>
          {tools.map((tool) => (
            <li key={tool.id}>
              <a href={`#tool-${tool.id}`} className="wide">
                {tool.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute top-2 right-0 text-right text-sm leading-5">
          <p className="text-gold font-semibold">Casablanca</p>
          <p className="text-soft tabular-nums">33.57°N · 7.59°W</p>
        </div>
        <div className="pointer-events-none absolute right-0 bottom-2 text-right text-sm leading-5">
          <p className="text-soft">{tl(hero.localTime)}</p>
          <p className="text-ivory text-lg font-semibold">
            <Clock />
          </p>
          <p className="text-soft mt-1">⟲ {tl(hero.hint)}</p>
        </div>
      </div>
    </section>
  );
}
