---
name: ajouevent-ui
description: AjouEvent 화면 규칙. 화면·컴포넌트의 모양, 색상 토큰, 글자·간격, 눌리는 요소, 문구, 접근성을 만들거나 고칠 때 사용한다.
---

# AjouEvent 화면 규칙

아주대 공지사항을 모아 보는 모바일 PWA다. 토스 계열의 밝고 조용한 화면에 아주대 네이비를 서비스 이름에만 쓴다. 꾸밈은 덜어 내고 일관성으로 완성도를 만든다.

## 순서

1. **기존 부품 확인**: 아래 "공통 컴포넌트"에 같은 역할이 있으면 그것을 쓴다. 완료 기준: 새로 만들 부품마다 "기존 것으로 안 되는 이유"를 한 줄로 말할 수 있다.
2. **구현**: 아래 규칙을 모두 적용한다.
3. **촬영과 검토**: `ajouevent-run` 의 "화면 촬영"으로 찍고 이미지를 직접 열어 본다. 완료 기준: 수정한 화면마다 정상·빈 목록·오류·로그아웃 상태 중 해당하는 것을 모두 확인했고, 줄바꿈이 단어 중간에서 끊기지 않으며, 하단 내비게이션 위로 올라온 요소가 없다.

## 색상

- 색상 값은 `src/index.css` 의 `:root` 한 곳에만 있다. `tailwind.config.js` 는 그 변수를 읽기만 한다.
- 컴포넌트에는 토큰 클래스만 쓴다: `text-ink` `bg-fill` `border-line` `bg-primary` 등. 필요한 색이 없으면 `:root` 에 토큰을 추가한 뒤 쓴다.
- 글자색 선택: 제목 `ink`, 본문 `ink-body`, 보조 설명 `ink-sub`, 시각·개수 `ink-mute`, placeholder·비활성 `ink-faint`.
- 읽어야 하는 글자는 `ink-sub` 이상으로 쓴다. 일반 글자는 대비 4.5:1, 큰 글자(약 24px 이상 또는 굵은 18.5px 이상)는 3:1 이 기준이다(WCAG 2.2 1.4.3). `ink-mute` 는 3.1:1, `ink-faint` 는 2:1 이다.
- `ajou` 네이비는 서비스 이름과 알림 출처 표시에만 쓴다. 동작을 유도하는 색은 `primary` 다.
- `primary` 는 흰 바탕 글자로 3.6:1 이라 읽어야 하는 파란 글자(부제, 배지 글자)에는 `primary-ink`(흰 바탕 5.8:1, `primary-soft` 위 5.2:1)를 쓴다.

## 글자와 간격

- 화면 좌우 여백은 `px-5`(20px).
- 크기: 탭 화면 제목 22px bold, 상단 바 제목 17px bold, 글 상세 제목 24px bold, 글 상세 본문 17px, 카드 제목 16px semibold, 목록·설정 본문 15px(`text-sm`), 보조 14px, 부가 정보 13px(`text-xs`). 12px 미만은 쓰지 않는다. `tailwind.config.js` 가 `text-xs`·`text-sm` 을 기본값보다 한 단계 크게 정의한다.
- 한국어 제목과 본문에는 `break-keep` 을 쓴다. 긴 URL 이 들어올 수 있는 본문은 `[overflow-wrap:anywhere]` 를 함께 쓴다.
- 숫자가 바뀌는 자리(조회 수, 배지)는 `tabular-nums`.
- 입력창 글자는 터치 기기에서 16px 이상이어야 한다. 그보다 작으면 iOS Safari 가 화면을 확대한다. `index.css` 가 전역으로 처리하고 있으니 덮어쓰지 않는다.

## 눌리는 요소

- 이동은 `<Link>`/`<a>`, 동작은 `<button type="button">` 으로 만든다.
- 터치 대상은 44px 을 기본으로 하고, 24px(WCAG 2.2 2.5.8) 아래로 내려가지 않는다.
- 아이콘만 있는 버튼에는 `aria-label` 을 쓰고 아이콘에 `aria-hidden="true"` 를 준다. 켜고 끄는 버튼은 `aria-pressed`.
- 아이콘은 `lucide-react` 를 쓴다. 장식용 `<img>` 는 `alt=""`.
- 카드 전체를 누르게 할 때는 `EventCard` 의 방식(제목 링크의 `after:absolute after:inset-0`)을 따르고, 카드에 `isolate` 를 준다. `isolate` 가 없으면 카드 안 `z-10` 버튼이 하단 내비게이션(`z-[5]`) 위로 올라온다.
- 초점 테두리와 `prefers-reduced-motion` 은 `index.css` 가 전역으로 처리한다. 눌림 반응은 `.pressable` 을 쓴다.

