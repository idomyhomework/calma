import { test, expect } from "@playwright/test";

for (const path of ["/day/2020-01-15", "/calendar", "/goals", "/sessions"]) {
  test(`the Thought capture button is on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.getByRole("button", { name: "Записать мысль", exact: true }),
    ).toBeVisible();
  });
}

test("a Day after today offers no Thought capture", async ({ page }) => {
  await page.goto("/day/2099-01-01");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Записать мысль", exact: true }),
  ).toBeHidden();
});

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

test("a Thought added and a specific date, shows up on this date.", async ({
  page,
}) => {
  await page.goto("/day/2026-01-15");
  await expect(page.getByRole("heading", { name: "Четверг" })).toBeVisible();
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

test("Thoughts are sorted by time. Morning thought shows up before an evening thought", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Сегодня" })).toBeVisible();
  // evening thought
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Мысль" }).fill("Вечерняя мысль");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByLabel("Время").fill("18:00");
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  // morning thought
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Мысль" }).fill("Утренняя мысль");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByLabel("Время").fill("09:00");
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  await expect(
    page.getByRole("listitem").filter({ hasText: "мысль" }),
  ).toHaveText([/Утренняя/, /Вечерняя/]);
});

test("A thought can contain emotions and user can select them.", async ({
  page,
}) => {
  await page.goto("/day/2026-01-15");
  await expect(page.getByRole("heading", { name: "Четверг" })).toBeVisible();
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Мысль" }).fill("Вечерняя мысль");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByLabel("Время").fill("18:00");
  await page.getByRole("dialog").getByText("Тревога").click();
  await page.getByRole("dialog").getByText("Усталость").click();
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  const thought = page
    .getByRole("listitem")
    .filter({ hasText: "Вечерняя мысль" });
  await expect(thought).toContainText("Тревога");
  await expect(thought).toContainText("Усталость");
});

test("User can add to discuss when creating new thought.", async ({ page }) => {
  await page.goto("/day/2026-01-15");
  await expect(page.getByRole("heading", { name: "Четверг" })).toBeVisible();
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Мысль" }).fill("Вечерняя мысль");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByLabel("Время").fill("18:00");
  await page.getByRole("checkbox", { name: "Обсудить", exact: false }).click();
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  const thought = page
    .getByRole("listitem")
    .filter({ hasText: "Вечерняя мысль" });
  await expect(
    thought.getByRole("button", { name: "Обсудить на сессии" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a Thought can be unmarked and marked To discuss on its Day", async ({
  page,
}) => {
  await page.goto("/day/2026-01-15");
  await expect(page.getByRole("heading", { name: "Четверг" })).toBeVisible();
  await page
    .getByRole("button", { name: "Записать мысль", exact: true })
    .click();
  await page.getByRole("textbox", { name: "Мысль" }).fill("Вечерняя мысль");
  await page.getByRole("dialog").getByText("Тяжело").click();
  await page.getByRole("checkbox", { name: "Обсудить на сессии" }).click();
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  const mark = page
    .getByRole("listitem")
    .filter({ hasText: "Вечерняя мысль" })
    .getByRole("button", { name: "Обсудить на сессии" });
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await mark.click();
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await mark.click();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
});
