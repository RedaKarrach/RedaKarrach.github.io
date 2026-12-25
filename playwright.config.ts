import { defineConfig, devices } from "@playwright/test";

/**
 * The tests run against the built site in dist/, served the way GitHub Pages
 * serves it. Build first: `npm run build && npm test`.
 * FIREFOX_PATH points at a firefox binary when the default one cannot start.
 */
const PORT = 4321;
const firefoxPath = process.env.FIREFOX_PATH;
const inCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: inCi,
  retries: 1,
  reporter: inCi ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: "node scripts/serve.mjs",
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !inCi,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        ...(firefoxPath ? { launchOptions: { executablePath: firefoxPath } } : {}),
      },
    },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
