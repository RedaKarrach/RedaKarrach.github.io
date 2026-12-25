import { expect, test } from "./fixtures";
import { addressOf, LANGS } from "./pages";

const STEPS = 5;
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1280, height: 720 };
const MIN_TARGET = 44;
const MIN_TEXT = 12;
const WORDS = {
  fr: { step: "Étape", before: "Avant le premier appel", pause: "Pause" },
  en: { step: "Step", before: "Before the first call", pause: "Pause" },
} as const;

LANGS.forEach((lang) => {
  const home = addressOf(lang, "/");
  const words = WORDS[lang];

  test.describe(`${home} replay`, () => {
    test.use({ viewport: LAPTOP });

    test("every control works with the mouse and announces the step", async ({ page }) => {
      await page.goto(home);
      const readout = page.locator(".readout");
      const back = page.locator('[data-act="back"]');
      const forward = page.locator('[data-act="forward"]');
      await expect(readout).toHaveAttribute("aria-live", "polite");
      await expect(readout).toContainText(`${words.step} ${STEPS}`);
      await expect(forward).toHaveAttribute("aria-disabled", "true");

      await back.click();
      await expect(readout).toContainText(`${words.step} ${STEPS - 1}`);
      await forward.click();
      await expect(readout).toContainText(`${words.step} ${STEPS}`);

      await page.locator('[data-act="play"]').click();
      await expect(page.locator('[data-act="play"]')).toHaveText(words.pause);
      await expect(readout).toContainText(`${words.step} 1`);
      await page.locator('[data-act="play"]').click();
      await expect(page.locator('[data-act="play"]')).not.toHaveText(words.pause);
    });

    test("the controls work from the keyboard", async ({ page }) => {
      await page.goto(home);
      const readout = page.locator(".readout");
      await expect(readout).toContainText(`${words.step} ${STEPS}`);
      await page.locator('[data-act="back"]').focus();
      await page.keyboard.press("Enter");
      await expect(readout).toContainText(`${words.step} ${STEPS - 1}`);
      await page.keyboard.press("Home");
      await expect(readout).toContainText(words.before);
      await expect(page.locator('[data-act="back"]')).toHaveAttribute("aria-disabled", "true");
      await page.keyboard.press("ArrowRight");
      await expect(readout).toContainText(`${words.step} 1`);
      await page.keyboard.press("End");
      await expect(readout).toContainText(`${words.step} ${STEPS}`);
    });

    test("a capture opens in place and closes with Escape", async ({ page }) => {
      await page.goto(home);
      const link = page.locator("[data-shot]").first();
      await link.click();
      const open = page.locator(".shot.open");
      await expect(open).toHaveCount(1);
      await expect(open.locator("img")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(open).toHaveCount(0);
      await expect(link).toBeFocused();
    });
  });

  test.describe(`${home} on a phone`, () => {
    test.use({ viewport: PHONE, hasTouch: true });

    test("the replay steps unfold by touch", async ({ page }) => {
      await page.goto(home);
      const fold = page.locator(".foldbtn").first();
      await expect(fold).toHaveAttribute("aria-expanded", "false");
      await fold.tap();
      await expect(fold).toHaveAttribute("aria-expanded", "true");
    });

    test("every target is at least 44 px and no text is under 12 px", async ({ page }) => {
      await page.goto(home);
      const small = await page.evaluate(
        ({ minTarget, minText }) => {
          const seen = (node: Element): boolean => {
            const box = node.getBoundingClientRect();
            return box.width > 0 && box.height > 0;
          };
          const targets = Array.from(document.querySelectorAll("a, button"))
            .filter(seen)
            .filter((node) => {
              const box = node.getBoundingClientRect();
              const inline = getComputedStyle(node).display === "inline";
              return !inline && (box.height < minTarget || box.width < minTarget);
            })
            .map((node) => `target ${(node.textContent ?? "").trim().slice(0, 30)}`);
          const texts = Array.from(document.querySelectorAll("body *"))
            .filter(seen)
            .filter((node) =>
              Array.from(node.childNodes).some(
                (child) =>
                  child.nodeType === Node.TEXT_NODE && (child.textContent ?? "").trim() !== "",
              ),
            )
            .filter((node) => parseFloat(getComputedStyle(node).fontSize) < minText)
            .map((node) => `text ${(node.textContent ?? "").trim().slice(0, 30)}`);
          return [...targets, ...texts];
        },
        { minTarget: MIN_TARGET, minText: MIN_TEXT },
      );
      expect(small).toEqual([]);
    });

    test("nothing is pinned", async ({ page }) => {
      await page.goto(home);
      const pinned = await page.evaluate(() =>
        Array.from(document.querySelectorAll("body *"))
          .filter((node) => !node.matches(".skip"))
          .filter((node) => ["fixed", "sticky"].includes(getComputedStyle(node).position))
          .filter((node) => node.getBoundingClientRect().height > 0)
          .map((node) => node.className),
      );
      expect(pinned).toEqual([]);
    });
  });

  test.describe(`${home} index and coverage`, () => {
    test("the filter shows one domain and says how many", async ({ page }) => {
      await page.goto(home);
      const rows = page.locator("[data-domains]");
      const all = await rows.count();
      await page.locator('[data-shelf="cloud"]').click();
      await expect(page.locator('[data-shelf="cloud"]')).toHaveAttribute("aria-pressed", "true");
      const shown = await rows.filter({ visible: true }).count();
      expect(shown).toBeGreaterThan(0);
      expect(shown).toBeLessThan(all);
      await expect(page.locator("[data-count]")).toContainText(String(shown));
      await page.locator('[data-shelf="all"]').click();
      await expect(rows.filter({ visible: true })).toHaveCount(all);
    });

    test("a coverage cell opens its rule and its evidence link", async ({ page }) => {
      await page.goto(home);
      const cell = page.locator("[data-cell]").first();
      const key = await cell.getAttribute("data-cell");
      await cell.click();
      const panel = page.locator(`[data-for="${key}"]`);
      await expect(panel).toBeVisible();
      await expect(panel.locator('a[href^="https://github.com/RedaKarrach/"]')).toHaveCount(1);
    });
  });

  test.describe(`${home} terminal`, () => {
    test("opens from the footer and from Ctrl+K, answers, and closes", async ({ page }) => {
      await page.goto(home);
      await expect(page.locator("#terminal")).toHaveCount(0);
      await page.locator("[data-terminal]").click();
      const terminal = page.locator("#terminal");
      await expect(terminal).toBeVisible();
      await page.keyboard.type("help");
      await page.keyboard.press("Enter");
      await expect(terminal.locator(".term-log")).toContainText("whoami");
      await page.keyboard.press("Escape");
      await expect(terminal).toBeHidden();
      await page.keyboard.press("Control+k");
      await expect(terminal).toBeVisible();
    });
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  LANGS.forEach((lang) => {
    test(`${addressOf(lang, "/")} is complete`, async ({ page }) => {
      await page.goto(addressOf(lang, "/"));
      await expect(page.locator(".steps > li")).toHaveCount(STEPS);
      await expect(page.locator(".steps > li").last()).toBeVisible();
      await expect(page.locator("[data-domains]").first()).toBeVisible();
      await expect(page.locator(".covlist")).toBeVisible();
      await expect(page.locator("[data-terminal]")).toBeHidden();
      await expect(page.locator("[data-shelf]").first()).toBeHidden();
    });
  });

  test("a recording keeps the browser's own controls", async ({ page }) => {
    await page.goto("/work/mcpot/");
    await expect(page.locator("video").first()).toHaveAttribute("controls", "");
  });
});
