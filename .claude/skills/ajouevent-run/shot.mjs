// 가상 API 데이터로 모바일 화면을 촬영한다.
// 운영 API 는 localhost 요청을 CORS 로 거부(403)하므로, 화면 확인에는 이 스크립트의 가상 데이터를 쓴다.
//
// 사용법 (개발 서버가 떠 있어야 한다: BROWSER=none PORT=3100 npm start)
//   node .claude/skills/ajouevent-run/shot.mjs <출력 폴더> <경로...>
//   node .claude/skills/ajouevent-run/shot.mjs /tmp/shots / /event /event/2 /subscribe
//   경로 뒤에 @full 을 붙이면 전체 페이지를 찍는다:  /faq@full
// 환경 변수: PORT(기본 3100), GUEST=1 이면 로그아웃 상태, WIDE=1 이면 1440×900 데스크톱 크기로 찍는다.
import { devices } from '@playwright/test';
import fs from 'fs';
import { launch, installMocks } from './mock.mjs';

const PORT = process.env.PORT || 3100;
const ORIGIN = `http://localhost:${PORT}`;
const out = process.argv[2];
const paths = process.argv.slice(3);
if (!out || paths.length === 0) {
  console.error('사용법: node shot.mjs <출력 폴더> <경로...>');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });

const b = await launch();
const size = process.env.WIDE ? { viewport: { width: 1440, height: 900 } } : devices['Pixel 5'];
const ctx = await b.newContext({ ...size, serviceWorkers: 'block' });
await installMocks(ctx, ORIGIN, { guest: !!process.env.GUEST });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 200)));
for (const spec of paths) {
  const [p, full] = spec.split('@');
  try { await page.goto(ORIGIN + p, { waitUntil: 'networkidle', timeout: 30000 }); } catch (e) { console.log('timeout', p); }
  await page.waitForTimeout(1000);
  const name = (p === '/' ? 'home' : p.replace(/[\/?=&]/g, '_').replace(/^_/, ''));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full === 'full' });
  console.log('shot', p, '->', new URL(page.url()).pathname);
}
await b.close();
