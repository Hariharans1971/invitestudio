import { expect, test } from "@playwright/test";

test("scroll opens the original doors without an intro button",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const doors=page.locator('[aria-label="Architectural scroll entrance doors"]');
  await expect(doors).toBeVisible();
  await expect(doors.getByRole("button")).toHaveCount(0);
  await page.mouse.wheel(0,620);
  await expect(doors).toBeHidden();
  await expect(page.locator("#templates a[href^='/studio?template=']")).toHaveCount(6);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
});

test("reduced motion bypasses the entrance",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await expect(page.getByRole("link",{name:"Make a free card"})).toBeVisible();
  await expect(page.locator('[aria-label="Architectural scroll entrance doors"]')).toHaveCount(0);
});

test("edit directly without clearing a sample and download a free PNG",async({page})=>{
  await page.goto("/studio");
  await page.getByRole("button",{name:"Edit Headline"}).click();
  const headline=page.getByRole("textbox",{name:"Headline"});
  await expect(headline).toHaveValue("");
  await headline.fill("Studio test");
  await headline.press("Enter");
  await page.getByRole("button",{name:"Marigold",exact:true}).click();
  await expect(page.locator(".press-stage canvas")).toHaveAttribute("aria-label",/Studio test/);
  const file=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download PNG"}).click();
  expect((await file).suggestedFilename()).toBe("invitation-1.png");
});
