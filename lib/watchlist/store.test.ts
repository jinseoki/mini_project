import { beforeEach, describe, expect, test, vi } from "vitest";

type Row = { code: string; name: string };

const state: { rows: Row[]; failNext: boolean } = { rows: [], failNext: false };

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseClient: () => ({
    from: () => ({
      select: () => ({
        order: () =>
          state.failNext
            ? Promise.resolve({ data: null, error: { message: "boom" } })
            : Promise.resolve({ data: state.rows, error: null }),
      }),
      upsert: (row: Row) => {
        if (state.failNext) return Promise.resolve({ error: { message: "boom" } });
        state.rows = state.rows.filter((r) => r.code !== row.code).concat(row);
        return Promise.resolve({ error: null });
      },
      delete: () => ({
        eq: (_column: string, code: string) => {
          if (state.failNext) return Promise.resolve({ error: { message: "boom" } });
          state.rows = state.rows.filter((r) => r.code !== code);
          return Promise.resolve({ error: null });
        },
      }),
    }),
  }),
}));

const { addToWatchlist, getWatchlist, removeFromWatchlist, WatchlistError } = await import("./store");

beforeEach(() => {
  state.rows = [];
  state.failNext = false;
});

describe("watchlist store", () => {
  test("등록 → 조회 → 해제가 순서대로 반영된다", async () => {
    await addToWatchlist("005930", "삼성전자");
    expect(await getWatchlist()).toEqual([{ code: "005930", name: "삼성전자" }]);

    await removeFromWatchlist("005930");
    expect(await getWatchlist()).toEqual([]);
  });

  test("같은 종목을 다시 등록해도 중복되지 않는다", async () => {
    await addToWatchlist("005930", "삼성전자");
    await addToWatchlist("005930", "삼성전자");

    expect(await getWatchlist()).toHaveLength(1);
  });

  test("DB 오류 시 WatchlistError를 던진다", async () => {
    state.failNext = true;
    await expect(getWatchlist()).rejects.toBeInstanceOf(WatchlistError);
    await expect(addToWatchlist("005930", "삼성전자")).rejects.toBeInstanceOf(WatchlistError);
    await expect(removeFromWatchlist("005930")).rejects.toBeInstanceOf(WatchlistError);
  });
});
