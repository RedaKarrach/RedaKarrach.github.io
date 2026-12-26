import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { addressOf, EVERY_PAGE, LANGS, ROUTES } from "./pages";

const NARROWEST_PHONE = 320;
const SMALL_PHONE = 360;
const PHONE = 390;
const TABLET = 768;
const WIDE_TABLET = 1024;
const SMALL_LAPTOP = 1280;
const LAPTOP = 1440;
const DESKTOP = 1920;
const WIDTHS = [
  NARROWEST_PHONE,
  SMALL_PHONE,
  PHONE,
  TABLET,
  WIDE_TABLET,
  SMALL_LAPTOP,
  LAPTOP,
  DESKTOP,
] as const;
const TALL = 900;
const PHONE_HEIGHT = 844;
const SMALL_LAPTOP_HEIGHT = 720;
const PDF_SIGNATURE = "%PDF";
const OLD_ANCHORS = [
  "tools",
  "labs",
  "coverage",
  "path",
  "contact",
  "tool-keyleak",
  "tool-trailhound",
  "tool-mcpot",
  "tool-loot",
  "tool-detforge",
  "tool-taintline",
  "tool-footprint",
] as const;
const NOT_FOUND = 404;
const MEDIA = "/media/";
const SETTLE_MS = 15000;
const SCROLL_SLACK = 80;
const VIEWS = [
  { width: PHONE, height: PHONE_HEIGHT },
  { width: SMALL_LAPTOP, height: SMALL_LAPTOP_HEIGHT },
] as const;
const OK = 200;

/** What axe finds on the page as it stands, one line per rule with the elements concerned. */
async function violationsOf(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
  );
}

/** Collects everything the browser complains about: script errors, console errors, blocked requests. */
function complaintsOf(page: Page): string[] {
  const complaints: string[] = [];
  page.on("pageerror", (error) => complaints.push(`error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") complaints.push(`console: ${message.text()}`);
  });
  // A browser drops the download of a recording it pauses or cannot decode; a missing file still shows as a 404.
  page.on("requestfailed", (request) => {
    if (!request.url().includes(MEDIA)) complaints.push(`failed: ${request.url()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= NOT_FOUND) complaints.push(`${response.status()}: ${response.url()}`);
  });
  return complaints;
}

EVERY_PAGE.forEach(({ lang, route, address }) => {
  test.describe(address, () => {
    test("loads clean, in its language, with its metadata", async ({ page }) => {
      const complaints = complaintsOf(page);
      const response = await page.goto(address);
      expect(response?.status()).toBe(OK);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://redakarrach.github.io${address}`,
      );
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        "href",
        `https://redakarrach.github.io${addressOf("en", route)}`,
      );
      await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
      const image = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(image).toContain(`/og/${lang}/`);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForFunction(() =>
        Array.from(document.images)
          .filter((image) => {
            const box = image.getBoundingClientRect();
            return box.bottom > 0 && box.top < window.innerHeight;
          })
          .every((image) => image.complete),
      );
      expect(complaints).toEqual([]);
    });

    test("passes axe", async ({ page }) => {
      await page.goto(address);
      // Asked again until the arrival animation has settled: a block caught mid-fade reads as low contrast.
      await expect.poll(async () => violationsOf(page), { timeout: SETTLE_MS }).toEqual([]);
    });

    test("has no horizontal overflow at any width", async ({ page }) => {
      // The page is loaded once per width, which takes WebKit most of the usual time limit.
      test.slow();
      await WIDTHS.reduce(async (before, width) => {
        await before;
        await page.setViewportSize({ width, height: TALL });
        await page.goto(address);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `at ${width} px`).toBeLessThanOrEqual(0);
      }, Promise.resolve());
    });

    test("the language switch keeps the visitor on the same page", async ({ page }) => {
      const other = lang === "fr" ? "en" : "fr";
      await page.goto(address);
      await page.locator(`.lang a[hreflang="${other}"]`).click();
      await expect(page).toHaveURL(addressOf(other, route));
      await expect(page.locator("html")).toHaveAttribute("lang", other);
    });
  });
});

