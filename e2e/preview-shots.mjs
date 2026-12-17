/**
 * Preview screenshot capture (manual verification aid, not part of CI gates).
 * Run with servers up: node e2e/preview-shots.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

mkdirSync("e2e/screenshots/preview", { recursive: true });
const WEB = "http://localhost:3000";
const API = "http://localhost:8000";

// --- API-side setup: authenticated host + one published + one unpublished invitation
const jar = [];
async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(jar.length ? { Cookie: jar.map((c) => `${c.name}=${c.value}`).join("; ") } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  for (const c of (res.headers).getSetCookie?.() ?? []) {
    const [pair] = c.split(";");
    const i = pair.indexOf("=");
    if (i > 0) jar.push({ name: pair.slice(0, i), value: pair.slice(i + 1) });
  }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}`);
  return res.json();
}

const email = `preview-${Date.now()}@example.com`;
await call("POST", "/api/auth/signup", { email, password: "e2e-passw0rd!", name: "Preview Host" });

const content = {
  schemaVersion: 1,
  title: "Karthik & Priya",
  category: "wedding",
  names: { en: "Karthik & Priya", ta: "கார்த்திக் & பிரியா" },
  familyLines: [{ en: "weds daughter of Lakshmi & Subramanian", ta: "" }],
  wishesEnabled: true,
  ceremonies: [
    { id: "c1", name: { en: "Muhurtham", ta: "முகூர்த்தம்" }, date: "2027-02-10", startTime: "06:30", endTime: "07:30", endsNextDay: false, venueId: "v1" },
    { id: "c2", name: { en: "Reception", ta: "" }, date: "2027-02-10", startTime: "19:00", endTime: "22:30", endsNextDay: false, venueId: "v1" },
  ],
  venues: [{ id: "v1", name: { en: "Sri Krishna Mandapam", ta: "" }, address: "1 Anna Salai, Chennai", mapLink: "https://maps.google.com/?q=annasalai" }],
  photos: [],
  appearance: { templateId: "wedding-01", paletteId: "default", typographyId: "default", animationId: "default" },
  languages: ["en", "ta"],
  passwordHash: null,
  rsvpDeadline: null,
};

async function newInvitation() {
  const created = await call("POST", "/api/invitations", { category: "wedding", template_id: "wedding-01" });
  const id = created.invitation.id;
  await call("PATCH", `/api/invitations/${id}`, { content });
  return id;
}

const publishedId = await newInvitation();
const order = await call("POST", "/api/commerce/orders", { invitation_id: publishedId });
await call("POST", "/api/commerce/mock-pay", { order_id: order.order.id, outcome: "success" });
await call("POST", "/api/commerce/verify", { order_id: order.order.id });
const published = await call("POST", `/api/invitations/${publishedId}/publish`, {});
const slug = published.invitation.slug;
const draftId = await newInvitation(); // unpublished → checkout preview

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
for (const c of jar) await ctx.addCookies([{ ...c, domain: "localhost", path: "/" }]);
const page = await ctx.newPage();

async function shot(name, url, opts = {}) {
  await page.goto(url, { waitUntil: "networkidle" });
  if (opts.scroll) {
    await page.evaluate(async () => {
      const d = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await d(40); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(700);
  }
  await page.screenshot({ path: `e2e/screenshots/preview/${name}.png`, fullPage: opts.full ?? false });
  console.log("shot:", name);
}

await shot("01-landing-desktop", `${WEB}/`, { scroll: true, full: true });
await shot("02-templates-desktop", `${WEB}/templates`);
await shot("03-editor-anonymous", `${WEB}/create?template=wedding-01`);
await shot("04-checkout-summary", `${WEB}/checkout/${draftId}`);
await shot("05-dashboard", `${WEB}/dashboard`);
await shot("06-dashboard-invitation", `${WEB}/dashboard/invitations/${publishedId}`);

// Guest surfaces (no cookies needed; use a clean context)
const guestCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const gpage = await guestCtx.newPage();
await gpage.goto(`${WEB}/i/${slug}`, { waitUntil: "networkidle" });
await gpage.getByRole("button", { name: /Open the invitation/i }).click();
await gpage.waitForTimeout(600);
await gpage.screenshot({ path: "e2e/screenshots/preview/07-guest-desktop.png", fullPage: true });
await gpage.goto(`${WEB}/i/${slug}/rsvp`, { waitUntil: "networkidle" });
await gpage.screenshot({ path: "e2e/screenshots/preview/08-rsvp-desktop.png", fullPage: true });
console.log("shot: 07-guest-desktop, 08-rsvp-desktop");

const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mpage = await mobCtx.newPage();
await mpage.goto(`${WEB}/`, { waitUntil: "networkidle" });
await mpage.waitForTimeout(800);
await mpage.screenshot({ path: "e2e/screenshots/preview/09-landing-mobile.png", fullPage: true });
await mpage.goto(`${WEB}/i/${slug}`, { waitUntil: "networkidle" });
await mpage.getByRole("button", { name: /Open the invitation/i }).click();
await mpage.waitForTimeout(600);
await mpage.screenshot({ path: "e2e/screenshots/preview/10-guest-mobile.png", fullPage: true });
console.log("shot: 09-landing-mobile, 10-guest-mobile");

await browser.close();
console.log("PREVIEW SHOTS DONE");
