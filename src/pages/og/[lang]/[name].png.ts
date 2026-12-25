import type { APIRoute, GetStaticPaths } from "astro";
import { cases } from "@/content";
import { colophon } from "@/content/colophon";
import { identity } from "@/content/identity";
import { LANGS } from "@/content/types";
import { ui } from "@/content/ui";
import { drawPreview, type Preview } from "@/lib/og";

/** One link-preview image per page and per language, drawn at build time. */

const host = new URL(identity.siteUrl).host;

export const getStaticPaths = (() =>
  LANGS.flatMap((lang) => {
    const owner = identity.name;
    const pages: readonly (Omit<Preview, "host"> & { readonly name: string })[] = [
      { name: "home", owner: ui.meta.field[lang], title: owner, sub: ui.identity.lede[lang] },
      { name: "colophon", owner, title: colophon.title[lang], sub: colophon.lead[lang] },
      ...cases.map((file) => ({ name: file.slug, owner, title: file.title, sub: file.line[lang] })),
    ];
    return pages.map(({ name, ...preview }) => ({
      params: { lang, name },
      props: { ...preview, host } satisfies Preview,
    }));
  })) satisfies GetStaticPaths;

export const GET: APIRoute<Preview> = async ({ props }) => {
  const picture = await drawPreview(props);
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": "image/png" } });
};
