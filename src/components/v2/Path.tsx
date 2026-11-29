"use client";

import type { JSX } from "react";
import { certifications, path } from "@/content/path";
import { sectionCopy } from "@/content/site";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

const STAGGER_STEPS = 2;

export function Path(): JSX.Element {
  const { tl, t } = useApp();
  const c = sectionCopy.path;
  return (
    <section
      aria-labelledby="path-title"
      id="path"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="path-title" index="05" kicker={tl(c.kicker)} title={tl(c.title)} />
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <ol className="border-line relative border-l">
          {path.map((entry, i) => (
            <li
              key={`${entry.period}-${entry.title.en}`}
              className={`reveal d${(i % STAGGER_STEPS) + 1} relative pb-12 pl-8 last:pb-0`}
            >
              <span
                className="bg-gold absolute top-1.5 -left-[5px] size-[9px] rounded-full"
                aria-hidden="true"
              />
              <p className="cond text-dim text-xs tracking-[0.2em] uppercase">
                {entry.period} · {t.path.kinds[entry.kind]}
              </p>
              <h3 className="wide text-ivory mt-2 text-xl font-extrabold tracking-[-0.03em] md:text-2xl">
                {tl(entry.title)}
              </h3>
              <p className="cond text-gold mt-1 text-sm">
                {tl(entry.org)}
                {entry.place ? ` · ${entry.place}` : ""}
              </p>
              {entry.bullets && (
                <ul className="cond text-soft mt-4 max-w-3xl space-y-2 text-sm">
                  {entry.bullets.map((b) => (
                    <li key={b.en} className="flex gap-3">
                      <span className="text-gold" aria-hidden="true">
                        →
                      </span>
                      {tl(b)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <aside className="reveal d2 space-y-6">
          <div className="border-line bg-coal/80 rounded-2xl border p-6">
            <p className="cond text-gold text-xs tracking-[0.2em] uppercase">{tl(c.certs)}</p>
            <ul className="cond mt-4 space-y-3 text-sm">
              {certifications.map((cert) => (
                <li key={cert.name} className="flex justify-between gap-4">
                  <span className="text-ivory">{cert.name}</span>
                  <span className="text-dim">
                    {cert.issuer} · {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-line bg-coal/80 rounded-2xl border p-6">
            <p className="cond text-gold text-xs tracking-[0.2em] uppercase">{tl(c.langs)}</p>
            <ul className="cond text-ivory mt-4 space-y-2 text-sm">
              {c.langList.map((l) => (
                <li key={l.en}>{tl(l)}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
