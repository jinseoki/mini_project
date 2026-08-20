"use server";

import { addToWatchlist, removeFromWatchlist } from "@/lib/watchlist/store";

export async function toggleWatchlistAction(code: string, name: string, nextWatched: boolean): Promise<void> {
  if (nextWatched) {
    await addToWatchlist(code, name);
  } else {
    await removeFromWatchlist(code);
  }
}
