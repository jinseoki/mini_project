import type { Metadata } from "next";

import { AppHeader } from "@/components/stock/AppHeader";
import { SectionHeading } from "@/components/stock/SectionHeading";
import { TrendList } from "@/components/stock/TrendList";
import { getTrendTop5 } from "@/lib/naver/groups";

export const metadata: Metadata = { title: "테마 Top5" };
export const dynamic = "force-dynamic";

export default async function ThemeTop5Page() {
  const entries = await getTrendTop5("theme");

  return (
    <>
      <AppHeader title="테마 Top5" />
      <SectionHeading>지금 거래량이 몰리고 뉴스에서 많이 언급되는 테마 상위 {entries.length}개</SectionHeading>
      <TrendList entries={entries} />
    </>
  );
}
