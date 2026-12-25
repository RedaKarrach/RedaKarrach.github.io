import { test as base } from "@playwright/test";

const UPGRADE = "; upgrade-insecure-requests";

/**
 * The policy asks browsers to upgrade every request to HTTPS. Chromium and Firefox leave a local
 * address alone; WebKit upgrades it too, and the test server only speaks HTTP. For WebKit alone,
 * pages are served without that one directive. Every other directive stays as shipped.
 */
export const test = base.extend({
  page: async ({ page, browserName }, use) => {
    if (browserName === "webkit") {
      await page.route("**/*", async (route) => {
        if (route.request().resourceType() !== "document") {
          await route.fallback();
          return;
        }
        const response = await route.fetch();
        const html = await response.text();
        await route.fulfill({ response, body: html.replace(UPGRADE, "") });
      });
    }
    await use(page);
  },
});

export { expect } from "@playwright/test";