test.describe("addresses that must keep working", () => {
  test("the CV downloads as a PDF", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator('a[href$="Karrach_CV.pdf"]').first().getAttribute("href");
    expect(href).toBe("/cv/Karrach_CV.pdf");
    const response = await request.get("/cv/Karrach_CV.pdf");
    expect(response.status()).toBe(OK);
    expect(response.headers()["content-type"]).toContain("pdf");
    const start = (await response.body()).subarray(0, PDF_SIGNATURE.length);
    expect(start.toString()).toBe(PDF_SIGNATURE);
  });

  test("security.txt is served and not expired", async ({ request }) => {
    const response = await request.get("/.well-known/security.txt");
    expect(response.status()).toBe(OK);
    const expires = (await response.text())
      .split("\n")
      .find((line) => line.startsWith("Expires:"))
      ?.slice("Expires:".length)
      .trim();
    expect(new Date(expires ?? 0).getTime()).toBeGreaterThan(Date.now());
  });

  LANGS.forEach((lang) => {
    OLD_ANCHORS.forEach((anchor) => {
      test(`${addressOf(lang, "/")}#${anchor} lands on something`, async ({ page }) => {
        await page.goto(`${addressOf(lang, "/")}#${anchor}`);
        const target = page.locator(`[id="${anchor}"]`);
        await expect(target).toHaveCount(1);
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
        const top = await target.evaluate((node) => node.getBoundingClientRect().top);
        expect(Math.abs(top)).toBeLessThan(TALL);
      });
    });
  });

  LANGS.forEach((lang) => {
    VIEWS.forEach((viewport) => {
      test(`going back to ${addressOf(lang, "/")} at ${viewport.width} px restores the scroll position`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await page.goto(addressOf(lang, "/"));
        const link = page.locator(".footnav a").first();
        await link.scrollIntoViewIfNeeded();
        const before = await page.evaluate(() => window.scrollY);
        expect(before).toBeGreaterThan(viewport.height);
        await link.click();
        await expect(page).toHaveURL(addressOf(lang, "/colophon/"));
        await page.goBack();
        await expect(page).toHaveURL(addressOf(lang, "/"));
        await expect
          .poll(async () => page.evaluate(() => window.scrollY))
          .toBeGreaterThan(before - SCROLL_SLACK);
        expect(await page.evaluate(() => window.scrollY)).toBeLessThan(before + SCROLL_SLACK);
      });
    });
  });

  test("the old ?lang=en address goes to the English page", async ({ page }) => {
    await page.goto("/?lang=en#contact");
    await expect(page).toHaveURL("/en/#contact");
  });

  test("an unknown address gets the 404 page, in both languages", async ({ page }) => {
    const response = await page.goto("/no-such-page/");
    expect(response?.status()).toBe(NOT_FOUND);
    await expect(page.locator('section[lang="fr"] h1')).toBeVisible();
    await expect(page.locator('section[lang="en"] h2')).toBeVisible();
    await page.locator('section[lang="en"] a[href="/en/"]').click();
    await expect(page).toHaveURL("/en/");
  });

  test("no route collides with a project site on the same domain", async ({ request }) => {
    const taken = ["loot", "keyleak", "trailhound", "detforge", "taintline", "mcpot", "footprint"];
    const answers = await Promise.all(taken.map((name) => request.get(`/${name}/`)));
    expect(answers.map((answer) => answer.status())).toEqual(taken.map(() => NOT_FOUND));
  });

  test("every page of the sitemap exists", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap-0.xml")).text();
    const addresses = sitemap
      .split("<loc>")
      .slice(1)
      .map((part) => new URL(part.slice(0, part.indexOf("</loc>"))).pathname);
    expect(addresses.length).toBe(ROUTES.length * LANGS.length);
    const answers = await Promise.all(addresses.map((address) => request.get(address)));
    expect(answers.map((answer) => answer.status())).toEqual(addresses.map(() => OK));
  });
});
