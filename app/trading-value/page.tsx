import type { Metadata } from "next";

import { AppHeader } from "@/components/stock/AppHeader";
import { RankedStockList } from "@/components/stock/RankedStockList";
import { SectionHeading } from "@/components/stock/SectionHeading";
import { getTradingValueRanking } from "@/lib/naver/rankings";
import { LIST_LABEL } from "@/lib/naver/types";

export const metadata: Metadata = { title: "거래대금 상위 종목" };
export const dynamic = "force-dynamic";

export default async function TradingValueListPage() {
  const stocks = await getTradingValueRanking();

  return (
    <>
      <AppHeader title="거래대금 상위 종목" />
      <SectionHeading>
        오늘 거래대금 상위 종목 {stocks.length}개 · 각 종목의 관련 뉴스와 신호를 함께 확인하세요.
      </SectionHeading>
      <RankedStockList stocks={stocks} listLabel={LIST_LABEL.tradingValue} />
    </>
  );
}
