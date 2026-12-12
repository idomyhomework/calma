import type { Page } from "@playwright/test";

/**
 * Leaves the open Day and comes back through links, so it is read from storage again.
 * The screen shows a change before it is stored, and a page load right then could lose it.
 */
export async function reopenDay(page: Page) {
  await page.getByRole("link", { name: "Следующий день" }).click();
  await page.getByRole("link", { name: "Предыдущий день" }).click();
}
