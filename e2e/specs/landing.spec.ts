import { expect, test } from "@playwright/test";

/**
 * Landing page: real browser rendering, animation behaviour, reduced motion.
 * (A 200 OK is not proof — these assert computed styles and live animation.)
 */

test.describe("landing", () => {
  test("renders Forest Emerald & Alabaster layout with scroll-open doors & animations (desktop)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "desktop-only assertions");
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Architectural scroll entrance doors start visible at top; scrolling opens them cleanly
    const scrollDoors = page.locator('[aria-label="Architectural scroll entrance doors"]');
    await expect(scrollDoors).toBeVisible();

    // Token background + font stack applied (Tailwind pipeline live)
    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).toBe("rgb(247, 246, 242)");
    const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(bodyFont).toMatch(/Inter/i);

    // Hero display font (Plus Jakarta Sans via next/font variable)
    const h1Font = await page.locator("h1").first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(h1Font).toMatch(/Plus Jakarta Sans/i);

    // Primary CTA Botanical Forest Emerald ("Design free" opens the public studio without login)
    const cta = page.getByRole("banner").getByRole("link", { name: "Design free" });
    await expect(cta).toHaveCSS("background-color", "rgb(15, 81, 50)");

    // Nav links are not default-blue underlined anchors
    const navLink = page.locator("header nav a").first();
    await expect(navLink).toHaveCSS("text-decoration-line", "none");

    // Scroll down parts the architectural doors and condenses the header
    const headerBefore = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
    await page.mouse.wheel(0, 620);
    await page.waitForTimeout(550);
    await expect(scrollDoors).toBeHidden({ timeout: 5_000 });
    const headerAfter = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
    expect(headerAfter).toBeLessThan(headerBefore);

    // Envelope/3D hero visible after opening doors
    const heroBox = await page.locator(".envelope, canvas").first().boundingBox();
    expect(heroBox).not.toBeNull();
    expect(heroBox!.width).toBeGreaterThanOrEqual(200);

    // No horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Lazy 3D scene loads on capable desktop (WebGL present in headless chromium)
    await expect(page.locator("canvas").first()).toBeVisible({ timeout: 20_000 });

    // Scroll-driven studio doors section activates on scroll
    await page.evaluate(async () => {
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await delay(50);
      }
    });
    await page.waitForTimeout(600);
    const scrollCinema = page.locator('section[aria-label="Scroll doors — How InviteStudio works"]');
    await expect(scrollCinema).toBeVisible();
    const storyStats = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".story-paper"));
      return {
        count: cards.length,
        min: cards.length ? Math.min(...cards.map((b) => parseFloat(getComputedStyle(b).opacity))) : -1,
      };
    });
    expect(storyStats.count).toBeGreaterThan(0);
    expect(storyStats.min).toBe(1);

    // Template showcase rendered with direct studio links
    await expect(page.locator('section[aria-label="Template showcase"] a[href^="/studio?template="]')).toHaveCount(5);
  });

  test("reduced motion: content visible without scrolling, no animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const storyStats = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".story-paper"));
      return {
        count: cards.length,
        min: cards.length ? Math.min(...cards.map((b) => parseFloat(getComputedStyle(b).opacity))) : -1,
      };
    });
    expect(storyStats.count).toBeGreaterThan(0);
    expect(storyStats.min).toBe(1);
    const revealOpacity = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll(".reveal"));
      return els.length === 0 ? 1 : Math.min(...els.map((el) => parseFloat(getComputedStyle(el).opacity)));
    });
    expect(revealOpacity).toBe(1);
  });

  test("landing has no horizontal overflow and shows hero (mobile-safe)", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator("h1").first()).toBeVisible();
  });
});
