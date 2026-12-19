import { test, expect } from "@playwright/test";

for (const path of ["/day/2020-01-15", "/calendar", "/goals", "/sessions"]) {
  test(`the Thought capture button is on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.getByRole("button", { name: "Записать мысль", exact: true }),
    ).toBeVisible();
  });
}

test("Thought can be added from the calendar screen and it appears on today's date.", async ({
  page,
}) => {
  await page.goto("/calendar");
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Мысль" })
    .fill("Боюсь завтрашнего разговора");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goto("/");
  await expect(page.getByText("Боюсь завтрашнего разговора")).toBeVisible();
});

test("a Thought captured on today's Day shows at once", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Сегодня" })).toBeVisible();
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Мысль" })
    .fill("Боюсь завтрашнего разговора");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("Боюсь завтрашнего разговора")).toBeVisible();
});
