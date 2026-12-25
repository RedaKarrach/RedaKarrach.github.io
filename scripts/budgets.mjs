/**
 * Measures the built site against the release budgets in
 * src/content/budgets.json and writes the result to src/content/scores.json,
 * which the "How this site is built" page prints. Exits with an error when a
 * budget is exceeded.
 *
 * Lighthouse runs in mobile emulation, three times per page, and the median
 * is kept. Playwright starts the browser and Lighthouse joins it. The idle
 * share and the page lengths are measured afterwards in a fresh browser, so
 * nothing Lighthouse left running is counted. Run with `npm run budgets` after a build.
 * BUDGET_CHANNEL picks an installed browser (for example msedge) in place of
 * Playwright's Chromium, and BUDGET_HEADED=1 shows its window.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { startServer } from "./serve.mjs";

const root = process.cwd();
const PORT = 4399;
const DEBUG_PORT = 9344;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const RUNS = 3;
const ATTEMPTS = 4;
const PAGES = ["/", "/en/", "/work/skyloop/", "/en/work/skyloop/"];
const HOMES = ["/", "/en/"];
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const IDLE_SETTLE_MS = 4000;
const IDLE_WINDOW_MS = 5000;
const KB = 1024;
// Without a graphics card to talk to (a CI runner, a locked screen) the browser must paint in
// software, and a covered window must keep painting, or Lighthouse sees no first paint.
const KEEP_PAINTING = [
  "--disable-gpu",
  "--disable-backgrounding-occluded-windows",
  "--disable-renderer-backgrounding",
  "--disable-background-timer-throttling",
  "--disable-features=CalculateNativeWinOcclusion",
];
const DIGITS = { lcp: 2, cls: 3, script: 1, idle: 1, screensDesktop: 2, screensPhone: 2 };

const budgets = JSON.parse(await readFile(path.join(root, "src/content/budgets.json"), "utf8"));
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const channel = process.env.BUDGET_CHANNEL;

async function lighthouseRun(page, attempt = 1) {
  const { lhr } = await lighthouse(`${ORIGIN}${page}`, {
    port: DEBUG_PORT,
    output: "json",
    logLevel: "error",
  });
  // A run where the browser painted nothing measured nothing: it is run again, not counted.
  if (lhr.runtimeError && attempt < ATTEMPTS) return lighthouseRun(page, attempt + 1);
  if (lhr.runtimeError) throw new Error(`Lighthouse on ${page}: ${lhr.runtimeError.message}`);
  const scripts = lhr.audits["network-requests"].details.items.filter(
    (request) => request.resourceType === "Script",
  );
  return {
    version: lhr.lighthouseVersion,
    values: {
      performance: lhr.categories.performance.score * 100,
      accessibility: lhr.categories.accessibility.score * 100,
      bestPractices: lhr.categories["best-practices"].score * 100,
      seo: lhr.categories.seo.score * 100,
      lcp: lhr.audits["largest-contentful-paint"].numericValue / 1000,
      cls: lhr.audits["cumulative-layout-shift"].numericValue,
      tbt: lhr.audits["total-blocking-time"].numericValue,
      script: scripts.reduce((sum, request) => sum + request.transferSize, 0) / KB,
      transfer: lhr.audits["total-byte-weight"].numericValue / KB,
    },
  };
}

/** Share of a five-second window the main thread spends working, on a loaded page left alone. */
async function idleShare(browser, page) {
  const context = await browser.newContext({ viewport: PHONE, isMobile: true, hasTouch: true });
  const tab = await context.newPage();
  const session = await context.newCDPSession(tab);
  await session.send("Performance.enable");
  const busy = async () => {
    const { metrics } = await session.send("Performance.getMetrics");
    return metrics.find((metric) => metric.name === "TaskDuration").value;
  };
  await tab.goto(`${ORIGIN}${page}`, { waitUntil: "load" });
  await tab.waitForTimeout(IDLE_SETTLE_MS);
  const before = await busy();
  await tab.waitForTimeout(IDLE_WINDOW_MS);
  const share = (((await busy()) - before) / (IDLE_WINDOW_MS / 1000)) * 100;
  await context.close();
  return share;
}

async function screens(browser, page, viewport) {
  const context = await browser.newContext({ viewport });
  const tab = await context.newPage();
  await tab.goto(`${ORIGIN}${page}`, { waitUntil: "load" });
  await tab.evaluate(() => document.fonts.ready);
  // A section laid out on demand holds an estimated height until it is seen, so the page is walked once.
  const height = await tab.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }
    return document.documentElement.scrollHeight;
  });
  await context.close();
  return height / viewport.height;
}

const launch = (args) =>
  chromium.launch({ ...(channel ? { channel } : {}), headless: !process.env.BUDGET_HEADED, args });

const server = await startServer(path.join(root, "dist"), PORT);
const perPage = {};
let version = "";
const audited = await launch([`--remote-debugging-port=${DEBUG_PORT}`, ...KEEP_PAINTING]);
try {
  for (const page of PAGES) {
    const runs = [];
    for (let run = 0; run < RUNS; run += 1) runs.push(await lighthouseRun(page));
    version = runs[0].version;
    perPage[page] = Object.fromEntries(
      Object.keys(runs[0].values).map((key) => [key, median(runs.map((run) => run.values[key]))]),
    );
    console.log(`budgets: ${page} ${JSON.stringify(perPage[page])}`);
  }
} finally {
  await audited.close();
}

const browser = await launch([]);
try {
  for (const page of PAGES) perPage[page].idle = await idleShare(browser, page);
  for (const page of HOMES) {
    perPage[page].screensDesktop = await screens(browser, page, DESKTOP);
    perPage[page].screensPhone = await screens(browser, page, PHONE);
  }
} finally {
  await browser.close();
  server.close();
}

const worst = {};
const failures = [];
for (const budget of budgets) {
  const values = Object.values(perPage)
    .map((page) => page[budget.id])
    .filter((value) => value !== undefined);
  const extreme = budget.keep === "min" ? Math.min(...values) : Math.max(...values);
  const value = Number(extreme.toFixed(DIGITS[budget.id] ?? 0));
  const ok = budget.keep === "min" ? value >= budget.limit : value <= budget.limit;
  worst[budget.id] = value;
  console.log(
    `budgets: ${ok ? "ok  " : "FAIL"} ${budget.id} ${value} (${budget.keep} ${budget.limit})`,
  );
  if (!ok) failures.push(budget.id);
}

const scores = {
  measuredOn: new Date().toISOString().slice(0, 10),
  tool: `Lighthouse ${version}`,
  runs: RUNS,
  pages: PAGES,
  worst,
};
await writeFile(path.join(root, "src/content/scores.json"), `${JSON.stringify(scores, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`budgets: exceeded: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("budgets: all budgets met, src/content/scores.json written");
