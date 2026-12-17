import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
const info = await page.evaluate(() => {
  const html = document.documentElement;
  const cs = getComputedStyle(html);
  const h1 = document.querySelector("h1");
  const h1cs = h1 ? getComputedStyle(h1) : null;
  // find any stylesheet rule mentioning font-display class
  let ruleFound = null;
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of rules) {
      if (rule.selectorText === ".font-display") {
        ruleFound = rule.cssText.slice(0, 200);
      }
    }
  }
  return {
    frauncesVar: cs.getPropertyValue("--fraunces").slice(0, 80),
    interVar: cs.getPropertyValue("--inter").slice(0, 80),
    fontDisplayVar: cs.getPropertyValue("--font-display").slice(0, 120),
    htmlClass: html.className.slice(0, 120),
    h1Class: h1?.className.slice(0, 120),
    h1FontFamily: h1cs?.fontFamily.slice(0, 100),
    ruleFound,
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
