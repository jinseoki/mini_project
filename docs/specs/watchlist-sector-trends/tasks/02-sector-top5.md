# 02 — 업종 Top5

## Outcome

사용자가 업종 Top5 목록을 열면, 네이버 업종별 시세를 기준으로 지금 거래량이
몰리고 뉴스에서 많이 언급되는 업종 상위 5개를 각 업종명과 근거(거래량 집중도,
뉴스 언급 빈도)와 함께 확인할 수 있다.

## Blockers

None.

## Acceptance criteria

- [ ] 업종 Top5 목록이 표시되고, 각 항목에서 업종명을 바로 확인할 수 있다.
- [ ] 각 항목에서 근거(거래량 집중도, 뉴스 언급 빈도)를 확인할 수 있다.
- [ ] 데이터를 가져오는 중이거나 실패한 경우, 빈 화면 대신 로딩 또는 실패 안내가 표시된다.

## Constraints

이 태스크는 업종(네이버 업종별 시세) 분류만 다룬다. 테마 분류는 03에서 같은
방식으로 다룬다. 거래량 집중도는 등락률 절대값 상위 15개 예선 후보에 한해
계산하는 근사치다(자세한 근거는 spec.md "가정"·"남은 위험" 참고).

## Verification

- 업종별 시세 표 파싱과 거래량 집중도·뉴스 언급 빈도 종합 로직에 대한 단위 테스트.
- 업종 Top5 화면 로드 시 목록·근거가 렌더링되는지 확인하는 e2e 체크.
- 데이터 조회 실패 상황에서 빈 화면이 아닌 실패 안내가 표시되는지 확인하는 체크.

## Review checkpoint

None.

## Status

completed

## Execution

- Verification:
  - 실제 네이버 업종별 시세 요약·상세 페이지를 직접 요청해 표 구조(컬럼 순서,
    행 판별 방식)를 확인하고, 그 응답 원문을 픽스처로 저장해 단위 테스트
    (`lib/naver/groups.test.ts`)로 파싱·순위 결합 로직을 검증(2건 통과).
  - `bun run test`(전체 26건), `bun run typecheck`, `bun run build`(`/sector-top5`가
    `ƒ (Dynamic)`) 통과.
  - `bun run dev` + Playwright e2e(`e2e/sector-top5.spec.ts`)로 실제 네이버에
    대해 업종 Top5 5개, "거래량 집중도"·"관련 뉴스 언급" 근거 문구가 실제로
    렌더링됨을 확인(약 0.8초 응답).
- Blocker: —
- Revision:
  - 승인된 수용 기준("거래량 집중도" 근거)을 실제 네이버 업종별 시세 요약
    페이지만으로는 만족할 수 없다는 것을 구현 중 발견함(요약 페이지에는 거래량
    수치 자체가 없고, 업종 79개·테마 266개 전체의 상세 페이지를 다 열어야
    거래량을 합산할 수 있어 페이지 하나당 최대 345번의 추가 요청이 필요해
    비현실적). 사용자에게 그대로 보고해 "등락률 절대값 상위 15개 예선 후 상세
    페이지로 정밀 계산" 방식을 확정받고, spec.md의 가정·남은 위험에 반영함.
  - `parseTable.ts`의 공용 파싱 primitive(`stripTags`/`toNumber`/`extractTable`/
    `extractCells`/`extractCode`)를 `lib/naver/htmlTable.ts`로 분리해, 업종/테마
    표 파싱과 기존 거래량/인기 표 파싱이 중복 없이 공유하도록 함.
  - 스펙 전체 diff에 대한 `code-review low` 1회 통과 중 발견: `getTrendTop5`이
    예선 통과 15개 그룹의 상세 페이지 조회를 `Promise.all`로 묶어, 그중 하나만
    일시적으로 실패해도 업종/테마 Top5 전체가 실패로 떨어지는 결함을 확인해
    `Promise.allSettled` + 실패 항목 제외로 수정함(`lib/naver/groups.ts`).
