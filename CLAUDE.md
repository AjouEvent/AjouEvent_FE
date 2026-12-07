# AjouEvent FE · 작업 규칙

아주대학교 공지사항을 모아 보고, 게시판·키워드 구독으로 푸시 알림을 받는 모바일 PWA 의 프런트엔드다. `main` 에 push 되면 운영(www.ajouevent.com)에 배포된다.

## 먼저 지킬 것

- 기본 스킬은 `ajouevent-architecture` 하나다. 모든 작업에서 먼저 읽고, 아래 표에서 작업에 맞는 전문 스킬만 추가로 읽는다.
- 스킬끼리 규칙이 다르면 이 파일 → `ajouevent-*` 스킬 → 외부 스킬 순으로 따른다.
- 기존 코드의 관례(파일 위치, 이름, 공통 컴포넌트, 토큰 클래스, 문구 말투)를 그대로 따른다. 관례를 바꿔야 하면 먼저 사용자에게 확인하고, 바꾼 뒤에는 해당 스킬을 함께 고친다.
- 변경을 마쳤다고 말하기 전에 `ajouevent-run` 의 "변경 확인"을 통과시킨다. 화면이 바뀌었으면 촬영한 이미지도 직접 확인한다.
- React 18 + CRA + JavaScript 를 유지한다. TypeScript, Next.js, React 19 전용 기능, 새 상태·데이터 요청 라이브러리는 사용자의 결정 없이 들이지 않는다.

## 스킬 선택

| 작업 | 읽을 스킬 |
|---|---|
| 새 코드 위치, 파일 이동, 의존 방향 | `ajouevent-architecture` (기본) |
| 화면·컴포넌트의 모양, 색상 토큰, 문구, 접근성 | `ajouevent-ui` |
| 상태, Effect, 데이터 요청, 스토어, 훅 | `ajouevent-react` |
| 개발 서버, 화면 촬영, 빌드·테스트 확인, 실패 판단 | `ajouevent-run` |
| 다시 렌더링, 번들 크기, 요청 순서 같은 성능 작업 | `vercel-react-best-practices` (아래 예외 참고) |

외부 스킬 예외 (`vercel-react-best-practices` 는 Next.js 기준이다):

- `server-*` 전체와 `async-api-routes`, `async-suspense-boundaries`, `rendering-hydration-*` 는 적용하지 않는다. 이 앱은 서버 렌더링이 없는 CRA 다.
- `bundle-dynamic-imports` 는 `next/dynamic` 대신 `React.lazy` 로 읽는다. 페이지 단위 분할은 `App.js` 에 이미 있다.
- `rendering-activity`, `advanced-effect-event-deps` 등 React 19 API 를 쓰는 규칙은 적용하지 않는다.
- `client-swr-dedup` 은 참고만 한다. SWR 같은 라이브러리 도입은 사용자가 결정한다.

## 에이전트

| 에이전트 | 언제 |
|---|---|
| `ajouevent-ui-reviewer` | 화면을 고친 뒤, 커밋·푸시 전에 규칙 기준으로 검토 |

## 스킬을 더 가져올 때

필요한 스킬만 하나씩 추가한다. 많이 넣으면 규칙이 충돌하고 토큰을 낭비한다. 추가 전에 원 저장소의 갱신 날짜와 이 프로젝트의 버전(React 18, react-scripts 5, Tailwind 3, react-router 6, zustand 4)에 맞는지 확인하고, `THIRD_PARTY_NOTICES.md` 에 출처를 적고, 맞지 않는 규칙은 위 "외부 스킬 예외"에 적는다.

## git

- 브랜치: `<타입>/<설명>` 또는 `<타입>/#<이슈 번호>/<설명>`. 예: `refactor/#130/rendering-optimization`, `design/ui-polish`.
- 커밋 메시지는 한국어 제목 한 줄이다. 접두어는 `git log` 의 최근 커밋을 따른다. 논리 단위로 나누고, 각 커밋에서 빌드가 깨지지 않게 한다.
- 이번 작업이 바꾼 파일만 스테이징한다. push 와 PR 은 요청을 받았을 때만 한다.
- `.env` 와 개인 설정(`.claude/settings.local.json`)은 커밋하지 않는다.

## Agent skills

### Issue tracker

로컬 마크다운: 이슈와 스펙은 `.scratch/<feature>/` 아래 파일로 둔다. 원격 트래커(GitHub · GitLab · Jira)에는 만들지 않는다. See `docs/agents/issue-tracker.md`.

### Triage labels

기본 5개 역할(`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`)을 이슈 파일의 `Status:` 줄에 쓴다. See `docs/agents/triage-labels.md`.

### Domain docs

single-context: 루트 `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
