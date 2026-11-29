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
        <a
          href="#top"
          className="wide flex items-center gap-3 text-sm font-extrabold tracking-tight"
        >
          <span className="border-line-strong bg-wine-deep text-gold grid size-9 place-items-center rounded-lg border">
            RK
          </span>
          <span className="hidden sm:inline">reda@casa:~$</span>
        </a>

        <ul className="cond hidden items-center gap-1 text-[13px] md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-soft hover:bg-panel hover:text-ivory rounded-full px-3 py-2 transition"
              >
                {tl(nav[l.key])}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <div
            className="cond border-line flex rounded-full border p-0.5 text-[11px]"
            role="group"
            aria-label={t.lang.label}
          >
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-2.5 py-1 font-bold uppercase transition ${
                  lang === l ? "bg-gold text-ink" : "text-soft hover:text-ivory"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <a
            href={identity.cvPath}
            className="bg-ivory text-ink hover:bg-gold hidden rounded-full px-4 py-2 text-xs font-bold transition sm:inline-flex"
          >
            CV
          </a>
          <button
            type="button"
            className="border-line grid size-9 place-items-center rounded-lg border md:hidden"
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
        <ul id="mobile-menu" className="cond border-line border-t px-5 py-3 md:hidden">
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
