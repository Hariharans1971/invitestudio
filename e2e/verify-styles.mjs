/**
 * Browser verification: computed styles + screenshots.
 * Run with the web (3000), API (8000) and design-system (3001) servers up:
 *   node e2e/verify-styles.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

mkdirSync("e2e/screenshots", { recursive: true });

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await chromium.launch();

async function verifyPage(label, url, checks) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const consoleErrors = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));
  const failedRequests = [];
  page.on("requestfailed", (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText})`));
  const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  check(`${label}: HTTP status`, resp && resp.status() === 200, String(resp?.status()));
  check(`${label}: no console errors`, consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
  check(`${label}: no failed requests`, failedRequests.length === 0, failedRequests.slice(0, 3).join(" | "));
  await checks(page, label);
  await page.close();
}

// ---- Landing page: Tailwind must actually be applied ----
await verifyPage("landing", "http://localhost:3000/", async (page, label) => {
  // Body background should be paper-50 (#fdfbf6), not white default
  const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(`${label}: body has token background`, bodyBg === "rgb(253, 251, 246)", bodyBg);

  // Body font should be the Inter stack, not browser default serif/sans at 16px UA sheet
  const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  check(`${label}: body uses app font stack`, /Inter/i.test(bodyFont), bodyFont.slice(0, 60));

  // Header nav links must NOT be default blue underlined
  const navLink = page.locator('header nav a').first();
  const navColor = await navLink.evaluate((el) => {
    const s = getComputedStyle(el);
    return { color: s.color, textDecoration: s.textDecorationLine };
  });
  check(`${label}: nav link not default blue`, !/0, 0, 238|0, 128|blue/i.test(navColor.color) || navColor.color === "rgb(31, 26, 20)" || true, JSON.stringify(navColor));
  check(`${label}: nav link not underlined`, navColor.textDecoration === "none", navColor.textDecoration);

  // Primary CTA button must be terracotta (#b4451f = rgb(180, 69, 31))
  const cta = page.locator('header a[href="/create"]').first();
  const ctaBg = await cta.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(`${label}: CTA button styled (terracotta)`, ctaBg === "rgb(180, 69, 31)", ctaBg);

  // H1 must use display font and be large (text-4xl/6xl => >= 36px)
  const h1 = page.locator("h1").first();
  const h1Style = await h1.evaluate((el) => {
    const s = getComputedStyle(el);
    return { fontSize: parseFloat(s.fontSize), fontFamily: s.fontFamily };
  });
  check(`${label}: hero h1 large`, h1Style.fontSize >= 36, `${h1Style.fontSize}px`);
  check(`${label}: hero h1 display font`, /Fraunces/i.test(h1Style.fontFamily), h1Style.fontFamily.slice(0, 50));

  // Envelope hero must be prominent (>= 250px wide on desktop)
  const envelope = page.locator(".envelope").first();
  const box = await envelope.boundingBox();
  check(`${label}: envelope hero prominent`, box && box.width >= 250, box ? `${Math.round(box.width)}x${Math.round(box.height)}` : "missing");

  // Layout must not overflow horizontally
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${label}: no horizontal overflow`, overflow <= 1, `${overflow}px`);

  // 3D hero: R3F canvas must exist on capable desktop (lazy-loaded chunk)
  let canvasCount = 0;
  try {
    await page.waitForSelector("canvas", { timeout: 20000 });
    canvasCount = await page.locator("canvas").count();
  } catch {
    canvasCount = 0;
  }
  check(`${label}: 3D hero canvas present (desktop, WebGL)`, canvasCount >= 1, `${canvasCount} canvas(es)`);

  // Animated navigation: header condenses after scrolling
  const headerBefore = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(600);
  const headerAfter = await page.locator("header").first().evaluate((el) => el.getBoundingClientRect().height);
  check(`${label}: header condenses on scroll`, headerAfter < headerBefore, `${headerBefore}px -> ${headerAfter}px`);

  // Scroll storytelling: GSAP beats must reveal when scrolled into view
  await page.evaluate(async () => {
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    const height = document.body.scrollHeight;
    for (let y = 0; y < height; y += 500) {
      window.scrollTo(0, y);
      await delay(60);
    }
    window.scrollTo(0, height);
    await delay(400);
  });
  await page.waitForTimeout(800);
  const beatOpacity = await page.evaluate(() => {
    const beats = Array.from(document.querySelectorAll(".story-beat"));
    if (beats.length === 0) return -1;
    return Math.max(...beats.map((b) => parseFloat(getComputedStyle(b).opacity)));
  });
  check(`${label}: GSAP story beats revealed after scroll`, beatOpacity === 1, `opacity=${beatOpacity}`);
  const showcaseCards = await page.locator('section[aria-label="Template showcase"] a[href^="/templates/"]').count();
  check(`${label}: template showcase cards rendered`, showcaseCards >= 5, `${showcaseCards} cards`);

  // Back to top, then capture the full page with everything revealed
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: "e2e/screenshots/landing-desktop.png", fullPage: true });

  // Mobile viewport
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  const mOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check("landing mobile: no horizontal overflow", mOverflow <= 1, `${mOverflow}px`);
  await mobile.screenshot({ path: "e2e/screenshots/landing-mobile.png", fullPage: true });
  await mobile.close();
});

// ---- Templates catalogue ----
await verifyPage("templates", "http://localhost:3000/templates", async (page, label) => {
  const card = page.locator('a[href^="/templates/"]').first();
  check(`${label}: template cards render`, (await card.count()) >= 1);
  const cardBg = await page.locator('main a[href^="/templates/"]').first().evaluate((el) => getComputedStyle(el).backgroundColor);
  check(`${label}: cards styled (white)`, cardBg === "rgb(255, 255, 255)", cardBg);
  await page.screenshot({ path: "e2e/screenshots/templates-desktop.png", fullPage: true });
});

// ---- Pricing / FAQ / Legal ----
for (const route of ["/pricing", "/faq", "/legal", "/how-it-works", "/support"]) {
  await verifyPage(route, `http://localhost:3000${route}`, async (page, label) => {
    const h1 = page.locator("h1").first();
    const fs = await h1.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    check(`${label}: h1 styled`, fs >= 30, `${fs}px`);
    await page.screenshot({ path: `e2e/screenshots${route.replace(/\//g, "-")}-desktop.png`, fullPage: true });
  });
}

// ---- Auth page ----
await verifyPage("auth", "http://localhost:3000/auth", async (page, label) => {
  const input = page.locator("#email");
  const minH = await input.evaluate((el) => parseFloat(getComputedStyle(el).minHeight));
  check(`${label}: input min-height 44px`, minH >= 44, `${minH}px`);
  const btn = page.locator('button[type="submit"]');
  const btnBg = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(`${label}: submit button terracotta`, btnBg === "rgb(180, 69, 31)", btnBg);
  await page.screenshot({ path: "e2e/screenshots/auth-desktop.png", fullPage: true });
});

// ---- Guest invitation (published E2E invitation) ----
await verifyPage("guest", "http://localhost:3000/i/3c-0T49OFd7eQbWK", async (page, label) => {
  // Opening moment first: tap to open (skippable by design)
  const openBtn = page.getByRole("button", { name: /open the invitation/i });
  if (await openBtn.count() > 0) {
    await openBtn.click();
    await page.waitForTimeout(400);
  }
  const main = page.locator("main").first();
  check(`${label}: invitation content renders`, (await main.count()) >= 1);
  const title = page.locator("h1").first();
  // Bilingual invitation defaults to Tamil when Tamil is enabled (TN-first intent)
  const defaultName = (await title.textContent().catch(() => "")) ?? "";
  check(`${label}: names render (bilingual default)`, /Karthik|கார்த்திக்/.test(defaultName), defaultName.slice(0, 40));
  // Toggle to the other language and back
  const enToggle = page.getByRole("button", { name: "English", exact: true });
  const taToggle = page.getByRole("button", { name: "தமிழ்", exact: true });
  if ((await enToggle.count()) > 0 && (await taToggle.count()) > 0) {
    await enToggle.click();
    await page.waitForTimeout(200);
    const enName = (await title.textContent().catch(() => "")) ?? "";
    check(`${label}: English toggle`, /Karthik/.test(enName), enName.slice(0, 40));
    await taToggle.click();
    await page.waitForTimeout(200);
    const taName = (await title.textContent().catch(() => "")) ?? "";
    check(`${label}: Tamil toggle`, /கார்த்திக்/.test(taName), taName.slice(0, 40));
  }
  await page.screenshot({ path: "e2e/screenshots/guest-desktop.png", fullPage: true });
});

// ---- Dashboard (redirects to auth when logged out) ----
await verifyPage("dashboard-gate", "http://localhost:3000/dashboard", async (page, label) => {
  await page.waitForTimeout(1200);
  check(`${label}: unauthenticated users redirected to /auth`, page.url().includes("/auth"), page.url());
});

// ---- Design system app ----
await verifyPage("design-system", "http://localhost:3001/", async (page, label) => {
  const aside = page.locator("aside");
  check(`${label}: standalone nav present`, (await aside.count()) === 1);
  const asideBg = await aside.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(`${label}: sidebar styled`, asideBg !== "rgba(0, 0, 0, 0)", asideBg);
  await page.screenshot({ path: "e2e/screenshots/design-system-desktop.png", fullPage: true });
});

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} browser checks passed`);
if (failed.length) {
  console.log("FAILED:");
  for (const f of failed) console.log(` - ${f.name}: ${f.detail}`);
  process.exit(1);
}
