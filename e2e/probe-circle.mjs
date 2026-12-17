import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
// scroll so the region of interest is in the viewport, then clip-capture
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(800);
await page.screenshot({ path: "e2e/screenshots/probe-region.png", clip: { x: 0, y: 0, width: 400, height: 500 } });
// also full viewport at that scroll
await page.screenshot({ path: "e2e/screenshots/probe-viewport.png" });
await browser.close();
console.log("done");
