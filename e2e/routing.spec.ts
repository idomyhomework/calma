import { test, expect } from "@playwright/test";

test("a Day has its own URL that survives a reload and the back button", async ({
  page,
}) => {
  await page.goto("/day/2026-11-03");
  await page.getByLabel("Новое дело").fill("Записаться к врачу");
  await page.getByRole("button", { name: "Добавить" }).click();
  await expect(page.getByText("Записаться к врачу")).toBeVisible();

  await page.reload();
  await expect(page.getByText("Записаться к врачу")).toBeVisible();
  await expect(page.getByRole("link", { name: "Календарь" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.getByRole("link", { name: "Сегодня", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByText("Записаться к врачу")).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL("/day/2026-11-03");
  await expect(page.getByText("Записаться к врачу")).toBeVisible();
});

test("an invalid Day URL leads back to Today", async ({ page }) => {
  await page.goto("/day/2026-02-30");
  await expect(page).toHaveURL("/");
});
