import { test, expect } from "@playwright/test";
import { reopenDay } from "./helpers.ts";

test("a Task added on Today and marked done is still there after reload", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByLabel("Новое дело").fill("Купить хлеб");
  await page.getByRole("button", { name: "Добавить" }).click();
  const checkbox = page.getByRole("checkbox", {
    name: "Отметить «Купить хлеб» сделанным",
  });
  await checkbox.check();
  await reopenDay(page);
  await expect(checkbox).toBeChecked();

  await page.reload();

  await expect(page.getByText("Купить хлеб")).toBeVisible();
  await expect(checkbox).toBeChecked();
});
