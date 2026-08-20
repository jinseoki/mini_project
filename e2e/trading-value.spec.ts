import { expect, test } from "@playwright/test";

test("거래대금 상위 목록이 열리고 종목 카드가 표시된다", async ({ page }) => {
  await page.goto("/trading-value");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("거래대금 상위 종목");
  const firstCard = page.locator("article").first();
  await expect(firstCard).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/호재|주의|중립/).first()).toBeVisible();
});
