import { expect, test } from "@playwright/test";

test("검색어가 없으면 안내 문구가 표시된다", async ({ page }) => {
  await page.goto("/search");

  await expect(page.getByText("종목명을 입력하고 검색하면 관련 뉴스와 신호를 확인할 수 있습니다.")).toBeVisible();
});

test("목록에 없는 종목명을 검색하면 동일한 형태로 결과가 표시된다", async ({ page }) => {
  await page.goto("/search?q=이마트");

  const card = page.locator("article").first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText("이마트");
  await expect(page.getByText(/호재|주의|중립/).first()).toBeVisible();
});

test("존재하지 않는 종목명은 '해당 종목을 찾을 수 없음' 안내와 함께 표시된다", async ({ page }) => {
  await page.goto("/search?q=존재하지않는회사명XYZ123");

  await expect(page.getByText(/일치하는 종목을 찾을 수 없습니다/)).toBeVisible({ timeout: 30_000 });
});
