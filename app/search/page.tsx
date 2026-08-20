import type { Metadata } from "next";

import { AppHeader } from "@/components/stock/AppHeader";
import { NotFoundPanel } from "@/components/stock/NotFoundPanel";
import { ResultMeta } from "@/components/stock/ResultMeta";
import { SearchBar } from "@/components/stock/SearchBar";
import { SearchPrompt } from "@/components/stock/SearchPrompt";
import { StockCard } from "@/components/stock/StockCard";
import { getStockNews } from "@/lib/naver/news";
import { findStockByExactName, getStockBasic } from "@/lib/naver/search";
import { determineSignal } from "@/lib/signal";
import { getWatchlist } from "@/lib/watchlist/store";

export const metadata: Metadata = { title: "종목 검색" };
export const dynamic = "force-dynamic";

async function SearchResult({ query }: { query: string }) {
  const found = await findStockByExactName(query);
  if (!found) {
    return <NotFoundPanel query={query} />;
  }

  const [basic, news, watchlist] = await Promise.all([
    getStockBasic(found.code, found.name),
    getStockNews(found.code),
    getWatchlist().catch(() => []),
  ]);
  // 세 목록 어디에도 없는 검색 전용 종목이라 "목록에 있다는 사실" 근거가 성립하지 않는다.
  const signalResult = determineSignal(null, news);

  return (
    <>
      <ResultMeta />
      <StockCard
        code={basic.code}
        name={basic.name}
        price={basic.price}
        changeRatio={basic.changeRatio}
        changeDirection={basic.changeDirection}
        news={news}
        signalResult={signalResult}
        watched={watchlist.some((entry) => entry.code === basic.code)}
      />
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";

  return (
    <>
      <AppHeader title="종목 검색" />
      <SearchBar defaultValue={query} />
      {query ? <SearchResult query={query} /> : <SearchPrompt />}
    </>
  );
}
