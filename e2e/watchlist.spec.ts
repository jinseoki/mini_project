import { expect, test } from "@playwright/test";

test("종목 카드에서 관심종목으로 등록하면 관심종목 화면에서 확인하고 해제할 수 있다", async ({ page }) => {
  await page.goto("/volume");

  const firstCard = page.locator("article").first();
  await expect(firstCard).toBeVisible({ timeout: 30_000 });
  const stockName = await firstCard.getByRole("link").first().innerText();

  await firstCard.getByRole("button", { name: "관심종목 추가" }).click();
  await expect(firstCard.getByRole("button", { name: "관심종목 해제" })).toBeVisible();

  await page.getByRole("link", { name: "관심종목" }).click();
  await expect(page).toHaveURL(/\/watchlist$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("관심종목");

  const watchedCard = page.locator("article", { hasText: stockName });
  await expect(watchedCard).toBeVisible({ timeout: 30_000 });

  await watchedCard.getByRole("button", { name: "관심종목 해제" }).click();
  // 해제 후 다시 조회했을 때도 비어 있다는 안내가 뜨는지 함께 확인한다.
  // (Supabase는 공유 상태라 별도 테스트로 분리하면 병렬 실행 시 서로의 등록·해제와 경합한다.)
  await page.reload();
  await expect(page.getByText(/아직 등록한 관심종목이 없습니다/)).toBeVisible();
});
