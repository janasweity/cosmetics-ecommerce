import { test, expect } from "@playwright/test";
import { addFirstProductToCart, signup, login, uniqueEmail } from "./helpers";

// This is the core requirement: guests cannot complete an order.
test.describe("Checkout requires sign-in", () => {
  test("guest clicking Ödemeye Geç is redirected to /login?returnTo=/checkout", async ({ page }) => {
    await addFirstProductToCart(page);
    await page.goto("/cart");
    await page.getByRole("button", { name: "Ödemeye Geç" }).click();
    await expect(page).toHaveURL(/\/login\?returnTo=(?:%2F|\/)checkout/);
  });

  test("guest typing /checkout directly is bounced to login", async ({ page }) => {
    await addFirstProductToCart(page);
    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/login\?returnTo=(?:%2F|\/)checkout/);
  });

  test("cart survives login — items still there after authenticating", async ({ page }) => {
    const productName = await addFirstProductToCart(page);
    await page.goto("/cart");
    await page.getByRole("button", { name: "Ödemeye Geç" }).click();

    // We're now on login with returnTo set.
    await expect(page).toHaveURL(/\/login\?returnTo=(?:%2F|\/)checkout/);

    // Create an account and log in. Login should respect returnTo and drop us on /checkout.
    const email = uniqueEmail("cartkeep");
    await signup(page, "Test User", email, "test1234");
    // After signup we're back at /login (returnTo is preserved through the signup link too,
    // but this test enters /login directly via helper, so re-add the param):
    await page.goto(`/login?returnTo=${encodeURIComponent("/checkout")}`);
    await page.getByLabel("E-posta Adresi").fill(email);
    await page.getByLabel("Şifre").fill("test1234");
    await page.getByRole("button", { name: "Giriş Yap" }).click();

    // Lands on /checkout (not /).
    await expect(page).toHaveURL(/\/checkout/);
    // The product is still there.
    await expect(page.getByText(productName)).toBeVisible();
  });
});
