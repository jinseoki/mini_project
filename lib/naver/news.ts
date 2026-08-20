import { fetchNaverJson } from "./fetch";
import type { NewsItem } from "./types";

const NEWS_COUNT = 5;

type NewsApiGroup = {
  total: number;
  items: Array<{
    officeId: string;
    articleId: string;
    title: string;
  }>;
};

const ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&hellip;": "…",
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&lsquo;": "‘",
  "&rsquo;": "’",
  "&nbsp;": " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&[a-z#0-9]+;/gi, (entity) => ENTITY_MAP[entity] ?? entity);
}

function articleUrl(officeId: string, articleId: string): string {
  return `https://n.news.naver.com/mnews/article/${officeId}/${articleId}`;
}

/** 종목별 관련 뉴스 최근 상위 5건. 뉴스가 없으면 빈 배열을 반환한다(실패가 아님). */
export async function getStockNews(code: string): Promise<NewsItem[]> {
  const groups = await fetchNaverJson<NewsApiGroup[]>(
    `https://m.stock.naver.com/api/news/stock/${code}?pageSize=${NEWS_COUNT}`
  );
  return groups
    .flatMap((group) => group.items)
    .slice(0, NEWS_COUNT)
    .map((item) => ({
      title: decodeEntities(item.title),
      url: articleUrl(item.officeId, item.articleId),
    }));
}
