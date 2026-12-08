const post = {
  slug: 'app-initial-load',
  tag: 'APP',
  title: '홈만 보려는데 앱 전체를 받고 있었습니다',
  subtitle: '첫 화면 JS 37% 줄이기',
  description:
    '알림을 눌러 앱을 열면 바로 공지가 보여야 합니다. 페이지 분할, 배너 우선 로딩, 폰트·이미지 정리, 캐시 헤더로 첫 화면에 필요한 것만 먼저 받게 했어요.',
  date: '2026-06-18',
  keywords: ['React.lazy', '코드 분할', 'preload', 'fetchpriority', '캐시'],
  blocks: [
    {
      type: 'stats',
      items: [
        { label: '첫 화면 JS (main, gzip)', before: '189.0KB', after: '119.7KB' },
        { label: '첫 화면 JS (main, 압축 전)', before: '623.7KB', after: '373.2KB' },
        { label: '홈 로고 이미지', before: '31.8KB', after: '8.9KB' },
        { label: '해시 붙은 정적 파일 캐시', after: '1년' },
      ],
    },

    { type: 'h2', text: '[배경 - 알림을 누른 뒤의 몇 초]' },
    {
      type: 'p',
      text: '아주이벤트 사용자는 대부분 푸시 알림을 눌러 앱에 들어옵니다. 알림을 누른 순간부터 공지가 보이기까지가 이 앱의 첫인상이에요. 그런데 앱이 커지면서 이 시간이 늘었습니다.',
    },
    {
      type: 'p',
      text: '원인은 단순했습니다. 홈만 보려는 사람도 **로그인, 회원가입, 프로필 수정, 약관 화면까지 전부 담긴 JS 한 덩어리**를 받고 있었어요. 홈 배너 사진은 그 JS가 다 실행된 뒤에야 요청됐고요.',
    },

    { type: 'h2', text: '[문제 상황 분석 - 첫 화면이 기다리는 것들]' },
    {
      type: 'table',
      head: ['기다리는 것', '왜 늦었나'],
      rows: [
        ['JS 번들', '모든 화면을 `App.js`에서 바로 import 해 하나의 main 파일로 묶임'],
        ['홈 배너 사진', '배너 목록 API 응답 뒤에야 `<img>`가 생기고, 다른 이미지와 같은 우선순위로 요청됨'],
        ['웹 글꼴 CSS', '`<link rel="stylesheet">`라서 CSS를 받는 동안 화면 그리기가 멈춤'],
        ['로고', '196px 아이콘을 31.8KB PNG로 받음'],
        ['재방문', '내용이 같은 정적 파일도 매번 다시 확인'],
      ],
    },

    { type: 'h2', text: '[해결 방법]' },
    { type: 'h3', text: '1. 화면 단위로 JS를 나눴습니다' },
    {
      type: 'p',
      text: '`React.lazy`로 화면마다 따로 불러오게 했습니다. 이제 홈에 들어오면 홈에 필요한 코드만 받고, 다른 화면의 코드는 그 화면으로 이동할 때 받습니다.',
    },
    {
      type: 'code',
      lang: 'jsx',
      code: `const HomePage = lazy(() => import('./pages/homePage/HomePage'));
const SearchEventPage = lazy(() => import('./pages/searchPage/SearchEventPage'));
const EventDetailPage = lazy(() => import('./pages/eventPage/EventDetailPage'));
// ... 화면 17개 모두 lazy

<Suspense fallback={null}>
  <RouterProvider router={ROUTER} />
</Suspense>`,
    },
    {
      type: 'p',
      text: '적용 직전과 직후 커밋을 같은 조건으로 빌드해 비교했습니다. main 파일이 **623.7KB → 373.2KB**(gzip 189.0KB → 119.7KB)로 줄었어요. 나머지 코드는 화면별 파일 22개로 나뉘었습니다.',
    },
    {
      type: 'note',
      text: '전체 JS 합계는 오히려 약간 늘었습니다(gzip 190.7KB → 253.3KB). 파일이 나뉘면서 공통 코드가 일부 겹치기 때문이에요. 하지만 사용자가 한 번에 받는 건 main과 지금 화면의 파일뿐이라, 첫 화면 기준으로는 37% 줄었습니다.',
    },

    { type: 'h3', text: '2. 첫 배너 사진을 가장 먼저 받게 했습니다' },
    {
      type: 'p',
      text: '배너 목록 응답을 받자마자 첫 사진의 `preload` 링크를 `<head>`에 넣고, 첫 장에는 `fetchpriority="high"`를, 나머지에는 `loading="lazy"`를 줬습니다. 화면에 처음 보이는 가장 큰 요소(LCP)가 이 사진이라서, 다른 이미지보다 먼저 받아야 해요.',
    },
    {
      type: 'code',
      lang: 'jsx',
      code: `<img
  src={image.imgUrl}
  alt=""
  fetchpriority={idx === 0 ? 'high' : 'low'}
  loading={idx === 0 ? 'eager' : 'lazy'}
/>`,
    },

    { type: 'h3', text: '3. 글꼴 CSS가 화면을 막지 않게 했습니다' },
    {
      type: 'p',
      text: 'Pretendard CSS를 `rel="preload"`로 받고, 다 받으면 `stylesheet`로 바꿉니다. 그동안 화면은 시스템 글꼴로 먼저 그려져요. JS를 끈 환경을 위해 `<noscript>` 안에 원래 링크도 남겨 뒀습니다.',
    },
    {
      type: 'code',
      lang: 'html',
      code: `<link rel="preload" as="style" href="…/pretendardvariable.min.css"
      onload="this.onload=null;this.rel='stylesheet'" />`,
    },

    { type: 'h3', text: '4. 다시 받을 필요 없는 것은 다시 받지 않게' },
    {
      type: 'ul',
      items: [
        '로고 PNG를 196px 크기에 맞춰 다시 저장해 **31.8KB → 8.9KB**로 줄였습니다.',
        '서비스 워커가 학교 서버의 배너 사진을 `CacheFirst`로 하루 동안, 최대 50장까지 보관합니다.',
        '빌드 결과의 해시 붙은 `/static/*` 파일은 `max-age=31536000, immutable`로 1년 동안 캐시합니다. 내용이 바뀌면 파일 이름이 바뀌니 오래된 파일을 쓸 일이 없어요.',
        '반대로 `index.html`과 푸시용 서비스 워커는 `no-cache`로 매번 확인합니다. 배포한 새 버전이 바로 반영돼야 하니까요.',
      ],
    },

    { type: 'h2', text: '[성과]' },
    {
      type: 'table',
      head: ['항목', '개선 전', '개선 후'],
      rows: [
        ['main JS (압축 전)', '623.7KB', '373.2KB'],
        ['main JS (gzip)', '189.0KB', '119.7KB (-37%)'],
        ['JS 파일 수', '2개', '23개 (main + 화면별 22개)'],
        ['홈 로고', '31.8KB', '8.9KB'],
        ['배너 첫 장', '다른 이미지와 같은 순서', '응답 직후 preload, 우선순위 high'],
      ],
    },
    {
      type: 'p',
      text: 'JS 크기는 lazy 적용 직전(`ccfcb97^`)과 직후(`ccfcb97`) 커밋을 소스맵 없이 빌드해 잰 값입니다. 지금은 쓰지 않는 Vercel Analytics import 는 두 빌드에서 똑같이 뺐어요.',
    },

    { type: 'h2', text: '[결론]' },
    {
      type: 'p',
      text: '성능 개선은 무언가를 빠르게 만드는 일이라기보다 **첫 화면이 기다리지 않아도 되는 것을 찾아 뒤로 미루는 일**이었습니다. 다만 화면 전환 시간과 LCP는 실제 기기에서 따로 재지 않았어요. 다음에는 Web Vitals를 모아 실제 사용자 기준으로 확인하려고 합니다.',
    },
  ],
};

export default post;
