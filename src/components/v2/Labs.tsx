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

const srcSet = (base: string, ext: string): string =>
  `${base}-${SMALL_W}.${ext} ${SMALL_W}w, ${base}-${LARGE_W}.${ext} ${LARGE_W}w`;

/**
 * The lab's screenshots, one whole image at a time. The track is a scroll-snap
 * strip where every slide is exactly the frame's width, so a finger swipe lands
 * on the next image and nothing is ever shown cut in half. The arrows and the
 * thumbnails move the same strip; a click on the image opens it full size.
 */
function Viewer({ lab }: { readonly lab: Lab }): JSX.Element | null {
  const { tl } = useApp();
  const open = useLightbox();
  const c = sectionCopy.labs;
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const list = lab.shots ?? [];
  if (list.length === 0) return null;

  const go = (i: number): void => {
    const el = track.current;
    if (!el) return;
    const next = (i + list.length) % list.length;
    el.scrollTo({ left: next * el.clientWidth });
    setIndex(next);
  };
  const onScroll = (): void => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const current = list[index] ?? list[0];

  return (
    <div>
      <div className="border-line-strong overflow-hidden rounded-lg border bg-[#0a0607]">
        <ul
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          aria-label={tl(c.screens)}
        >
          {list.map((shot) => {
            const size = SHOT_SIZES[shot.file];
            const base = `/screenshots/${shot.dir}/${shot.file}`;
            const alt = tl(shot.alt);
            return (
              <li key={shot.file} className="w-full shrink-0 snap-center">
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
                  className="block aspect-[16/10] w-full cursor-zoom-in p-2 sm:p-3"
                >
                  <picture>
                    <source
                      type="image/avif"
                      srcSet={srcSet(base, "avif")}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                    <img
                      src={`${base}-${SMALL_W}.webp`}
                      srcSet={srcSet(base, "webp")}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      width={size?.w}
                      height={size?.h}
                      alt={alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full rounded-sm object-contain"
                    />
                  </picture>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="text-ivory min-w-0 text-[15px]" aria-live="polite">
          <span className="text-gold font-semibold tabular-nums">
            {index + 1}/{list.length}
          </span>{" "}
          {tl(current.alt)}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={tl(c.previous)}
            className="lift border-line-strong text-ivory hover:border-gold hover:text-gold grid size-11 place-items-center rounded-md border"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={tl(c.next)}
            className="lift border-line-strong text-ivory hover:border-gold hover:text-gold grid size-11 place-items-center rounded-md border"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-5 gap-2" aria-label={tl(c.screens)}>
        {list.map((shot, i) => {
          const base = `/screenshots/${shot.dir}/${shot.file}`;
          return (
            <li key={shot.file}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={tl(shot.alt)}
                aria-current={i === index ? "true" : undefined}
                className={`block aspect-[16/10] w-full overflow-hidden rounded-[4px] border bg-[#0a0607] transition ${
                  i === index ? "border-gold" : "border-line-strong opacity-60 hover:opacity-100"
                }`}
              >
                {/* Thumbnails are decorative: the button carries the name. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${base}-${SMALL_W}.webp`}
                  alt=""
                  width={SMALL_W}
                  height={SMALL_W}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface LabProps {
  readonly lab: Lab;
  readonly lit: boolean;
  /** Lights this lab's techniques in the matrix, or clears the light. */
  readonly onLight: (source: CoverageSource | null) => void;
  /** Filters the matrix to this lab and scrolls to it. */
  readonly onShow: (source: CoverageSource) => void;
}

/** Title, tag, text, facts and links of one lab. */
function LabText({ lab, lit, onShow }: Omit<LabProps, "onLight">): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.labs;
  const source = sourceOf(lab);
  const count = source ? techniques.filter((t) => t.project === source).length : 0;
  return (
    <div>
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
      <p className="text-soft mt-4">{tl(lab.body)}</p>
      <ul className="text-ivory border-line mt-6 border-b">
        {lab.facts.map((f) => (
          <li key={f.en} className="border-line border-t py-3">
            {tl(f)}
          </li>
        ))}
      </ul>
      <p className="text-soft mt-3 py-2 text-[15px]">{lab.stack.join(", ")}</p>
      <div className="flex flex-wrap gap-x-6">
        {source && (
          <button
            type="button"
            onClick={() => onShow(source)}
            className="text-gold hover:text-ivory py-2 text-left font-semibold underline-offset-4 hover:underline"
          >
            {count} {tl(c.matrix)} ↓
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
  );
}

/** Shared hover and focus wiring: a lab lights the techniques it proved. */
const lightProps = (
  lab: Lab,
  onLight: (source: CoverageSource | null) => void,
): Record<string, () => void> => ({
  onMouseEnter: () => onLight(sourceOf(lab)),
  onMouseLeave: () => onLight(null),
  onFocus: () => onLight(sourceOf(lab)),
  onBlur: () => onLight(null),
});

/**
 * Labs, then the ATT&CK matrix they feed. The lab with screenshots leads at
 * full width, text beside its viewer; the others share a row of columns. The
 * matrix follows as its own full-width block, so no column is ever left empty,
 * whatever the window height.
 */
export function Labs(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.labs;
  const [filter, setFilter] = useState<Filter>("all");
  const [lit, setLit] = useState<CoverageSource | null>(null);

  const show = (source: CoverageSource): void => {
    setFilter(source);
    document.getElementById("coverage")?.scrollIntoView({ block: "start" });
  };

  const featured = labs.filter((l) => (l.shots?.length ?? 0) > 0);
  const others = labs.filter((l) => (l.shots?.length ?? 0) === 0);
  const isLit = (lab: Lab): boolean => lit !== null && lit === sourceOf(lab);

  return (
    <section
      aria-labelledby="labs-title"
      id="labs"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="labs-title" label={tl(c.kicker)} title={tl(c.title)} />

      <div data-spy="labs">
        {featured.map((lab) => (
          <article
            key={lab.id}
            {...lightProps(lab, setLit)}
            className="reveal grid gap-10 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
          >
            <LabText lab={lab} lit={isLit(lab)} onShow={show} />
            <Viewer lab={lab} />
          </article>
        ))}

        <div className="border-line grid gap-x-12 border-t md:grid-cols-2 lg:grid-cols-3">
          {others.map((lab) => (
            <article
              key={lab.id}
              {...lightProps(lab, setLit)}
              className="reveal border-line border-b py-12 md:border-b-0 lg:py-14"
            >
              <LabText lab={lab} lit={isLit(lab)} onShow={show} />
            </article>
          ))}
        </div>
      </div>

      <Coverage filter={filter} onFilter={setFilter} lit={lit} />
    </section>
  );
}
