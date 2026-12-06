import { test, expect } from "@playwright/test";
import { createAndLogin } from "./helpers";

test.describe("Profile", () => {
  test("logged-in user can open the edit modal and update their name", async ({ page }) => {
    const { name } = await createAndLogin(page);
    await page.goto("/profile");

    // The header h1 shows the current name.
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    // Open the edit modal via the new "Profili Düzenle" button.
    await page.getByRole("button", { name: /Profili Düzenle/ }).click();

    // Modal heading.
    await expect(page.getByRole("heading", { name: "Profili Düzenle" })).toBeVisible();

    // Change the name and save.
    const newName = "Updated Tester";
    await page.getByLabel("Ad Soyad").fill(newName);
    await page.getByRole("button", { name: "Değişiklikleri Kaydet" }).click();

    // Header reflects the new name.
    await expect(page.getByRole("heading", { level: 1, name: newName })).toBeVisible();
  });

  test("unauthenticated user sees the sign-in prompt on /profile", async ({ page }) => {
    await page.goto("/profile");
    await expect(page.getByText("Deneyiminizi Yükseltin")).toBeVisible();
  });
});
