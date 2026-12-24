import { expect, test } from "@playwright/test";

const API_BASE = process.env.API_BASE_URL_INTERNAL ?? "http://localhost:8000";

test.describe("Phase 2: authentication & route protection", () => {
  test("guests are redirected from protected host routes with preserved next target", async ({ page }) => {
    await page.goto("/dashboard/orders");
    await page.waitForURL(/\/auth\?next=%2Fdashboard%2Forders/);
    await page.goto("/create");
    await page.waitForURL(/\/auth\?next=%2Fcreate/);
    await page.goto("/templates");
    await page.waitForURL(/\/auth\?next=%2Ftemplates/);
  });

  test("signup, refresh persistence, /auth redirect-away, logout, login restore, and network-error handling", async ({
    page,
  }) => {
    const email = `auth-e2e-${Date.now()}@example.com`;
    const pw = "StrongPass123!";

    // 1. Signup
    await page.goto("/auth");
    await page.getByRole("button", { name: "Sign up", exact: true }).click();
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password",{exact:true}).fill(pw);
    await page.getByLabel(/Your name/).fill("Auth E2E");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/\/dashboard$/, { timeout: 75_000 });
    await expect(page.getByRole("heading", { name: "My invitations" })).toBeVisible();

    // 2. Refresh keeps session
    await page.reload();
    await expect(page.getByRole("heading", { name: "My invitations" })).toBeVisible();

    // 3. Authenticated user visiting /auth is redirected to /dashboard
    await page.goto("/auth");
    await page.waitForURL(/\/dashboard$/, { timeout: 75_000 });

    // 4. Logout invalidates session
    await page.goto("/dashboard/settings");
    await page.getByRole("main").getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL(/\/$/, { timeout: 75_000 });
    await page.goto("/dashboard/orders");
    await page.waitForURL(/\/auth\?next=%2Fdashboard%2Forders/);

    // 5. Login restores requested protected route
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password",{exact:true}).fill(pw);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/dashboard\/orders$/, { timeout: 75_000 });
    await expect(page.getByRole("heading", { name: /Orders/i })).toBeVisible();

    // 6. Temporary 502 on /api/auth/me shows Retry UI instead of bouncing to /auth
    await page.route("**/api/auth/me", (route) =>
      route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ detail: "Bad Gateway" }) }),
    );
    await page.reload();
    await expect(page.getByRole("heading", { name: "Unable to verify your session" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
    expect(page.url()).toContain("/dashboard/orders");
  });

  test("password recovery flow works end-to-end", async ({ page, request }) => {
    const email = `recover-e2e-${Date.now()}@example.com`;
    const oldPw = "OldPassword123!";
    const newPw = "NewPassword456!";

    // Create account via API
    const signupRes = await request.post(`${API_BASE}/api/auth/signup`, {
      data: { email, password: oldPw, name: "Recover Host" },
    });
    expect(signupRes.ok()).toBeTruthy();

    await page.goto("/auth");
    await page.getByRole("button", { name: "Forgot password?" }).click();
    await page.getByLabel("Email address").fill(email);
    await page.getByRole("button", { name: "Send reset code" }).click();
    await expect(page.getByRole("heading", { name: "Enter your reset code" })).toBeVisible();

    // Fetch mock dev code
    const otpRes = await request.get(`${API_BASE}/api/auth/dev-otp?email=${encodeURIComponent(email)}`);
    expect(otpRes.ok()).toBeTruthy();
    const { code } = (await otpRes.json()) as { code: string };

    await page.getByLabel("Verification code").fill(code);
    await page.getByLabel("New password").fill(newPw);
    await page.getByRole("button", { name: /Reset password/ }).click();
    await page.waitForURL(/\/dashboard$/, { timeout: 75_000 });
  });
});

test("an anonymous design survives sign-up, saves to the account and can be reopened",async({page})=>{
  await page.goto("/studio?template=wedding-08");
  await page.getByLabel("Card headline — English",{exact:true}).fill("QA wedding");
  await page.locator("summary").filter({hasText:"Save"}).click();
  await page.getByRole("button",{name:"Sign in & save"}).click();
  await expect(page.getByText(/Your design is waiting/)).toBeVisible();
  await page.getByRole("button",{name:"Sign up",exact:true}).click();
  await page.getByLabel("Email address").fill("design-"+Date.now()+"@example.invalid");
  await page.getByLabel("Password",{exact:true}).fill("TestExample14!");
  await page.getByRole("button",{name:"Create account"}).click();
  await expect(page).toHaveURL(/create\?invitation=/);
  await page.reload();
  await expect(page.getByLabel("Card headline — English",{exact:true})).toHaveValue("QA wedding");
  await page.goto("/dashboard");
  await expect(page.getByText("QA wedding",{exact:true}).first()).toBeVisible();
});
