/** Dump the Razorpay iframe's interactive elements so the driver can target them. */
import { chromium } from '@playwright/test';

const API = 'http://localhost:8000/api';
const WEB = 'http://localhost:3000';

async function api(method, path, body, cookie) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(API + path, { method, headers, body: body == null ? undefined : JSON.stringify(body) });
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, setCookie };
}

const CONTENT = {
  schemaVersion: 1, title: 'Dump', category: 'wedding',
  names: { en: 'Arun & Meera', ta: 'அருண் & மீரா' }, familyLines: [], wishesEnabled: true,
  ceremonies: [{ id: 'c1', name: { en: 'Muhurtham', ta: 'முகூர்த்தம்' }, date: '2027-08-20',
    startTime: '06:30', endTime: '07:30', endsNextDay: false, venueId: 'v1' }],
  venues: [{ id: 'v1', name: { en: 'Hall', ta: 'மண்டபம்' }, address: '1 Test St', mapLink: 'https://maps.google.com/?q=x' }],
  photos: [],
  appearance: { templateId: 'wedding-01', paletteId: 'default', typographyId: 'default', animationId: 'default' },
  languages: ['en', 'ta'], passwordHash: null, rsvpDeadline: null,
};

const ANTI = () => {
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en', 'ta'] });
  Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
};

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addInitScript(ANTI);

const email = `rz-dump-${Date.now()}@example.com`;
const signup = await api('POST', '/auth/signup', { email, password: 'DumpPass123!', name: 'Dump' });
const cookie = signup.setCookie.map((c) => c.split(';')[0]).join('; ');
const inv = await api('POST', '/invitations', { category: 'wedding', template_id: 'wedding-01' }, cookie);
await api('PATCH', `/invitations/${inv.data.invitation.id}`, { content: CONTENT }, cookie);
const order = await api('POST', '/commerce/orders', { invitation_id: inv.data.invitation.id }, cookie);

await context.addCookies([{ name: 'is_session', value: cookie.split('=').slice(1).join('='), url: WEB, httpOnly: true, secure: false, sameSite: 'Lax' }]);
const page = await context.newPage();
await page.goto(`${WEB}/checkout/${inv.data.invitation.id}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
await page.getByRole('button', { name: /Pay ₹99/ }).waitFor({ state: 'visible', timeout: 45_000 });
await page.getByRole('button', { name: /Pay ₹99/ }).click();

// wait for frame
let frame = null;
for (let i = 0; i < 60 && !frame; i++) {
  frame = page.frames().find((f) => f !== page.mainFrame() && /razorpay\.com/i.test(f.url()));
  if (!frame) await page.waitForTimeout(500);
}
if (!frame) { console.log('NO FRAME'); process.exit(1); }
await page.waitForTimeout(6_000);

const dump = await frame.evaluate(() => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const els = [...document.querySelectorAll('input, button, a, [role="button"], select')];
  return els.filter(vis).slice(0, 60).map((el) => ({
    tag: el.tagName,
    type: el.type || null,
    name: el.name || null,
    id: el.id || null,
    aria: el.getAttribute('aria-label'),
    ph: el.getAttribute('placeholder'),
    cls: (el.className && typeof el.className === 'string' ? el.className : '').slice(0, 60),
    text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
  }));
});
console.log(JSON.stringify(dump, null, 1));
await page.screenshot({ path: 'artifacts/dump-modal.png', fullPage: true }).catch(() => {});
await browser.close();