## 움직임

사용자 동작에 대한 응답(찜 `animate-like-pop`, 드롭다운, 아코디언, 마우스를 올린 카드·배너 사진의 `hover-zoom`)에만 쓴다. 자동 재생은 `prefers-reduced-motion` 에서 멈춘다(`HomeBanner` 참고).

## 문구

- 말투는 "~해요/~어요". 예: "찜하지 못했어요", "로그인이 필요해요".
- 오류는 무슨 일이 있었는지와 다음에 할 일을 함께 쓴다: "글을 불러오지 못했어요" + "네트워크 상태를 확인한 뒤 다시 시도해 주세요."
- 빈 화면은 다음 행동으로 이끈다: "아직 찜한 글이 없어요" + "마음에 드는 공지사항의 하트를 눌러 모아 보세요."
- 같은 동작은 화면 어디서나 같은 이름으로 부른다: 찜, 구독, 키워드, 게시판, 글(공지사항 한 건).
- 터치 화면이므로 "클릭" 대신 "누르다"를 쓴다. 이모지는 쓰지 않는다.

## 공통 컴포넌트

| 필요한 것 | 쓰는 것 |
| --- | --- |
| 뒤로 가기가 있는 상단 바 | `components/layout/TabBar` (`onBack`, `RightComponent`) |
| 탭 화면 제목 줄 | `components/layout/LocationBar` (`RightComponent`) |
| 글·알림 한 줄, 넓은 화면의 넓은 목록·홈 격자 | `components/EventCard`(`wide`, `grid`), `EventCardSkeleton`, `EVENT_GRID` |
| 빈 화면·오류·안내 | `components/StateMessage` |
| 무한 스크롤 목록의 로딩·오류·빈 상태 | `components/ListStatus` |
| 로그인이 필요한 화면 (찜·구독·프로필의 로그아웃 상태) | `components/LoginRequired` |
| 두 보기 전환 | `components/SegmentedTabs` |
| 버튼·입력·배지·대화상자 | `components/ui/*` (Radix 기반) |
| 확인 대화상자·토스트 | `utils/dialog` |

## 화면 구조

- 넓은 화면에서 앱은 가운데 단으로 보인다(`index.css` 의 `#root`). 기본 폭은 `max-w-app`(768px)이다. 하단 내비게이션이 있는 탭 화면(홈·검색·찜·구독·프로필)은 최상위 요소에 `layout-wide` 를 주어 `max-w-wide`(1248px)로 넓히고, 탭을 넘겨도 폭이 바뀌지 않게 한다. 탭 화면의 틀은 바깥 `layout-wide` → 안쪽 `pb-20` → `NavigationBar` 순서로 맞추고, 구역은 회색 띠 대신 1px 선(`border-line-subtle`)으로 나눈다. 그중 lg 이상에서 홈의 인기 글만 `EVENT_GRID` 와 `<EventCard grid>` 로 3열 사진 카드 격자로 보여 준다. 검색·찜·구독은 한 줄 목록을 유지하고 `<EventCard wide>` 로 사진(200×125px)과 요약 두 줄을 키운다. 글 상세·개발 기록 글·설정 하위 화면(FAQ 등)·로그인 화면은 768px 단에 둔다. 단의 경계에 선이나 바탕색을 두지 않는다. 화면 아래 `fixed` 막대는 바탕과 윗선을 화면 끝까지 깔고 안쪽 내용만 `max-w-app mx-auto` 로 가운데 둔다.
- 화면 높이는 `100dvh` 를 쓴다. `100vh` 는 모바일 주소창 높이만큼 넘친다.
- 하단 고정 요소는 `env(safe-area-inset-bottom)` 만큼 아래 여백을 준다.
- 하단 내비게이션(`NavigationBar`)은 탭 화면 다섯 개(홈·검색·찜·구독·프로필)와 로그인 화면에만 둔다. 뒤로 가기 상단 바(`TabBar`)가 있는 하위 화면과 가입 절차 화면에는 두지 않는다.
- 하단 내비게이션이 있는 화면은 본문 아래에 `pb-20` 을 둔다. 하단 내비게이션이 없는 화면은 `pb-10` 이다.
- 데이터를 기다리는 동안에는 최종 모양과 같은 크기의 스켈레톤을 보여 준다. 화면이 밀리지 않아야 한다(CLS 0.1 이하).
