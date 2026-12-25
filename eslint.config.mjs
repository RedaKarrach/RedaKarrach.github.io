import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/", ".astro/", "node_modules/", "playwright-report/", "test-results/"] },
  ...tseslint.configs.strict,
  ...astro.configs.recommended,
  // Astro's own way to load its generated types.
  { files: ["src/env.d.ts"], rules: { "@typescript-eslint/triple-slash-reference": "off" } },
  {
    files: ["scripts/**/*.mjs", "*.mjs", "tests/**/*.ts", "playwright.config.ts"],
    languageOptions: {
      globals: { process: "readonly", console: "readonly", Buffer: "readonly", URL: "readonly" },
    },
  },
);
