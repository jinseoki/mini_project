import type { NewsItem } from "./naver/types";

export type Signal = "호재" | "주의" | "중립";

export type SignalEvidence =
  | { kind: "news"; items: NewsItem[] }
  | { kind: "list"; label: string; hasUncheckedNews: boolean }
  | { kind: "none" };

export type SignalResult = {
  signal: Signal;
  evidence: SignalEvidence;
};

// 키워드 사전은 구현 중 정한 초기값이며, 실제 신호 품질을 보며 번복 가능한 가정이다.
const POSITIVE_KEYWORDS = [
  "역대 최대",
  "최대 실적",
  "목표주가 상향",
  "상향 조정",
  "수주 확정",
  "대규모 수주",
  "계약 체결",
  "공급계약",
  "기술수출",
  "실적 호조",
  "흑자 전환",
  "신제품",
  "조기 양산",
  "정식 출시",
  "이용자 급증",
];

const NEGATIVE_KEYWORDS = [
  "적자",
  "급락",
  "리콜",
  "조사 착수",
  "제재",
  "소송",
  "화재",
  "가동 중단",
  "파업",
  "횡령",
  "배임",
  "구속",
  "기소",
  "논란",
  "결함",
  "실적 부진",
  "투자심리 위축",
];

function findMatches(news: NewsItem[], keywords: string[]): NewsItem[] {
  return news.filter((item) => keywords.some((keyword) => item.title.includes(keyword)));
}

/**
 * 규칙 기반 신호 판단.
 * 1차 근거는 "그 목록에 있다는 사실"이며, 뉴스 제목의 키워드 매칭 결과가 있으면 그것으로 대체한다.
 * 긍정·부정 키워드가 동시에 매칭되면 부정을 우선한다(보수적 판단).
 * listLabel이 null이면 세 목록 어디에도 없는 종목(검색 전용)이라 근거가 "특이 키워드 없음"이 된다.
 */
export function determineSignal(listLabel: string | null, news: NewsItem[]): SignalResult {
  const negativeMatches = findMatches(news, NEGATIVE_KEYWORDS);
  if (negativeMatches.length > 0) {
    return { signal: "주의", evidence: { kind: "news", items: negativeMatches } };
  }

  const positiveMatches = findMatches(news, POSITIVE_KEYWORDS);
  if (positiveMatches.length > 0) {
    return { signal: "호재", evidence: { kind: "news", items: positiveMatches } };
  }

  if (listLabel === null) {
    return { signal: "중립", evidence: { kind: "none" } };
  }
  return { signal: "중립", evidence: { kind: "list", label: listLabel, hasUncheckedNews: news.length > 0 } };
}
