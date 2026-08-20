import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { StockCard } from "./StockCard";

test("호재 신호는 매칭된 뉴스 제목을 근거로 보여주고, 뉴스 링크는 원문으로 연결된다", () => {
  render(
    <StockCard
      code="000660"
      name="SK하이닉스"
      price="187,300원"
      changeRatio="+3.8%"
      changeDirection="up"
      news={[
        {
          title: "SK하이닉스, HBM4 조기 양산으로 역대 최대 분기 실적 전망",
          url: "https://n.news.naver.com/mnews/article/001/0001",
        },
      ]}
      signalResult={{
        signal: "호재",
        evidence: {
          kind: "news",
          items: [
            {
              title: "SK하이닉스, HBM4 조기 양산으로 역대 최대 분기 실적 전망",
              url: "https://n.news.naver.com/mnews/article/001/0001",
            },
          ],
        },
      }}
    />
  );

  expect(screen.getByText("SK하이닉스")).toBeInTheDocument();
  expect(screen.getByText(/호재/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "SK하이닉스" })).toHaveAttribute(
    "href",
    "https://finance.naver.com/item/main.naver?code=000660"
  );
  expect(screen.getAllByRole("link", { name: /HBM4 조기 양산/ })[0]).toHaveAttribute(
    "href",
    "https://n.news.naver.com/mnews/article/001/0001"
  );
  expect(screen.queryByText(/매수|매도/)).not.toBeInTheDocument();
});

test("관련 뉴스가 없는 종목은 '관련 뉴스 없음'을 보여준다", () => {
  render(
    <StockCard
      code="215600"
      name="신라젠"
      price="1,842원"
      changeRatio="+0.8%"
      changeDirection="up"
      news={[]}
      signalResult={{ signal: "중립", evidence: { kind: "list", label: "거래량 상위 종목", hasUncheckedNews: false } }}
    />
  );

  expect(screen.getByText("관련 뉴스 없음")).toBeInTheDocument();
  expect(screen.getByText("거래량 상위 종목")).toBeInTheDocument();
});

test("검색 전용 중립 근거는 '특이 키워드 없음'으로 목록 근거 문구와 구분된다", () => {
  render(
    <StockCard
      code="015760"
      name="한국전력"
      price="19,830원"
      changeRatio="±0.0%"
      changeDirection="flat"
      news={[]}
      signalResult={{ signal: "중립", evidence: { kind: "none" } }}
    />
  );

  expect(screen.getByText("특이 키워드 없음")).toBeInTheDocument();
});
