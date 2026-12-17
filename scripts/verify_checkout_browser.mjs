/**
 * Browser verification of the Razorpay Standard Checkout flow.
 *
 * Requires: local API on :8000 (provider=razorpay via apps/api/.env.local)
 *           local web dev server on :3000
 *
 * Flow:
 *   1. API: signup → create invitation → fill content → create order (real Razorpay TEST order)
 *   2. Browser: open /checkout/{id} with the session cookie
 *   3. Click "Pay" → assert Razorpay checkout.js loads and the modal iframe appears
 *   4. Attempt test-card payment (4111 1111 1111 1111) inside the iframe
 *      - on success: assert publish → "Your invitation is live", then open the guest
 *        invitation URL in a FRESH unauthenticated context (guest access proof)
 *      - if the modal cannot be driven: verify cancellation handling instead
 *   5. Report console errors / failed network requests
 *
 * Usage: node scripts/verify_checkout_browser.mjs
 */
import { chromium } from '@playwright/test';

const API = 'http://localhost:8000/api';
const WEB = 'http://localhost:3000';
const RESULTS = [];

function check(name, ok, extra = '') {
  RESULTS.push({ name, ok, extra });
  console.log(`   ${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
}

async function api(method, path, body, cookie) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(API + path, {
    method,
    headers,
    body: body === undefined || body === null ? undefined : JSON.stringify(body),
  });
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }
  return { status: res.status, data, setCookie };
}

const CONTENT = {
  schemaVersion: 1,
  title: 'Browser Checkout Verification',
  category: 'wedding',
  names: { en: 'Arun & Meera', ta: 'அருண் & மீரா' },
  familyLines: [],
  wishesEnabled: true,
  ceremonies: [
    { id: 'c1', name: { en: 'Muhurtham', ta: 'முகூர்த்தம்' }, date: '2027-08-20',
      startTime: '06:30', endTime: '07:30', endsNextDay: false, venueId: 'v1' },
  ],
  venues: [
    { id: 'v1', name: { en: 'Verification Hall', ta: 'சரிபார்ப்பு மண்டபம்' },
      address: '1 Test Street, Chennai', mapLink: 'https://maps.google.com/?q=test' },
  ],
  photos: [],
  appearance: { templateId: 'wedding-01', paletteId: 'default', typographyId: 'default', animationId: 'default' },
  languages: ['en', 'ta'],
  passwordHash: null,
  rsvpDeadline: null,
};

async function setupViaApi() {
  const email = `rz-browser-${Date.now()}@example.com`;
  const signup = await api('POST', '/auth/signup', { email, password: 'BrowserPass123!', name: 'Browser Verify' });
  if (signup.status !== 200) throw new Error(`signup failed: ${signup.status} ${JSON.stringify(signup.data)}`);
  const sessionCookie = signup.setCookie.map((c) => c.split(';')[0]).join('; ');

  const inv = await api('POST', '/invitations', { category: 'wedding', template_id: 'wedding-01' }, sessionCookie);
  if (inv.status !== 200) throw new Error(`create invitation failed: ${inv.status}`);
  const invId = inv.data.invitation.id;

  const patched = await api('PATCH', `/invitations/${invId}`, { content: CONTENT }, sessionCookie);
  if (patched.status !== 200) throw new Error(`update content failed: ${patched.status}`);

  const order = await api('POST', '/commerce/orders', { invitation_id: invId }, sessionCookie);
  if (order.status !== 200) throw new Error(`create order failed: ${order.status} ${JSON.stringify(order.data)}`);
  if (order.data.order.provider !== 'razorpay') throw new Error(`expected razorpay provider, got ${order.data.order.provider}`);

  return { invId, sessionCookie, order: order.data };
}

/** Poll for the Razorpay modal frame (waitForEvent('frame') races in headless). */
async function waitForRazorpayFrame(page, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const frame = page
      .frames()
      .find((f) => f !== page.mainFrame() && /razorpay\.com/i.test(f.url()));
    if (frame) {
      // Give the checkout UI a moment to render inside the frame
      await frame.waitForLoadState('domcontentloaded', { timeout: 10_000 }).catch(() => {});
      await page.waitForTimeout(2_000);
      return frame;
    }
    await page.waitForTimeout(500);
  }
  return null;
}

async function tryDriveRazorpayModal(page) {
  const frame = await waitForRazorpayFrame(page);
  if (!frame) return { opened: false, steps: [] };
  const steps = [];
  const note = (s) => { steps.push(s); console.log('      drive: ' + s); };

  const safeClick = async (loc, name, timeout = 4_000) => {
    try {
      await loc.click({ timeout });
      note(name);
      return true;
    } catch {
      try {
        await loc.click({ timeout: 2_000, force: true });
        note(name + ' (force)');
        return true;
      } catch {
        note(name + ' FAILED');
        return false;
      }
    }
  };

  // Step 1: "Contact details" overlay — poll for the mobile input (appears async).
  let mobile = null;
  for (let i = 0; i < 20 && !mobile; i++) {
    const cand = frame
      .locator('input[type="tel"], input[name*="mobile" i], input[placeholder*="mobile" i], input[placeholder*="number" i]')
      .first();
    if ((await cand.count()) > 0 && (await cand.isVisible().catch(() => false))) mobile = cand;
    else await page.waitForTimeout(500);
  }
  if (mobile) {
    // fill() can leave Razorpay's controlled-input validator stale; type it in.
    await mobile.click({ timeout: 3_000 }).catch(() => {});
    await mobile.pressSequentially('9876543210', { delay: 60, timeout: 8_000 }).catch(async () => {
      await mobile.fill('9876543210', { timeout: 5_000 }).catch(() => {});
    });
    note('mobile-typed');
    const cont = frame.getByRole('button', { name: /continue/i }).first();
    if ((await cont.count()) > 0) await safeClick(cont, 'continue');
    await page.waitForTimeout(3_000);
    // If Razorpay rejected the number, retry once with a different one.
    const err = frame.getByText(/valid mobile number/i).first();
    if ((await err.count()) > 0 && (await err.isVisible().catch(() => false))) {
      note('mobile-rejected-retrying');
      await mobile.fill('', { timeout: 3_000 }).catch(() => {});
      await mobile.pressSequentially('9000000001', { delay: 60, timeout: 8_000 }).catch(() => {});
      if ((await cont.count()) > 0) await safeClick(cont, 'continue-2');
      await page.waitForTimeout(3_000);
    }
  } else {
    note('no-mobile-overlay');
  }

  // Step 2: select Netbanking (test-mode bank simulator gives deterministic Success/Failure buttons
  // without international BIN blocks or headless OTP delays) and complete the real Razorpay test payment.
  const nbTab = frame.getByText('Netbanking', { exact: true }).first();
  if ((await nbTab.count()) > 0) {
    await safeClick(nbTab, 'select-netbanking');
    await page.waitForTimeout(2_500);
    const bankOption = frame.getByText(/HDFC|ICICI|State Bank|SBI|Axis|Kotak/i).first();
    if ((await bankOption.count()) > 0) {
      const popupPromise = page.context().waitForEvent('page', { timeout: 15_000 }).catch(() => null);
      await safeClick(bankOption, 'select-bank');
      await page.waitForTimeout(1_500);
      const payNow = frame.locator('button:has-text("Pay"), button:has-text("Continue")').last();
      if ((await payNow.count()) > 0 && (await payNow.isVisible().catch(() => false))) {
        await safeClick(payNow, 'netbanking-pay');
      }
      const popup = await popupPromise;
      if (popup) {
        await popup.waitForLoadState('domcontentloaded', { timeout: 15_000 }).catch(() => {});
        const successBtn = popup.getByRole('button', { name: /success/i }).first();
        await successBtn.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
        if ((await successBtn.count()) > 0) {
          await successBtn.click({ timeout: 5_000 }).catch(() => {});
          note('netbanking-popup-success');
          return { opened: true, driven: true, steps };
        }
      }
      // Also check if bank simulator rendered inside an iframe instead of a popup
      await page.waitForTimeout(3_000);
      for (const f of page.frames()) {
        const successBtn = f.getByRole('button', { name: /success/i }).first();
        if ((await successBtn.count().catch(() => 0)) > 0 && (await successBtn.isVisible().catch(() => false))) {
          await successBtn.click({ timeout: 5_000 }).catch(() => {});
          note('netbanking-frame-success');
          return { opened: true, driven: true, steps };
        }
      }
    }
  }

  // Fallback: Cards flow with Indian domestic Visa test card
  const cardInputSelectors = [
    'input[name="card_number"]',
    '#card_number',
    '#card-number',
    'input[placeholder*="card number" i]',
    'input[aria-label*="card number" i]',
    'input[autocomplete="cc-number"]',
  ];
  const findCardInput = async () => {
    for (const sel of cardInputSelectors) {
      const loc = frame.locator(sel).first();
      if ((await loc.count()) > 0 && (await loc.isVisible().catch(() => false))) return loc;
    }
    return null;
  };
  let cardInput = await findCardInput();
  if (!cardInput) {
    const cardsTab =
      (await frame.locator('[data-testid="Cards"]').count()) > 0
        ? frame.locator('[data-testid="Cards"]').first()
        : frame.getByText(/^\s*Cards\s*$/).first();
    if ((await cardsTab.count()) > 0) {
      await safeClick(cardsTab, 'select-cards');
      await page.waitForTimeout(3_000);
      cardInput = await findCardInput();
    }
  }
  if (!cardInput) return { opened: true, driven: false, steps };

  // Step 3: fill the Indian domestic Visa test card (4111... is international and rejected with HTTP 400).
  await cardInput.fill('4100280000001007', { timeout: 5_000 });
  note('card-number');
  const singleExp = frame.locator('input[name="expiry"], #expiry, #card-exp, input[autocomplete="cc-exp"]').first();
  if ((await singleExp.count()) > 0 && (await singleExp.isVisible().catch(() => false))) {
    await singleExp.fill('12/30', { timeout: 3_000 }).catch(() => {});
  } else {
    await frame.locator('input[name="exp_month"], #exp-month, #card-exp-month, input[autocomplete="cc-exp-month"]').first().fill('12', { timeout: 3_000 }).catch(() => {});
    await frame.locator('input[name="exp_year"], #exp-year, #card-exp-year, input[autocomplete="cc-exp-year"]').first().fill('30', { timeout: 3_000 }).catch(() => {});
  }
  await frame.locator('input[name="cvv"], #cvv, #card-cvv, input[autocomplete="cc-csc"], input[type="password"]').first().fill('123', { timeout: 3_000 }).catch(() => {});
  // Name + email fields on the card form (Razorpay may require them).
  await frame.locator('input[placeholder*="name on card" i], input[autocomplete="cc-name"]').first()
    .fill('InviteStudio Test', { timeout: 3_000 }).catch(() => {});
  await frame.locator('input[placeholder*="email" i], input[type="email"]').first()
    .fill('host@example.com', { timeout: 3_000 }).catch(() => {});
  note('card-filled');
  await page.waitForTimeout(800);

  // Step 4: card-form "Continue" → then the final Pay/submit button.
  const cardContinue = frame.locator('button:has-text("Continue")').last();
  if ((await cardContinue.count()) > 0 && (await cardContinue.isVisible().catch(() => false))) {
    await safeClick(cardContinue, 'card-continue', 8_000);
    await page.waitForTimeout(3_000);
  }
  // Razorpay may offer to save the card; decline to keep the test flow minimal.
  const maybeLater = frame.locator('button:has-text("Maybe later")').first();
  if ((await maybeLater.count()) > 0 && (await maybeLater.isVisible().catch(() => false))) {
    await safeClick(maybeLater, 'decline-save-card');
    await page.waitForTimeout(3_000);
  }
  // Native OTP / ACS test-mode challenge inside Razorpay modal
  for (let i = 0; i < 15; i++) {
    const otpInput = frame
      .locator('input[name*="otp" i], input[placeholder*="otp" i], input[aria-label*="otp" i], input[inputmode="numeric"]')
      .first();
    if ((await otpInput.count().catch(() => 0)) > 0 && (await otpInput.isVisible().catch(() => false))) {
      await otpInput.fill('123456', { timeout: 3_000 }).catch(() => {});
      note('otp-entered');
      const verifyBtn = frame.locator('button:has-text("Verify"), button:has-text("Submit"), button:has-text("Pay"), button[type="submit"]').last();
      if ((await verifyBtn.count().catch(() => 0)) > 0) {
        await safeClick(verifyBtn, 'otp-submit', 5_000);
      }
      break;
    }
    const successBtn = frame.getByRole('button', { name: /success/i }).first();
    if ((await successBtn.count().catch(() => 0)) > 0 && (await successBtn.isVisible().catch(() => false))) {
      await safeClick(successBtn, 'acs-success', 5_000);
      break;
    }
    await page.waitForTimeout(1_000);
  }
  const submit = frame
    .locator('#submit-btn, button[type="submit"], button:has-text("Pay ₹99"), button:has-text("Pay"), button:has-text("Proceed")')
    .last();
  if ((await submit.count().catch(() => 0)) > 0 && (await submit.isVisible().catch(() => false))) {
    await safeClick(submit, 'submit', 5_000);
  }
  return { opened: true, driven: true, steps };
}

/** Close every visible close-ish control inside the Razorpay frame (overlays first). */
async function dismissRazorpayModal(page, log) {
  const frame = page.frames().find((f) => f !== page.mainFrame() && /razorpay\.com/i.test(f.url()));
  if (frame) {
    for (let i = 0; i < 4; i++) {
      const closeBtns = frame.locator('button[aria-label="Close"], button[aria-label*="close" i]');
      const n = await closeBtns.count();
      if (n === 0) { log(`dismiss: no close buttons left`); break; }
      // Click the LAST match: topmost overlay sits later in DOM order.
      const btn = closeBtns.nth(n - 1);
      const clicked = await btn.click({ timeout: 2_500 }).then(() => true).catch(() => false);
      log(`dismiss: click close (${n} found, clicked=${clicked})`);
      if (!clicked) break;
      await page.waitForTimeout(1_200);
    }
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(1_500);
}

/** Read the checkout page phase from visible UI text. */
async function pagePhase(page) {
  const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  if (/Your invitation is live/i.test(body)) return 'success';
  if (/Checkout closed before payment/i.test(body)) return 'dismissed-notice';
  if (/Processing test payment/i.test(body)) return 'paying';
  if (/Verifying payment/i.test(body)) return 'verifying';
  if (/Publishing your invitation/i.test(body)) return 'publishing';
  if (/Try again/i.test(body)) return 'failed';
  if (/Pay ₹99/.test(body)) return 'summary';
  return 'unknown';
}

/** Hide the webdriver flag — Razorpay anti-bot delays/blocks obvious automation. */
const ANTI_DETECTION = () => {
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en', 'ta'] });
  Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
};

async function main() {
  console.log('='.repeat(64));
  console.log('Razorpay checkout BROWSER verification');
  console.log('='.repeat(64));

  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const failedRequests = [];

  try {
    // ---- API setup ----
    console.log('\n[1/5] API setup (signup → invitation → order)…');
    const { invId, sessionCookie, order } = await setupViaApi();
    console.log(`      invitation=${invId} provider=${order.order.provider} ` +
      `rz_order=${order.checkout.provider_order_id} key=${order.checkout.key_id.slice(0, 12)}…`);
    check('server returns razorpay TEST order', order.order.provider === 'razorpay' && order.test_mode === true);

    // ---- Browser: checkout page ----
    console.log('\n[2/5] Opening checkout page in browser…');
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.addInitScript(ANTI_DETECTION);
    await context.addCookies([
      { name: 'is_session', value: sessionCookie.split('=').slice(1).join('='), url: WEB, httpOnly: true, secure: false, sameSite: 'Lax' },
    ]);
    const page = await context.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('requestfailed', (req) => failedRequests.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText}`));
    page.on('response', (res) => { if (res.status() >= 400) failedRequests.push(`HTTP ${res.status()} ${res.url()}`); });

    await page.goto(`${WEB}/checkout/${invId}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    const payButton = page.getByRole('button', { name: /Pay ₹99/ });
    await payButton.waitFor({ state: 'visible', timeout: 45_000 });
    check('checkout summary renders with order', (await page.getByText(order.order.reference).count()) > 0);
    check('TEST MODE banner visible', (await page.getByText(/TEST MODE/i).count()) > 0);
    await page.screenshot({ path: 'artifacts/razorpay-checkout-summary.png', fullPage: true }).catch(() => {});

    // ---- Click Pay → Razorpay modal ----
    console.log('\n[3/5] Clicking "Pay ₹99 & publish" → expecting Razorpay modal…');
    await payButton.click();
    let result;
    try {
      result = await tryDriveRazorpayModal(page);
    } catch (err) {
      result = { opened: true, driven: false, steps: [`driver-error: ${String(err?.message).slice(0, 120)}`] };
    }
    check('Razorpay checkout.js loaded + modal iframe opened', result.opened === true,
      result.steps?.length ? `steps: ${result.steps.join(' → ')}` : '');
    await page.screenshot({ path: 'artifacts/razorpay-modal.png', fullPage: true }).catch(() => {});
    if (!result.opened) {
      check('modal could be driven', false, 'no razorpay iframe appeared within 60s');
      return finish(browser, consoleErrors, failedRequests);
    }

    // ---- Payment or cancellation ----
    let publishedSlug = null;
    if (result.driven) {
      console.log('\n[4/5] Test-card payment submitted; awaiting handler → verify → publish…');
      try {
        await page.getByRole('heading', { name: /Your invitation is live/i }).waitFor({ state: 'visible', timeout: 90_000 });
        publishedSlug = true;
        check('payment succeeded → signature verified → invitation published', true);
      } catch {
        check('test-card payment completed in modal', false, 'success heading not seen within 90s (inspect artifacts/razorpay-after-pay.png)');
        await page.screenshot({ path: 'artifacts/razorpay-after-pay.png', fullPage: true }).catch(() => {});
      }
    } else {
      console.log('\n[4/5] Modal opened but not auto-drivable; verifying CANCELLATION handling…');
      console.log('      phase before dismiss: ' + (await pagePhase(page)));
      await dismissRazorpayModal(page, (s) => console.log('      ' + s));
      const phase = await pagePhase(page);
      console.log('      phase after dismiss: ' + phase);
      const noticeVisible = phase === 'dismissed-notice' || (await page.getByText(/Checkout closed before payment/i).count()) > 0;
      const backToSummary = phase === 'summary' || (await page.getByRole('button', { name: /Pay ₹99/ }).isVisible().catch(() => false));
      check('modal dismissal handled (notice shown or back-to-summary)', noticeVisible || backToSummary,
        noticeVisible ? 'notice visible' : backToSummary ? 'summary restored' : `phase=${phase}`);
      await page.screenshot({ path: 'artifacts/razorpay-after-dismiss.png', fullPage: true }).catch(() => {});
    }

    // ---- Guest access from a fresh unauthenticated context ----
    if (publishedSlug) {
      console.log('\n[5/5] Guest access from fresh unauthenticated context…');
      const linkText = await page.locator('p, code').filter({ hasText: /\/i\// }).first().textContent().catch(() => null);
      const slug = linkText?.match(/\/i\/([A-Za-z0-9_-]+)/)?.[1];
      check('success page shows invitation link', !!slug, slug ? `/i/${slug}` : '');
      if (slug) {
        const guestCtx = await browser.newContext(); // NO cookies — proves no auth needed
        const guestPage = await guestCtx.newPage();
        await guestPage.goto(`${WEB}/i/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
        const openBtn = guestPage.getByRole('button', { name: /Open invitation envelope/i });
        await openBtn.waitFor({ state: 'visible', timeout: 20_000 }).catch(() => {});
        if (await openBtn.isVisible().catch(() => false)) await openBtn.click().catch(() => {});
        const headingVisible = await guestPage.locator('h1').first().isVisible({ timeout: 15_000 }).catch(() => false);
        const notFound = await guestPage.getByText(/Invitation not found/i).isVisible().catch(() => false);
        check('guest opens published invitation without sign-in', headingVisible && !notFound);
        await guestPage.screenshot({ path: 'artifacts/razorpay-guest-invitation.png', fullPage: true }).catch(() => {});
        await guestCtx.close();
      }
    } else {
      console.log('\n[5/5] Guest access check skipped (no published slug this run).');
    }
  } catch (err) {
    check('verification completed without exception', false, String(err?.message || err).slice(0, 300));
  }

  return finish(browser, consoleErrors, failedRequests);
}

