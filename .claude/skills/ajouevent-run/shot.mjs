// 가상 API 데이터로 모바일 화면을 촬영한다.
// 운영 API 는 localhost 요청을 CORS 로 거부(403)하므로, 화면 확인에는 이 스크립트의 가상 데이터를 쓴다.
//
// 사용법 (개발 서버가 떠 있어야 한다: BROWSER=none PORT=3100 npm start)
//   node .claude/skills/ajouevent-run/shot.mjs <출력 폴더> <경로...>
//   node .claude/skills/ajouevent-run/shot.mjs /tmp/shots / /event /event/2 /subscribe
//   경로 뒤에 @full 을 붙이면 전체 페이지를 찍는다:  /faq@full
// 환경 변수: PORT(기본 3100), GUEST=1 이면 로그아웃 상태로 찍는다.
import { chromium, devices } from '@playwright/test';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PORT = process.env.PORT || 3100;
const ORIGIN = `http://localhost:${PORT}`;
const out = process.argv[2];
const paths = process.argv.slice(3);
if (!out || paths.length === 0) {
  console.error('사용법: node shot.mjs <출력 폴더> <경로...>');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });

// 설치된 Playwright 버전과 내려받은 브라우저 버전이 다르면 기본 실행이 실패한다.
// 그때는 캐시에 있는 가장 최신 headless shell 을 대신 쓴다.
async function launch() {
  try {
    return await chromium.launch();
  } catch {
    const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
    const dir = fs.readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().pop();
    const sub = fs.readdirSync(path.join(cache, dir)).find((d) => d.startsWith('chrome-headless-shell'));
    return chromium.launch({ executablePath: path.join(cache, dir, sub, 'chrome-headless-shell') });
  }
}
const hues = [212, 28, 150, 268, 340, 190];
const poster = (n) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="hsl(${hues[n % 6]} 55% 46%)"/><circle cx="460" cy="180" r="150" fill="hsl(${hues[n % 6]} 60% 60%)"/><rect x="50" y="560" width="380" height="36" rx="6" fill="#fff"/><rect x="50" y="620" width="260" height="22" rx="6" fill="#ffffffaa"/></svg>`;
const titles = ['2026학년도 2학기 국가장학금 2차 신청 안내', '[SW중심대학] 겨울방학 해커톤 참가자 모집 (~12/20)', '중앙도서관 기말고사 기간 24시간 열람실 운영 안내', '2027학년도 1학기 교환학생 선발 설명회', '소프트웨어학과 졸업작품 전시회 개최', '동계 계절학기 수강신청 일정 및 유의사항 안내', '아주 취업 페스티벌 기업 채용 상담 부스 안내', '기숙사 동계 방학 잔류 신청'];
const ev = (i) => ({ title: titles[i % titles.length], content: '신청 기간과 제출 서류를 확인한 뒤 기한 안에 접수해 주시기 바랍니다.\\n자세한 내용은 첨부 파일을 참고하세요.', imgUrl: `https://img.test/p${i}.svg`, url: 'https://www.ajou.ac.kr', createdAt: '2026-12-0' + (1 + i % 7) + 'T10:35:00', eventId: i + 1, likesCount: 3 + i * 4, viewCount: 120 + i * 37, star: i % 3 === 0, subject: ['장학', '소프트웨어학과', '도서관', '국제교류', '소프트웨어학과', '학사', '취업', '기숙사'][i % 8], type: 'AJOUNORMAL', writer: '학생지원팀' });
const events = Array.from({ length: 8 }, (_, i) => ev(i));
const paged = { result: events, hasPrevious: false, hasNext: false, currentPage: 0 };
const noti = (kw) => ({ result: Array.from({ length: 6 }, (_, i) => ({ id: i + 1, title: titles[i], imageUrl: `https://img.test/p${i}.svg`, isRead: i > 1, topicName: ['소프트웨어학과', '아주대학교-일반', '기숙사'][i % 3], keywordName: kw ? ['장학금', '해커톤'][i % 2] : null, notifiedAt: new Date(Date.now() - (i * 5 + 1) * 3600e3).toISOString(), clickUrl: `https://www.ajouevent.com/event/${i + 1}` })), hasNext: false, currentPage: 0 });
const topics = [['Software', '소프트웨어학과', '학과'], ['Dormitory', '기숙사', '기숙사'], ['AjouNormal', '아주대학교-일반', '공지사항'], ['Graduate', '대학원', '대학원'], ['Library', '중앙도서관', '공지사항']];
const routes = [
  [/\/api\/event\/banner/, [0, 1, 2].map((i) => ({ imgUrl: `https://img.test/p${i + 3}.svg`, siteUrl: 'https://www.ajou.ac.kr', bannerOrder: i }))],
  [/\/api\/event\/popular/, events.slice(0, 6)],
  [/\/api\/event\/detail\//, { ...ev(1), imgUrl: ['https://img.test/p1.svg', 'https://img.test/p2.svg'], content: '소프트웨어융합대학에서 겨울방학 해커톤 참가자를 모집합니다.\\n\\n- 일시: 2026년 12월 27일 ~ 28일\\n- 장소: 팔달관 409호\\n- 대상: 아주대학교 재학생 (팀당 3~4명)\\n\\n참가 신청은 12월 20일까지 받습니다. 우수 팀에는 총 500만 원의 상금을 수여합니다.' }],
  [/\/api\/event\//, paged],
  [/\/api\/notification\/unread-count/, { unreadNotificationCount: 3, count: 3 }],
  [/\/api\/notification\/topic/, noti(false)],
  [/\/api\/notification\/keyword/, noti(true)],
  [/\/api\/topic\/subscriptionsStatus/, topics.map((t, i) => ({ id: i + 1, englishTopic: t[0], koreanTopic: t[1], classification: t[2], subscribed: i < 3, koreanOrder: i, receiveNotification: i !== 1 }))],
  [/\/api\/topic\/subscriptions/, topics.slice(0, 3).map((t, i) => ({ id: i + 1, englishTopic: t[0], koreanTopic: t[1], isRead: i !== 1, lastReadAt: null }))],
  [/\/api\/topic\/all/, topics.map((t, i) => ({ id: i + 1, englishTopic: t[0], koreanTopic: t[1], classification: t[2] }))],
  [/\/api\/keyword\/userKeywords/, [['해커톤', '소프트웨어학과'], ['장학금', '아주대학교-일반']].map((k, i) => ({ encodedKeyword: 'enc' + i, koreanKeyword: k[0], searchKeyword: k[0], topicName: k[1], isRead: i === 1, lastReadAt: null }))],
  [/\/api\/subscriptions\/isSubscribedTabRead/, { isSubscribedTabRead: false }],
  [/\/api\/users/, { name: '김아주', email: 'ajou@ajou.ac.kr', major: '소프트웨어학과', phone: '010-1234-5678' }],
];
const b = await launch();
const ctx = await b.newContext({ ...devices['Pixel 5'], serviceWorkers: 'block' });
if (!process.env.GUEST) await ctx.addInitScript(() => {
  localStorage.setItem('accessToken', 'test'); localStorage.setItem('name', '김아주'); localStorage.setItem('email', 'ajou@ajou.ac.kr'); localStorage.setItem('major', '소프트웨어학과'); localStorage.setItem('id', '1');
  localStorage.setItem('modalDismissedUntil', '2099-01-01');
});
await ctx.route('https://img.test/**', (r) => { const n = +(r.request().url().match(/p(\d+)/)?.[1] || 0); r.fulfill({ contentType: 'image/svg+xml', body: poster(n) }); });
await ctx.route(/\/api\//, (r) => {
  const u = r.request().url();
  if (u.startsWith(ORIGIN)) return r.continue();
  const hit = routes.find(([re]) => re.test(u));
  const headers = { 'access-control-allow-origin': ORIGIN, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
  if (!hit) { console.log('가상 데이터 없음:', r.request().method(), u); return r.fulfill({ status: 200, headers, contentType: 'application/json', body: '{}' }); }
  r.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(hit[1]) });
});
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
