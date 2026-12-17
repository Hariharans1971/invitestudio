import { expect, test } from "@playwright/test";

/**
 * Landing page: real browser rendering, animation behaviour, reduced motion.
 * (A 200 OK is not proof — these assert computed styles and live animation.)
 */

test.describe("landing", () => {
  test("renders styled Kolam & Ink layout with working animations (desktop)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "desktop-only assertions");
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Entrance doors stay sealed until visitor clicks the center seal
    const enterBtn = page.getByRole("button", { name: /Open the doors/i });
    await expect(enterBtn).toBeVisible();
    await page.waitForTimeout(1300);
    await expect(enterBtn).toBeVisible();
    await enterBtn.click();
    await expect(enterBtn).toBeHidden({ timeout: 5_000 });

    // Token background + font stack applied (Tailwind pipeline live)
    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).toBe("rgb(253, 251, 246)");
    const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(bodyFont).toMatch(/Inter/i);

    // Hero display font (Fraunces via next/font variable)
    const h1Font = await page.locator("h1").first().evaluate((el) => getComputedStyle(el).fontFamily);
    expect(h1Font).toMatch(/Fraunces/i);

    // Primary CTA terracotta ("Get started" directs unauthenticated visitors to sign-up)
    const cta = page.locator('header a[href^="/auth?mode=signup"]').first();
    await expect(cta).toHaveCSS("background-color", "rgb(180, 69, 31)");

    // Nav links are not default-blue underlined anchors
    const navLink = page.locator("header nav a").first();
    await expect(navLink).toHaveCSS("text-decoration-line", "none");

    // Envelope/3D hero present and prominent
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

    // Animated header condenses on scroll
    const headerBefore = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(500);
    const headerAfter = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
    expect(headerAfter).toBeLessThan(headerBefore);

    // GSAP ScrollTrigger storytelling reveals beats when scrolled
    await page.evaluate(async () => {
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await delay(50);
      }
    });
    await page.waitForTimeout(600);
    const beatStats = await page.evaluate(() => {
      const beats = Array.from(document.querySelectorAll(".story-beat"));
      return {
        count: beats.length,
        max: beats.length ? Math.max(...beats.map((b) => parseFloat(getComputedStyle(b).opacity))) : -1,
      };
    });
    expect(beatStats.count).toBeGreaterThan(0);
    expect(beatStats.max).toBe(1);

    // Template showcase rendered with curated showcase links
    await expect(page.locator('section[aria-label="Template showcase"] a[href^="/showcase?design="]')).toHaveCount(5);
  });

  test("reduced motion: content visible without scrolling, no animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const beatStats = await page.evaluate(() => {
      const beats = Array.from(document.querySelectorAll(".story-beat"));
      return {
        count: beats.length,
        min: beats.length ? Math.min(...beats.map((b) => parseFloat(getComputedStyle(b).opacity))) : -1,
      };
    });
    expect(beatStats.count).toBeGreaterThan(0);
    expect(beatStats.min).toBe(1);
    const revealOpacity = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll(".reveal"));
      return els.length === 0 ? 1 : Math.min(...els.map((el) => parseFloat(getComputedStyle(el).opacity)));
    });
    expect(revealOpacity).toBe(1);
  });

  test("landing has no horizontal overflow and shows hero (mobile-safe)", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const enterBtn = page.getByRole("button", { name: /Open the doors/i });
    if (await enterBtn.isVisible()) {
      await enterBtn.click();
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator("h1").first()).toBeVisible();
  });
});
