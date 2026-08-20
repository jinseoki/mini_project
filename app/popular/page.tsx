import type { Metadata } from "next";

import { AppHeader } from "@/components/stock/AppHeader";
import { RankedStockList } from "@/components/stock/RankedStockList";
import { SectionHeading } from "@/components/stock/SectionHeading";
import { getPopularStocks } from "@/lib/naver/rankings";
import { LIST_LABEL } from "@/lib/naver/types";

export const metadata: Metadata = { title: "인기 종목" };
export const dynamic = "force-dynamic";

export default async function PopularStocksPage() {
  const stocks = await getPopularStocks();

  return (
    <>
      <AppHeader title="인기 종목" />
      <SectionHeading>네이버 실시간 인기 검색 종목 · 각 종목의 관련 뉴스와 신호를 함께 확인하세요.</SectionHeading>
      <RankedStockList stocks={stocks} listLabel={LIST_LABEL.popular} />
    </>
  );
}
