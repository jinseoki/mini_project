# 01 — 관심종목 등록·관리 (Supabase 연동)

## Outcome

사용자가 거래량 상위·거래대금 상위·인기 종목·검색 결과, 어떤 종목 카드에서든
관심종목으로 등록하거나 해제할 수 있다. 등록한 종목은 "관심종목" 화면에서 다른
목록과 동일한 형태(현재가·등락률·관련 뉴스·신호·근거)로 모아 확인할 수 있고,
서버를 재시작하거나 다른 브라우저·기기로 접속해도 유지된다(Supabase DB 저장).

## Blockers

None.

## Acceptance criteria

- [ ] 거래량 상위·거래대금 상위·인기 종목·검색 결과, 어떤 종목 카드에서든 관심종목으로 등록할 수 있고, 등록 상태가 시각적으로 구분된다.
- [ ] 관심종목 화면에서 등록한 종목의 현재가·등락률·관련 뉴스·신호·근거를 다른 목록 항목과 동일한 형태로 확인할 수 있다.
- [ ] 관심종목에 있는 종목이 거래량·거래대금·인기 목록 중 하나에도 있으면 그 목록 근거가 표시되고, 세 목록 어디에도 없으면 검색 결과와 동일하게 "특이 키워드 없음" 근거가 표시된다.
- [ ] 관심종목 화면에서 등록을 해제하면 그 종목이 목록에서 사라진다.
- [ ] 관심종목이 하나도 없으면 안내 문구가 표시된다.
- [ ] 서버를 재시작하거나 다른 브라우저·기기로 접속해도 등록한 관심종목이 유지된다.
- [ ] 관심종목 데이터를 가져오는 중이거나 실패한 경우, 빈 화면 대신 로딩 또는 실패 안내가 표시된다.

## Constraints

None beyond the spec's settled constraints (Supabase 저장, `data-persistence` 결정 참고).

## Verification

- 관심종목 등록·해제 로직에 대한 단위 테스트.
- 종목 카드에서 등록 → 관심종목 화면에서 확인 → 해제까지 이어지는 e2e 체크.
- 관심종목이 비어 있을 때 안내 문구가 표시되는지 확인하는 체크.
- Supabase 조회 실패 상황에서 빈 화면이 아닌 실패 안내가 표시되는지 확인하는 체크.

## Review checkpoint

One review pass after this task로 선언했으나, `AGENTS.md`의 검증·리뷰 예산(자동
코드 리뷰는 스펙당 최대 1회·최저 강도)이 우선이라 이 태스크 단독 체크포인트는
건너뛰고, 02·03까지 끝난 뒤 스펙 전체 diff에 대한 리뷰 1회로 합쳐서 수행한다.

## Status

completed

## Execution

- Verification:
  - `bun run test` (vitest) 27건 통과: 기존 21건 + watchlist store 단위 테스트
    3건(등록→조회→해제, 중복 등록 방지, DB 오류 시 `WatchlistError`) + 기존
    StockCard 테스트가 새 `WatchlistToggleButton`을 포함해도 여전히 통과.
  - `bun run typecheck`, `bun run lint`(이번 변경 파일 기준 오류 없음 — 저장소에
    남아있는 무관한 워크트리의 생성 파일에서만 기존 오류 다수 발생, 범위 밖으로
    `docs/follow-ups/eslint-scans-stray-worktree.md`에 기록) 통과.
  - `bun run build` 결과 `/watchlist`가 `ƒ (Dynamic)`으로 표시됨을 확인.
  - 사용자가 Supabase 프로젝트에 `supabase/schema.sql`을 실행한 뒤, `bun run dev`
    + Playwright e2e(`e2e/watchlist.spec.ts`)로 실제 등록 → 관심종목 화면에서
    확인 → 해제 → 재조회 시 빈 안내까지 실제 Supabase에 대해 확인. 전체 e2e
    스위트(9건) 회귀 없이 통과.
  - 실패 경로: `SUPABASE_URL`을 일시적으로 존재하지 않는 호스트로 바꿔 실행한
    별도 dev 서버에서 `/watchlist`가 `WatchlistError`를 던지고, 실제 브라우저
    렌더링(Playwright)에서 실패 안내 문구와 "다시 시도" 버튼이 표시됨을 확인한
    뒤 원상복구.
- Blocker: —
- Revision:
  - Supabase 클라이언트를 모듈 최상단에서 즉시 생성하면 env가 없는 프로세스
    (단위 테스트 등)에서 이 모듈을 import하는 것만으로도 죽는 결함을 구현 중
    발견해, 실제 호출 시점에만 생성하는 지연 초기화(`getSupabaseClient()`)로
    수정함(`lib/supabase/client.ts`).
  - 기존에 이미 완료된 화면(거래량/거래대금/인기/검색)에서 관심종목 표시가
    Supabase 장애로 인해 함께 죽지 않도록, 그 화면들의 관심종목 조회는
    실패 시 빈 배열로 대체되게 함(`RankedStockList.tsx`, `app/search/page.tsx`).
    관심종목 자체 화면(`/watchlist`)에서는 스펙대로 실패가 그대로 드러난다.
  - 스펙 전체 diff에 대한 `code-review low` 1회 통과 중 발견: `/watchlist`가
    등록된 종목들의 시세·뉴스를 `Promise.all`로 묶어, 종목 하나(예: 상장폐지)만
    조회 실패해도 화면 전체가 실패로 떨어지는 결함을 확인해 `Promise.allSettled`
    + 실패 항목 제외로 수정함(`app/watchlist/page.tsx`).