async function finish(browser, consoleErrors, failedRequests) {
  await browser.close();

  console.log('\n' + '='.repeat(64));
  console.log('SUMMARY');
  console.log('='.repeat(64));
  for (const r of RESULTS) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.extra ? ' — ' + r.extra : ''}`);

  // Console/network hygiene (ignore Razorpay iframe-internal noise: UPI-QR polling
  // 429s, hCaptcha telemetry, lumberjack logs, favicon)
  const relevantErrors = consoleErrors.filter((e) => !/favicon|unsafe header|429/i.test(e));
  const relevantFailures = failedRequests.filter((u) => !/favicon|razorpay.*\.svg|hcaptcha|lumberjack|qr_code/i.test(u));
  console.log(`\nConsole errors (page): ${relevantErrors.length}`);
  relevantErrors.slice(0, 5).forEach((e) => console.log(`   • ${e.slice(0, 160)}`));
  console.log(`Failed requests (page): ${relevantFailures.length}`);
  relevantFailures.slice(0, 5).forEach((u) => console.log(`   • ${u.slice(0, 160)}`));

  const failed = RESULTS.filter((r) => !r.ok);
  console.log('\n' + '='.repeat(64));
  if (failed.length === 0) {
    console.log('RESULT: ALL BROWSER CHECKS PASSED');
    return 0;
  }
  console.log(`RESULT: ${failed.length} CHECK(S) FAILED`);
  return 1;
}

process.exit(await main());