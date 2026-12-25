/** The pages of the site, by their French address. English lives under /en. */
export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const CASES = ["skyloop", "keyleak-trailhound", "redbench", "mcpot"] as const;
export const ROUTES = ["/", "/colophon/", ...CASES.map((slug) => `/work/${slug}/`)] as const;

export const addressOf = (lang: Lang, route: string): string =>
  lang === "fr" ? route : `/en${route}`;

export const EVERY_PAGE = LANGS.flatMap((lang) =>
  ROUTES.map((route) => ({ lang, route, address: addressOf(lang, route) })),
);
