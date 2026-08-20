export type ChangeDirection = "up" | "down" | "flat";

export type NewsItem = {
  title: string;
  url: string;
};

export type RankedStock = {
  code: string;
  name: string;
  price: string;
  changeAmount: string;
  changeRatio: string;
  changeDirection: ChangeDirection;
  /** 정렬·근거 판단에 쓰이는 원시 수치(콤마 제거). */
  volume: number;
  tradingValue: number;
};

export type FoundStock = {
  code: string;
  name: string;
  price: string;
  changeAmount: string;
  changeRatio: string;
  changeDirection: ChangeDirection;
};

export type ListKey = "volume" | "tradingValue" | "popular";

export const LIST_LABEL: Record<ListKey, string> = {
  volume: "거래량 상위 종목",
  tradingValue: "거래대금 상위 종목",
  popular: "인기 검색 종목",
};
