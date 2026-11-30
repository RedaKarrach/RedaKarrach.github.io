"use client";

import { useEffect, useState, type JSX } from "react";
import { identity } from "@/content/identity";
import { nav } from "@/content/site";
import type { Lang } from "@/content/types";
import { useApp } from "@/lib/providers";

const SCROLLED_AT = 24;
const LINKS = [
  { href: "#tools", key: "work" },
  { href: "#labs", key: "labs" },
  { href: "#coverage", key: "coverage" },
  { href: "#path", key: "path" },
  { href: "#contact", key: "contact" },
] as const;
const LANGS: readonly Lang[] = ["fr", "en"];

export function Nav(): JSX.Element {
  const { tl, lang, setLang, t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > SCROLLED_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "border-line bg-ink/80 border-b backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8"
        aria-label="Main"
      >
        <a href="#top" className="wide text-ivory hover:text-gold text-xl transition">
          Reda Karrach<span className="text-gold">.</span>
        </a>

        <ul className="hidden items-center gap-1 text-[15px] font-medium md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-ivory hover:text-gold px-3 py-2 underline-offset-8 transition hover:underline"
              >
                {tl(nav[l.key])}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div className="flex text-sm" role="group" aria-label={t.lang.label}>
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-2 py-2.5 font-bold uppercase underline-offset-8 transition ${
                  lang === l ? "text-gold underline" : "text-ivory hover:text-gold"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <a
            href={identity.cvPath}
            className="bg-ivory text-ink hover:bg-gold hidden rounded-md px-4 py-2 text-sm font-bold transition sm:inline-flex"
          >
            CV
          </a>
          <button
            type="button"
            className="border-line-strong grid size-10 place-items-center rounded-md border md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.a11y.closeMenu : t.a11y.menu}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true">{open ? "×" : "≡"}</span>
          </button>
        </div>
      </nav>
      {open && (
        <ul id="mobile-menu" className="border-line border-t px-5 py-3 font-semibold md:hidden">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="text-ivory block py-3">
                {tl(nav[l.key])}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
