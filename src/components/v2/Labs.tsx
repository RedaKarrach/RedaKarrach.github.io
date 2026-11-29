"use client";

import type { JSX } from "react";
import shots from "@/content/screenshots.json";
import { labs, sectionCopy, type Lab } from "@/content/site";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";
import { trackPointer } from "./Tools";

const SMALL_W = 640;
const STAGGER_STEPS = 3;
const LARGE_W = 1600;
const SHOT_SIZES: Record<string, { readonly w: number; readonly h: number }> = shots;

/** Layout of the bento grid: the first lab spans two columns. */
const SPAN: Record<string, string> = {
  skyloop: "lg:col-span-2",
  redbench: "",
  "soc-lab": "lg:col-span-2",
  recontool: "",
};

function Shot({ lab }: { readonly lab: Lab }): JSX.Element | null {
  const { tl } = useApp();
  if (!lab.shot) return null;
  const size = SHOT_SIZES[lab.shot.file];
  const base = `/screenshots/${lab.shot.dir}/${lab.shot.file}`;
  return (
    <picture className="border-line mt-6 block overflow-hidden rounded-xl border">
      <source
        type="image/avif"
        srcSet={`${base}-${SMALL_W}.avif ${SMALL_W}w, ${base}-${LARGE_W}.avif ${LARGE_W}w`}
        sizes="(min-width: 1024px) 50vw, 100vw"
      />
      <img
        src={`${base}-${SMALL_W}.webp`}
        srcSet={`${base}-${SMALL_W}.webp ${SMALL_W}w, ${base}-${LARGE_W}.webp ${LARGE_W}w`}
        sizes="(min-width: 1024px) 50vw, 100vw"
        width={size?.w}
        height={size?.h}
        alt={tl(lab.shot.alt)}
        loading="lazy"
        decoding="async"
        className="h-auto w-full opacity-90 transition duration-500 hover:scale-[1.02] hover:opacity-100"
      />
    </picture>
  );
}

function LabCard({ lab, index }: { readonly lab: Lab; readonly index: number }): JSX.Element {
  const { tl } = useApp();
  return (
    <article
      onPointerMove={trackPointer}
      className={`glow-card reveal d${index} border-line bg-coal/80 flex flex-col rounded-2xl border p-6 md:p-8 ${SPAN[lab.id] ?? ""}`}
    >
      <div className="cond flex flex-wrap items-center gap-3 text-xs">
        <span className="text-gold tracking-[0.18em] uppercase">{tl(lab.tag)}</span>
        {lab.status && (
          <span className="border-line text-ok inline-flex items-center gap-2 rounded-full border px-2.5 py-1">
            <span className="pulse bg-ok size-1.5 rounded-full" aria-hidden="true" />
            {tl(lab.status)}
          </span>
        )}
      </div>
      <h3 className="wide text-ivory mt-4 text-3xl font-extrabold tracking-[-0.04em] md:text-4xl">
        {lab.title}
      </h3>
      <p className="cond text-soft mt-4 max-w-2xl text-sm md:text-[15px]">{tl(lab.body)}</p>
      <ul className="cond text-ivory mt-5 space-y-2 text-sm">
        {lab.facts.map((f) => (
          <li key={f.en} className="flex gap-3">
            <span className="text-gold" aria-hidden="true">
              →
            </span>
            {tl(f)}
          </li>
        ))}
      </ul>
      <Shot lab={lab} />
      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
        <ul className="cond text-dim flex flex-wrap gap-2 text-[11px]">
          {lab.stack.map((s) => (
            <li key={s} className="border-line rounded-full border px-2.5 py-1">
              {s}
            </li>
          ))}
        </ul>
        <div className="flex gap-4 text-sm">
          {lab.extra && (
            <a
              href={lab.extra.href}
              target="_blank"
              rel="noreferrer"
              className="text-soft hover:text-gold underline-offset-4 hover:underline"
            >
              {tl(lab.extra.label)} ↗
            </a>
          )}
          {lab.repo && (
            <a
              href={lab.repo}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold font-bold underline-offset-4 hover:underline"
            >
              {tl(sectionCopy.labs.repo)} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Labs(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.labs;
  return (
    <section
      aria-labelledby="labs-title"
      id="labs"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="labs-title" index="03" kicker={tl(c.kicker)} title={tl(c.title)} />
      <div className="grid gap-5 lg:grid-cols-3">
        {labs.map((lab, i) => (
          <LabCard key={lab.id} lab={lab} index={(i % STAGGER_STEPS) + 1} />
        ))}
      </div>
    </section>
  );
}
