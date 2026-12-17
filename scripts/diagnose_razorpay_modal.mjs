/**
 * Focused diagnostic: what exactly happens after clicking "Pay" with a real
 * Razorpay TEST order? Checks page phase, iframe DOM presence, script load,
 * and retries with automation-detection mitigations.
 */
import { chromium } from '@playwright/test';

const API = 'http://localhost:8000/api';
const WEB = 'http://localhost:3000';

async function api(method, path, body, cookie) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(API + path, {
    method, headers,
    body: body == null ? undefined : JSON.stringify(body),
  });
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, setCookie };
}

const CONTENT = {
  schemaVersion: 1, title: 'Modal Diagnostic', category: 'wedding',
  names: { en: 'Arun & Meera', ta: 'அருண் & மீரா' }, familyLines: [], wishesEnabled: true,
  ceremonies: [{ id: 'c1', name: { en: 'Muhurtham', ta: 'முகூர்த்தம்' }, date: '2027-08-20',
    startTime: '06:30', endTime: '07:30', endsNextDay: false, venueId: 'v1' }],
  venues: [{ id: 'v1', name: { en: 'Hall', ta: 'மண்டபம்' }, address: '1 Test St', mapLink: 'https://maps.google.com/?q=x' }],
  photos: [],
  appearance: { templateId: 'wedding-01', paletteId: 'default', typographyId: 'default', animationId: 'default' },
  languages: ['en', 'ta'], passwordHash: null, rsvpDeadline: null,
};

async function setup() {
  const email = `rz-diag-${Date.now()}@example.com`;
  const signup = await api('POST', '/auth/signup', { email, password: 'DiagPass123!', name: 'Diag' });
  const cookie = signup.setCookie.map((c) => c.split(';')[0]).join('; ');
  const inv = await api('POST', '/invitations', { category: 'wedding', template_id: 'wedding-01' }, cookie);
  const invId = inv.data.invitation.id;
  await api('PATCH', `/invitations/${invId}`, { content: CONTENT }, cookie);
  const order = await api('POST', '/commerce/orders', { invitation_id: invId }, cookie);
  return { invId, cookie, order: order.data };
}

async function diagnose(label, launchOptions, extraInit) {
  console.log(`\n--- ${label} ---`);
  const browser = await chromium.launch(launchOptions);
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    if (extraInit) await context.addInitScript(extraInit);
    const { invId, cookie, order } = await setup();
    console.log(`order: ${order.order.provider} ${order.checkout.provider_order_id}`);
    await context.addCookies([{
      name: 'is_session', value: cookie.split('=').slice(1).join('='),
      url: WEB, httpOnly: true, secure: false, sameSite: 'Lax',
    }]);
    const page = await context.newPage();
    const scripts = [];
    page.on('response', (r) => { if (/razorpay/i.test(r.url())) scripts.push(`${r.status()} ${r.url().slice(0, 110)}`); });
    await page.goto(`${WEB}/checkout/${invId}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await page.getByRole('button', { name: /Pay ₹99/ }).waitFor({ state: 'visible', timeout: 45_000 });
    await page.getByRole('button', { name: /Pay ₹99/ }).click();

    // Wait and observe
    await page.waitForTimeout(20_000);

    const phase = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      const iframes = [...document.querySelectorAll('iframe')].map((f) => ({
        src: (f.src || f.getAttribute('src') || '').slice(0, 110),
        id: f.id, name: f.name, w: f.offsetWidth, h: f.offsetHeight,
      }));
      return {
        hasRazorpayGlobal: typeof window.Razorpay !== 'undefined',
        processingVisible: /Processing test payment/i.test(bodyText),
        verifyingVisible: /Verifying payment/i.test(bodyText),
        failedVisible: /Try again/i.test(bodyText),
        summaryStillVisible: !!document.querySelector('button') && /Pay ₹99/.test(bodyText),
        iframes,
        bodySnippet: bodyText.replace(/\s+/g, ' ').slice(0, 240),
      };
    });
    console.log('Razorpay global loaded :', phase.hasRazorpayGlobal);
    console.log('Phase text             :', phase.processingVisible ? 'paying' : phase.verifyingVisible ? 'verifying' : phase.failedVisible ? 'failed' : phase.summaryStillVisible ? 'summary' : 'unknown');
    console.log('Iframes in DOM         :', phase.iframes.length ? JSON.stringify(phase.iframes) : '(none)');
    console.log('Razorpay network hits  :', scripts.length ? scripts.slice(0, 6).join('\n                      ') : '(none)');
    console.log('Body snippet           :', phase.bodySnippet);
    await page.screenshot({ path: `artifacts/diag-${label.replace(/\W+/g, '-')}.png`, fullPage: true }).catch(() => {});
    return phase;
  } finally {
    await browser.close();
  }
}

// Mitigation: hide webdriver flag + realistic plugins (new headless is already less detectable)
const ANTI_DETECTION = () => {
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en', 'ta'] });
  Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
};

const main = async () => {
  // Run 1: default headless
  await diagnose('default-headless', { headless: true }, ANTI_DETECTION);
  console.log('\nDone. Compare iframe/global results across runs.');
};
main().catch((e) => { console.error('DIAG ERROR:', e); process.exit(1); });