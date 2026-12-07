---
name: ajouevent-architecture
description: AjouEvent FE 의 기본 스킬. src 폴더별 역할, 의존 방향, 새 코드의 위치를 정한다. 코드를 추가·이동·리팩터링하거나 "어디에 두지?"를 판단할 때 먼저 읽는다.
---

# AjouEvent FE 구조

이 저장소의 모든 작업에 적용하는 기본 규칙이다. 다른 스킬과 충돌하면 이 스킬과 `CLAUDE.md` 가 우선한다.

React 18 + CRA(react-scripts 5) + JavaScript, Tailwind 3, Radix, zustand, axios, Firebase(FCM) 로 만든 클라이언트 렌더링 PWA 다.

## 폴더 → 역할

| 폴더 | 역할 |
|---|---|
| `src/App.js` | 라우트 목록. 페이지는 모두 `lazy` 로 불러온다 |
| `src/pages/<이름>Page/` | 화면 하나와 그 화면만 쓰는 조각 |
| `src/components/` | 두 화면 이상이 쓰는 부품 (`EventCard`, `StateMessage`, `ListStatus` …) |
| `src/components/layout/` | 화면 틀: 상단 바, 제목 줄, 검색창, 하단 내비게이션 |
| `src/components/ui/` | Radix 기반 기본 부품 (button, dialog, select …). 화면 사정을 모른다 |
| `src/services/api.js` | axios 인스턴스. 토큰 부착과 401 재발급 |
| `src/services/api/` | 백엔드 요청 함수. 영역별 파일 (event, notification, subscription, user, fcm) |
| `src/services/fcm/` | 푸시 권한·토큰·서비스 워커 |
| `src/store/` | zustand 스토어. 여러 화면이 함께 쓰는 상태 |
| `src/hooks/` | 화면에 묶이지 않은 훅 |
| `src/utils/` | 순수 함수와 얇은 래퍼 (`auth`, `dialog`, `analytics`) |
| `src/constants/` | 저장소 키, 한도, 학과 코드 |
| `src/mocks/` | 테스트용 MSW 가짜 응답 |
| `src/index.css`, `tailwind.config.js` | 디자인 토큰 |

## 의존 방향

```
pages ──▶ components ──▶ components/ui
pages · components ──▶ hooks · store ──▶ services/api ──▶ services/api.js
어디서나 ──▶ utils · constants · lib
```

- 아래 계층은 위 계층을 import 하지 않는다. `components` 가 `pages` 를, `services` 가 `store` 를 알면 안 된다.
- `components/ui` 는 `services`·`store` 를 import 하지 않는다.
- HTTP 요청은 `services/api/` 의 함수로만 보낸다. 화면에서 axios 를 직접 부르지 않는다.
- `localStorage` 키는 `constants/appConstants` 의 `STORAGE_KEYS` 로만 쓴다.

## 새 코드 위치 정하기

1. 한 화면만 쓰면 그 화면 폴더에 둔다. 두 번째 화면이 쓰게 될 때 `components/` 로 올린다.
2. 백엔드 주소가 등장하면 `services/api/<영역>.js` 에 함수를 만든다.
3. 화면을 옮겨 다녀도 유지해야 하는 값이면 `store/`, 아니면 `useState`.
4. JSX 없이 재사용되는 상태 로직이면 `hooks/`. 만들기 전에 기존 훅(`usePagination`, `useInfiniteScroll`, `useEventLike`, `useCarousel`)을 확인한다.
5. 새 화면은 `App.js` 에 `lazy` 라우트로 등록한다.

## 하지 않는 것

- TypeScript, Next.js, React 19 전용 기능, 새 상태·데이터 요청 라이브러리를 결정 없이 들이지 않는다. 필요하면 사용자에게 먼저 확인한다.
- 빌드 도구(CRA)와 배포 설정은 화면 작업과 섞어서 바꾸지 않는다.
