import { test, expect, type Page } from "@playwright/test";

const PAST_DAY = "/day/2020-01-15";

async function addTask(page: Page, title: string) {
  await page.getByLabel("Новое дело").fill(title);
  await page.getByRole("button", { name: "Добавить" }).click();
  await expect(page.getByText(title)).toBeVisible();
}

test("a Backup exported in one browser brings everything back in a fresh one", async ({
  page,
  browser,
}, testInfo) => {
  await page.goto(PAST_DAY);
  await addTask(page, "Позвонить маме");
  await page.getByRole("button", { name: "Неплохо" }).click();

  // Links, not goto: a page load could cut off the Mood Check-in being saved.
  await page.getByRole("link", { name: "Сегодня", exact: true }).click();
  await page.getByRole("link", { name: /сохраните копию/ }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Сохранить копию" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(
    /^calma-backup-\d{4}-\d{2}-\d{2}\.json$/,
  );
  const file = testInfo.outputPath("calma-backup.json");
  await download.saveAs(file);

  const freshContext = await browser.newContext();
  const fresh = await freshContext.newPage();
  await fresh.goto(PAST_DAY);
  await addTask(fresh, "Дело до импорта");

  await fresh.goto("/backup");
  await fresh.getByLabel("Загрузить из файла").setInputFiles(file);
  await expect(fresh.getByRole("alert")).toContainText("заменят всё");
  await fresh.getByRole("button", { name: "Заменить" }).click();
  await expect(fresh.getByRole("status")).toContainText("Готово");

  await fresh.goto(PAST_DAY);
  await expect(fresh.getByText("Позвонить маме")).toBeVisible();
  await expect(fresh.getByRole("button", { name: "Неплохо" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(fresh.getByText("Дело до импорта")).toHaveCount(0);

  await freshContext.close();
});
