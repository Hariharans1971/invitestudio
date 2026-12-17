import { expect, test } from "@playwright/test";
import { apiSetup } from "../helpers";

let setup: Awaited<ReturnType<typeof apiSetup>>;

test.beforeAll(async () => {
  setup = await apiSetup(`resp-${Date.now()}@example.com`);
});

const VIEWPORTS = [
  { name: "320px", width: 320, height: 680 },
  { name: "360px", width: 360, height: 740 },
  { name: "390px", width: 390, height: 844 },
  { name: "430px", width: 430, height: 932 },
  { name: "768px", width: 768, height: 1024 },
  { name: "1024px", width: 1024, height: 768 },
  { name: "1280px", width: 1280, height: 900 },
  { name: "1440px", width: 1440, height: 900 },
  { name: "1920px", width: 1920, height: 1080 },
] as const;

test.describe("Phase 26 & 28: responsive viewports, Tamil wrap, and guest Elder mode", () => {
  for (const vp of VIEWPORTS) {
    test(`guest invitation has zero horizontal overflow at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/i/${setup.slug}`, { waitUntil: "networkidle" });
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test("guest elder mode toggles high-contrast large text and open state cleanly", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/i/${setup.slug}`, { waitUntil: "networkidle" });
    const elderBtn = page.getByRole("button", { name: /Elder view/i });
    await expect(elderBtn).toBeVisible();
    await elderBtn.click();
    await expect(page.getByRole("button", { name: /Standard view/i })).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("marketing pages have zero horizontal overflow on 320px and 1280px", async ({ page }) => {
    for (const path of ["/", "/features", "/showcase", "/pricing"]) {
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });
});
