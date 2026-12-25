import { expect, test } from "./fixtures";
import { addressOf, LANGS } from "./pages";

LANGS.forEach((lang) => {
  test.describe(addressOf(lang, "/work/"), () => {
    test("a capture enlarges in a dialog and closes with Escape", async ({ page }) => {
      await page.goto(addressOf(lang, "/work/skyloop/"));
      const zoom = page.locator("a[data-zoom]").first();
      await zoom.click();
      const dialog = page.locator("dialog[data-lightbox]");
      await expect(dialog).toBeVisible();
      await expect(dialog.locator("img")).toHaveAttribute("src", /\.webp$/);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(zoom).toBeFocused();
    });

    test("a table row leads to its evidence on the page", async ({ page }) => {
      await page.goto(addressOf(lang, "/work/skyloop/"));
      const link = page.locator('table.path a[href^="#ev-"]').first();
      const target = await link.getAttribute("href");
      await link.click();
      await expect(page.locator(target ?? "#none")).toBeInViewport();
    });

    test("a recording waits, has a pause button, and downloads nothing before", async ({
      page,
    }) => {
      const media: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "media") media.push(request.url());
      });
      await page.goto(addressOf(lang, "/work/mcpot/"));
      const video = page.locator("video").first();
      await expect(video).toHaveAttribute("preload", "none");
      await expect(video).toHaveAttribute("poster", /\.webp$/);
      await expect(video).not.toHaveAttribute("controls", "");
      expect(media).toEqual([]);

      const button = page.locator(".vbtn").first();
      await video.scrollIntoViewIfNeeded();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "false");
      expect(await video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true);
    });

    test("the next case link goes round the four cases", async ({ page }) => {
      await page.goto(addressOf(lang, "/work/mcpot/"));
      await page.locator(".nextcase a").first().click();
      await expect(page).toHaveURL(addressOf(lang, "/work/skyloop/"));
    });
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a recording does not start by itself", async ({ page }) => {
    await page.goto("/work/mcpot/");
    const video = page.locator("video").first();
    await video.scrollIntoViewIfNeeded();
    await expect(page.locator(".vbtn").first()).toHaveAttribute("aria-pressed", "false");
    expect(await video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true);
  });

  test("the replay shows the still figure", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator(".steps > li").first()).toBeVisible();
  });
});
