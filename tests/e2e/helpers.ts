import { Page, expect } from "@playwright/test";

// Build a unique email per test run so signup/login tests never collide.
export function uniqueEmail(prefix = "tester") {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${prefix}-${stamp}@glamour.test`;
}

// Sign up via the signup form. Leaves the user on /login.
export async function signup(page: Page, name: string, email: string, password: string) {
  await page.goto("/signup");
  await page.getByLabel("Ad Soyad").fill(name);
  await page.getByLabel("E-posta Adresi").fill(email);
  await page.getByLabel("Şifre").fill(password);
  // Signup alerts and redirects to /login — auto-accept the alert.
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Kaydol" }).click();
  await expect(page).toHaveURL(/\/login/);
}

// Log in via the login form. Lands on home (or returnTo).
export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-posta Adresi").fill(email);
  await page.getByLabel("Şifre").fill(password);
  await page.getByRole("button", { name: "Giriş Yap" }).click();
}

// Convenience: signup + login.
export async function createAndLogin(page: Page) {
  const email = uniqueEmail();
  const password = "test1234";
  const name = "Test User";
  await signup(page, name, email, password);
  await login(page, email, password);
  await expect(page).toHaveURL("/");
  return { email, password, name };
}

// Add the first product on /products to the cart. Returns the product name
// (read from the product card before clicking).
export async function addFirstProductToCart(page: Page) {
  await page.goto("/products");
  const addButton = page.getByRole("button", { name: "Sepete Ekle" }).first();
  await addButton.waitFor({ state: "visible", timeout: 15_000 });
  // Capture the name from the same card via the surrounding "group" element.
  const card = addButton.locator("xpath=ancestor::*[contains(concat(' ', normalize-space(@class), ' '), ' group ')][1]");
  const productName = (await card.locator("h3").first().textContent())?.trim() ?? "";
  await addButton.click();
  // Verify by visiting the cart page — survives any in-card UI variance.
  await page.goto("/cart");
  await expect(page.getByText("Alışveriş Sepeti")).toBeVisible({ timeout: 10_000 });
  return productName;
}
