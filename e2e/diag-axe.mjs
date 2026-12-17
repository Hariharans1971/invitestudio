import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();

async function audit(url) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  console.log(`\n=== ${url} ===`);
  for (const v of serious) {
    console.log(`- ${v.id} (${v.impact}) — ${v.help}`);
    for (const n of v.nodes.slice(0, 4)) {
      console.log(`    target: ${n.target.join(" ")} | ${JSON.stringify(n.any[0]?.data ?? n.all[0]?.data ?? {}).slice(0, 160)}`);
    }
  }
  if (serious.length === 0) console.log("  (none)");
}

await audit("http://localhost:3000/");
await audit("http://localhost:3000/templates");
await browser.close();
