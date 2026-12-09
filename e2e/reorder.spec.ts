import { test, expect, type Page } from "@playwright/test";

const titles = (page: Page) =>
  page.locator("main li button[title]").allTextContents();

test("Tasks reorder with the keyboard and keep the order after reload", async ({
  page,
}) => {
  await page.goto("/day/2026-11-10");
  for (const title of ["A", "B", "C"]) {
    await page.getByLabel("Новое дело").fill(title);
    await page.getByRole("button", { name: "Добавить" }).click();
    await expect(
      page.getByRole("button", { name: title, exact: true }),
    ).toBeVisible();
  }

  const announcement = page.getByRole("status");
  await page.getByRole("button", { name: "Переместить «C»" }).focus();
  await page.keyboard.press("Space");
  await expect(announcement).toContainText("«C» на месте 3 из 3");
  // dnd-kit starts listening for arrow keys in a setTimeout after Space;
  // a person is never this fast, but a loaded test runner can be.
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowUp");
  await expect(announcement).toContainText("на месте 2 из 3");
  await page.keyboard.press("ArrowUp");
  await expect(announcement).toContainText("на месте 1 из 3");
  await page.keyboard.press("Space");

  await expect.poll(() => titles(page)).toEqual(["C", "A", "B"]);
  await expect(async () => {
    await page.reload();
    expect(await titles(page)).toEqual(["C", "A", "B"]);
  }).toPass();
});
