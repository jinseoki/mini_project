import type { Metadata } from "next";

import { AppHeader } from "@/components/stock/AppHeader";
import { SectionHeading } from "@/components/stock/SectionHeading";
import { StockCard } from "@/components/stock/StockCard";
import { getStockNews } from "@/lib/naver/news";
import { getPopularStocks, getTradingValueRanking, getVolumeRanking } from "@/lib/naver/rankings";
import { getStockBasic } from "@/lib/naver/search";
import { LIST_LABEL } from "@/lib/naver/types";
import { determineSignal } from "@/lib/signal";
import { getWatchlist } from "@/lib/watchlist/store";

export const metadata: Metadata = { title: "관심종목" };
export const dynamic = "force-dynamic";

/** 여러 목록에 동시에 속하면 거래량 > 거래대금 > 인기 순으로 근거를 우선한다(홈 탭 순서와 동일). */
async function buildListMembership(): Promise<Map<string, string>> {
  const [volume, tradingValue, popular] = await Promise.all([
    getVolumeRanking(),
    getTradingValueRanking(),
    getPopularStocks(),
  ]);
  const membership = new Map<string, string>();
  for (const [stocks, label] of [
    [popular, LIST_LABEL.popular],
    [tradingValue, LIST_LABEL.tradingValue],
    [volume, LIST_LABEL.volume],
  ] as const) {
    for (const stock of stocks) {
      membership.set(stock.code, label);
    }
  }
  return membership;
}

export default async function WatchlistPage() {
  const entries = await getWatchlist();

  if (entries.length === 0) {
    return (
      <>
        <AppHeader title="관심종목" />
        <div className="rounded-lg border border-border bg-muted px-5 py-7 text-center text-[13.5px] text-muted-foreground">
          <p>아직 등록한 관심종목이 없습니다. 종목 카드의 &quot;관심종목 추가&quot; 버튼으로 등록해보세요.</p>
        </div>
      </>
    );
  }

  const membership = await buildListMembership();
  const cardResults = await Promise.allSettled(
    entries.map(async (entry) => {
      const [basic, news] = await Promise.all([getStockBasic(entry.code, entry.name), getStockNews(entry.code)]);
      const listLabel = membership.get(entry.code) ?? null;
      return { basic, news, signalResult: determineSignal(listLabel, news) };
    })
  );
  // 관심종목 하나(예: 상장폐지된 종목)의 조회 실패가 나머지 종목까지 화면 전체
  // 실패로 끌고 가지 않도록, 실패한 종목만 걸러내고 나머지는 정상 표시한다.
  const cards = cardResults
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  return (
    <>
      <AppHeader title="관심종목" />
      <SectionHeading>등록한 관심종목 {cards.length}개 · 다른 목록과 동일한 형태로 확인하세요.</SectionHeading>
      <div>
        {cards.map(({ basic, news, signalResult }) => (
          <StockCard
            key={basic.code}
            code={basic.code}
            name={basic.name}
            price={basic.price}
            changeRatio={basic.changeRatio}
            changeDirection={basic.changeDirection}
            news={news}
            signalResult={signalResult}
            watched
          />
        ))}
      </div>
    </>
  );
}
