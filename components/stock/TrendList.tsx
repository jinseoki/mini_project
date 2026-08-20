import type { TrendEntry } from "@/lib/naver/groups";

export function TrendList({ entries }: { entries: TrendEntry[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {entries.map((entry, index) => (
        <li key={entry.name} className="rounded-lg border border-border bg-card p-3.5">
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] font-semibold text-muted-foreground">{index + 1}</span>
            <span className="text-[15px] font-semibold">{entry.name}</span>
          </div>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            근거: 거래량 집중도(합계 {entry.totalVolume.toLocaleString()}주) · 관련 뉴스 언급 {entry.newsMentionCount}건
          </p>
        </li>
      ))}
    </ol>
  );
}
