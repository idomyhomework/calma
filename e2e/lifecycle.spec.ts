import { test, expect, type Page } from "@playwright/test";

const PAST_DAY = "/day/2020-01-15";

const taskButton = (page: Page, title: string) =>
  page.getByRole("button", { name: title, exact: true });

async function addTask(page: Page, title: string) {
  await page.getByLabel("Новое дело").fill(title);
  await page.getByRole("button", { name: "Добавить" }).click();
  await expect(taskButton(page, title)).toBeVisible();
}

async function openActions(page: Page, title: string) {
  await page.getByRole("button", { name: `Действия для «${title}»` }).click();
}

test("a Task on a past Day can be edited, let go, reopened, deleted and undone", async ({
  page,
}) => {
  await page.goto(PAST_DAY);
  await addTask(page, "Позвнить маме");

  await taskButton(page, "Позвнить маме").click();
  await page.getByLabel("Название дела").fill("Позвонить маме");
  await page.keyboard.press("Enter");
  await expect(taskButton(page, "Позвонить маме")).toBeVisible();

  await openActions(page, "Позвонить маме");
  await page.getByRole("button", { name: "Отпустить" }).click();
  await expect(page.getByText("отпущено")).toBeVisible();
  await expect(page.getByRole("button", { name: "На сегодня" })).toBeHidden();

  await openActions(page, "Позвонить маме");
  await page.getByRole("button", { name: "Вернуть" }).click();
  await expect(page.getByText("отпущено")).toBeHidden();

  await openActions(page, "Позвонить маме");
  await page.getByRole("button", { name: "Удалить" }).click();
  await expect(taskButton(page, "Позвонить маме")).toBeHidden();
  await page.getByRole("button", { name: "Отменить" }).click();
  await expect(taskButton(page, "Позвонить маме")).toBeVisible();

  await expect(async () => {
    await page.reload();
    await expect(taskButton(page, "Позвонить маме")).toBeVisible({
      timeout: 500,
    });
    await expect(page.getByText("отпущено")).toBeHidden();
  }).toPass();
});

test("an unfinished Task stays on its past Day until moved to today", async ({
  page,
}) => {
  await page.goto(PAST_DAY);
  await addTask(page, "Купить хлеб");

  await page.goto("/");
  await expect(page.getByText("Купить хлеб")).toBeHidden();

  await page.goto(PAST_DAY);
  await page.getByRole("button", { name: "На сегодня" }).click();
  await expect(page.getByText("Купить хлеб")).toBeHidden();

  await page.getByRole("link", { name: "Вернуться к сегодня" }).click();
  await expect(taskButton(page, "Купить хлеб")).toBeVisible();
  await expect(page.getByRole("button", { name: "На сегодня" })).toBeHidden();
});
