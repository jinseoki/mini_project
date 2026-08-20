import { NaverFetchError } from "./fetch";

export function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function toNumber(text: string): number {
  const n = Number(text.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function extractTable(html: string, tableClass: string): string {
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

export function extractCells(rowHtml: string): string[] {
  return rowHtml.match(/<td[^>]*>[\s\S]*?<\/td>/g) ?? [];
}

/** 종목 코드는 보통 6자리 숫자지만, 신규 상장 ETP 등은 문자가 섞이기도 한다(예: "0193T0"). */
export function extractCode(cellHtml: string): string {
  const codeMatch = /code=([^"&]+)/.exec(cellHtml);
  if (!codeMatch) {
    throw new NaverFetchError("종목 코드를 표에서 찾지 못했습니다.");
  }
  return codeMatch[1];
}
