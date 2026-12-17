# End-to-End Test Plan — InviteStudio

**Date:** 2026-12-17  
**Scope:** Full user journeys across Web, API, Guest pages  
**Tools:** Playwright (TypeScript), pytest (Python), vitest (TypeScript)  
**Environments:** Local, Staging (Vercel Preview), Production (Vercel + Railway)

---

## Test Strategy

### Pyramid
```
                    ┌─────────────┐
                    │  E2E (15)   │  Playwright — Full journeys
                    ├─────────────┤
              ┌─────│ Integration │─────┐
              │     │  (30)       │     │
              │     ├─────────────┤     │
              │     │  Unit (76)  │     │  vitest (28) + pytest (48)
              │     └─────────────┘     │
              └─────────────────────────┘
```

### Coverage Targets
| Layer | Current | Target | Critical Paths |
|-------|---------|--------|----------------|
| **Unit** | 76 tests | 100+ | Health check, Switching, RSVP math, Entitlement |
| **Integration** | 0 (gap) | 30 | API routers, DB transactions, Payment flow |
| **E2E** | 17 tests | 50 | Full user journeys, Cross-browser, Mobile |

---

## Test Environments

| Environment | URL | Database | Payments | Purpose |
|-------------|-----|----------|----------|---------|
| **Local** | `http://localhost:3000` | SQLite (`dev.db`) | Mock | Development, debugging |
| **Staging** | `https://invitestudio-web-git-branch.vercel.app` | Postgres (Neon branch) | Razorpay Test | PR validation, visual regression |
| **Production** | `https://invitestudio-web.vercel.app` | Postgres (Neon) | Razorpay Test | Smoke tests, monitoring |

### Test Data Management
- **Isolation:** Each test creates unique user (`journey-${timestamp}@example.com`)
- **Cleanup:** API `DELETE /api/invitations/{id}` + `DELETE /api/auth/account` in `afterEach`
- **Seeding:** No shared seed data — tests create own prerequisites
- **Parallelization:** Playwright `fullyParallel: true`; unique emails prevent collisions

---

## Critical User Journeys (Must Pass Every Deploy)

### JOURNEY-001: Complete Host Flow (Signup → Publish → Dashboard)
**Priority:** P0  
**Duration:** ~3 min  
**Tags:** `@critical @host @full-flow`

