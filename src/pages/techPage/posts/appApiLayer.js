const post = {
  slug: 'app-api-layer',
  tag: 'APP',
  title: '화면마다 토큰을 붙이고 있었습니다',
  subtitle: '요청 37곳을 인터셉터 하나로',
  description:
    '토큰이 만료되면 요청한 화면이 직접 재발급까지 처리하던 구조였습니다. axios 인터셉터와 영역별 API 함수, 역할별 스토어로 나눈 과정이에요.',
  date: '2026-03-28',
  keywords: ['axios', '인터셉터', 'JWT', 'zustand', '리팩터링'],
  blocks: [
    {
      type: 'stats',
      items: [
        { label: '토큰 처리 함수를 직접 부르던 곳', before: '19개 파일 37곳', after: '0곳' },
        { label: '토큰 부착·재발급 로직', before: '109줄 래퍼', after: '인터셉터 2개' },
        { label: '전역 스토어', before: '1개 (241줄)', after: '역할별 3개' },
        { label: 'refresh token 보관', before: 'localStorage', after: 'HttpOnly 쿠키' },
      ],
    },

    { type: 'h2', text: '[배경 - 요청 하나에 신경 쓸 것이 너무 많았다]' },
    {
      type: 'p',
      text: '아주이벤트의 거의 모든 요청은 로그인 토큰이 필요합니다. 찜, 구독, 알림, 프로필 모두요. 처음에는 이걸 `requestWithAccessToken(method, url, data)`라는 래퍼 함수로 처리했습니다. 화면은 이 함수를 부르고, 함수가 토큰을 붙이고, 401이 오면 토큰을 재발급해 한 번 더 요청했어요.',
    },
    {
      type: 'p',
      text: '이 함수를 부르는 곳이 **19개 파일에 37곳**이었습니다. 화면 컴포넌트가 백엔드 주소를 직접 들고 있었고, 같은 주소가 여러 화면에 복사돼 있었어요.',
    },

    { type: 'h2', text: '[문제 상황 분석]' },
    {
      type: 'code',
      lang: 'js',
      code: `if (method === 'get') {
  response = await axios.get(url, config);
} else if (method === 'post') {
  response = await axios.post(url, data, config);
} else if (method === 'patch') {
  // ...
}
// 401 이면 재발급한 뒤 같은 if 문을 한 번 더`,
    },
    {
      type: 'ul',
      items: [
        '**HTTP 메서드마다 분기를 두 번** 썼습니다. 처음 요청과 재요청이 같은 코드를 복사하고 있었어요.',
        '래퍼를 거치지 않고 `axios`를 직접 부르는 화면·부품 파일도 7개 있어서, 그곳은 토큰 만료를 처리하지 못했습니다.',
        'refresh token을 `localStorage`에 두고 요청 본문으로 보냈습니다. 페이지의 스크립트라면 누구나 읽을 수 있는 자리예요.',
        '재발급이 실패하면 경고창을 띄우고 `window.location.href`로 강제 이동해, 앱 상태가 통째로 초기화됐습니다.',
      ],
    },

    { type: 'h2', text: '[해결 방법 1 - 인터셉터 두 개]' },
    {
      type: 'p',
      text: 'axios 인스턴스를 하나 만들고, 토큰 처리를 요청·응답 인터셉터로 옮겼습니다. 이제 요청하는 쪽은 토큰을 전혀 신경 쓰지 않아요.',
    },
    {
      type: 'code',
      lang: 'js',
      code: `// 요청 인터셉터: 모든 요청에 accessToken 자동 부착
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) config.headers.Authorization = \`Bearer \${token}\`;
  return config;
});

// 응답 인터셉터: 401 이면 재발급 → 원래 요청 재시도
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry && !isPublicPath) {
      originalRequest._retry = true; // 무한 루프 방지
      const { data } = await axios.patch(\`\${BE_URL}/api/users/reissue-token\`, null, {
        withCredentials: true,         // refresh token 은 HttpOnly 쿠키로
      });
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken);
      originalRequest.headers.Authorization = \`Bearer \${data.accessToken}\`;
      return api(originalRequest);
    }
    return Promise.reject(error);
  },
);`,
    },
    {
      type: 'p',
      text: '`_retry` 표시가 핵심입니다. 재발급한 토큰으로도 401이 오면 다시 재발급하지 않고 실패로 끝내요. 이게 없으면 401 → 재발급 → 401이 끝없이 반복됩니다. 로그인 화면처럼 토큰이 없어도 되는 경로는 재발급을 시도하지 않습니다.',
    },

    { type: 'h2', text: '[해결 방법 2 - 주소는 영역별 함수로]' },
    {
      type: 'p',
      text: '화면이 백엔드 주소를 직접 들지 않게, 요청을 영역별 파일의 함수로 모았습니다.',
    },
    {
      type: 'table',
      head: ['파일', '담당'],
      rows: [
        ['`services/api/event.js`', '공지 목록·상세·찜·배너·캘린더 저장'],
        ['`services/api/subscription.js`', '게시판·키워드 구독, 알림 수신 설정'],
        ['`services/api/notification.js`', '알림 목록·읽음'],
        ['`services/api/user.js`', '로그인·회원 정보·로그아웃·탈퇴'],
        ['`services/api/fcm.js`', '푸시 토큰 등록'],
      ],
    },
    {
      type: 'code',
      lang: 'js',
      code: `export const updateTopicNotification = (topic, receiveNotification) =>
  api.post('/api/topic/subscriptions/notification', { topic, receiveNotification });`,
    },
    {
      type: 'p',
      text: '이제 화면은 `updateTopicNotification(topic, false)`처럼 **무엇을 할지만** 말합니다. 백엔드 주소가 바뀌면 이 파일만 고치면 되고, 테스트에서는 MSW로 이 주소들만 가짜 응답으로 바꾸면 돼요.',
    },

    { type: 'h2', text: '[해결 방법 3 - 스토어를 역할별로]' },
    {
      type: 'p',
      text: '전역 상태도 같은 문제를 갖고 있었습니다. `useStore.js` 하나(241줄)에 구독 목록, 안 읽은 알림 수, 로딩 표시가 모두 있어서, 알림 수가 바뀌어도 구독 목록을 쓰는 화면까지 다시 그려질 수 있었어요. 이걸 역할별로 나눴습니다.',
    },
    {
      type: 'table',
      head: ['스토어', '담는 것'],
      rows: [
        ['`useSubscriptionStore`', '게시판·키워드 구독 상태와 읽음 여부'],
        ['`useNotificationStore`', '안 읽은 알림 수 (앱 아이콘 배지와 연결)'],
        ['`useUIStore`', '로딩 표시 같은 화면 상태'],
      ],
    },

    { type: 'h2', text: '[성과]' },
    {
      type: 'ul',
      items: [
        '토큰 래퍼를 직접 부르던 **37곳이 0곳**이 됐고, 109줄짜리 래퍼 파일을 지웠습니다.',
        '`axios`를 직접 부르던 화면·부품 파일 7개도 모두 `services/api` 함수를 거치게 해, 토큰 만료 처리에서 빠지는 요청이 없어졌습니다.',
        'refresh token이 스크립트로 읽을 수 없는 HttpOnly 쿠키로 옮겨졌습니다.',
        '화면 → 스토어 → API 함수 → axios 인스턴스로 의존 방향이 한쪽으로 정리됐습니다.',
      ],
    },

    { type: 'h2', text: '[한계와 결론]' },
    {
      type: 'p',
      text: '아직 남은 것이 있습니다. 여러 요청이 동시에 401을 받으면 **각자 재발급을 요청해요.** 재발급 요청을 하나만 보내고 나머지는 그 결과를 기다리게 하는 처리가 다음 과제입니다. access token도 아직 `localStorage`에 있어요.',
    },
    {
      type: 'p',
      text: '이 정리의 핵심은 **공통 관심사를 화면 밖으로 꺼낸 것**입니다. 화면이 토큰과 주소를 몰라도 되니, 화면 코드는 보여 줄 것과 사용자 동작에만 집중할 수 있게 됐어요.',
    },
  ],
};

export default post;
