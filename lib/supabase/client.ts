import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`환경 변수 ${name}가 설정되지 않았습니다.`);
  }
  return value;
}

let client: SupabaseClient | null = null;

/**
 * 서버 전용 클라이언트. service_role 키를 사용하므로 브라우저 코드에서 import하면
 * 안 된다. 실제로 호출되는 시점에만 생성해, env가 없는 프로세스(단위 테스트 등)
 * 에서도 이 모듈을 import하는 것 자체는 안전하게 만든다.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    client = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"));
  }
  return client;
}
