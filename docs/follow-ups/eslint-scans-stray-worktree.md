`eslint.config.mjs`의 `globalIgnores`는 `.next/**`만 무시하고 `.claude/worktrees/**`는
무시하지 않아서, `.claude/worktrees/nervous-gagarin-d38f57`처럼 남아있는 워크트리
안의 생성된 `.next/types/validator.ts` 파일까지 `bun run lint`가 스캔해 수천 건의
무관한 경고·오류를 낸다. `globalIgnores`에 `.claude/worktrees/**`를 추가하면
해결된다. 이번 작업(watchlist-sector-trends 스펙) 범위 밖이라 직접 고치지 않음.
