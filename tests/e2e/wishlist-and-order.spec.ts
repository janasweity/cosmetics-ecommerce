import { test, expect } from "@playwright/test";
import { addFirstProductToCart, createAndLogin } from "./helpers";

test.describe("Wishlist", () => {
  test("toggling the heart on a product card adds it to the wishlist", async ({ page }) => {
    await page.goto("/products");
    const heart = page
      .getByRole("button", { name: "İstek listesine ekle" })
      .first();
    await heart.waitFor({ state: "visible", timeout: 15_000 });
    await heart.click();
    // Visit wishlist page — should not be empty.
    await page.goto("/wishlist");
    // If the page renders any "Sepete Ekle" buttons, there's at least one item.
    await expect(page.getByRole("button", { name: "Sepete Ekle" }).first()).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("Place an order end-to-end", () => {
  test("logged-in user can complete checkout", async ({ page }) => {
    await createAndLogin(page);
    await addFirstProductToCart(page);

    await page.goto("/cart");
    await page.getByRole("button", { name: "Ödemeye Geç" }).click();
    await expect(page).toHaveURL(/\/checkout/);

    // Fill the checkout form. There are several labels with the same text;
    // use placeholder selectors where labels collide.
    await page.getByPlaceholder("Ahmet", { exact: true }).fill("Ahmet");
    await page.getByPlaceholder("Yılmaz", { exact: true }).fill("Yılmaz");
    await page.getByPlaceholder("ornek@eposta.com").fill("buyer@glamour.test");
    await page.getByPlaceholder("Atatürk Cad. No: 12").fill("Atatürk Cad. No: 12");
    await page.getByPlaceholder("İstanbul").fill("İstanbul");
    await page.getByPlaceholder("34000").fill("34000");
    await page.getByPlaceholder("+90 (555) 123 4567").fill("+90 555 123 4567");
    await page.getByPlaceholder("4242 4242 4242 4242").fill("4242 4242 4242 4242");
    await page.getByPlaceholder("AA/YY").fill("12/29");
    await page.getByPlaceholder("123", { exact: true }).fill("123");
    await page.getByPlaceholder("Ahmet Yılmaz", { exact: true }).fill("Ahmet Yılmaz");

    await page.getByRole("button", { name: "Siparişi Tamamla" }).click();
    await expect(page.getByText("Sipariş Onaylandı!")).toBeVisible({ timeout: 15_000 });
  });
});
