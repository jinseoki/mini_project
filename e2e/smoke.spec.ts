import { expect, test } from "@playwright/test";

test("첫 화면(루트)에서 아무 곳이나 누르면 거래량 상위 목록으로 진입한다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("월급독립");

  await page.getByText("시작하기").click();
  await expect(page).toHaveURL(/\/volume$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("거래량 상위 종목");
});

test("거래량 상위 목록이 열리고 종목 카드가 표시된다", async ({ page }) => {
  await page.goto("/volume");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("거래량 상위 종목");
  const firstCard = page.locator("article").first();
  await expect(firstCard).toBeVisible({ timeout: 30_000 });

  // 신호 배지는 호재/주의/중립 중 하나여야 한다.
  await expect(page.getByText(/호재|주의|중립/).first()).toBeVisible();

  // 앱이 직접 렌더링하는 문구(제목, 안내)에는 "매수/매도" 같은 결론이 없어야 한다.
  // (인용된 실제 뉴스 제목에는 시황 용어로 흔히 등장할 수 있어 검사 대상에서 제외한다.)
  const heading = page.getByRole("heading", { level: 1 });
  const sectionHeading = page.locator("p").first();
  await expect(heading).not.toContainText(/매수|매도/);
  await expect(sectionHeading).not.toContainText(/매수|매도/);
});

test("근거·관련 뉴스 링크는 네이버 뉴스 원문으로 연결된다", async ({ page }) => {
  await page.goto("/volume");

  const newsLink = page.locator('a[href^="https://n.news.naver.com/mnews/article/"]').first();
  await expect(newsLink).toBeVisible({ timeout: 30_000 });
  await expect(newsLink).toHaveAttribute("target", "_blank");
});
