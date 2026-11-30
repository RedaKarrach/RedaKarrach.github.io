"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { sectionCopy, tools, type Tool, type ToolShot } from "@/content/site";
import { useApp } from "@/lib/providers";
import { resetTilt, trackTilt } from "@/lib/tilt";
import { useLightbox } from "./Lightbox";
import { SectionHead } from "./SectionHead";
import { TermWindow } from "./TermWindow";

/** Captures taller than this scroll slowly enough to be read. */
const LONG_CAPTURE = 2500;
/** The tool crossing this band of the viewport is the one the index marks. */
const SPY_BAND = "-35% 0px -60% 0px";
const HALF = 0.5;

const nameOf = (id: string): string => tools.find((t) => t.id === id)?.name ?? id;

/**
 * One piece of a tool's real output inside the terminal window frame: an
 * animated recording, or a full-page report capture that scrolls by itself.
 * The window tips toward the pointer and a click opens it at full size.
 */
function ShotWindow({
  tool,
  shot,
  live,
}: {
  readonly tool: Tool;
  readonly shot: ToolShot;
  /** This tool is the one being read: its windows carry a moving light. */
  readonly live: boolean;
}): JSX.Element {
  const { tl } = useApp();
  const open = useLightbox();
  const c = sectionCopy.tools;
  const alt = tl(shot.alt);

  return (
    <figure className={`scene-in ${live ? "is-live" : ""}`}>
      <div className="tilt" onPointerMove={trackTilt} onPointerLeave={resetTilt}>
        <TermWindow
          compact
          path={`~/${tool.id}`}
          actions={<p className="text-gold text-[13px] font-semibold">{tl(c.kinds[shot.kind])}</p>}
        >
          <button
            type="button"
            onClick={() => open({ src: shot.src, width: shot.width, height: shot.height, alt })}
            aria-label={`${tl(c.enlarge)}: ${alt}`}
            className="block w-full cursor-zoom-in"
          >
            {shot.tall ? (
              <span className="shot-frame block">
                {/* Served as-is: the static export has no image optimizer. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  className={`shot-scroll h-auto w-full ${shot.height > LONG_CAPTURE ? "shot-long" : ""}`}
                />
              </span>
            ) : (
              <picture>
                {shot.still && (
                  <source media="(prefers-reduced-motion: reduce)" srcSet={shot.still} />
                )}
                <img
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              </picture>
            )}
          </button>
        </TermWindow>
      </div>
      <figcaption className="text-soft mt-3 text-[15px]">
        {tl(shot.caption)}
        {shot.href && (
          <>
            {" "}
            <a
              href={shot.href}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold inline-block py-2 font-semibold whitespace-nowrap underline-offset-4 hover:underline"
            >
              {tl(c.full)} ↗
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}

function Showcase({ tool, on }: { readonly tool: Tool; readonly on: boolean }): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  return (
    <article
      id={`tool-${tool.id}`}
      data-tool={tool.id}
      className="border-line relative isolate scroll-mt-32 border-t py-14 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-24"
    >
      {/* The tool's name, huge and outlined, drifting behind the scene as it scrolls. */}
      <span className="watermark wide" aria-hidden="true">
        {tool.name}
      </span>
      <div className="lg:self-start lg:[@media(min-height:760px)]:sticky lg:[@media(min-height:760px)]:top-36">
        <h3
          className={`wide text-[clamp(3rem,6.2vw,5rem)] leading-none transition-colors duration-500 ${
            on ? "text-gold" : "text-ivory"
          }`}
        >
          {tool.name}
        </h3>
        <p className="text-ivory mt-5 text-2xl leading-snug font-semibold md:text-[1.7rem]">
          {tl(tool.question)}
        </p>
        <p className="text-soft mt-5">{tl(tool.body)}</p>
        <ul className="text-ivory border-line mt-7 border-b">
          {tool.points.map((p) => (
            <li key={p.en} className="border-line border-t py-3">
              {tl(p)}
            </li>
          ))}
        </ul>
        {tool.companion && (
          <p className="text-soft mt-5">
            <a
              href={`#tool-${tool.companion.id}`}
              className="text-gold hover:text-ivory inline-block py-2 font-semibold underline-offset-4 hover:underline"
            >
              {tl(c.companion)} {nameOf(tool.companion.id)}
            </a>
            . {tl(tool.companion.note)}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6">
          <p className="text-soft py-2 text-[15px]">{tool.stack.join(", ")}</p>
          <div className="flex gap-6">
            <a
              href={tool.repo}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold py-2 font-bold underline-offset-4 hover:underline"
            >
              {tl(c.repo)} ↗
            </a>
            {tool.walkthrough && (
              <a
                href={tool.walkthrough}
                target="_blank"
                rel="noreferrer"
                className="text-ivory hover:text-gold py-2 underline-offset-4 hover:underline"
              >
                {tl(c.walkthrough)} ↗
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-10 lg:mt-0">
        {tool.media.map((shot) => (
          <ShotWindow key={shot.src} tool={tool} shot={shot} live={on} />
        ))}
      </div>
    </article>
  );
}

/**
 * The tools, shown through what they really produce. Each one keeps its text
 * pinned on the left while its recordings and reports scroll past on the right,
 * all inside the same terminal window frame as the rest of the page. A slim
 * index stays under the nav and marks the tool being read.
 */
export function Tools(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  const [current, setCurrent] = useState(tools[0].id);
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLUListElement>(null);

  // On a phone the index is wider than the screen: keep the current tool in sight.
  useEffect(() => {
    const strip = bar.current;
    const link = strip?.querySelector("[aria-current='true']");
    if (!strip || !link) return;
    const box = link.getBoundingClientRect();
    const offset = box.left - strip.getBoundingClientRect().left;
    strip.scrollTo({ left: strip.scrollLeft + offset - (strip.clientWidth - box.width) * HALF });
  }, [current]);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        const id = hit?.target instanceof HTMLElement ? hit.target.dataset.tool : undefined;
        if (id) setCurrent(id);
      },
      { rootMargin: SPY_BAND },
    );
    root.querySelectorAll("[data-tool]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="tools-title"
      id="tools"
      data-spy="tools"
      className="mx-auto max-w-7xl px-5 pt-20 pb-6 md:px-8 md:pt-28"
    >
      <SectionHead id="tools-title" label={tl(c.kicker)} title={tl(c.title)} sub={tl(c.sub)} />
      <p className="reveal text-soft -mt-4 mb-8 max-w-2xl text-[15px] md:-mt-6">
        {tl(c.simulated)}
      </p>

      <nav
        aria-label={tl(c.sessions)}
        className="tools-bar border-line bg-ink/90 sticky top-16 z-30 -mx-5 border-b px-5 backdrop-blur md:-mx-8 md:px-8"
      >
        <ul ref={bar} className="wide term-scroll flex gap-x-7 overflow-x-auto text-lg md:text-xl">
          {tools.map((t) => (
            <li key={t.id} className="shrink-0">
              <a
                href={`#tool-${t.id}`}
                aria-current={current === t.id ? "true" : undefined}
                className={`nav-link inline-block py-3 transition ${
                  current === t.id ? "text-gold is-current" : "text-ivory hover:text-gold"
                }`}
              >
                {t.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div ref={list}>
        {tools.map((tool) => (
          <Showcase key={tool.id} tool={tool} on={current === tool.id} />
        ))}
      </div>
    </section>
  );
}
