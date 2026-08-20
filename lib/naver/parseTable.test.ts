import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

import { parsePopularTable, parseQuantTable } from "./parseTable";

function fixture(name: string): string {
  const buffer = readFileSync(join(__dirname, "__fixtures__", name));
  return new TextDecoder("euc-kr").decode(buffer);
}

describe("parseQuantTable", () => {
  test("거래량 상위 표에서 종목별 코드·이름·가격·등락·거래량·거래대금을 읽는다", () => {
    const rows = parseQuantTable(fixture("sise_quant_kospi.html"));

    expect(rows.length).toBeGreaterThan(50);
    const first = rows[0];
    expect(first.code).toBe("252670");
    expect(first.name).toBe("KODEX 200선물인버스2X");
    expect(first.changeDirection).toBe("down");
    expect(first.changeRatio).toContain("-12.50%");
    expect(first.volume).toBeGreaterThan(0);
    expect(first.tradingValue).toBeGreaterThan(0);
  });

  test("코스닥 표도 동일한 형태로 읽는다", () => {
    const rows = parseQuantTable(fixture("sise_quant_kosdaq.html"));
    expect(rows.length).toBeGreaterThan(50);
    expect(rows[0].code).toMatch(/^\d{6}$/);
  });

  test("신규 상장 ETP처럼 문자가 섞인 종목 코드도 잘리지 않고 그대로 읽는다", () => {
    const html = `
      <table cellpadding="0" cellspacing="0" class="type_2">
        <tr><th>N</th><th>종목명</th><th>현재가</th><th>전일비</th><th>등락률</th><th>거래량</th><th>거래대금</th></tr>
        <tr>
          <td class="no">1</td>
          <td><a href="/item/main.naver?code=0193T0" class="tltle">KODEX SK하이닉스단일종목레버리지</a></td>
          <td class="number">9,930</td>
          <td class="number"><em class="bu_p bu_pup"><span class="blind">상승</span></em><span>1,865</span></td>
          <td class="number"><span>+23.12%</span></td>
          <td class="number">1,000</td>
          <td class="number">9,930,000</td>
        </tr>
      </table>`;

    const rows = parseQuantTable(html);

    expect(rows[0].code).toBe("0193T0");
  });
});

describe("parsePopularTable", () => {
  test("인기 검색 종목 표를 읽는다", () => {
    const rows = parsePopularTable(fixture("lastsearch2.html"));
    expect(rows.length).toBeGreaterThan(0);
    const first = rows[0];
    expect(first.code).toBe("000660");
    expect(first.name).toBe("SK하이닉스");
    expect(first.changeDirection).toBe("up");
  });
});