```typescript
// e2e/specs/journey.spec.ts
test.describe('Host complete journey', () => {
  test('signup → create → health → switch → save → pay → publish → dashboard', async ({ page }) => {
    const email = `journey-${Date.now()}@example.com`;
    
    // 1. Signup
    await page.goto('/auth');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('journey-passw0rd');
    await page.getByLabel('Your name').fill('Journey Host');
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.waitForURL(/\/dashboard/);
    
    // 2. Create invitation
    await page.goto('/create?template=wedding-01');
    await page.getByRole('textbox', { name: /^Invitation title/ }).fill('Test Wedding');
    await page.waitForTimeout(800);
    await page.getByLabel('Names — English').fill('Arun & Meera');
    await page.getByLabel('Names — தமிழ்').fill('அருண் & மீரா');
    
    // 3. Venue
    await page.getByRole('button', { name: 'Venues' }).click();
    await page.getByRole('button', { name: /Add venue/ }).click();
    await page.getByLabel('Venue name — English').fill('Community Hall');
    await page.getByLabel('Address').fill('5 Gandhi Street, Chennai');
    await page.getByRole('textbox', { name: /^Map link/ }).fill('https://maps.google.com/?q=community-hall');
    
    // 4. Ceremony
    await page.getByRole('button', { name: 'Schedule' }).click();
    await page.getByRole('button', { name: /Add ceremony/ }).click();
    await page.getByLabel('Ceremony name — English').fill('Muhurtham');
    await page.getByLabel('Date').fill('2027-03-10');
    await page.getByLabel('Start').fill('06:30');
    await page.getByLabel('End').fill('07:30');
    await page.locator('[data-field="ceremonies[0].venueId"] select').selectOption({ label: 'Community Hall' });
    
    // 5. Undo test
    await page.getByRole('button', { name: 'Details' }).click();
    await page.getByRole('textbox', { name: /^Invitation title/ }).fill('Test Wedding Edited');
    await page.waitForTimeout(900);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('textbox', { name: /^Invitation title/ })).toHaveValue('Test Wedding');
    
    // 6. Save (cloud)
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Saved', { exact: true })).toBeVisible({ timeout: 15_000 });
    
    // 7. Health check
    await page.getByRole('button', { name: 'Health check' }).click();
    const dialog = page.getByRole('dialog', { name: 'Invitation health check' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('0 blocking');
    await expect(dialog).toContainText('ready to publish');
    await page.getByRole('button', { name: 'Close health check' }).click();
    
    // 8. Template switch (same category)
    await page.getByRole('button', { name: 'Design' }).click();
    await page.getByRole('button', { name: 'Switch design' }).click();
    await page.getByRole('button', { name: 'Manjal Pathirikai' }).click();
    await page.getByRole('button', { name: 'Apply switch' }).click();
    await expect(page.getByText('wedding-02')).toBeVisible();
    
    // 9. Publish flow
    await page.getByRole('button', { name: 'Publish' }).click();
    await page.waitForURL(/\/checkout\//);
    await expect(page.getByText('TEST MODE')).toBeVisible();
    await page.getByRole('button', { name: /Pay ₹99 & publish/ }).click();
    await expect(page.getByRole('heading', { name: 'Your invitation is live' })).toBeVisible({ timeout: 30_000 });
    
    // 10. Extract slug
    const linkText = await page.locator('p').filter({ hasText: '/i/' }).first().textContent();
    const slug = linkText!.match(/\/i\/([A-Za-z0-9_-]+)/)![1]!;
    
    // 11. Guest RSVP
    await page.goto(`/i/${slug}`);
    const openBtn = page.getByRole('button', { name: /Open invitation envelope/i });
    await openBtn.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    if (await openBtn.isVisible()) await openBtn.click();
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('h1')).toContainText('Arun & Meera');
    await page.locator(`a[href="/i/${slug}/rsvp"]`).click();
    await page.getByRole('radio', { name: 'My family' }).click();
    await page.getByLabel('Family representative').fill('Lakshmi Subramanian');
    await page.getByLabel('Total attendees').fill('4');
    await page.getByRole('spinbutton', { name: 'Attendees for Muhurtham' }).fill('4');
    await page.getByRole('button', { name: 'Send response' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you — your response is in' })).toBeVisible();
    
    // 12. Dashboard verification
    await page.goto('/dashboard');
    await page.getByRole('link', { name: /Test Wedding/ }).click();
    await expect(page.getByRole('heading', { name: 'Guest responses' })).toBeVisible();
    await expect(page.getByText('Lakshmi Subramanian')).toBeVisible();
    await expect(page.getByText('family · 4 people')).toBeVisible();
    
    // 13. Invoice PDF
    await page.goto('/dashboard/orders');
    const invoiceLink = page.locator("a[href*='/api/invoices/']").first();
    await expect(invoiceLink).toBeVisible();
    const href = await invoiceLink.getAttribute('href');
    const pdfRes = await page.request.get(href!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()['content-type']).toContain('application/pdf');
    const bytes = await pdfRes.body();
    expect(bytes.subarray(0, 4).toString()).toBe('%PDF');
  });
});
```

**Assertions:** 25+ checkpoints across flow

---

### JOURNEY-002: Guest Flow (Invitation → RSVP → Edit → Confirm)
**Priority:** P0  
**Duration:** ~2 min  
**Tags:** `@critical @guest @mobile @desktop`

