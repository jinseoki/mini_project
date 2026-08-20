-- 관심종목 테이블. Supabase 대시보드의 SQL Editor에서 한 번 실행한다.
create table if not exists watchlist (
  code text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

-- 이 앱은 server-only(service_role) 클라이언트로만 접근하므로,
-- anon/authenticated 역할에는 RLS로 접근을 전부 차단해 둔다.
alter table watchlist enable row level security;
