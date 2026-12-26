import { expect, test } from "./fixtures";
import { addressOf, LANGS } from "./pages";

/** The narrowest screen that gets the architecture drawing, and a phone. */
const DRAWING_WIDTH = 1100;
const DRAWING_HEIGHT = 800;
const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;
const DRAWING_FROM = { width: DRAWING_WIDTH, height: DRAWING_HEIGHT };
const PHONE = { width: PHONE_WIDTH, height: PHONE_HEIGHT };
const SMALLEST_TEXT_PX = 12;
const LAPTOP_WIDTH = 1440;
const LAPTOP_HEIGHT = 900;
const LAPTOP = { width: LAPTOP_WIDTH, height: LAPTOP_HEIGHT };
const WEBP = ".webp";

LANGS.forEach((lang) => {
  test.describe(addressOf(lang, "/work/"), () => {
    test("a capture enlarges in a dialog and closes with Escape", async ({ page }) => {
      await page.goto(addressOf(lang, "/work/skyloop/"));
      const zoom = page.locator("a[data-zoom]").first();
      await zoom.click();
      const dialog = page.locator("dialog[data-lightbox]");
      await expect(dialog).toBeVisible();
      await expect
        .poll(async () => (await dialog.locator("img").getAttribute("src"))?.endsWith(WEBP))
        .toBe(true);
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
      expect((await video.getAttribute("poster"))?.endsWith(WEBP)).toBe(true);
      await expect(video).not.toHaveAttribute("controls", "");
      expect(media).toEqual([]);

      const button = page.locator(".vbtn").first();
      await video.scrollIntoViewIfNeeded();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "false");
      expect(await video.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true);
    });

    test("the architecture is a drawing on a wide screen and a list on a phone", async ({
      page,
    }) => {
      await page.setViewportSize(DRAWING_FROM);
      await page.goto(addressOf(lang, "/work/skyloop/"));
      const drawing = page.locator("svg.arch");
      const firstBox = page.locator(".dia li").first();
      await expect(drawing).toBeVisible();
      await expect(page.locator(".dia")).toHaveCSS("width", "1px");
      const smallest = await drawing.evaluate((svg: SVGSVGElement) => {
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const sizes = Array.from(svg.querySelectorAll("text"), (text) =>
          Number.parseFloat(getComputedStyle(text).fontSize),
        );
        return Math.min(...sizes) * scale;
      });
      expect(smallest).toBeGreaterThanOrEqual(SMALLEST_TEXT_PX);

      await page.setViewportSize(PHONE);
      await expect(drawing).toBeHidden();
      await firstBox.scrollIntoViewIfNeeded();
      await expect(firstBox).toBeVisible();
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
    await page.setViewportSize(LAPTOP);
    await page.goto("/");
    await expect(page.locator(".steps > li").first()).toBeVisible();
  });
});
