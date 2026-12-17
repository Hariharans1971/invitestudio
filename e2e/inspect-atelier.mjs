import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const dir = "artifacts/atelier";
await fs.mkdir(dir, { recursive: true });
const browser = await chromium.launch();
const evidence = [];
for (const [name, viewport] of [["desktop", { width: 1440, height: 1000 }], ["mobile", { width: 393, height: 851 }]]) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("http://localhost:3000/");
  await page.waitForLoadState("networkidle");
  const enterBtn = page.getByRole("button", { name: /Open the doors/i });
  if (await enterBtn.isVisible()) {
    await enterBtn.click();
    await page.waitForTimeout(3000);
  }
  await page.screenshot({ path: `${dir}/${name}-hero.png` });
  await page.getByRole("button", { name: "Break the seal · Open invitation" }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${dir}/${name}-open.png` });
  await page.getByLabel("Names on the invitation").fill("Meena & Arjun");
  await page.getByLabel("People attending the muhurtham").fill("6");
  await page.screenshot({ path: `${dir}/${name}-full.png`, fullPage: true });
  evidence.push({ name, errors, ...(await page.evaluate(() => ({
    background: getComputedStyle(document.body).backgroundColor,
    headingFont: getComputedStyle(document.querySelector("h1")).fontFamily,
    overflow: document.documentElement.scrollWidth - innerWidth,
    demoNames: document.querySelector(".demo-names").textContent,
    headcount: document.querySelector("output").textContent,
    canvas: Boolean(document.querySelector("canvas"))
  }))) });
  await page.close();
}
const fallback = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await fallback.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    return /webgl/.test(type) ? null : original.call(this, type, ...args);
  };
});
await fallback.goto("http://localhost:3000/");
await fallback.waitForLoadState("networkidle");
const fallbackEnter = fallback.getByRole("button", { name: /Open the doors/i });
if (await fallbackEnter.isVisible()) {
  await fallbackEnter.click();
  await fallback.waitForTimeout(3000);
}
await fallback.getByRole("button", { name: /Open invitation envelope/ }).focus();
await fallback.keyboard.press("Enter");
await fallback.waitForTimeout(1000);
await fallback.screenshot({ path: `${dir}/webgl-fallback.png` });
evidence.push({ fallbackOpen: await fallback.locator(".paper-envelope").getAttribute("aria-pressed"), canvasCount: await fallback.locator("canvas").count() });
const ds = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await ds.goto("http://localhost:3001/atelier");
await ds.screenshot({ path: `${dir}/design-system.png`, fullPage: true });
const navigation = await browser.newPage();
await navigation.goto("http://localhost:3000/");
await navigation.waitForLoadState("networkidle");
const links = await navigation.locator('a[href^="/"]').evaluateAll(nodes => [...new Set(nodes.map(n => n.getAttribute("href")))]);
const routes = [];
for (const path of links) {
  const response = await navigation.request.get(`http://localhost:3000${path}`);
  routes.push({ path, status: response.status() });
}
for (const path of ["/templates", "/templates/wedding-01", "/admin"]) {
  await navigation.goto(`http://localhost:3000${path}`);
  await navigation.waitForLoadState("networkidle");
  await navigation.screenshot({ path: `${dir}/${path.replaceAll("/", "-").slice(1)}.png`, fullPage: true });
}
evidence.push({ navigation: routes });
await fs.writeFile(`${dir}/inspection.json`, JSON.stringify(evidence, null, 2));
console.log(JSON.stringify(evidence, null, 2));
await browser.close();
