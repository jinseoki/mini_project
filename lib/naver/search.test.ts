import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";

import { findStockByExactName, getStockBasic } from "./search";

function fixtureJson(name: string): unknown {
  return JSON.parse(readFileSync(join(__dirname, "__fixtures__", name), "utf8"));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetchJson(body: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { "content-type": "application/json;charset=UTF-8" },
        })
    )
  );
}

describe("findStockByExactName", () => {
  test("이름이 정확히 일치하는 국내 종목의 코드를 찾는다", async () => {
    stubFetchJson(fixtureJson("autocomplete_found.json"));

    const found = await findStockByExactName("이마트");

    expect(found).toEqual({ code: "139480", name: "이마트" });
  });

  test("일치하는 종목이 없으면 null을 반환한다", async () => {
    stubFetchJson(fixtureJson("autocomplete_notfound.json"));

    const found = await findStockByExactName("존재하지않는회사명XYZ");

    expect(found).toBeNull();
  });
});

describe("getStockBasic", () => {
  test("현재가·등락률·방향을 읽는다", async () => {
    stubFetchJson(fixtureJson("stock_basic.json"));

    const basic = await getStockBasic("139480", "이마트");

    expect(basic.price).toBe("73,300원");
    expect(basic.changeDirection).toBe("up");
    expect(basic.changeRatio).toBe("+1.10%");
    // changeAmount는 등락 금액이어야 한다("상승" 같은 방향 라벨과 혼동하지 않는다).
    expect(basic.changeAmount).toBe("800");
  });
});
