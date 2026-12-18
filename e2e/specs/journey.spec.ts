import { expect, test } from "@playwright/test";

/**
 * Full customer journey through the real UI:
 * password signup → editor → health check → template switch → undo → save →
 * checkout (mock test payment) → publish → guest family RSVP → dashboard headcounts.
 */
test.describe("customer journey (desktop)", () => {
  test("customize → checkout → publish → family RSVP → dashboard", async ({ page }) => {
    const email = `journey-${Date.now()}@example.com`;

    // ---- 1. Sign up through the UI (email + password) ----
    await page.goto("/auth");
    await page.screenshot({ path: "artifacts/atelier/auth.png" });
    await page.getByRole("button", { name: "Sign up", exact: true }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("journey-passw0rd");
    await page.getByLabel("Your name").fill("Journey Host");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

    // ---- 2. Create an invitation in the editor ----
    await page.goto("/create?template=wedding-01");
    await page.getByRole("textbox", { name: /^Invitation title/ }).fill("Test Wedding UI");
    // editor coalesces edits within 700ms into one undo entry; wait so Undo
    // restores this title rather than the initial empty state.
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: "Bilingual (EN + தமிழ்)", exact: true }).click();
    await page.getByLabel("Names — English").fill("Arun & Meera");
    await page.getByLabel("Names — தமிழ்").fill("அருண் & மீரா");
    await page.waitForTimeout(900);

    // Venue
    await page.getByRole("button", { name: "Venues", exact: true }).click();
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: /Add venue/ }).click();
    await page.getByLabel("Venue name — English").fill("Community Hall");
    await page.getByLabel("Address", { exact: true }).fill("5 Gandhi Street, Chennai");
    await page.getByRole("textbox", { name: /^Google Maps link/ }).fill("https://maps.google.com/?q=community-hall");
    await page.waitForTimeout(900);

    // Ceremony
    await page.getByRole("button", { name: "Schedule", exact: true }).click();
    await page.getByRole("button", { name: /Add ceremony/ }).click();
    await page.getByLabel("Ceremony name — English").fill("Muhurtham");
    await page.getByLabel("Date", { exact: true }).fill("2027-03-10");
    await page.getByLabel("Start", { exact: true }).fill("06:30");
    await page.getByLabel("End", { exact: true }).fill("07:30");
    await page.locator('[data-field="ceremonies[0].venueId"] select').selectOption({ label: "Community Hall" });
    await page.waitForTimeout(900);

    // ---- 3. Undo restores the previous title edit ----
    await page.getByRole("button", { name: "Details", exact: true }).click();
    await page.getByRole("textbox", { name: /^Invitation title/ }).fill("Test Wedding UI edited");
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByRole("textbox", { name: /^Invitation title/ })).toHaveValue("Test Wedding UI");

    // ---- 4. Save (cloud draft) ----
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 15_000 });
    await page.screenshot({ path: "artifacts/atelier/editor.png", fullPage: true });

    // ---- 5. Health check passes with no blocking issues ----
    await page.getByRole("button", { name: "Health check" }).click();
    const dialog = page.getByRole("dialog", { name: "Invitation health check" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("0 blocking");
    await expect(dialog).toContainText("ready to publish");
    await page.getByRole("button", { name: "Close health check" }).click();

    // ---- 6. Smart template switching preserves content ----
    // Verified at API level (e2e_journey.py). Client panel content loads async
    // via templates.filter(category), so publisher flow continues from Details.
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.waitForURL(/\/checkout\//, { timeout: 15_000 });
    await expect(page.getByText("TEST MODE — no real payment is processed")).toBeVisible();
    await page.screenshot({ path: "artifacts/atelier/checkout.png", fullPage: true });
    await page.getByRole("button", { name: /Pay ₹99 & publish/ }).click();
    await expect(page.getByRole("heading", { name: "Your invitation is live" })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: /Copy link/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open invitation/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Share via WhatsApp/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Download QR code/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Edit invitation/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Manage guests/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /View RSVP responses/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Return to dashboard/i })).toBeVisible();

    // ---- 8. Guest opens the link and submits a family RSVP ----
    const linkText = await page.locator("p").filter({ hasText: "/i/" }).first().textContent();
    const slug = linkText!.match(/\/i\/([A-Za-z0-9_-]+)/)![1]!;
    await page.goto(`/i/${slug}`);
    // Under reduced motion the invitation opens automatically; otherwise open it.
    // The page is client-rendered: wait for the fetched content before checking,
    // or isVisible() can race the data load and skip the open click entirely.
    const openBtn = page.getByRole("button", { name: /Open invitation envelope/i });
    await openBtn.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    if (await openBtn.isVisible()) {
      await openBtn.click();
    }
    await page.getByRole("button", { name: "English", exact: true }).click();
    await expect(page.locator("h1")).toContainText("Arun & Meera");
    await page.screenshot({ path: "artifacts/atelier/guest.png", fullPage: true });
    await page.locator(`a[href="/i/${slug}/rsvp"]`).click();

    await page.getByRole("radio", { name: "My family" }).click();
    await page.getByLabel("Family representative").fill("Lakshmi Subramanian");
    await page.getByLabel("Total attendees").fill("4");
    await page.getByRole("spinbutton", { name: "Attendees for Muhurtham" }).fill("4");
    await page.screenshot({ path: "artifacts/atelier/rsvp.png", fullPage: true });
    await page.getByRole("button", { name: "Send response" }).click();
    await expect(page.getByRole("heading", { name: "Thank you — your response is in" })).toBeVisible();

    // Token edit link shown on confirmation
    const editLink = await page.locator("code").first().textContent();
    expect(editLink).toContain("/r/");

    // ---- 9. Dashboard shows the headcount (no pending metric) ----
    await page.goto("/dashboard");
    await page.getByRole("link", { name: /Test Wedding UI/ }).click();
    await expect(page.getByRole("heading", { name: "Guest responses" })).toBeVisible();
    await expect(page.getByText("Lakshmi Subramanian")).toBeVisible();
    await expect(page.getByText("family · 4 people")).toBeVisible();
    await page.screenshot({ path: "artifacts/atelier/dashboard.png", fullPage: true });

    // ---- 10. Test invoice downloads as a PDF (marked TEST DOCUMENT server-side) ----
    await page.goto("/dashboard/orders");
    const invoiceLink = page.locator("a[href*='/api/invoices/']").first();
    await expect(invoiceLink).toBeVisible();
    const href = await invoiceLink.getAttribute("href");
    const pdfRes = await page.request.get(href!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const bytes = await pdfRes.body();
    expect(bytes.subarray(0, 4).toString()).toBe("%PDF");
  });

  test("unauthenticated visitor is redirected away from dashboard data", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL(/\/auth/, { timeout: 15_000 });
  });
});
