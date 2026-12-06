import { test, expect } from "@playwright/test";

// Smoke tests — every public page renders without crashing.
test.describe("Public pages render", () => {
  test("home page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("GLAMOUR").first()).toBeVisible();
  });

  test("products page loads and shows at least one product", async ({ page }) => {
    await page.goto("/products");
    // First product card's Sepete Ekle button proves the grid rendered.
    await expect(page.getByRole("button", { name: "Sepete Ekle" }).first()).toBeVisible({ timeout: 15_000 });
  });

  test("categories page loads", async ({ page }) => {
    await page.goto("/categories");
    await expect(page).toHaveURL(/\/categories/);
    await expect(page.locator("body")).toBeVisible();
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("button", { name: "Giriş Yap" })).toBeVisible();
  });

  test("signup page loads", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByRole("button", { name: "Kaydol" })).toBeVisible();
  });

  test("cart page shows empty state for new visitor", async ({ page }) => {
    await page.goto("/cart");
    await expect(page.getByText("Sepetiniz Boş")).toBeVisible();
  });
});
