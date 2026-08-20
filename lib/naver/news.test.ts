import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

import { getStockNews } from "./news";

function fixtureJson(name: string): unknown {
  return JSON.parse(readFileSync(join(__dirname, "__fixtures__", name), "utf8"));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetchJson(body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { "content-type": "application/json;charset=UTF-8" },
        })
    )
  );
}

describe("getStockNews", () => {
  test("뉴스 제목의 HTML 엔티티를 사람이 읽을 수 있는 문자로 바꾸고, 원문 링크를 만든다", async () => {
    stubFetchJson(fixtureJson("news_stock.json"));

    const news = await getStockNews("005930");

    expect(news.length).toBeGreaterThan(0);
    expect(news[0].title).not.toMatch(/&[a-z#0-9]+;/i);
    for (const item of news) {
      expect(item.url).toMatch(/^https:\/\/n\.news\.naver\.com\/mnews\/article\/\d+\/\d+$/);
    }
  });

  test("뉴스가 없는 종목은 빈 배열을 반환한다(실패 아님)", async () => {
    stubFetchJson(fixtureJson("news_empty.json"));

    const news = await getStockNews("999999");

    expect(news).toEqual([]);
  });
});
