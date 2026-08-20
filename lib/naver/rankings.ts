import { fetchNaverHtml } from "./fetch";
import { parsePopularTable, parseQuantTable } from "./parseTable";
import type { RankedStock } from "./types";

const QUANT_URLS = [
  "https://finance.naver.com/sise/sise_quant.naver?sosok=0",
  "https://finance.naver.com/sise/sise_quant.naver?sosok=1",
];
const POPULAR_URL = "https://finance.naver.com/sise/lastsearch2.naver";

const VOLUME_LIST_SIZE = 20;
const TRADING_VALUE_LIST_SIZE = 20;

async function fetchQuantMarkets(): Promise<RankedStock[]> {
  const pages = await Promise.all(QUANT_URLS.map((url) => fetchNaverHtml(url)));
  return pages.flatMap((html) => parseQuantTable(html));
}

/** 코스피·코스닥 통합 거래량 상위 (절대 거래량 기준). */
export async function getVolumeRanking(): Promise<RankedStock[]> {
  const stocks = await fetchQuantMarkets();
  return [...stocks].sort((a, b) => b.volume - a.volume).slice(0, VOLUME_LIST_SIZE);
}

/**
 * 거래대금 상위. 네이버 공개 페이지 중 거래대금만으로 별도 정렬된 목록이 없어,
 * 거래량 상위 표에 함께 표시되는 거래대금 값을 기준으로 재정렬한 근사치다.
 * (거래량 상위 밖에 있는 고가·저거래량 종목의 거래대금 상위 여부는 반영하지 못한다.)
 */
export async function getTradingValueRanking(): Promise<RankedStock[]> {
  const stocks = await fetchQuantMarkets();
  return [...stocks].sort((a, b) => b.tradingValue - a.tradingValue).slice(0, TRADING_VALUE_LIST_SIZE);
}

/** 네이버 실시간 인기 검색 종목. */
export async function getPopularStocks(): Promise<RankedStock[]> {
  const html = await fetchNaverHtml(POPULAR_URL);
  return parsePopularTable(html);
}
