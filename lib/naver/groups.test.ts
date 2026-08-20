import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

import { getTrendTop5 } from "./groups";

function fixtureHtml(name: string): string {
  const buffer = readFileSync(join(__dirname, "__fixtures__", name));
  return new TextDecoder("euc-kr").decode(buffer);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

/**
 * 모든 후보(예선 통과 15개)가 같은 상세 페이지 픽스처를 상세 조회 응답으로 받으므로
 * 거래량 합계는 후보마다 동일해지고, 순위는 사실상 뉴스 언급 수 → 이름순으로만
 * 갈린다. 뉴스는 한 그룹 이름만 언급하는 고정 응답을 내려, 그 그룹이 1위로
 * 올라오는지로 순위 결합 로직을 검증한다.
 */
function stubGroupFetch(summaryFile: string, detailFile: string, newsMentionsName: string) {
  const summary = fixtureHtml(summaryFile);
  const detail = fixtureHtml(detailFile);
  const newsBody = JSON.stringify([
    { total: 1, items: [{ officeId: "001", articleId: "0000001", title: `${newsMentionsName} 훈풍` }] },
  ]);

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("/api/news/stock/")) {
        return new Response(newsBody, { status: 200, headers: { "content-type": "application/json;charset=UTF-8" } });
      }
      const body = url.includes("sise_group_detail.naver") ? detail : summary;
      // 이미 유니코드 문자열로 디코딩된 픽스처를 그대로 내려주므로, 응답 인코딩은
      // (실제 네이버 응답의 EUC-KR과 달리) UTF-8이라고 선언해야 fetchNaverHtml이
      // 다시 정확히 복원한다.
      return new Response(body, { status: 200, headers: { "content-type": "text/html;charset=UTF-8" } });
    })
  );
}

describe("getTrendTop5", () => {
  test("업종 Top5는 5개 이하로 계산되고, 뉴스에서 언급된 업종이 1위로 올라온다", async () => {
    stubGroupFetch("sise_group_upjong.html", "sise_group_detail_upjong.html", "반도체와반도체장비");

    const top5 = await getTrendTop5("upjong");

    expect(top5.length).toBeGreaterThan(0);
    expect(top5.length).toBeLessThanOrEqual(5);
    expect(top5[0].name).toBe("반도체와반도체장비");
    expect(top5[0].newsMentionCount).toBeGreaterThan(0);
    for (const entry of top5) {
      expect(entry.totalVolume).toBeGreaterThan(0);
    }
  });

  test("테마 Top5도 동일한 형태로 계산된다", async () => {
    stubGroupFetch("sise_group_theme.html", "sise_group_detail_theme.html", "존재하지않는테마이름");

    const top5 = await getTrendTop5("theme");

    expect(top5.length).toBeGreaterThan(0);
    expect(top5.length).toBeLessThanOrEqual(5);
    for (const entry of top5) {
      expect(entry.totalVolume).toBeGreaterThan(0);
      expect(entry.newsMentionCount).toBe(0);
    }
  });
});
