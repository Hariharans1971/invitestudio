import { expect, test } from "@playwright/test";

test("browse featured designs with a keyboard and filter by occasion",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await expect(page.getByRole("link",{name:"Sign in",exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await page.getByRole("button",{name:"Next invitation"}).press("Enter");
  await expect(page.getByRole("link",{name:"Personalise Blush botanicals"})).toBeVisible();
  await page.getByRole("button",{name:"Previous invitation"}).click();
  await page.getByRole("link",{name:"Explore templates"}).click();
  await page.getByRole("button",{name:"Baby shower",exact:true}).click();
  await expect(page.locator("#templates article")).toHaveCount(1);
  await expect(page.locator("#templates article a")).toHaveAttribute("href","/studio?template=baby-shower-01");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
});

test("saved template, personal wording, bilingual review and print",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/showcase?occasion=wedding");
  await page.getByRole("button",{name:"Save Palace vows"}).click();
  await page.reload();
  await page.getByRole("button",{name:"Saved (1)"}).click();
  await expect(page.locator("#templates article")).toHaveCount(1);
  await page.getByRole("button",{name:"Try your wording"}).click();
  await page.getByPlaceholder("Your names or event title").fill("Rani & Ravi");
  await page.locator("#templates article canvas[aria-label*='Rani']").click();
  await expect(page.getByLabel("Card headline — English",{exact:true})).toHaveValue("Rani & Ravi");
  await page.getByLabel("Card language").selectOption("en,ta");
  await page.getByLabel("Card headline — தமிழ்",{exact:true}).fill("ராணி & ரவி");
  await page.getByLabel("Preview & export").selectOption("ta");
  await expect(page.locator(".press-stage canvas")).toHaveAttribute("aria-label",/ராணி/);
  await page.evaluate(()=>{window.print=()=>document.body.dataset.pages=String(document.querySelectorAll("#press-print canvas").length)});
  await page.locator("summary").filter({hasText:"Download"}).click();
  await page.getByRole("button",{name:"Print all (2 pages)"}).click();
  await expect(page.locator("body")).toHaveAttribute("data-pages","2");
  await page.locator("summary").filter({hasText:"Download"}).click();
  const downloading=page.waitForEvent("download");
  await page.getByRole("button",{name:"All cards in one image"}).click();
  const {readFile}=await import("node:fs/promises");
  const image=await readFile(await (await downloading).path());
  expect(image.readUInt32BE(16)).toBe(1080);
  expect(image.readUInt32BE(20)).toBe(2700);
  await page.getByRole("button",{name:"Review & share"}).click();
  await expect(page.locator(".maker-message")).toContainText("ராணி & ரவி");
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
  await page.locator("summary").filter({hasText:"Download"}).click();
  await page.getByRole("button",{name:"Download PNG"}).click();
  expect((await file).suggestedFilename()).toBe("invitation-1.png");
});

test("event tour updates per-event orders and lets guests select dates",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/planning");
  await page.getByRole("slider",{name:/Dinner/}).fill("4");
  await page.getByRole("button",{name:"Host totals"}).click();
  await expect(page.getByText("Dinner - 34 attending")).toBeVisible();
  await page.getByLabel("Dinner seats").fill("30");
  await expect(page.getByText("4 seats short")).toBeVisible();
  await page.getByRole("button",{name:"Guest schedule"}).click();
  await page.getByRole("checkbox",{name:/Dinner/}).uncheck();
  await expect(page.getByRole("button",{name:"Calendar (1)"})).toBeVisible();
});

