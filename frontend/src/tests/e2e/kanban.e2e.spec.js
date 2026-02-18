import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page, request }) => {
  // Reset backend memory
  await request.post("http://localhost:5000/reset");

  await page.goto("/");

  // If Clear All button exists, click it
  const clearButton = page.locator("text=Clear All");
  if (await clearButton.isVisible()) {
    await clearButton.click();
  }
});

test.describe("Kanban Board E2E", () => {
  test("User can create and delete a task", async ({ page }) => {
  await page.fill('input[placeholder="Enter new task..."]', "E2E Task");
  await page.click("text=Add Task");

  const task = page.getByText("E2E Task").first();
  await expect(task).toBeVisible();

  // Target delete button inside same card more precisely
  const card = page.locator('[data-testid^="task-"]').filter({
    hasText: "E2E Task",
  });

  await card.locator("button", { hasText: "Delete" }).click({ force: true });

  // Wait until it is gone
  await expect(page.getByText("E2E Task")).not.toBeVisible();
});

  test("User can change priority", async ({ page }) => {
  await page.fill('input[placeholder="Enter new task..."]', "Priority Task");
  await page.click("text=Add Task");

  // Open first dropdown
  await page.locator(".react-select__control").first().click();

  // Click option inside dropdown menu specifically
  await page.locator(".react-select__menu").getByText("High").click();

  // Verify selected value changed
  await expect(
    page.locator(".react-select__single-value").first()
  ).toHaveText("High");
});

  test("Graph updates when task is added", async ({ page }) => {
    await page.goto("/");

    await page.fill('input[placeholder="Enter new task..."]', "Graph Task");
    await page.click("text=Add Task");

    await expect(page.locator("text=0% Completed")).toBeVisible();
  });
});