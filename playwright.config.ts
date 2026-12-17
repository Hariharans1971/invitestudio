import { defineConfig, devices } from "@playwright/test";

/**
 * InviteStudio browser tests.
 * Servers must be running (API :8000 mock provider, web :3000, design-system :3001).
 * Run: pnpm exec playwright test            (compares visual snapshots)
 *      pnpm exec playwright test --update-snapshots   (re-baseline after intended changes)
 */
export default defineConfig({
  testDir: "./e2e/specs",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 90_000,
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.02 },
    timeout: 10_000,
  },
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  snapshotPathTemplate: "{snapshotDir}/{projectName}/{testFileName}/{arg}{ext}",
  use: {
    // E2E_BASE_URL lets the same specs run against a deployed environment,
    // e.g. E2E_BASE_URL=https://invitestudio-web.vercel.app
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1280, height: 900 } },
      testMatch: /.*\.spec\.ts/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
      testMatch: /(landing|visual)\.spec\.ts/,
    },
  ],
});
