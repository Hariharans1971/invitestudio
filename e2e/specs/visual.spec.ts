import { test, expect } from "@playwright/test";
import { apiSetup } from "../helpers";

/**
 * Visual regression baselines.
 *
 * Determinism: these run with reducedMotion emulation so the lazy 3D hero is
 * replaced by the static CSS envelope (capability gate) and RAF-driven canvas
 * motion cannot destabilise pixels. The 3D scene's liveness is verified in
 * landing.spec.ts instead.
 *
 * Re-baseline intentionally with:
 *   pnpm exec playwright test --update-snapshots
 * and record the visual reason in the commit message.
 */

test.use({ reducedMotion: "reduce" });

let setup: Awaited<ReturnType<typeof apiSetup>>;

test.beforeAll(async () => {
  setup = await apiSetup(`visual-${Date.now()}@example.com`);
});

test("landing hero (desktop)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop clip");
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page).toHaveScreenshot("landing-hero-desktop.png", {
    clip: { x: 0, y: 0, width: 1280, height: 760 },
    animations: "disabled",
  });
});

test("landing hero (mobile)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile clip");
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page).toHaveScreenshot("landing-hero-mobile.png", {
    clip: { x: 0, y: 0, width: 393, height: 700 },
    animations: "disabled",
  });
});

test("guest invitation (desktop)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop baseline");
  await page.goto(`/i/${setup.slug}`);
  // Under reduced motion, the invitation opens automatically (no envelope button).
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
  await expect(page).toHaveScreenshot("guest-invitation-desktop.png", {
    fullPage: true,
    animations: "disabled",
  });
});

test("templates catalogue (desktop)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop baseline");
  await page.goto("/templates");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('a[href^="/templates/"]').first()).toBeVisible();
  await expect(page).toHaveScreenshot("templates-desktop.png", {
    clip: { x: 0, y: 0, width: 1280, height: 900 },
    animations: "disabled",
  });
});
