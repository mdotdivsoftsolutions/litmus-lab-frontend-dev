import { test, expect } from "@playwright/test";

const PROTECTED = ["/lab/dashboard", "/lab/bookings", "/lab/tests", "/lab/profile"];

for (const route of PROTECTED) {
  test(`logged-out visit to ${route} redirects to login`, async ({ page }) => {
    await page.goto(route);
    await expect(page).toHaveURL(/login/, { timeout: 15_000 });
  });
}

test("wrong credentials show an error and stay on login", async ({ page }) => {
  await page.goto("/laboratory/login");
  await page.getByRole("textbox", { name: "Email" }).fill("nobody@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("wrong-password-123");
  await page.getByRole("button", { name: /Sign in/i }).click();
  await expect(page.getByText(/invalid|incorrect|not found|failed|wrong/i).first()).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/login/);
});

test("lab login works with real credentials (set E2E_LAB_EMAIL / E2E_LAB_PASSWORD)", async ({ page }) => {
  const email = process.env.E2E_LAB_EMAIL;
  const password = process.env.E2E_LAB_PASSWORD;
  test.skip(!email || !password, "lab credentials not provided");
  await page.goto("/laboratory/login");
  await page.getByRole("textbox", { name: "Email" }).fill(email!);
  await page.getByRole("textbox", { name: "Password" }).fill(password!);
  await page.getByRole("button", { name: /Sign in/i }).click();
  await expect(page).toHaveURL(/\/lab\/dashboard/, { timeout: 20_000 });
  for (const p of ["bookings", "tests", "packages", "schedule", "employees", "profile"]) {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/lab/${p}`);
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {});
    await expect(page).toHaveURL(new RegExp(`/lab/${p}`));
    expect(errors, `JS errors on /lab/${p}`).toEqual([]);
  }
});
