const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export class NaverFetchError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown
  ) {
    super(message);
    this.name = "NaverFetchError";
  }
}

function extractCharset(contentType: string | null): string {
  const match = contentType ? /charset=([\w-]+)/i.exec(contentType) : null;
  return match?.[1]?.toLowerCase() ?? "utf-8";
}

async function request(url: string): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      cache: "no-store",
    });
  } catch (cause) {
    throw new NaverFetchError(`네이버 페이지 요청에 실패했습니다: ${url}`, cause);
  }
  if (!response.ok) {
    throw new NaverFetchError(`네이버 페이지 응답이 올바르지 않습니다 (${response.status}): ${url}`);
  }
  return response;
}

/** 네이버 공개 페이지는 엔드포인트마다 실제 인코딩이 달라, 응답 헤더의 charset을 그대로 신뢰해 디코딩한다. */
export async function fetchNaverHtml(url: string): Promise<string> {
  const response = await request(url);
  const charset = extractCharset(response.headers.get("content-type"));
  const buffer = await response.arrayBuffer();
  return new TextDecoder(charset).decode(buffer);
}

export async function fetchNaverJson<T>(url: string): Promise<T> {
  const response = await request(url);
  try {
    return (await response.json()) as T;
  } catch (cause) {
    throw new NaverFetchError(`네이버 API 응답을 해석하지 못했습니다: ${url}`, cause);
  }
}
