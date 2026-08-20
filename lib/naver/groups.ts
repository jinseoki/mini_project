import { fetchNaverHtml, NaverFetchError } from "./fetch";
import { extractCells, extractCode, extractTable, stripTags, toNumber } from "./htmlTable";
import { getStockNews } from "./news";

export type GroupType = "upjong" | "theme";

const GROUP_URL: Record<GroupType, string> = {
  upjong: "https://finance.naver.com/sise/sise_group.naver?type=upjong",
  theme: "https://finance.naver.com/sise/sise_group.naver?type=theme",
};

function groupDetailUrl(type: GroupType, no: string): string {
  return `https://finance.naver.com/sise/sise_group_detail.naver?type=${type}&no=${no}`;
}

/**
 * 요약 페이지(업종 79개/테마 266개)마다 예선 대상 상위 몇 개까지 상세 페이지를
 * 열어 실제 거래량을 계산할지. 전체를 다 열면 페이지 하나당 최대 266번의 추가
 * 요청이 필요해 비현실적이라, 등락률 절대값이 큰 순으로 먼저 추린다.
 */
const SHORTLIST_SIZE = 15;
/** 업종/테마별 뉴스 언급 빈도를 셀 때, 그 안에서 거래량이 큰 대표 종목 몇 개의 뉴스만 확인한다. */
const NEWS_SAMPLE_SIZE = 3;
const TOP5_SIZE = 5;

type GroupSummary = { no: string; name: string; changeRatioAbs: number };

function extractGroupRows(html: string): string[] {
  const table = extractTable(html, "type_1");
  const rows = table.match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
  return rows.filter((row) => row.includes("sise_group_detail.naver"));
}

function parseGroupSummaryRow(row: string): GroupSummary {
  const cells = extractCells(row);
  const noMatch = /no=(\d+)/.exec(cells[0]);
  if (!noMatch) {
    throw new NaverFetchError("업종/테마 번호를 표에서 찾지 못했습니다.");
  }
  const ratio = Number(stripTags(cells[1]).replace(/[+%]/g, ""));
  return {
    no: noMatch[1],
    name: stripTags(cells[0]),
    changeRatioAbs: Number.isFinite(ratio) ? Math.abs(ratio) : 0,
  };
}

async function getAllGroups(type: GroupType): Promise<GroupSummary[]> {
  const html = await fetchNaverHtml(GROUP_URL[type]);
  return extractGroupRows(html).map(parseGroupSummaryRow);
}

type GroupMember = { code: string; volume: number };

function extractMemberRows(html: string): string[] {
  const table = extractTable(html, "type_5");
  const rows = table.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) ?? [];
  return rows.filter((row) => row.includes("/item/main.naver?code="));
}

/** 업종/테마별 시세 리스트(type_5) 컬럼 순서: 종목명, 현재가, 전일비, 등락률, 매수호가, 매도호가, 거래량, 거래대금, 전일거래량, 토론 */
function parseMemberRow(row: string): GroupMember {
  const cells = extractCells(row);
  return { code: extractCode(cells[0]), volume: toNumber(stripTags(cells[6])) };
}

async function getGroupMembers(type: GroupType, no: string): Promise<GroupMember[]> {
  const html = await fetchNaverHtml(groupDetailUrl(type, no));
  return extractMemberRows(html).map(parseMemberRow);
}

export type TrendEntry = {
  name: string;
  totalVolume: number;
  newsMentionCount: number;
};

async function scoreGroup(type: GroupType, group: GroupSummary): Promise<TrendEntry> {
  const members = await getGroupMembers(type, group.no);
  const totalVolume = members.reduce((sum, member) => sum + member.volume, 0);
  const sampleCodes = [...members]
    .sort((a, b) => b.volume - a.volume)
    .slice(0, NEWS_SAMPLE_SIZE)
    .map((member) => member.code);
  const newsLists = await Promise.all(sampleCodes.map((code) => getStockNews(code).catch(() => [])));
  const newsMentionCount = newsLists.flat().filter((item) => item.title.includes(group.name)).length;
  return { name: group.name, totalVolume, newsMentionCount };
}

/** 거래량 집중도·뉴스 언급 빈도, 두 순위를 합산해 낮을수록(=둘 다 상위일수록) 앞에 온다. */
function rankByCombinedScore(entries: TrendEntry[]): TrendEntry[] {
  const rank = (key: keyof Pick<TrendEntry, "totalVolume" | "newsMentionCount">) => {
    const sorted = [...entries].sort((a, b) => b[key] - a[key]);
    return new Map(sorted.map((entry, index) => [entry.name, index]));
  };
  const volumeRank = rank("totalVolume");
  const newsRank = rank("newsMentionCount");

  return [...entries]
    .sort((a, b) => {
      const scoreA = (volumeRank.get(a.name) ?? 0) + (newsRank.get(a.name) ?? 0);
      const scoreB = (volumeRank.get(b.name) ?? 0) + (newsRank.get(b.name) ?? 0);
      if (scoreA !== scoreB) return scoreA - scoreB;
      return a.name.localeCompare(b.name, "ko");
    })
    .slice(0, TOP5_SIZE);
}

/**
 * 업종 또는 테마 Top5. 등락률 절대값 상위 {@link SHORTLIST_SIZE}개만 예선으로 추려
 * 상세 페이지를 열어 실제 거래량을 합산하는 근사치다(전체를 다 열면 업종은 79번,
 * 테마는 266번 요청이 필요해 비현실적). 예선에서 등락률이 낮아 탈락한 업종/테마가
 * 실제로는 거래량이 컸을 가능성은 반영하지 못한다.
 */
export async function getTrendTop5(type: GroupType): Promise<TrendEntry[]> {
  const all = await getAllGroups(type);
  const shortlist = [...all].sort((a, b) => b.changeRatioAbs - a.changeRatioAbs).slice(0, SHORTLIST_SIZE);
  const results = await Promise.allSettled(shortlist.map((group) => scoreGroup(type, group)));
  // 예선 후보 중 한두 곳의 상세 페이지 요청이 일시적으로 실패해도, 나머지 후보만으로
  // Top5를 계산한다(15개 전부가 실패해야만 이 함수가 실패로 끝난다).
  const scored = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  return rankByCombinedScore(scored);
}
