import { test, expect, type Page } from "@playwright/test";

const dayCell = (page: Page) => page.getByRole("link", { name: /15 января/ });

test("a Mood Check-in colors its Day in the month calendar until it is cleared", async ({
  page,
}) => {
  await page.goto("/day/2020-01-15");
  await page.getByRole("button", { name: "Неплохо" }).click();

  await expect(async () => {
    await page.goto("/calendar/2020-01");
    await expect(dayCell(page)).toHaveAccessibleName(/— Неплохо$/, {
      timeout: 500,
    });
  }).toPass();
  await expect(dayCell(page)).toHaveClass(/bg-mood-4/);

  await dayCell(page).click();
  const chosen = page.getByRole("button", { name: "Неплохо" });
  await expect(chosen).toHaveAttribute("aria-pressed", "true");
  await chosen.click();
  await expect(chosen).toHaveAttribute("aria-pressed", "false");

  await expect(async () => {
    await page.goto("/calendar/2020-01");
    await expect(dayCell(page)).not.toHaveAccessibleName(/Неплохо/, {
      timeout: 500,
    });
  }).toPass();
  await expect(dayCell(page)).not.toHaveClass(/bg-mood/);
});

test("a Day after today offers no Mood Check-in", async ({ page }) => {
  await page.goto("/day/2099-01-01");

  await expect(page.getByLabel("Новое дело")).toBeVisible();
  await expect(page.getByRole("button", { name: "Неплохо" })).toHaveCount(0);
});
