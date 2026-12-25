import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// A static site for GitHub Pages, served at the root of the user domain.
// Stylesheets and scripts stay in files: the Content-Security-Policy that
// scripts/postbuild.mjs writes allows 'self' plus the hash of each inline script.
export default defineConfig({
  site: "https://redakarrach.github.io",
  output: "static",
  trailingSlash: "always",
  compressHTML: true,
  devToolbar: { enabled: false },
  build: { format: "directory", inlineStylesheets: "never" },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "fr", locales: { fr: "fr", en: "en" } },
      filter: (page) => !page.includes("/404"),
    }),
  ],
  vite: { build: { assetsInlineLimit: 0 } },
});
