import { cn } from "@/lib/utils";
import type { SignalResult } from "@/lib/signal";
import type { ChangeDirection, NewsItem } from "@/lib/naver/types";

import { SignalBadge } from "./SignalBadge";
import { WatchlistToggleButton } from "./WatchlistToggleButton";

const CHANGE_STYLE: Record<ChangeDirection, string> = {
  up: "text-[var(--price-up)]",
  down: "text-[var(--price-down)]",
  flat: "text-muted-foreground",
};

function Evidence({ evidence }: { evidence: SignalResult["evidence"] }) {
  if (evidence.kind === "news") {
    return (
      <p className="mt-1.5 text-[13px] text-muted-foreground">
        근거:{" "}
        {evidence.items.map((item, index) => (
          <span key={item.url}>
            {index > 0 && " · "}
            <b className="font-medium text-foreground">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-current">
                “{item.title}”
              </a>
            </b>
          </span>
        ))}
      </p>
    );
  }
  if (evidence.kind === "list") {
    return (
      <p className="mt-1.5 text-[13px] text-muted-foreground">
        근거: <b className="font-medium text-foreground">{evidence.label}</b>
        {evidence.hasUncheckedNews && " (관련 뉴스에 특이 키워드 없음)"}
      </p>
    );
  }
  return (
    <p className="mt-1.5 text-[13px] text-muted-foreground">
      근거: <b className="font-medium text-foreground">특이 키워드 없음</b>
    </p>
  );
}

function NewsList({ news }: { news: NewsItem[] }) {
  if (news.length === 0) {
    return <p className="mt-2.5 border-t border-border pt-2.5 text-[13px] italic text-muted-foreground">관련 뉴스 없음</p>;
  }
  return (
    <ul className="mt-2.5 flex flex-col gap-1 border-t border-border pt-2.5">
      {news.map((item) => (
        <li key={item.url} className="relative pl-3 text-[13px] leading-snug">
          <span className="absolute left-0 text-muted-foreground">·</span>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-current">
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function StockCard({
  code,
  name,
  price,
  changeRatio,
  changeDirection,
  news,
  signalResult,
  watched = false,
}: {
  code: string;
  name: string;
  price: string;
  changeRatio: string;
  changeDirection: ChangeDirection;
  news: NewsItem[];
  signalResult: SignalResult;
  watched?: boolean;
}) {
  return (
    <article className="mb-2.5 rounded-lg border border-border bg-card p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-baseline gap-2">
          <a
            href={`https://finance.naver.com/item/main.naver?code=${code}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-semibold underline decoration-border underline-offset-2 hover:decoration-current"
          >
            {name}
          </a>
          <span className="text-xs text-muted-foreground">{code}</span>
          <span className="ml-1 text-[13px] font-medium">{price}</span>
          <span className={cn("text-[12.5px] font-semibold", CHANGE_STYLE[changeDirection])}>{changeRatio}</span>
        </div>
        <div className="flex items-center gap-2">
          <WatchlistToggleButton code={code} name={name} initialWatched={watched} />
          <SignalBadge signal={signalResult.signal} />
        </div>
      </div>
      <Evidence evidence={signalResult.evidence} />
      <NewsList news={news} />
    </article>
  );
}