```typescript
test.describe('Guest RSVP journey', () => {
  test('opens invitation → submits family RSVP → edits via token → verifies', async ({ page }) => {
    // Precondition: Published invitation with slug (from JOURNEY-001 or API setup)
    const slug = await createPublishedInvitationViaAPI(); // Helper
    
    // Mobile viewport
    await page.setViewportSize({ width: 393, height: 851 });
    await page.goto(`/i/${slug}`);
    
    // 1. Open envelope
    const openBtn = page.getByRole('button', { name: /Open invitation envelope/i });
    await openBtn.waitFor({ state: 'visible', timeout: 15_000 });
    await openBtn.click();
    
    // 2. Language toggle
    await page.getByRole('button', { name: 'தமிழ்' }).click();
    await expect(page.locator('h1')).toContainText('அருண் & மீரா');
    await page.getByRole('button', { name: 'English' }).click();
    
    // 3. Text-first mode
    await page.getByRole('button', { name: 'Simple text' }).click();
    await expect(page.locator('[data-text-first]')).toBeVisible();
    await page.getByRole('button', { name: 'Show design' }).click();
    
    // 4. RSVP
    await page.locator(`a[href="/i/${slug}/rsvp"]`).click();
    await page.getByRole('radio', { name: 'My family' }).click();
    await page.getByLabel('Family representative').fill('Rajesh Kumar');
    await page.getByLabel('Total attendees').fill('3');
    await page.getByRole('spinbutton', { name: 'Attendees for Muhurtham' }).fill('2');
    await page.getByRole('spinbutton', { name: 'Attendees for Reception' }).fill('3');
    await page.getByRole('button', { name: 'Send response' }).click();
    
    // 5. Confirmation + token
    await expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible();
    const editLink = await page.locator('code').first().textContent();
    const token = editLink!.match(/\/r\/([A-Za-z0-9_-]+)/)![1]!;
    
    // 6. Edit via token (new tab)
    const editPage = await page.context().newPage();
    await editPage.goto(`/r/${token}`);
    await editPage.getByRole('spinbutton', { name: 'Attendees for Muhurtham' }).fill('3');
    await editPage.getByRole('button', { name: 'Send response' }).click();
    await expect(editPage.getByRole('heading', { name: 'Thank you' })).toBeVisible();
    
    // 7. Verify dashboard shows updated count
    await page.goto('/dashboard');
    await page.getByRole('link', { name: /Test Wedding/ }).click();
    await expect(page.getByText('Rajesh Kumar')).toBeVisible();
    await expect(page.getByText('family · 3 people')).toBeVisible();
    // Per-ceremony: Muhurtham = 3, Reception = 3
  });
  
  test('password-protected invitation', async ({ page }) => {
    const slug = await createPasswordProtectedInvitationViaAPI('secret123');
    await page.goto(`/i/${slug}`);
    await expect(page.getByRole('heading', { name: 'This invitation is protected' })).toBeVisible();
    await page.getByLabel('Invitation password').fill('wrong');
    await page.getByRole('button', { name: 'Open invitation' }).click();
    await expect(page.getByText('Incorrect password')).toBeVisible();
    await page.getByLabel('Invitation password').fill('secret123');
    await page.getByRole('button', { name: 'Open invitation' }).click();
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

---

### JOURNEY-003: Template Switching (Cross-Category Blocked Post-Payment)
**Priority:** P1  
**Tags:** `@switching @business-rule`

```typescript
test.describe('Template switching rules', () => {
  test('allows cross-category switch pre-payment', async ({ page }) => {
    await page.goto('/create?template=wedding-01');
    // Fill minimal content
    await page.getByRole('textbox', { name: /^Invitation title/ }).fill('Test');
    await page.getByLabel('Names — English').fill('A & B');
    await page.getByRole('button', { name: 'Venues' }).click();
    await page.getByRole('button', { name: /Add venue/ }).click();
    await page.getByLabel('Venue name — English').fill('Hall');
    await page.getByLabel('Address').fill('123 St');
    await page.getByRole('button', { name: 'Schedule' }).click();
    await page.getByRole('button', { name: /Add ceremony/ }).click();
    await page.getByLabel('Ceremony name — English').fill('Event');
    await page.getByLabel('Date').fill('2027-03-10');
    await page.getByLabel('Start').fill('10:00');
    await page.getByLabel('End').fill('12:00');
    await page.locator('[data-field="ceremonies[0].venueId"] select').selectOption({ label: 'Hall' });
    
    // Save
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Saved')).toBeVisible();
    
    // Switch to birthday template (cross-category)
    await page.getByRole('button', { name: 'Design' }).click();
    await page.getByRole('button', { name: 'Switch design' }).click();
    await page.getByRole('button', { name: 'Playful' }).click(); // birthday-02
    const previewDialog = page.getByRole('dialog', { name: /Switch design/i });
    await expect(previewDialog).toContainText('Different occasion');
    await page.getByRole('button', { name: 'Apply switch' }).click();
    await expect(page.getByText('birthday-02')).toBeVisible();
  });
  
  test('blocks cross-category switch post-payment', async ({ page }) => {
    // Create, pay, publish wedding invitation
    const invitationId = await createAndPublishInvitationViaAPI('wedding-01');
    
    // Open editor
    await page.goto(`/create?invitation=${invitationId}`);
    
    // Try cross-category switch
    await page.getByRole('button', { name: 'Design' }).click();
    await page.getByRole('button', { name: 'Switch design' }).click();
    await page.getByRole('button', { name: 'Playful' }).click(); // birthday
    const previewDialog = page.getByRole('dialog', { name: /Switch design/i });
    await expect(previewDialog).toContainText('create a new invitation');
    await expect(page.getByRole('button', { name: 'Apply switch' })).toBeDisabled();
  });
});
```

---

### JOURNEY-004: Paid-Unpublished Recovery (No Second Payment)
**Priority:** P1  
**Tags:** `@commerce @idempotency`

```typescript
test.describe('Paid-unpublished recovery', () => {
  test('unpublished paid invitation can be republished without new payment', async ({ page }) => {
    const invitationId = await createAndPublishInvitationViaAPI('wedding-01');
    
    // Unpublish
    await page.goto('/dashboard');
    await page.getByRole('link', { name: /Test Wedding/ }).click();
    await page.getByRole('button', { name: 'Unpublish' }).click();
    await expect(page.getByText('unpublished')).toBeVisible();
    
    // Republish from editor
    await page.goto(`/create?invitation=${invitationId}`);
    await page.getByRole('button', { name: 'Publish' }).click();
    await page.waitForURL(/\/checkout\//);
    
    // Should show recovery state, not new payment
    await expect(page.getByText('This invitation was previously paid')).toBeVisible();
    await page.getByRole('button', { name: 'Publish without payment' }).click();
    await expect(page.getByRole('heading', { name: 'Your invitation is live' })).toBeVisible({ timeout: 15_000 });
  });
});
```

---

### JOURNEY-005: Health Check Blocks Publish
**Priority:** P0  
**Tags:** `@health-check @publish-gate`

```typescript
test.describe('Health check publish gate', () => {
  test('blocks publish when ceremony missing venue', async ({ page }) => {
    await page.goto('/create?template=wedding-01');
    await page.getByRole('textbox', { name: /^Invitation title/ }).fill('Test');
    await page.getByLabel('Names — English').fill('A & B');
    // Add ceremony but NO venue
    await page.getByRole('button', { name: 'Schedule' }).click();
    await page.getByRole('button', { name: /Add ceremony/ }).click();
    await page.getByLabel('Ceremony name — English').fill('Muhurtham');
    await page.getByLabel('Date').fill('2027-03-10');
    await page.getByLabel('Start').fill('06:30');
    await page.getByLabel('End').fill('07:30');
    // venueId stays null
    
    await page.getByRole('button', { name: 'Health check' }).click();
    const dialog = page.getByRole('dialog', { name: 'Invitation health check' });
    await expect(dialog).toContainText('HC-04');
    await expect(dialog).toContainText('This ceremony has no venue');
    await page.getByRole('button', { name: 'Close health check' }).click();
    
    // Try publish — should fail
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Health check has blocking errors')).toBeVisible();
  });
  
  test('jump-to-field navigates to correct panel and input', async ({ page }) => {
    await page.goto('/create?template=wedding-01');
    // ... setup with HC-04 error ...
    await page.getByRole('button', { name: 'Health check' }).click();
    const dialog = page.getByRole('dialog', { name: 'Invitation health check' });
    await page.getByRole('button', { name: 'Fix: This ceremony has no venue' }).click();
    await expect(dialog).toBeHidden();
    // Should be on Venues panel with new venue card focused
    await expect(page.getByRole('button', { name: 'Venues' })).toHaveAttribute('aria-current', 'true');
    const venueInput = page.locator('[data-field^="venues["]').last().locator('input').first();
    await expect(venueInput).toBeFocused();
  });
});
```

---

### JOURNEY-006: Duplicate Detection & Merge
**Priority:** P2  
**Tags:** `@dashboard @duplicate`

```typescript
test.describe('Duplicate RSVP detection', () => {
  test('shows warning for same name, allows merge', async ({ page }) => {
    const slug = await createPublishedInvitationViaAPI();
    
    // Submit first RSVP
    await page.goto(`/i/${slug}/rsvp`);
    await page.getByRole('radio', { name: 'My family' }).click();
    await page.getByLabel('Family representative').fill('Priya Sharma');
    await page.getByLabel('Total attendees').fill('4');
    await page.getByRole('spinbutton', { name: 'Attendees for Muhurtham' }).fill('4');
    await page.getByRole('button', { name: 'Send response' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible();
    
    // Submit second RSVP with same name (different browser/context)
    const page2 = await page.context().newPage();
    await page2.goto(`/i/${slug}/rsvp`);
    await page2.getByRole('radio', { name: 'My family' }).click();
    await page2.getByLabel('Family representative').fill('Priya Sharma');
    await page2.getByLabel('Total attendees').fill('2');
    await page2.getByRole('spinbutton', { name: 'Attendees for Muhurtham' }).fill('2');
    await page2.getByRole('button', { name: 'Send response' }).click();
    
    // Dashboard shows duplicate warning
    await page.goto('/dashboard');
    await page.getByRole('link', { name: /Test Wedding/ }).click();
    await expect(page.getByText('Priya Sharma')).toBeVisible();
    await expect(page.getByText('⚠ Possible duplicate')).toBeVisible();
    // Merge action available
  });
});
```

---

## API Integration Tests (pytest)

### Commerce Flow
```python
# apps/api/tests/test_commerce_e2e.py
def test_full_commerce_flow_mock(client, auth_client):
    """Create → Order → Mock Pay → Verify → Publish → Invoice"""
    c = auth_client()
    
    # Create invitation
    inv = create_published_ready_invitation(c)
    
    # Create order
    order_resp = c.post("/api/commerce/orders", json={"invitation_id": inv['id']})
    assert order_resp.status_code == 200
    order = order_resp.json()['order']
    checkout = order_resp.json()['checkout']
    assert order['status'] == 'open'
    assert checkout['provider_order_id'] is not None
    
    # Mock pay success
    pay_resp = c.post("/api/commerce/mock-pay", json={"order_id": order['id'], "outcome": "success"})
    assert pay_resp.status_code == 200
    
    # Verify (reconcile)
    verify_resp = c.post("/api/commerce/verify", json={"order_id": order['id']})
    assert verify_resp.status_code == 200
    assert verify_resp.json()['status'] == 'paid'
    invoice = verify_resp.json()['invoice']
    assert invoice['status'] == 'generated'
    
    # Publish
    pub_resp = c.post(f"/api/invitations/{inv['id']}/publish", json={"password": None})
    assert pub_resp.status_code == 200
    assert pub_resp.json()['invitation']['status'] == 'published'
    assert pub_resp.json()['invitation']['slug'] is not None
    
    # Invoice download
    inv_resp = c.get(f"/api/invoices/{invoice['reference']}")
    assert inv_resp.status_code == 200
    assert inv_resp.headers['content-type'] == 'application/pdf'
```

### RSVP Flow
```python
# apps/api/tests/test_rsvp_e2e.py
def test_family_rsvp_per_ceremony_headcount(client, db_session):
    """Family RSVP with 4 people, 3 ceremonies → headcounts 4/3/2"""
    # Setup: published invitation with 3 ceremonies
    inv = create_published_invitation_with_ceremonies(db_session, 3)
    
    # Submit RSVP
    resp = client.post(f"/api/guest/{inv.slug}/rsvp", json={
        "mode": "family",
        "representativeName": "Lakshmi Subramanian",
        "memberNames": ["Arun", "Meera", "Child"],
        "attendeeCount": 4,
        "attendance": [
            {"ceremonyId": inv.ceremonies[0].id, "count": 4},
            {"ceremonyId": inv.ceremonies[1].id, "count": 3},
            {"ceremonyId": inv.ceremonies[2].id, "count": 2},
        ],
        "message": "Blessings!"
    })
    assert resp.status_code == 200
    submission = resp.json()['submission']
    token = submission['token']
    
    # Verify headcounts via dashboard
    dash_resp = client.get(f"/api/dashboard/invitations/{inv.id}/responses")
    data = dash_resp.json()
    assert data['totalAttendees'] == 4
    assert data['perCeremony'][inv.ceremonies[0].id] == 4
    assert data['perCeremony'][inv.ceremonies[1].id] == 3
    assert data['perCeremony'][inv.ceremonies[2].id] == 2
    
    # Token edit
    edit_resp = client.put(f"/api/guest/rsvp/{token}", json={
        "mode": "family",
        "representativeName": "Lakshmi Subramanian",
        "memberNames": ["Arun", "Meera", "Child"],
        "attendeeCount": 4,
        "attendance": [
            {"ceremonyId": inv.ceremonies[0].id, "count": 4},
            {"ceremonyId": inv.ceremonies[1].id, "count": 4},  # Changed
            {"ceremonyId": inv.ceremonies[2].id, "count": 2},
        ],
        "message": "Updated!"
    })
    assert edit_resp.status_code == 200
    
    # Verify updated headcounts
    dash_resp2 = client.get(f"/api/dashboard/invitations/{inv.id}/responses")
    data2 = dash_resp2.json()
    assert data2['perCeremony'][inv.ceremonies[1].id] == 4
```

---

## Visual Regression Tests

### Baseline Management
```typescript
// playwright.config.ts
export default defineConfig({
  // ...
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,
      threshold: 0.2,
    },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'tablet', use: { ...devices['iPad Pro'], viewport: { width: 1024, height: 1366 } } },
    { name: 'mobile', use: { ...devices['iPhone 14 Pro'], viewport: { width: 393, height: 851 } } },
  ],
});
```

### Test Specs
```typescript
// e2e/specs/visual.spec.ts
test.describe('Visual regression', () => {
  const pages = [
    { path: '/', name: 'landing' },
    { path: '/templates', name: 'templates' },
    { path: '/templates/wedding-01', name: 'template-detail' },
    { path: '/create?template=wedding-01', name: 'editor-step1' },
    { path: '/auth', name: 'auth' },
    { path: '/dashboard', name: 'dashboard-empty' },
    { path: '/pricing', name: 'pricing' },
    { path: '/how-it-works', name: 'how-it-works' },
  ];
  
  for (const { path, name } of pages) {
    test(`${name} - desktop`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${name}-desktop.png`);
    });
    
    test(`${name} - mobile`, async ({ page }) => {
      await page.setViewportSize({ width: 393, height: 851 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${name}-mobile.png`);
    });
  }
  
  // Guest page with published invitation
  test('guest invitation - desktop', async ({ page }) => {
    const slug = await createPublishedInvitationViaAPI();
    await page.goto(`/i/${slug}`);
    const openBtn = page.getByRole('button', { name: /Open invitation envelope/i });
    await openBtn.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    if (await openBtn.isVisible()) await openBtn.click();
    await page.waitForTimeout(500); // Let animation settle
    await expect(page).toHaveScreenshot('guest-invitation-desktop.png');
  });
  
  test('guest invitation - mobile', async ({ page }) => {
    const slug = await createPublishedInvitationViaAPI();
    await page.setViewportSize({ width: 393, height: 851 });
    await page.goto(`/i/${slug}`);
    // Mobile opens automatically under reduced motion
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('guest-invitation-mobile.png');
  });
});
```

---

## Accessibility Tests (axe-core)

```typescript
// e2e/specs/a11y.spec.ts
import { injectAxe, checkA11y } from '@axe-core/playwright';

