import { test, expect } from "@playwright/test";

test("a Task added on Today and marked done is still there after reload", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByLabel("Новое дело").fill("Купить хлеб");
  await page.getByRole("button", { name: "Добавить" }).click();
  await page
    .getByRole("checkbox", { name: "Отметить «Купить хлеб» сделанным" })
    .check();

  const checkbox = page.getByRole("checkbox", {
    name: "Отметить «Купить хлеб» сделанным",
  });

  await expect(async () => {
    await page.reload();
    await expect(page.getByText("Купить хлеб")).toBeVisible();
    await expect(checkbox).toBeChecked({ timeout: 500 });
  }).toPass();
});
