import { expect, test } from "@playwright/test";

test("인기 종목 목록이 열리고 종목 카드가 표시된다", async ({ page }) => {
  await page.goto("/popular");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("인기 종목");
  const firstCard = page.locator("article").first();
  await expect(firstCard).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/호재|주의|중립/).first()).toBeVisible();
});

test("네 개 탭 모두 이동할 수 있다", async ({ page }) => {
  await page.goto("/volume");

  await page.getByRole("link", { name: "거래대금 상위" }).click();
  await expect(page).toHaveURL(/\/trading-value$/);

  await page.getByRole("link", { name: "인기 종목" }).click();
  await expect(page).toHaveURL(/\/popular$/);

  await page.getByRole("link", { name: "종목 검색" }).click();
  await expect(page).toHaveURL(/\/search$/);

  await page.getByRole("link", { name: "거래량 상위" }).click();
  await expect(page).toHaveURL(/\/volume$/);
});