test("birthday card uses one headline with a separate sharing title",async({page})=>{
  await page.goto("/studio?template=birthday-06");
  const headline=page.getByLabel("Card headline — English",{exact:true});
  await expect(headline).toHaveValue("");
  await headline.fill("Movie night");
  await page.getByText("Custom link title (optional)",{exact:true}).click();
  await expect(page.getByLabel("Link title",{exact:true})).toHaveValue("Movie night");
  await page.getByLabel("Link title",{exact:true}).fill("Link only");
  await headline.fill("Party time");
  await page.getByPlaceholder("Optional",{exact:true}).fill("8");
  await page.getByRole("button",{name:"Use age"}).click();
  const canvas=page.locator(".press-stage canvas");
  await expect(canvas).toHaveAttribute("aria-label",/Party time - Turning 8/);
  await expect(canvas).not.toHaveAttribute("aria-label",/Link only/);
  await page.getByRole("button",{name:"Keep it a surprise"}).click();
  await page.getByRole("button",{name:"Keep mine"}).click();
  await expect(canvas).toHaveAttribute("aria-label",/Turning 8/);
  await page.getByRole("button",{name:"Edit Event"}).click();
  await page.getByRole("textbox",{name:"Event",exact:true}).fill("PARTY TIME!");
  await page.getByRole("textbox",{name:"Event",exact:true}).press("Enter");
  await expect(canvas).toHaveAttribute("aria-label",/^Party time - Turning 8/);
});

test("illustrated story scroll, replay and blank editor",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/story");
  await page.getByRole("button",{name:"Preview Cherry satin"}).click();
  const dialog=page.getByRole("dialog");
  const slider=dialog.getByRole("slider");
  await expect(slider).toHaveValue("0");
  await dialog.locator(".film-scroll").evaluate(el=>{el.scrollTop=el.scrollHeight});
  await expect(dialog.getByRole("button",{name:"Replay"})).toBeVisible();
  await dialog.getByRole("button",{name:"Replay"}).click();
  await dialog.getByRole("button",{name:"Pause"}).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.locator('a[href="/studio?template=birthday-03"]').click();
  await page.locator("summary").filter({hasText:"Preview"}).click();
  await page.getByRole("button",{name:"3D story & video"}).click();
  await expect(page.getByText("Add a headline to export")).toBeVisible();
});

test("review points to missing fields and preserves the card",async({page})=>{
  await page.goto("/studio?template=birthday-03");
  await page.getByLabel("Card headline — English",{exact:true}).fill("Pool party");
  await page.getByRole("button",{name:"Review & share"}).click();
  await expect(page.locator(".maker-message")).toHaveText("Birthday invitation\nPool party");
  await expect(page.locator(".press-stage canvas")).not.toHaveAttribute("aria-label",/Choose date|Add venue/);
  await page.getByRole("button",{name:/Choose a date/}).click();
  await expect(page.locator('input[type="date"]').first()).toBeVisible();
  await page.getByRole("button",{name:"Design",exact:true}).click();
  const chips=await page.locator(".press-swatches button").evaluateAll(nodes=>nodes.map(x=>getComputedStyle(x).backgroundColor));
  expect(new Set(chips).size).toBe(8);
});

for (const view of ["card","video","palace","dusk","envelope"]) {
  test("published guest link - "+view+" first",async({page})=>{
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.route("**/api/guest/share-check",route=>route.fulfill({json:{invitation:{
      slug:"share-check",title:"Open house",passwordProtected:false,category:"housewarming",template:null,
      content:{schemaVersion:1,title:"Open house",category:"housewarming",names:{en:"Open house",ta:""},wishesEnabled:false,
        appearance:{templateId:"housewarming-01",paletteId:"default",typographyId:"default",animationId:"default"},
        languages:["en"],familyLines:[],photos:[],ceremonies:[],venues:[]}
    }}}));
    await page.goto("/i/share-check?view="+view);
    if(view==="envelope"){
      const letter=page.getByRole("dialog",{name:"Envelope preview"});
      await letter.getByRole("button",{name:"Break the seal"}).click();
      await expect(letter.locator("canvas")).toBeVisible();
      await letter.getByRole("button",{name:"See details & RSVP"}).click();
    }
    if(view==="palace"||view==="dusk"){
      await expect(page.locator(".gate-scene")).toHaveAttribute("data-night",String(view==="dusk"));
      await expect(page.locator(".gate-letter h1")).toHaveText("Open house");
      await page.getByRole("button",{name:"Open invitation"}).click();
      await expect(page.locator(".gate-scene")).toBeHidden();
    }
    if(view!=="video")await page.getByRole("button",{name:/Watch 3D video/}).click();
    const player=page.getByRole("dialog");
    await expect(player.getByRole("button",{name:"Pause"})).toBeVisible();
    await expect(player.getByRole("button",{name:"Share video link"})).toBeVisible();
    await player.getByRole("button",{name:"View card & RSVP"}).click();
    await expect(page.getByRole("link",{name:"RSVP",exact:true}).first()).toHaveAttribute("href","/i/share-check/rsvp");
  });
}

