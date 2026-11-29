"use client";

import { useState, type JSX } from "react";
import { identity } from "@/content/identity";
import { sectionCopy } from "@/content/site";
import { useApp } from "@/lib/providers";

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
      className="border-line relative overflow-hidden border-t"
    >
      <div className="dots absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
        <p className="reveal cond text-gold flex items-center gap-3 text-xs tracking-[0.25em] uppercase">
          <span className="text-dim">06</span>
          <span className="bg-line-strong h-px w-10" aria-hidden="true" />
          {tl(c.kicker)}
        </p>
        <h2
          id="contact-title"
          className="reveal d1 wide mt-6 text-[clamp(2.4rem,8vw,7.5rem)] leading-[0.92] font-extrabold tracking-[-0.05em] whitespace-nowrap"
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
            className="wide bg-ivory text-ink hover:bg-gold rounded-full px-6 py-4 text-sm font-extrabold transition md:text-base"
          >
            {identity.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="cond border-line-strong text-ivory hover:border-gold hover:text-gold rounded-full border px-5 py-4 text-sm transition"
            aria-live="polite"
          >
            {copied ? `✓ ${tl(c.copied)}` : tl(c.copy)}
          </button>
        </div>
        <ul className="reveal d3 mt-8 flex flex-wrap gap-6 text-sm">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="text-soft hover:text-gold underline-offset-4 hover:underline"
              >
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
      <footer className="border-line relative border-t">
        <div className="cond text-dim mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs md:px-8">
          <p>
            © {identity.name} · {identity.location}
          </p>
          <p>
            {tl(c.footer)}{" "}
            <a
              href={identity.siteRepo}
              target="_blank"
              rel="noreferrer"
              className="text-soft hover:text-gold"
            >
              {tl(c.source)} ↗
            </a>
          </p>
        </div>
      </footer>
    </section>
  );
}
