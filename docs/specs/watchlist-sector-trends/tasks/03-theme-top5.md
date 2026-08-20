# 03 — 테마 Top5

## Outcome

사용자가 테마 Top5 목록을 열면, 네이버 테마별 시세를 기준으로 지금 거래량이
몰리고 뉴스에서 많이 언급되는 테마 상위 5개를 각 테마명과 근거(거래량 집중도,
뉴스 언급 빈도)와 함께, 업종 Top5와 별도의 목록으로 확인할 수 있다.

## Blockers

02 — 거래량 집중도·뉴스 언급 빈도를 종합하는 방식과 업종별/테마별 시세 크롤링
접근 방식이 02에서 세워지며, 테마 Top5도 이를 동일하게 재사용해 같은 형태로
보여주어야 하므로 02가 선행되어야 한다.

## Acceptance criteria

- [ ] 테마 Top5 목록이 업종 Top5와 별도로 표시되고, 각 항목에서 테마명을 바로 확인할 수 있다.
- [ ] 각 항목에서 근거(거래량 집중도, 뉴스 언급 빈도)를 확인할 수 있다.
- [ ] 데이터를 가져오는 중이거나 실패한 경우, 빈 화면 대신 로딩 또는 실패 안내가 표시된다.

## Constraints

None beyond the spec's settled constraints.

## Verification

- 테마별 시세 표 파싱에 대한 단위 테스트.
- 테마 Top5 화면 로드 시 목록·근거가 렌더링되는지 확인하는 e2e 체크.
- 데이터 조회 실패 상황에서 빈 화면이 아닌 실패 안내가 표시되는지 확인하는 체크.

## Review checkpoint

None.

## Status

completed

## Execution

- Verification:
  - 실제 네이버 테마별 시세 요약·상세 페이지(테마 266개)를 직접 요청해 업종과
    동일한 표 구조임을 확인하고, 그 응답 원문을 픽스처로 저장해 02와 같은
    `getTrendTop5("theme")` 경로를 단위 테스트로 검증(`lib/naver/groups.test.ts`).
  - `bun run test`, `bun run typecheck`, `bun run build`(`/theme-top5`가
    `ƒ (Dynamic)`) 통과.
  - `bun run dev` + Playwright e2e(`e2e/theme-top5.spec.ts`)로 실제 네이버에
    대해 테마 Top5 5개, 근거 문구 렌더링과 업종/테마 탭 이동을 확인.
- Blocker: —
- Revision:
  - 02에서 세운 "예선 후 정밀 계산" 접근과 `getTrendTop5(type)` 함수를 그대로
    재사용해 `type: "theme"`만 다르게 호출함. 테마는 266개로 업종보다 많지만,
    예선 후보 수(15개)는 동일하게 유지해 응답 시간 차이가 없음을 e2e로 확인.
  - 02에서 `getTrendTop5`에 적용한 `Promise.allSettled` 결함 수정(후보 하나 실패가
    전체를 무너뜨리지 않도록)이 `type: "theme"` 호출에도 그대로 적용됨을 함께 확인.