test("palace scroll opens and reverses before the fan appears",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/palace");
  const wing=page.locator(".gate-left");
  await expect(page.locator(".gate-content")).toHaveAttribute("inert","");
  const start=await wing.evaluate(node=>getComputedStyle(node).transform);
  await page.evaluate(()=>scrollTo({top:innerHeight*.22,behavior:"instant"}));
  await expect.poll(()=>wing.evaluate(node=>getComputedStyle(node).transform)).not.toBe(start);
  await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
  await expect.poll(()=>wing.evaluate(node=>getComputedStyle(node).transform)).toBe(start);
  await page.getByRole("button",{name:"Scroll to open"}).click();
  await expect(page.locator(".gate-scene")).toBeHidden();
  await expect(page.locator(".inv-print.front")).toBeInViewport();
});

test("matching bilingual wedding set crosses a year boundary and previews a palace",async({page})=>{
  await page.goto("/sets");
  const sets=page.locator("#sets");
  await sets.getByLabel("First day").fill("2028-12-31");
  await sets.getByLabel("Headline in English").fill("Sita & Arun");
  await sets.getByLabel("தமிழில் தலைப்பு").fill("சீதா & அருண்");
  await sets.getByRole("checkbox",{name:/Wedding feast/}).uncheck();
  await sets.getByRole("button",{name:"Customise 2 cards"}).click();
  await page.locator("summary").filter({hasText:"Download"}).click();
  await expect(page.getByRole("button",{name:"Print all (4 pages)"})).toBeVisible();
  await page.getByRole("button",{name:"Schedule",exact:true}).click();
  await expect(page.locator('#studio-controls input[type="date"]').nth(1)).toHaveValue("2029-01-01");
  await page.locator("summary").filter({hasText:"Preview"}).click();
  await page.getByRole("button",{name:"Palace reveal"}).click();
  const modal=page.getByRole("dialog");
  await expect(modal.locator(".gate-letter h1")).toHaveText("Sita & Arun");
  await modal.getByRole("button",{name:"Open invitation"}).click();
  await expect(modal.locator(".gate-scene")).toBeHidden();
  await expect(modal.locator("canvas").first()).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
});

test("reduced motion skips the doors and an offline pass only includes selected events",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/palace");
  await expect(page.locator(".gate-scene")).toBeHidden();
  await page.goto("/planning");
  await page.getByRole("button",{name:"Guest schedule"}).click();
  await page.getByRole("checkbox",{name:/Dinner/}).uncheck();
  await page.getByLabel("Calendar alert").selectOption("30");
  const file=page.waitForEvent("download");
  await page.getByRole("button",{name:"Calendar (1)"}).click();
  const {readFile}=await import("node:fs/promises");
  const data=await readFile(await (await file).path(),"utf8");
  expect(data).toContain("TRIGGER:-PT30M");
  expect(data).toContain("Dance party");
  expect(data).not.toContain("Dinner");
  const image=page.waitForEvent("download");
  await page.getByRole("button",{name:"Save phone pass"}).click();
  const png=await readFile(await (await image).path());
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.length).toBeGreaterThan(10000);
});

test("story styles change the rendered frame and video timing",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/story");
  await page.getByRole("button",{name:"Preview Temple bells"}).click();
  const dialog=page.getByRole("dialog");
  const style=dialog.getByLabel("Story animation");
  await expect(style).toHaveValue("palace");
  const frame=()=>dialog.locator("canvas").evaluate(c=>(c as HTMLCanvasElement).toDataURL().slice(-8000));
  const palace=await frame();
  await style.selectOption("foil");
  const foil=await frame();
  await style.selectOption("deck");
  expect(new Set([palace,foil,await frame()]).size).toBe(3);
  await dialog.getByLabel("Playback and export speed").selectOption("1.5");
  await expect(dialog.getByRole("button",{name:"Make video - 7s"})).toBeVisible();
});

