import { describe, expect, test } from "vitest";

import { determineSignal } from "./signal";

function news(title: string) {
  return { title, url: `https://n.news.naver.com/mnews/article/000/${title.length}` };
}

describe("determineSignal", () => {
  test("부정 키워드가 있으면 주의이고, 근거는 매칭된 뉴스다", () => {
    const result = determineSignal("거래량 상위 종목", [news("A사 공장 화재로 가동 중단")]);
    expect(result.signal).toBe("주의");
    expect(result.evidence).toEqual({ kind: "news", items: [news("A사 공장 화재로 가동 중단")] });
  });

  test("긍정 키워드만 있으면 호재다", () => {
    const result = determineSignal("거래량 상위 종목", [news("B사, 역대 최대 실적 전망")]);
    expect(result.signal).toBe("호재");
  });

  test("긍정·부정 키워드가 동시에 있으면 부정을 우선해 주의로 판단한다", () => {
    const result = determineSignal("거래량 상위 종목", [
      news("C사, 역대 최대 수주 확정 발표"),
      news("C사, 품질 논란에 리콜 결정"),
    ]);
    expect(result.signal).toBe("주의");
  });

  test("근거는 매칭된 뉴스 제목을 모두 나열하며, 대표 1건으로 줄이지 않는다", () => {
    const matches = [news("D사 리콜 논란"), news("D사 추가 리콜 결정")];
    const result = determineSignal("거래량 상위 종목", [...matches, news("D사 신규 채용 공고")]);
    expect(result.evidence).toEqual({ kind: "news", items: matches });
  });

  test("목록에 있고 뉴스는 있지만 키워드가 없으면 중립이고, 근거는 목록 라벨과 '특이 키워드 없음' 여부다", () => {
    const result = determineSignal("거래량 상위 종목", [news("E사 3분기 실적 발표 예정")]);
    expect(result).toEqual({
      signal: "중립",
      evidence: { kind: "list", label: "거래량 상위 종목", hasUncheckedNews: true },
    });
  });

  test("목록에 있고 뉴스가 아예 없으면 중립이고, 근거는 목록 라벨뿐이다", () => {
    const result = determineSignal("거래량 상위 종목", []);
    expect(result).toEqual({
      signal: "중립",
      evidence: { kind: "list", label: "거래량 상위 종목", hasUncheckedNews: false },
    });
  });

  test("세 목록 어디에도 없는 검색 종목이 중립이면 근거는 '특이 키워드 없음'이다", () => {
    const result = determineSignal(null, [news("F사 근황")]);
    expect(result).toEqual({ signal: "중립", evidence: { kind: "none" } });
  });
});
