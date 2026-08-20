import { fetchNaverJson } from "./fetch";
import type { ChangeDirection, FoundStock } from "./types";

type AutoCompleteResponse = {
  result: {
    items: Array<{
      code: string;
      name: string;
      typeCode: string;
      category: string;
    }>;
  };
};

type StockBasicResponse = {
  closePrice: string;
  compareToPreviousClosePrice: string;
  fluctuationsRatio: string;
  compareToPreviousPrice: { text: string };
};

const DOMESTIC_MARKETS = new Set(["KOSPI", "KOSDAQ"]);

/** 종목명 정확히 일치하는 국내 상장 종목의 코드를 찾는다. 없으면 null. */
export async function findStockByExactName(name: string): Promise<{ code: string; name: string } | null> {
  const data = await fetchNaverJson<AutoCompleteResponse>(
    `https://m.stock.naver.com/front-api/search/autoComplete?query=${encodeURIComponent(name)}&target=stock`
  );
  const match = data.result.items.find(
    (item) => item.category === "stock" && DOMESTIC_MARKETS.has(item.typeCode) && item.name === name
  );
  return match ? { code: match.code, name: match.name } : null;
}

function parseDirection(text: string): ChangeDirection {
  if (text.includes("상승")) return "up";
  if (text.includes("하락")) return "down";
  return "flat";
}

function signedRatio(ratio: string, direction: ChangeDirection): string {
  if (direction === "up") return `+${ratio}%`;
  if (direction === "down") return `-${ratio}%`;
  return `±${ratio}%`;
}

/** 종목 코드로 현재가·등락률 스냅샷을 조회한다. */
export async function getStockBasic(code: string, name: string): Promise<FoundStock> {
  const data = await fetchNaverJson<StockBasicResponse>(`https://m.stock.naver.com/api/stock/${code}/basic`);
  const changeDirection = parseDirection(data.compareToPreviousPrice.text);
  return {
    code,
    name,
    price: `${data.closePrice}원`,
    changeDirection,
    changeAmount: data.compareToPreviousClosePrice,
    changeRatio: signedRatio(data.fluctuationsRatio, changeDirection),
  };
}
