import { test, expect, type Page } from "@playwright/test";
import { reopenDay } from "./helpers.ts";
const dayCell = (page: Page) => page.getByRole("link", { name: /15 января/ });

test("a Mood Check-in colors its Day in the month calendar until it is cleared", async ({
  page,
}) => {
  const mood = page.getByRole("button", { name: "Неплохо" });
  await page.goto("/day/2020-01-15");
  await mood.click();
  await reopenDay(page);
  await expect(mood).toHaveAttribute("aria-pressed", "true");

  await page.goto("/calendar/2020-01");
  await expect(dayCell(page)).toHaveAccessibleName(/— Неплохо$/);
  await expect(dayCell(page)).toHaveClass(/bg-mood-4/);

  await dayCell(page).click();
  await expect(mood).toHaveAttribute("aria-pressed", "true");
  await mood.click();
  await reopenDay(page);
  await expect(mood).toHaveAttribute("aria-pressed", "false");

  await page.goto("/calendar/2020-01");
  await expect(dayCell(page)).toBeVisible();
  await expect(dayCell(page)).not.toHaveAccessibleName(/Неплохо/);
  await expect(dayCell(page)).not.toHaveClass(/bg-mood/);
});

test("a Day after today offers no Mood Check-in", async ({ page }) => {
  await page.goto("/day/2099-01-01");

  await expect(page.getByLabel("Новое дело")).toBeVisible();
  await expect(page.getByRole("button", { name: "Неплохо" })).toHaveCount(0);
});
