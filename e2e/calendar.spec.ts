import { test, expect } from "@playwright/test";

test("a Day opens from the month calendar, and back returns to that month", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Календарь" }).click();
  await expect(page).toHaveURL("/calendar");

  await page.getByRole("link", { name: "Предыдущий месяц" }).click();
  await expect(page).toHaveURL(/\/calendar\/\d{4}-\d{2}$/);
  const month = new URL(page.url()).pathname.split("/").at(-1);
  await page.getByRole("link", { name: /^\D*, 15 / }).click();
  await expect(page).toHaveURL(`/day/${month}-15`);

  await page.goBack();
  await expect(page).toHaveURL(`/calendar/${month}`);
});

test("the week starts on Monday in Russia", async ({ page }) => {
  await page.goto("/calendar/2026-12");
  const cells = page.locator(".grid > *");
  await expect(cells.nth(0)).toHaveText("пн");
  await expect(cells.nth(8)).toHaveText("1"); // 7 names, 1 blank, then Tuesday the 1st
});

test("the week can be set to start on Sunday, and it stays after reload", async ({
  page,
}) => {
  await page.goto("/calendar/2026-12");
  await page.getByLabel("Начало недели").selectOption("7");

  const cells = page.locator(".grid > *");
  await expect(cells.nth(0)).toHaveText("вс");
  await expect(cells.nth(9)).toHaveText("1"); // 7 names, 2 blanks (Sun, Mon), Tuesday the 1st

  await expect(async () => {
    await page.reload();
    await expect(cells.nth(0)).toHaveText("вс", { timeout: 500 });
  }).toPass();
});
