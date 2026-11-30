"use client";

import { useRef, useState, type JSX } from "react";
import { techniques } from "@/content/coverage";
import shots from "@/content/screenshots.json";
import { labs, sectionCopy, type Lab } from "@/content/site";
import type { CoverageSource } from "@/content/types";
import { useApp } from "@/lib/providers";
import { Coverage, SOURCES, type Filter } from "./Coverage";
import { useLightbox } from "./Lightbox";
import { SectionHead } from "./SectionHead";

const SMALL_W = 640;
const LARGE_W = 1600;
const SHOT_SIZES: Record<string, { readonly w: number; readonly h: number }> = shots;

/** The lab's id when the coverage matrix holds techniques it proved. */
const sourceOf = (lab: Lab): CoverageSource | null =>
  SOURCES.find((s) => s === lab.id && techniques.some((t) => t.project === s)) ?? null;

/**
 * The lab's screenshots as a strip to swipe through, in the order the incident
 * travels. Each frame opens at full size.
 */
function Filmstrip({ lab }: { readonly lab: Lab }): JSX.Element | null {
  const { tl } = useApp();
  const open = useLightbox();
  const strip = useRef<HTMLUListElement>(null);
  if (!lab.shots?.length) return null;
  const total = lab.shots.length;
  /** Moves one frame left or right; scroll snapping lands it. */
  const step = (direction: 1 | -1): void => {
    const el = strip.current;
    const frame = el?.firstElementChild;
    if (el && frame) el.scrollBy({ left: direction * frame.getBoundingClientRect().width });
  };
  return (
    <div className="mt-7">
      <ul ref={strip} className="term-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
        {lab.shots.map((shot, i) => {
          const size = SHOT_SIZES[shot.file];
          const base = `/screenshots/${shot.dir}/${shot.file}`;
          const alt = tl(shot.alt);
          return (
            <li key={shot.file} className="w-[86%] shrink-0 snap-start sm:w-[72%]">
              <figure>
                <button
                  type="button"
                  onClick={() =>
                    open({
                      src: `${base}-${LARGE_W}.webp`,
                      width: size?.w ?? LARGE_W,
                      height: size?.h ?? LARGE_W,
                      alt,
                    })
                  }
                  aria-label={`${tl(sectionCopy.tools.enlarge)}: ${alt}`}
                  className="border-line-strong block aspect-[2/1] w-full cursor-zoom-in overflow-hidden rounded-md border bg-[#0a0607]"
                >
                  <picture>
                    <source
                      type="image/avif"
                      srcSet={`${base}-${SMALL_W}.avif ${SMALL_W}w, ${base}-${LARGE_W}.avif ${LARGE_W}w`}
                      sizes="(min-width: 1024px) 34vw, 86vw"
                    />
                    <img
                      src={`${base}-${SMALL_W}.webp`}
                      srcSet={`${base}-${SMALL_W}.webp ${SMALL_W}w, ${base}-${LARGE_W}.webp ${LARGE_W}w`}
                      sizes="(min-width: 1024px) 34vw, 86vw"
                      width={size?.w}
                      height={size?.h}
                      alt={alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </picture>
                </button>
                <figcaption className="text-ivory mt-2 text-[15px]">
                  <span className="text-gold font-semibold tabular-nums">
                    {i + 1}/{total}
                  </span>{" "}
                  {alt}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      <div className="mt-1 flex gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={tl(sectionCopy.labs.previous)}
          className="lift border-line-strong text-ivory hover:border-gold hover:text-gold grid size-10 place-items-center rounded-md border"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={tl(sectionCopy.labs.next)}
          className="lift border-line-strong text-ivory hover:border-gold hover:text-gold grid size-10 place-items-center rounded-md border"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

function LabRow({
  lab,
  lit,
  onLight,
  onShow,
}: {
  readonly lab: Lab;
  readonly lit: boolean;
  /** Lights this lab's techniques in the matrix, or clears the light. */
  readonly onLight: (source: CoverageSource | null) => void;
  /** Filters the matrix to this lab and scrolls to it. */
  readonly onShow: (source: CoverageSource) => void;
}): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.labs;
  const source = sourceOf(lab);
  const count = source ? techniques.filter((t) => t.project === source).length : 0;

  return (
    <article
      onMouseEnter={() => onLight(source)}
      onMouseLeave={() => onLight(null)}
      onFocus={() => onLight(source)}
      onBlur={() => onLight(null)}
      className="reveal border-line border-t py-10 first:border-t-0 first:pt-0"
    >
      <h3
        className={`wide text-4xl leading-none transition-colors duration-300 md:text-5xl ${
          lit ? "text-gold" : "text-ivory"
        }`}
      >
        {lab.title}
      </h3>
      <p className="text-gold mt-3 font-semibold">
        {tl(lab.tag)}
        {lab.status && <span className="text-ivory font-normal"> · {tl(lab.status)}</span>}
      </p>
      <p className="text-soft mt-4 max-w-2xl">{tl(lab.body)}</p>
      <ul className="text-ivory border-line mt-6 max-w-2xl border-b">
        {lab.facts.map((f) => (
          <li key={f.en} className="border-line border-t py-3">
            {tl(f)}
          </li>
        ))}
      </ul>
      <Filmstrip lab={lab} />
      <div className="mt-3 flex max-w-2xl flex-wrap items-baseline justify-between gap-x-6">
        <p className="text-soft py-2 text-[15px]">{lab.stack.join(", ")}</p>
        <div className="flex flex-wrap gap-x-6">
          {source && (
            <button
              type="button"
              onClick={() => onShow(source)}
              className="text-gold hover:text-ivory py-2 font-semibold underline-offset-4 hover:underline"
            >
              {count} {tl(c.matrix)}
            </button>
          )}
          {lab.extra && (
            <a
              href={lab.extra.href}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold py-2 underline-offset-4 hover:underline"
            >
              {tl(lab.extra.label)} ↗
            </a>
          )}
          {lab.repo && (
            <a
              href={lab.repo}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold py-2 font-bold underline-offset-4 hover:underline"
            >
              {tl(c.repo)} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * Labs as ledger rows, with the ATT&CK matrix pinned beside them. A lab that
 * proved techniques lights them in the matrix while the pointer is on its row.
 */
export function Labs(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.labs;
  const [filter, setFilter] = useState<Filter>("all");
  const [lit, setLit] = useState<CoverageSource | null>(null);

  const show = (source: CoverageSource): void => {
    setFilter(source);
    document.getElementById("coverage")?.scrollIntoView({ block: "nearest" });
  };

  return (
    <section
      aria-labelledby="labs-title"
      id="labs"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="labs-title" label={tl(c.kicker)} title={tl(c.title)} />
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-16 xl:gap-24">
        <div data-spy="labs" className="min-w-0 lg:[@media(min-height:800px)]:pb-48">
          {labs.map((lab) => (
            <LabRow
              key={lab.id}
              lab={lab}
              lit={lit !== null && lit === sourceOf(lab)}
              onLight={setLit}
              onShow={show}
            />
          ))}
        </div>
        <Coverage filter={filter} onFilter={setFilter} lit={lit} />
      </div>
    </section>
  );
}
