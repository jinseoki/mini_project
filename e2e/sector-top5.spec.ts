import { expect, test } from "@playwright/test";

test("업종 Top5 목록이 열리고 항목마다 근거가 표시된다", async ({ page }) => {
  await page.goto("/sector-top5");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("업종 Top5");
  const items = page.locator("li");
  await expect(items.first()).toBeVisible({ timeout: 30_000 });
  await expect(items).toHaveCount(5);
  await expect(page.getByText(/거래량 집중도/).first()).toBeVisible();
  await expect(page.getByText(/관련 뉴스 언급/).first()).toBeVisible();
});
