"use client";

import type { JSX } from "react";
import { contactHome, identityCopy } from "@/content/home";
import { identity } from "@/content/identity";
import type { Lang } from "@/content/types";
import { useApp } from "@/lib/providers";

export function SkipLink(): JSX.Element {
  const { t } = useApp();
  return (
    <a href="#main" className="skip">
      {t.a11y.skip}
    </a>
  );
}

const LANGS: readonly { readonly code: Lang; readonly label: string; readonly name: string }[] = [
  { code: "fr", label: "FR", name: "Français" },
  { code: "en", label: "EN", name: "English" },
];

/** Two plain text buttons. Hidden when JavaScript is off, where the page is in French. */
export function LangSwitch(): JSX.Element {
  const { lang, setLang, tl } = useApp();
  return (
    <div className="lang" role="group" aria-label={tl(identityCopy.langLabel)}>
      {LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          lang={item.code}
          aria-pressed={lang === item.code}
          aria-label={item.name}
          onClick={() => {
            setLang(item.code);
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Foot(): JSX.Element {
  const { tl } = useApp();
  return (
    <footer className="wrap foot">
      <p>
        {identity.name} · {tl(contactHome.place)}
      </p>
      <p>{tl(contactHome.marks)}</p>
    </footer>
  );
}
