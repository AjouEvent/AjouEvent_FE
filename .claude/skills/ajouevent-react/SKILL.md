---
name: ajouevent-react
description: AjouEvent 의 React 작성 규칙. 컴포넌트의 상태·Effect·데이터 요청·zustand 스토어·훅을 만들거나 고칠 때 사용한다.
---

# AjouEvent React 규칙

React 18 + CRA(react-scripts 5) + JavaScript 이다. React 19 전용 기능(`use`, Actions, `useOptimistic`, 컴파일러)과 TypeScript 문법은 이 저장소에서 쓸 수 없다.

## 상태와 Effect

출처: react.dev "You Might Not Need an Effect", "Synchronizing with Effects".

- 렌더링 중에 계산할 수 있는 값은 state 에 넣지 않고 그 자리에서 계산한다. 비용이 크면 `useMemo`.
- 사용자 동작으로 일어나는 일(요청 보내기, 토스트)은 이벤트 핸들러에서 처리한다. Effect 는 외부 시스템과 맞출 때만 쓴다.
- 다른 대상으로 바뀔 때 state 전체를 초기화하려면 `key` 를 바꾼다.
- 이전 값에 기대는 갱신은 함수형으로 쓴다: `setLikes((n) => n + 1)`.
- 서로 얽힌 불리언 여러 개(`loading`, `isError`)보다 상태 하나(`'loading' | 'ready' | 'error'`)를 쓴다. `HomeHotEvent` 참고.
- 목록의 `key` 는 데이터의 고유 id 를 쓴다.

## 데이터 요청

- 요청은 `src/services/api/*` 의 함수를 거친다. 그 안의 `api` 인스턴스가 토큰 부착과 401 재발급을 처리한다.
- Effect 안의 요청은 응답 순서가 보장되지 않는다. 대상(id, 검색어)이 바뀔 수 있는 요청은 cleanup 에서 무시 표시를 세워 오래된 응답을 버린다.

  ```js
  useEffect(() => {
    let ignore = false;
    getEventDetail(id).then((res) => {
      if (!ignore) setEvent(res.data);
    });
    return () => {
      ignore = true;
    };
  }, [id]);
  ```

- 요청 함수는 `useCallback` 으로 만들어 "다시 시도" 버튼과 Effect 가 함께 쓰게 한다. `EventDetailPage` 의 `fetchEvent` 참고.
- 모든 요청 화면은 로딩·오류·빈 상태를 갖는다. 오류 상태에는 다시 시도할 방법이 있어야 한다.
- 찜처럼 결과가 뻔한 동작은 먼저 반영하고 실패하면 되돌린다. 요청 중 중복 실행은 `pending` 으로 막는다. `EventCard` 의 `handleLikeClick` 참고.
- 무한 스크롤은 `hooks/usePagination`(알림 목록이 사용) 또는 `hooks/useInfiniteScroll` 을 쓴다. 검색·찜·구독 화면에는 같은 로직이 각각 복사되어 있으니, 그 화면을 고칠 때는 훅으로 옮길 수 있는지 먼저 본다.

## 스토어 (zustand)

- 여러 화면이 함께 쓰는 서버 상태와 화면 간에 유지할 값만 스토어에 둔다. 한 화면 안에서만 쓰는 값은 `useState`.
- 필요한 값만 골라 구독한다: `useUIStore((s) => s.savedKeywordSearch)`. 스토어 전체를 구조 분해하면 무관한 변경에도 다시 렌더링된다.

## 컴포넌트

- 파일 하나에 화면 하나. 200줄을 넘거나 같은 JSX 가 세 번 나오면 나눈다.
- `className` 을 조건으로 합칠 때는 `lib/utils` 의 `cn` 을 쓴다.
- 이동은 `<Link>` 를 쓴다. `navigate()` 는 동작 뒤에 이어지는 이동(로그아웃 후 이동)에만 쓴다.
- 지연 로딩은 `App.js` 의 `lazy` 목록에서 페이지 단위로 한다.
- 첫 화면의 큰 이미지에는 `fetchpriority="high"`, 나머지는 `loading="lazy"`. 이미지 자리는 크기를 고정해 화면이 밀리지 않게 한다.
- 성능 목표(web.dev Core Web Vitals, 75번째 백분위): LCP 2.5초 이내, INP 200ms 이하, CLS 0.1 이하.

## 성능을 다룰 때

다시 렌더링, 번들 크기, 요청 순서를 고치는 작업이면 `vercel-react-best-practices` 를 함께 읽는다. 그 스킬은 Next.js 기준이므로 `CLAUDE.md` 의 "외부 스킬 예외"를 먼저 확인한다.

## 확인

`ajouevent-run` 의 "변경 확인"을 통과시킨다. `src/utils` `src/hooks` `src/store` 는 커버리지 90% 가 기준이므로, 이 폴더의 코드를 고치면 테스트를 함께 고친다. API 가짜 응답은 `src/mocks/handlers`(MSW v1, `rest.get`)에 둔다.
