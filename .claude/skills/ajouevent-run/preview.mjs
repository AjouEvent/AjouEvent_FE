// 가상 데이터를 끼운 브라우저 창을 띄워 로컬 화면을 직접 눌러 볼 수 있게 한다.
// 운영 API 가 localhost 요청을 거부해서 개발 서버만으로는 목록이 비어 보이기 때문이다.
//
// 사용법 (개발 서버가 떠 있어야 한다: BROWSER=none PORT=3100 npm start)
//   node .claude/skills/ajouevent-run/preview.mjs [경로]
//   GUEST=1 node .claude/skills/ajouevent-run/preview.mjs /liked    # 로그아웃 상태
// 창을 닫으면 끝난다. 코드를 고치면 창에서 새로고침한다.
import { chromium } from '@playwright/test';
import { installMocks } from './mock.mjs';

const ORIGIN = `http://localhost:${process.env.PORT || 3100}`;
// 설치된 Chrome 을 쓴다. 없으면 Playwright 의 Chromium 을 쓴다.
const b = await chromium.launch({ headless: false, channel: 'chrome' }).catch(() => chromium.launch({ headless: false }));
const ctx = await b.newContext({ viewport: null, serviceWorkers: 'block' });
await installMocks(ctx, ORIGIN, { guest: !!process.env.GUEST });
const page = await ctx.newPage();
await page.goto(ORIGIN + (process.argv[2] || '/'));
console.log('미리 보기 창을 열었어요:', ORIGIN + (process.argv[2] || '/'));
await new Promise((resolve) => b.on('disconnected', resolve));
