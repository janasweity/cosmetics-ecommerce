import { test, expect } from "@playwright/test";
import { signup, login, uniqueEmail } from "./helpers";

test.describe("Authentication", () => {
  test("signup creates an account and redirects to login", async ({ page }) => {
    const email = uniqueEmail("signup");
    await signup(page, "Test User", email, "test1234");
    await expect(page).toHaveURL(/\/login/);
  });

  test("login with valid credentials lands on home", async ({ page }) => {
    const email = uniqueEmail("login");
    await signup(page, "Test User", email, "test1234");
    await login(page, email, "test1234");
    await expect(page).toHaveURL("/");
  });

  test("login with wrong password shows error", async ({ page }) => {
    const email = uniqueEmail("badpw");
    await signup(page, "Test User", email, "test1234");
    await login(page, email, "wrongpassword");
    await expect(page.getByText("Geçersiz e-posta veya şifre")).toBeVisible();
  });

  test("logout clears the session", async ({ page }) => {
    const email = uniqueEmail("logout");
    await signup(page, "Test User", email, "test1234");
    await login(page, email, "test1234");
    await page.goto("/profile");
    await page.getByRole("button", { name: "Çıkış Yap" }).click();
    // Profile should now show the unauth state.
    await expect(page.getByText("Deneyiminizi Yükseltin")).toBeVisible();
  });
});