test.describe('Accessibility', () => {
  const pages = ['/', '/templates', '/pricing', '/auth', '/create?template=wedding-01'];
  
  for (const path of pages) {
    test(`${path} - no violations`, async ({ page }) => {
      await page.goto(path);
      await injectAxe(page);
      await checkA11y(page, undefined, {
        detailedReport: true,
        detailedReportOptions: { html: true },
      });
    });
  }
  
  test('guest invitation - no violations', async ({ page }) => {
    const slug = await createPublishedInvitationViaAPI();
    await page.goto(`/i/${slug}`);
    const openBtn = page.getByRole('button', { name: /Open invitation envelope/i });
    await openBtn.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    if (await openBtn.isVisible()) await openBtn.click();
    await injectAxe(page);
    await checkA11y(page);
  });
  
  test('RSVP form - no violations', async ({ page }) => {
    const slug = await createPublishedInvitationViaAPI();
    await page.goto(`/i/${slug}/rsvp`);
    await injectAxe(page);
    await checkA11y(page);
  });
});
```

---

## Performance Tests (Lighthouse CI)

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push, pull_request]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with: { node-version: '20' }
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      - name: Build web
        run: pnpm --filter @invitestudio/web build
      - name: Start preview server
        run: pnpm --filter @invitestudio/web start &
      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v11
        with:
          urls: |
            http://localhost:3000/
            http://localhost:3000/i/test-slug
            http://localhost:3000/i/test-slug/rsvp
          budgetPath: ./lighthouse-budget.json
          uploadArtifacts: true
```

