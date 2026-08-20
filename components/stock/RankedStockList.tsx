import { getStockNews } from "@/lib/naver/news";
import type { RankedStock } from "@/lib/naver/types";
import { determineSignal } from "@/lib/signal";
import { getWatchlist } from "@/lib/watchlist/store";

import { StockCard } from "./StockCard";

/**
 * 뉴스 조회가 종목 하나 실패해도 그 종목만 "관련 뉴스 없음"으로 내려가고, 목록
 * 전체는 계속 렌더링된다. 관심종목 상태 조회가 실패해도(예: Supabase 장애)
 * 이 목록 자체의 핵심 기능(시세·뉴스·신호)은 계속 동작해야 하므로, 실패 시
 * 전부 "관심종목 아님"으로만 내려간다.
 */
export async function RankedStockList({ stocks, listLabel }: { stocks: RankedStock[]; listLabel: string }) {
  const [newsResults, watchlistResult] = await Promise.all([
    Promise.allSettled(stocks.map((stock) => getStockNews(stock.code))),
    getWatchlist().catch(() => []),
  ]);
  const watchedCodes = new Set(watchlistResult.map((entry) => entry.code));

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
            watched={watchedCodes.has(stock.code)}
          />
        );
      })}
    </div>
  );
}
