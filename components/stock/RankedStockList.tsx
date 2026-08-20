import { getStockNews } from "@/lib/naver/news";
import type { RankedStock } from "@/lib/naver/types";
import { determineSignal } from "@/lib/signal";

import { StockCard } from "./StockCard";

/** 뉴스 조회가 종목 하나 실패해도 그 종목만 "관련 뉴스 없음"으로 내려가고, 목록 전체는 계속 렌더링된다. */
export async function RankedStockList({ stocks, listLabel }: { stocks: RankedStock[]; listLabel: string }) {
  const newsResults = await Promise.allSettled(stocks.map((stock) => getStockNews(stock.code)));

  return (
    <div>
      {stocks.map((stock, index) => {
        const result = newsResults[index];
        const news = result.status === "fulfilled" ? result.value : [];
        return (
          <StockCard
            key={stock.code}
            code={stock.code}
            name={stock.name}
            price={stock.price}
            changeRatio={stock.changeRatio}
            changeDirection={stock.changeDirection}
            news={news}
            signalResult={determineSignal(listLabel, news)}
          />
        );
      })}
    </div>
  );
}
