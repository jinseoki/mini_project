import { getSupabaseClient } from "@/lib/supabase/client";

export class WatchlistError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown
  ) {
    super(message);
    this.name = "WatchlistError";
  }
}

export type WatchlistEntry = { code: string; name: string };

/** 등록 순서(오래된 순)대로 관심종목 전체를 가져온다. */
export async function getWatchlist(): Promise<WatchlistEntry[]> {
  const { data, error } = await getSupabaseClient()
    .from("watchlist")
    .select("code,name")
    .order("created_at", { ascending: true });
  if (error) {
    throw new WatchlistError("관심종목 목록을 가져오지 못했습니다.", error);
  }
  return data;
}

/** 이미 등록된 종목이면 그대로 둔다(중복 등록 없음). */
export async function addToWatchlist(code: string, name: string): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("watchlist")
    .upsert({ code, name }, { onConflict: "code" });
  if (error) {
    throw new WatchlistError("관심종목 등록에 실패했습니다.", error);
  }
}

export async function removeFromWatchlist(code: string): Promise<void> {
  const { error } = await getSupabaseClient().from("watchlist").delete().eq("code", code);
  if (error) {
    throw new WatchlistError("관심종목 해제에 실패했습니다.", error);
  }
}