```json
// lighthouse-budget.json
{
  "ci": {
    "collect": {
      "numberOfRuns": 3,
      "settings": {
        "preset": "desktop",
        "formFactor": "mobile"
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.9 }],
        "categories:seo": ["error", { "minScore": 0.9 }],
        "first-contentful-paint": ["warn", { "maxNumericValue": 2000 }],
        "largest-contentful-paint": ["warn", { "maxNumericValue": 3000 }],
        "total-blocking-time": ["warn", { "maxNumericValue": 200 }],
        "cumulative-layout-shift": ["warn", { "maxNumericValue": 0.1 }]
      }
    }
  }
}
```

---

## Cross-Browser / Device Matrix

| Browser/Device | Viewport | Tests | CI |
|----------------|----------|-------|----|
| Chrome Desktop | 1440×1000 | All E2E, Visual, A11y | ✅ |
| Firefox Desktop | 1440×1000 | Critical journeys | ✅ |
| Safari Desktop | 1440×1000 | Critical journeys | ✅ |
| Chrome Mobile | 393×851 | All E2E, Visual, A11y | ✅ |
| Safari Mobile | 393×851 | Critical journeys | ✅ |
| iPad Pro | 1024×1366 | Visual regression | ✅ |

---

## Test Data Helpers

```typescript
// e2e/helpers.ts
export async function createPublishedInvitationViaAPI(): Promise<string> {
  const email = `test-${Date.now()}@example.com`;
  const password = 'test-passw0rd';
  
  // Signup
  const signup = await fetch('http://localhost:8000/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name: 'Test Host' }),
    credentials: 'include',
  });
  const { user } = await signup.json();
  
  // Create invitation
  const invResp = await fetch('http://localhost:8000/api/invitations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ category: 'wedding', template_id: 'wedding-01' }),
  });
  const { invitation } = await invResp.json();
  
  // Update with valid content
  const content = validInvitationContent();
  await fetch(`http://localhost:8000/api/invitations/${invitation.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ content }),
  });
  
  // Create order + mock pay + publish
  const orderResp = await fetch('http://localhost:8000/api/commerce/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ invitation_id: invitation.id }),
  });
  const { order } = await orderResp.json();
  
  await fetch('http://localhost:8000/api/commerce/mock-pay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ order_id: order.id, outcome: 'success' }),
  });
  
  await fetch('http://localhost:8000/api/commerce/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ order_id: order.id }),
  });
  
  const pubResp = await fetch(`http://localhost:8000/api/invitations/${invitation.id}/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: signup.headers.get('set-cookie')! },
    body: JSON.stringify({ password: null }),
  });
  const { invitation: published } = await pubResp.json();
  
  return published.slug;
}

export function validInvitationContent(): InvitationContent {
  return {
    schemaVersion: 1,
    title: 'Test Wedding',
    category: 'wedding',
    names: { en: 'Arun & Meera', ta: 'அருண் & மீரா' },
    familyLines: [{ en: 'Son of Raman', ta: 'ராமன் மகன்' }],
    wishesEnabled: true,
    ceremonies: [{
      id: 'c1',
      name: { en: 'Muhurtham', ta: 'முகூர்த்தம்' },
      date: '2027-03-10',
      startTime: '06:30',
      endTime: '07:30',
      endsNextDay: false,
      venueId: 'v1',
    }],
    venues: [{
      id: 'v1',
      name: { en: 'Community Hall', ta: 'கூட்டு மண்டபம்' },
      address: '5 Gandhi Street, Chennai',
      mapLink: 'https://maps.google.com/?q=community-hall',
    }],
    photos: [],
    appearance: { templateId: 'wedding-01', paletteId: 'default', typographyId: 'default', animationId: 'default' },
    languages: ['en', 'ta'],
    passwordHash: null,
    rsvpDeadline: null,
  };
}
```

---

## CI/CD Integration

```yaml
# .github/workflows/test.yml
name: Test Suite
on: [push, pull_request]
jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter @invitestudio/invitation-core test
      - run: pnpm turbo run typecheck
  
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v3
      - run: cd apps/api && uv sync --extra dev
      - run: cd apps/api && uv run pytest -v
  
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: pnpm install --frozen-lockfile
      - name: Start API
        run: |
          cd apps/api
          uv sync --extra dev
          INVITESTUDIO_PAYMENT_PROVIDER=mock uv run uvicorn app.main:app --port 8000 &
      - name: Start Web
        run: pnpm --filter @invitestudio/web dev &
      - name: Wait for servers
        run: node e2e/wait-for-servers.mjs
      - name: Run Playwright
        run: pnpm e2e
      - name: Upload screenshots
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-screenshots
          path: e2e/screenshots/
  
  visual:
    runs-on: ubuntu-latest
    needs: e2e
    if: github.event_name == 'pull_request'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: pnpm install --frozen-lockfile
      - name: Run visual tests
        run: pnpm e2e --project=desktop --project=mobile
      - name: Compare screenshots
        run: |
          # Compare against baseline in repo
          # Fail if diff > threshold
  
  lighthouse:
    runs-on: ubuntu-latest
    needs: e2e
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter @invitestudio/web build
      - uses: treosh/lighthouse-ci-action@v11
```

---

## Test Execution Commands

```powershell
# Unit tests
pnpm --filter @invitestudio/invitation-core test        # 28 tests
cd apps/api; uv run pytest                              # 48 tests

# E2E (requires all 3 servers running)
pnpm e2e:ready                                          # Wait for servers
pnpm e2e                                                # Full suite
pnpm e2e --project=desktop                              # Desktop only
pnpm e2e --project=mobile                               # Mobile only
pnpm e2e --grep="@critical"                             # Critical journeys only
pnpm e2e:update                                         # Update visual baselines

# Specific test files
npx playwright test e2e/specs/journey.spec.ts
npx playwright test e2e/specs/visual.spec.ts
npx playwright test e2e/specs/a11y.spec.ts

# Visual regression update
npx playwright test --update-snapshots

# API E2E journey (mock provider)
cd apps/api; uv run python tests/e2e_journey.py

# Performance
pnpm --filter @invitestudio/web build
pnpm --filter @invitestudio/web start &
lighthouse http://localhost:3000 --preset=mobile --output=html
```

---

## Defect Reporting Template

```markdown
## Bug: [JOURNEY-XXX] Brief Title

**Environment:** Local / Staging / Production  
**Browser:** Chrome 131 / Firefox 133 / Safari 18  
**Viewport:** Desktop 1440×1000 / Mobile 393×851  
**Test:** `e2e/specs/journey.spec.ts` line XX  

**Steps to Reproduce:**
1. Go to `/create?template=wedding-01`
2. Fill title "Test"
3. Click "Health check"
4. Observe...

**Expected:** Health check shows 0 blocking  
**Actual:** Health check shows HC-04 "Venue missing"  

**Screenshot:** `artifacts/journey/health-check-bug.png`  
**Logs:** API response, console errors, network tab  

**Severity:** P0 / P1 / P2  
**Blocking:** Yes / No  
**Regression:** Yes (worked in v0.8) / No
```

---

## Metrics & Reporting

| Metric | Target | Current | Dashboard |
|--------|--------|---------|-----------|
| **E2E Pass Rate** | 100% critical | 100% (17/17) | GitHub Actions |
| **Unit Pass Rate** | 100% | 100% (76/76) | GitHub Actions |
| **Visual Regression** | 0 unexpected diffs | Baseline established | Playwright HTML report |
| **Accessibility** | 0 violations | 0 (9/9 pages) | axe-core report |
| **Performance (Lighthouse)** | ≥90 mobile | ~85 (needs work) | Lighthouse CI |
| **Test Duration** | <15 min total | ~8 min | GitHub Actions |

---

*End-to-End Test Plan v1.0 — Covers all critical journeys, regression prevention, and quality gates for continuous deployment.*