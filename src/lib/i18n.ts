import type { L, Lang } from "@/content/types";

export type Pick = (text: L) => string;

const PREFIX: Readonly<Record<Lang, string>> = { fr: "", en: "/en" };

/** The reader of a two-language string for one language. */
export function pickFor(lang: Lang): Pick {
  return (text: L): string => text[lang];
}

/**
 * The address of a page in one language. `route` is the French address
 * ("/", "/work/skyloop/"); English lives under /en/. Anchors, files and
 * outside links are returned unchanged.
 */
export function localHref(lang: Lang, route: string): string {
  const isPage = route.startsWith("/") && route.endsWith("/");
  const isPageAnchor = route.startsWith("/") && route.includes("/#");
  if (!isPage && !isPageAnchor) return route;
  return `${PREFIX[lang]}${route}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === "fr" ? "en" : "fr";
}

/** Open Graph wants a territory with the language. */
export const OG_LOCALE: Readonly<Record<Lang, string>> = { fr: "fr_FR", en: "en_GB" };