test("compare two designs, reverse names and take the selected proof to the studio",async({page})=>{
  await page.goto("/showcase?occasion=wedding");
  await page.getByRole("button",{name:"Compare Palace vows",exact:true}).click();
  await page.getByRole("button",{name:"Compare Blush botanicals",exact:true}).click();
  await page.getByRole("button",{name:"Compare designs",exact:true}).click();
  const d=page.getByRole("dialog",{name:"Design comparison"});
  await d.getByLabel("English headline").fill("Meera & Ganesan");
  await d.getByRole("button",{name:"Swap names"}).click();
  await d.getByLabel("Event date").fill("2030-02-05");
  await d.getByLabel("Venue").fill("Lotus Hall");
  await expect(d.locator("canvas")).toHaveCount(2);
  await d.getByRole("button",{name:"Use design"}).nth(1).click();
  await expect(page.getByLabel("Card headline — English",{exact:true})).toHaveValue("Ganesan & Meera");
  await expect(page.locator(".press-stage canvas")).toHaveAttribute("aria-label",/Lotus Hall/);
});

test("unbox a sample, flip to event details and restart with another design",async({page})=>{
  await page.goto("/unbox");
  await page.getByRole("button",{name:"Teal paper"}).click();
  await expect(page.locator(".seal-stage")).toHaveAttribute("data-ink","teal");
  await page.getByRole("button",{name:"Break the seal"}).click();
  await page.getByRole("button",{name:"Flip card"}).click();
  await expect(page.locator(".sample-sides")).toHaveAttribute("data-back","true");
  await page.getByRole("button",{name:"Next design"}).click();
  await expect(page.getByRole("button",{name:"Open envelope"})).toBeVisible();
  await expect(page.getByRole("link",{name:"Use design"})).toHaveAttribute("href","/studio?template=wedding-09");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
});

test("paper ripple travels from live display to editor",async({page})=>{
  await page.goto("/story");
  const mode=page.getByRole("button",{name:"Paper ripple"});
  await mode.click();
  await expect(mode).toHaveAttribute("aria-pressed","true");
  await page.getByRole("link",{name:"Personalise",exact:true}).click();
  await page.locator("summary").filter({hasText:"Preview"}).click();
  await page.getByRole("button",{name:"3D story & video"}).click();
  await expect(page.getByLabel("Story animation")).toHaveValue("ripple");
});

test("night doors, daylight, gallery and a Tamil headline from home to the editor",async({page})=>{
  await page.goto("/");
  const scene=page.locator(".gate-scene");
  await expect(scene).toHaveAttribute("data-night","true");
  await page.getByRole("button",{name:"Switch to daylight"}).click();
  await expect(scene).toHaveAttribute("data-night","false");
  await page.getByRole("button",{name:"Scroll to open"}).click();
  await expect(scene).toBeHidden();
  await page.getByLabel("See your names on the cards").fill("மீரா & ஆரவ்");
  await expect(page.locator(".inv-print.front canvas")).toHaveAttribute("aria-label",/மீரா/);
  await page.getByRole("button",{name:"Pause gallery"}).click();
  await expect(page.getByRole("button",{name:"Play gallery"})).toBeVisible();
  await page.getByRole("button",{name:"Preview Birthday bear",exact:true}).first().click();
  const proof=page.getByRole("dialog");
  await expect(proof.getByLabel("தமிழில் தலைப்பு")).toHaveValue("மீரா & ஆரவ்");
  await proof.getByRole("button",{name:"Use design"}).click();
  await expect(page.getByLabel("Card headline — தமிழ்",{exact:true})).toHaveValue("மீரா & ஆரவ்");
  expect(page.url()).not.toContain(encodeURIComponent("மீரா"));
});
