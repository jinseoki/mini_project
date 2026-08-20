import { NaverFetchError } from "./fetch";
import type { ChangeDirection, RankedStock } from "./types";

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toNumber(text: string): number {
  const n = Number(text.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function parseDirection(cellHtml: string): ChangeDirection {
  const match = /class="blind">(상승|하락|보합)</.exec(cellHtml);
  if (match?.[1] === "상승") return "up";
  if (match?.[1] === "하락") return "down";
  return "flat";
}

/** 전일비 셀은 "상승/하락" 안내 문구(blind span)와 등락폭 숫자가 섞여 있어, 안내 문구를 뗀 나머지만 취한다. */
function parseChangeAmount(cellHtml: string): string {
  return stripTags(cellHtml.replace(/<span class="blind">[^<]*<\/span>/, ""));
}

function extractTable(html: string, tableClass: string): string {
  const startMatch = new RegExp(`<table[^>]*class="${tableClass}"[^>]*>`).exec(html);
  if (!startMatch) {
    throw new NaverFetchError(`목록 표(${tableClass})를 페이지에서 찾지 못했습니다.`);
  }
  const start = startMatch.index;
  const end = html.indexOf("</table>", start);
  if (end === -1) {
    throw new NaverFetchError(`목록 표(${tableClass})가 올바르게 닫히지 않았습니다.`);
  }
  return html.slice(start, end);
}

function extractDataRows(tableHtml: string): string[] {
  const rows = tableHtml.match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
  return rows.filter((row) => row.includes('class="no"'));
}

function extractCells(rowHtml: string): string[] {
  return rowHtml.match(/<td[^>]*>[\s\S]*?<\/td>/g) ?? [];
}

function parseNameCell(cellHtml: string): { code: string; name: string } {
  // 종목 코드는 보통 6자리 숫자지만, 신규 상장 ETP 등은 문자가 섞이기도 한다(예: "0193T0").
  const codeMatch = /code=([^"&]+)/.exec(cellHtml);
  if (!codeMatch) {
    throw new NaverFetchError("종목 코드를 표에서 찾지 못했습니다.");
  }
  return { code: codeMatch[1], name: stripTags(cellHtml) };
}

/**
 * 거래량 상위(sise_quant.naver) 표 파싱.
 * 컬럼 순서: N, 종목명, 현재가, 전일비, 등락률, 거래량, 거래대금, 매수호가, 매도호가, 시가총액, PER, ROE
 */
export function parseQuantTable(html: string): RankedStock[] {
  const table = extractTable(html, "type_2");
  return extractDataRows(table).map((row) => {
    const cells = extractCells(row);
    const { code, name } = parseNameCell(cells[1]);
    return {
      code,
      name,
      price: stripTags(cells[2]),
      changeDirection: parseDirection(cells[3]),
      changeAmount: parseChangeAmount(cells[3]),
      changeRatio: stripTags(cells[4]),
      volume: toNumber(stripTags(cells[5])),
      tradingValue: toNumber(stripTags(cells[6])),
    };
  });
}

/**
 * 인기 검색 종목(lastsearch2.naver) 표 파싱.
 * 컬럼 순서: 순위, 종목명, 검색비율, 현재가, 전일비, 등락률, 거래량, 시가, 고가, 저가, PER, ROE
 */
export function parsePopularTable(html: string): RankedStock[] {
  const table = extractTable(html, "type_5");
  return extractDataRows(table).map((row) => {
    const cells = extractCells(row);
    const { code, name } = parseNameCell(cells[1]);
    return {
      code,
      name,
      price: stripTags(cells[3]),
      changeDirection: parseDirection(cells[4]),
      changeAmount: parseChangeAmount(cells[4]),
      changeRatio: stripTags(cells[5]),
      volume: toNumber(stripTags(cells[6])),
      tradingValue: 0,
    };
  });
}
