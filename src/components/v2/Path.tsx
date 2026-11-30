"use client";

import type { JSX } from "react";
import { certifications, path } from "@/content/path";
import { sectionCopy } from "@/content/site";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

export function Path(): JSX.Element {
  const { tl, t } = useApp();
  const c = sectionCopy.path;
  return (
    <section
      aria-labelledby="path-title"
      id="path"
      data-spy="path"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="path-title" label={tl(c.kicker)} title={tl(c.title)} />
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16 xl:gap-24">
        <ol>
          {path.map((entry) => (
            <li
              key={`${entry.period}-${entry.title.en}`}
              className="reveal border-line grid gap-x-10 gap-y-3 border-t py-9 first:border-t-0 first:pt-0 md:grid-cols-[9rem_minmax(0,1fr)]"
            >
              <p className="text-gold font-semibold tabular-nums">
                {entry.period}
                <span className="text-ivory block font-normal">{t.path.kinds[entry.kind]}</span>
              </p>
              <div>
                <h3 className="wide text-ivory text-2xl leading-tight md:text-3xl">
                  {tl(entry.title)}
                </h3>
                <p className="text-gold mt-2 font-semibold">
                  {tl(entry.org)}
                  {entry.place ? `, ${entry.place}` : ""}
                </p>
                {entry.bullets && (
                  <ul className="text-soft mt-5 max-w-3xl">
                    {entry.bullets.map((b) => (
                      <li key={b.en} className="border-line border-t py-3">
                        {tl(b)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
        <div className="reveal d2 space-y-12">
          <div>
            <h3 className="wide text-ivory text-2xl">{tl(c.certs)}</h3>
            <ul className="border-line mt-4 border-b">
              {certifications.map((cert) => (
                <li
                  key={cert.name}
                  className="border-line flex items-baseline justify-between gap-4 border-t py-3"
                >
                  <span className="text-ivory">{cert.name}</span>
                  <span className="text-soft shrink-0 text-[15px] tabular-nums">
                    {cert.issuer}, {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="wide text-ivory text-2xl">{tl(c.langs)}</h3>
            <ul className="border-line text-ivory mt-4 border-b">
              {c.langList.map((l) => (
                <li key={l.en} className="border-line border-t py-3">
                  {tl(l)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
