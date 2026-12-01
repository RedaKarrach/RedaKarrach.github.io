"use client";

import { useState, type JSX } from "react";
import { identity } from "@/content/identity";
import { focus, hero, sectionCopy } from "@/content/site";
import { useApp } from "@/lib/providers";
import { Clock } from "./Hero";

const COPIED_MS = 1800;

export function Contact(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.contact;
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      window.location.href = `mailto:${identity.email}`;
    }
  };

  const links = [
    { label: "LinkedIn", href: identity.linkedin },
    { label: "GitHub", href: identity.github },
    { label: "CV (PDF)", href: identity.cvPath },
  ];

  return (
    <section
      aria-labelledby="contact-title"
      id="contact"
      data-spy="contact"
      className="border-line relative overflow-hidden border-t"
    >
      <div className="dots absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="aurora aurora-wine aurora-contact" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-16 px-5 py-28 md:px-8 md:py-40 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <p className="reveal text-gold font-semibold">{tl(c.kicker)}</p>
          <h2
            id="contact-title"
            className="reveal d1 wide mt-3 text-[clamp(2.4rem,8vw,7.5rem)] leading-[0.92] font-extrabold tracking-[-0.05em] whitespace-nowrap"
          >
            <span className="text-ivory block">{tl(c.title)}</span>
            <span className="outline-text block" aria-hidden="true">
              {tl(c.title)}
            </span>
          </h2>
          <p className="reveal d2 text-soft mt-8 max-w-xl">{tl(c.sub)}</p>

          <div className="reveal d3 mt-10 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${identity.email}`}
              className="wide bg-ivory text-ink hover:bg-gold rounded-md px-6 py-4 text-sm font-extrabold transition md:text-base"
            >
              {identity.email}
            </a>
            <button
              type="button"
              onClick={copy}
              className="border-line-strong text-ivory hover:border-gold hover:text-gold rounded-md border px-5 py-4 text-sm font-semibold transition"
              aria-live="polite"
            >
              {copied ? `✓ ${tl(c.copied)}` : tl(c.copy)}
            </button>
          </div>
          <ul className="reveal d3 mt-6 flex flex-wrap gap-x-6 text-sm">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ivory hover:text-gold inline-block py-3 font-semibold underline-offset-4 hover:underline"
                >
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* What a recruiter needs at a glance, all from facts already on the page. */}
        <dl className="reveal d2 border-line text-ivory border-t">
          {[
            { term: tl(c.card.availability), value: tl(hero.status) },
            { term: tl(c.card.focus), value: tl(focus) },
            {
              term: tl(c.card.base),
              value: (
                <>
                  {identity.location}
                  <span className="text-soft block text-[15px]">
                    <Clock /> {tl(c.card.time)}
                  </span>
                </>
              ),
            },
            { term: tl(c.card.langs), value: sectionCopy.path.langList.map(tl).join(" · ") },
          ].map((row) => (
            <div
              key={row.term}
              className="border-line grid gap-1 border-b py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="text-gold font-semibold">{row.term}</dt>
              <dd className="text-lg leading-snug font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <footer className="border-line relative border-t">
        <div className="text-soft mx-auto max-w-7xl px-5 py-6 text-sm md:px-8">
          <p>
            © {identity.name} · {identity.location}
          </p>
        </div>
      </footer>
    </section>
  );
}
