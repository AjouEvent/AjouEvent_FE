---
name: ajouevent-run
description: AjouEvent 를 로컬에서 띄우고, 가상 데이터로 모바일 화면을 촬영하고, 빌드·테스트로 변경을 확인하는 절차. 코드를 고친 뒤 동작이나 화면을 확인할 때, 개발 서버를 띄울 때, 테스트·빌드 실패를 판단할 때 사용한다.
---

# 실행과 확인

변경을 확인하는 최소 기준은 **빌드 통과 + 테스트 통과**이고, 화면이 바뀌었으면 **촬영한 이미지 검토**를 더한다.

## 개발 서버

```sh
BROWSER=none PORT=3100 npm start
```

- 운영 API 는 localhost 요청을 CORS 로 거부(403)한다. 로컬 브라우저에서 목록이 "불러오지 못했어요"로 보이는 것은 정상이다.
- `.env` 는 운영 빌드와 같은 공개 설정값이다. 원본은 GitHub Actions 변수다.
- 터치 기기 UA(iPhone)로 열면 PWA 설치 안내가 화면을 덮는다.

## 가상 데이터로 직접 눌러 보기

운영 API 가 localhost 를 거부해서 개발 서버만 띄우면 목록이 비어 있다. 개발 서버를 띄운 상태에서 아래를 실행하면 가상 데이터를 끼운 Chrome 창이 열린다. 창을 닫으면 끝나고, 코드를 고치면 창에서 새로고침한다.

```sh
node .claude/skills/ajouevent-run/preview.mjs /event
GUEST=1 node .claude/skills/ajouevent-run/preview.mjs /liked   # 로그아웃 상태
```

## 화면 촬영

개발 서버를 띄운 상태에서 실행한다. API 응답을 가상 데이터로 바꿔 끼우고 Pixel 5 크기로 찍는다.

```sh
node .claude/skills/ajouevent-run/shot.mjs <출력 폴더> <경로...>
node .claude/skills/ajouevent-run/shot.mjs /tmp/shots / /event /event/2 /subscribe /mypage
GUEST=1 node .claude/skills/ajouevent-run/shot.mjs /tmp/shots /liked     # 로그아웃 상태
WIDE=1 node .claude/skills/ajouevent-run/shot.mjs /tmp/shots / /event       # 1440×900 데스크톱
node .claude/skills/ajouevent-run/shot.mjs /tmp/shots /faq@full          # 전체 페이지
```

- 가상 데이터는 `mock.mjs` 한 곳에 있고 촬영과 미리 보기가 함께 쓴다. 새 API 를 쓰는 화면이면 `mock.mjs` 의 `routes` 에 가상 응답을 추가한다. 빠진 주소는 "가상 데이터 없음"으로 출력된다.
- 설치된 Playwright 와 내려받은 브라우저의 버전이 다르면 스크립트가 캐시의 headless shell 을 대신 쓴다.
- 찍은 이미지는 반드시 열어 본다. 수정 전 화면도 같은 방법으로 찍어 두면 비교할 수 있다.

## 변경 확인

```sh
CI=true npm run build                      # 경고가 있으면 실패한다. ESLint 가 여기서 함께 돈다
CI=true npm test -- --watchAll=false
```

아래 "지금 알려진 문제"에 없는 실패는 이번 변경이 만든 것으로 본다.

## 배포

`main` 에 push 되면 운영(www.ajouevent.com)으로, PR 은 미리보기 주소로 Cloudflare Pages 에 배포된다(`.github/workflows/deploy-pages.yml`).

## 지금 알려진 문제 (2026-12-07 기준, 고쳐지면 이 절에서 지운다)

- `npm run lint` 는 실행되지 않는다. `eslint.config.mjs` 가 flat config 에서 지원하지 않는 `extends` 를 쓴다. 린트 결과는 빌드나 개발 서버 출력으로 본다.
- `useNotificationStore.test.js` 2건, `useUIStore.test.js` 3건이 main 에서부터 실패한다. 스토어는 `response.data.count` 를 읽는데 테스트와 가짜 응답은 `unreadNotificationCount` 를 준다.
