"use client";

import { useState, useTransition } from "react";

import { toggleWatchlistAction } from "@/app/watchlist/actions";
import { cn } from "@/lib/utils";

export function WatchlistToggleButton({
  code,
  name,
  initialWatched,
}: {
  code: string;
  name: string;
  initialWatched: boolean;
}) {
  const [watched, setWatched] = useState(initialWatched);
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const next = !watched;
    setWatched(next);
    setFailed(false);
    startTransition(async () => {
      try {
        await toggleWatchlistAction(code, name, next);
      } catch {
        setWatched(!next);
        setFailed(true);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={watched}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[12px] font-medium disabled:opacity-60",
        watched
          ? "border-foreground bg-foreground text-background"
          : "border-border text-muted-foreground"
      )}
    >
      {failed ? "실패, 다시 시도" : watched ? "관심종목 해제" : "관심종목 추가"}
    </button>
  );
}
