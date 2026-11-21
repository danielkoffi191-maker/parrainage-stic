import { test, expect } from "@playwright/test";

test("la page d'accueil mène à la page d'accès", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Bienvenue sur la plateforme")).toBeVisible();

  await page.getByRole("link", { name: "Connectez-vous" }).click();
  await expect(page).toHaveURL(/\/acces$/);
  await expect(page.getByRole("link", { name: "Se connecter" })).toHaveCount(2);
});