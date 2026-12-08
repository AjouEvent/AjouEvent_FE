const IMG = '/image/tech/fcm-bulk-push';

const post = {
  slug: 'fcm-bulk-push',
  tag: 'Server',
  title: '푸시 10만 건을 1분 안에 보내기까지',
  subtitle: '발송 구조 다섯 번의 버전업',
  description:
    '동기 발송에서 시작해 콜백, 콜백 풀, 전송 풀 증설, Semaphore와 행 잠금까지 발송 구조를 다섯 번 바꿨습니다. 버전마다 병목이 한 칸씩 옮겨 갔어요.',
  date: '2026-11-21',
  keywords: ['FCM', '스레드 풀', 'Semaphore', 'Backpressure', "Little's Law", 'SELECT FOR UPDATE'],
  blocks: [
    {
      type: 'stats',
      items: [
        { label: '10만 건 발송 구간', before: '374초', after: '56초' },
        { label: '같은 알림 중복 수신', before: '208명', after: '0명' },
        { label: '웹훅 API P95 (k6 200 VU)', before: '5,240ms', after: '2,530ms' },
        { label: '발송 처리량', before: '267.8건/s', after: '1,771건/s' },
      ],
    },

    { type: 'h2', text: '[배경 - 공지 하나, 구독자 10만 명]' },
    {
      type: 'p',
      text: '아주이벤트는 학교 공지가 올라오면 그 게시판을 구독한 사람에게 FCM 푸시를 보내는 서비스입니다. 크롤러가 새 공지를 찾으면 웹훅으로 서버에 알리고, 서버가 구독자 전원에게 발송해요.',
    },
    {
      type: 'p',
      text: '처음 목표는 "느려지지 않게"였고, 마지막 목표는 **"구독자 10만 명 공지를 1분 안에 다 보내기"**였습니다. 그 사이에 구조를 다섯 번 바꿨어요. 버전마다 병목 하나를 없애면 다음 병목이 드러났습니다.',
    },
    {
      type: 'table',
      head: ['버전', '바꾼 것', '드러난 병목', '결과'],
      rows: [
        ['v1', '동기 발송', '요청 스레드가 FCM 응답을 기다림', 'Tomcat 스레드와 Firebase 스레드가 1:1로 늘어남'],
        ['v2', '콜백 전환', '콜백의 DB 저장이 Firebase 스레드에서 실행', '웹훅 P95 5,240ms'],
        ['v3', '콜백 전용 풀', '전송 스레드 수', 'P95 2,530ms'],
        ['v4', '400건 배치, 전송 풀 core 16 → 32', '큐 50,000이 넘치면 거절, 재발송 중복', '실제 FCM 136.9 → 317.5건/s'],
        ['v5', '역할별 풀 3개, Semaphore, 행 잠금', '토큰 10만 행 생성', '발송 구간 374초 → 56초, 중복 208명 → 0명'],
      ],
    },

    { type: 'h2', text: '[v1 → v3 - 기다리는 스레드 없애기]' },
    { type: 'h3', text: 'v1: Future.get() 한 줄' },
    {
      type: 'p',
      text: 'Firebase Admin SDK의 `sendEachAsync()`는 원래 비동기입니다. 그런데 결과를 DB에 저장하려고 바로 `get()`을 불렀어요. 그러면 요청 스레드가 FCM 응답이 올 때까지 멈춥니다.',
    },
    {
      type: 'p',
      text: '스레드 덤프를 떠 보면 `Future.get()`에서 `WAITING`인 Tomcat 스레드와 실제 HTTP를 보내는 Firebase 스레드가 같은 수만큼 늘어나 있었습니다. 발송 1건이 스레드 2개를 잡고 있었던 거예요. FCM이 느려지면 발송과 상관없는 API까지 같이 느려집니다.',
    },
    {
      type: 'img',
      src: `${IMG}/v1-sync.svg`,
      width: 1200,
      height: 560,
      alt: 'v1 동기 발송 구조: Tomcat 스레드와 Firebase 스레드가 1대1로 묶인다',
      caption: 'v1: 요청 스레드가 FCM 응답까지 기다립니다',
    },
    { type: 'h3', text: 'v2: 콜백으로 바꿨더니 또 막힘' },
    {
      type: 'p',
      text: '`ApiFutures.addCallback()`으로 바꿔 요청 스레드는 바로 돌려보냈습니다. 그런데 콜백을 실행할 스레드를 지정하지 않아서, 콜백이 FCM 응답을 받은 Firebase 스레드에서 그대로 돌았어요. 그 콜백 안에 DB 저장이 있었습니다.',
    },
    {
      type: 'p',
      text: '전송 스레드가 DB 커넥션을 기다리는 동안에는 다음 메시지를 보내지 못합니다. k6 200 VU에서 웹훅 API P95가 **5,240ms**까지 올랐어요.',
    },
    {
      type: 'img',
      src: `${IMG}/v2-callback.svg`,
      width: 1200,
      height: 520,
      alt: 'v2 콜백 전환 구조: 콜백의 DB 저장이 Firebase 전송 스레드에서 실행된다',
      caption: 'v2: DB 저장이 전송 스레드를 붙잡습니다',
    },
    { type: 'h3', text: 'v3: 콜백이 돌 스레드를 따로 지정' },
    { type: 'code', lang: 'java', code: 'ApiFutures.addCallback(future, callback, fcmCallbackExecutor);' },
    {
      type: 'p',
      text: '세 번째 인자 하나로 DB 저장을 전용 풀로 옮겼습니다. 같은 조건에서 P95가 **2,530ms**로 내려갔어요.',
    },
    {
      type: 'img',
      src: `${IMG}/v3-callback-pool.svg`,
      width: 1200,
      height: 700,
      alt: 'v3 콜백 전용 풀 구조: DB 저장을 fcm-callback 풀이 맡는다',
      caption: 'v3: DB 저장은 fcm-callback 풀이 맡습니다',
    },

    { type: 'h2', text: '[v4 - 스레드 수가 곧 처리량]' },
    {
      type: 'p',
      text: '2026년 5월, 실제 FCM 토큰 20,000건을 로컬 서버 한 대에서 400건씩 묶어 보내며 처리량을 쟀습니다.',
    },
    {
      type: 'table',
      head: ['SDK 전송 풀 core', '처리량'],
      rows: [
        ['16', '136.9건/s'],
        ['32', '317.5건/s'],
      ],
    },
    {
      type: 'p',
      text: '스레드를 두 배로 늘리니 처리량도 거의 두 배가 됐습니다. 메시지 1건이 응답이 올 때까지 스레드 1개를 잡는 블로킹 구조라는 뜻이에요.',
    },
    {
      type: 'p',
      text: 'Little\'s Law(`L = λ × W`)로 응답 시간을 거꾸로 구했습니다. 스레드가 전부 차 있다면 L은 스레드 수이니, W는 L을 처리량으로 나눈 값이에요.',
    },
    {
      type: 'code',
      code: `core 32: W = 32 ÷ 317.5 ≈ 0.101초
core 16: W = 16 ÷ 136.9 ≈ 0.117초`,
    },
    {
      type: 'p',
      text: 'FCM 왕복이 약 **100ms**라는 값을 여기서 얻었습니다. 처리량에서 역산했으니 평균이고, P95 같은 분포 값은 아니에요.',
    },

    { type: 'h2', text: '[v5 - 10만 건을 넣었더니 생긴 일]' },
    { type: 'h3', text: '큐 50,000의 함정' },
    {
      type: 'p',
      text: 'v4 설정은 core 32, max 128, 큐 50,000이었습니다. `ThreadPoolExecutor`는 core가 다 차면 **먼저 큐에 쌓고**, 큐가 꽉 차야 max까지 스레드를 늘려요. 그래서 평소에는 사실상 32개로만 돌았습니다.',
    },
    { type: 'p', text: '10만 건을 넣으면 그 큐마저 넘칩니다. 그리고 여기서 중복이 생겼어요.' },
    {
      type: 'ol',
      items: [
        '배치 400건을 `IN_PROGRESS`로 저장합니다.',
        '`sendEachAsync()`를 부르면 SDK가 메시지 400건을 전송 풀에 한 건씩 따로 제출합니다.',
        '큐가 차는 순간 배치 중간에서 `RejectedExecutionException`이 납니다.',
        '예외 앞쪽 메시지는 이미 큐에 들어가 **실제로 나갑니다.** 그런데 예외 때문에 콜백 등록까지 가지 못해요.',
        '결과를 기록할 주체가 없으니 400건 전부 `IN_PROGRESS`로 남습니다.',
        '5분 주기 폴링 릴레이가 오래된 `IN_PROGRESS`를 발견해 배치를 통째로 다시 보냅니다.',
      ],
    },
    {
      type: 'img',
      src: `${IMG}/v4-queue-trap.svg`,
      width: 1200,
      height: 640,
      alt: 'v4 큐 50,000의 함정: 거절 뒤 콜백이 등록되지 않아 폴링이 재발송하고 중복이 생긴다',
      caption: '보냈는데 기록이 없는 상태를 시스템이 "안 보냈다"로 해석했습니다',
    },
    {
      type: 'p',
      text: '실제 FCM으로는 사용자가 몇 번 받았는지 셀 수 없어서, SDK의 `HttpTransport`를 110ms 뒤 성공을 돌려주는 모의 구현으로 바꿨습니다. `토큰|알림ID`를 키로 세어 보니 10만 건 공지 하나에서 큐 거절 1회, 재발송 48,800건, **중복 208명**이 나왔어요.',
    },

    { type: 'h3', text: '풀을 역할별로 셋으로 나눴습니다' },
    {
      type: 'img',
      src: `${IMG}/v5-architecture.svg`,
      width: 1200,
      height: 720,
      alt: 'v5 구조: dispatch, 전송, callback 세 풀과 Semaphore 허가 흐름',
      caption: '점선이 Semaphore 허가입니다. dispatch 스레드가 얻고 callback 스레드가 돌려줍니다.',
    },
    {
      type: 'table',
      head: ['풀', '하는 일', '스레드 / 큐', '근거'],
      rows: [
        ['`fcm-dispatch`', '발송 루프, 허가 대기', '2 / 100', '큰 공지를 보내는 동안 다른 공지도 진행'],
        ['`fcm-default`', 'FCM HTTP 전송 (블로킹)', '200 / 2,000', "Little's Law 170 + 여유"],
        ['`fcm-callback`', '결과 DB 저장', '4 / 100', 'DB 커넥션 10개를 웹 요청과 나눠 씀'],
      ],
    },
    {
      type: 'p',
      text: '10만 건을 60초에 보내려면 초당 약 1,700건이 필요하고, 여기에 100ms를 곱하면 동시에 170건이 진행 중이어야 합니다. 여유를 둬 200으로 잡았고 **core와 max를 같게** 맞췄어요. FCM HTTP 타임아웃도 연결 10초, 읽기 30초로 명시했습니다. SDK 기본값 0은 무한 대기라서요.',
    },

    { type: 'h3', text: 'Semaphore: 거절 대신 기다리게' },
    {
      type: 'p',
      text: '큐를 무제한으로 늘리면 거절은 없어지지만 10만 건이 메모리에 쌓입니다. 그래서 **넣는 쪽에서 속도를 맞추는 Backpressure**를 골랐어요. 허가는 dispatch 스레드가 받고 callback 스레드가 DB 저장을 마친 뒤 돌려줍니다.',
    },
    {
      type: 'code',
      lang: 'java',
      code: `if (!inFlightBatches.tryAcquire(acquireTimeoutSeconds, TimeUnit.SECONDS)) {
    return false;                      // 300초 넘게 못 얻으면 알림 후 중단
}
boolean permitHandedOver = false;
try {
    batch = prepare.get();             // 허가를 얻은 뒤에 토큰 선점
    ApiFuture<BatchResponse> future = FirebaseMessaging.getInstance().sendEachAsync(batch.messages());
    ApiFutures.addCallback(future, releasingPermit(batch.callback()), fcmCallbackExecutor);
    permitHandedOver = true;           // 반납 책임이 콜백으로 넘어감
} finally {
    if (!permitHandedOver) {
        inFlightBatches.release();
    }
}`,
    },
    {
      type: 'p',
      text: '허가 수 3은 앱이 뜰 때 아래 식으로 검사합니다. 500은 `sendEach` 한 번의 최대 메시지 수이고, +1은 매주 도는 토큰 정리 작업 몫이에요. 3은 **이 풀 크기에서 거절이 구조적으로 불가능한 가장 큰 값**입니다.',
    },
    {
      type: 'code',
      code: `(허가 수 + 토큰 검증 배치 1) × 500 ≤ 스레드 200 + 큐 2,000

허가 3: 4 × 500 = 2,000 ≤ 2,200  통과
허가 4: 5 × 500 = 2,500 > 2,200  기동 실패`,
    },
    {
      type: 'img',
      src: `${IMG}/v5-permit-math.svg`,
      width: 1200,
      height: 430,
      alt: '허가 3장의 근거: 스레드를 채우는 아래쪽 한계와 거절을 막는 위쪽 한계',
    },

    { type: 'h3', text: '행 잠금 선점: 두 경로가 같은 토큰을 집지 않게' },
    {
      type: 'p',
      text: 'Semaphore가 생기니 dispatch 스레드가 허가를 최대 300초 기다릴 수 있게 됐습니다. 그동안 폴링 릴레이가 같은 토큰을 "멈춘 발송"으로 보고 먼저 보낼 수 있어요. 그래서 허가를 얻은 **뒤에** 토큰을 잠그고, 기대한 상태인 토큰만 가져가게 했습니다.',
    },
    {
      type: 'code',
      lang: 'sql',
      code: `SELECT id, job_status FROM push_cluster_tokens
WHERE id IN (...) ORDER BY id FOR UPDATE`,
    },
    {
      type: 'p',
      text: '어느 쪽이 먼저 오든 한쪽만 `IN_PROGRESS`로 선점합니다. `ORDER BY id`는 잠그는 순서를 PK 오름차순으로 맞춰 두 경로 사이의 데드락을 막아요.',
    },
    {
      type: 'img',
      src: `${IMG}/v5-for-update.svg`,
      width: 1200,
      height: 520,
      alt: '행 잠금 선점: 먼저 잠근 쪽만 IN_PROGRESS로 선점하고 다른 쪽은 건너뛴다',
    },

    { type: 'h2', text: '[성과 - 모의 FCM 10만 건]' },
    {
      type: 'p',
      text: '로컬 앱 한 대, Docker MySQL과 Redis로 웹훅부터 콜백 저장까지 실제 경로를 그대로 쓰고, FCM HTTP 전송만 110ms 모의 응답으로 바꿨습니다.',
    },
    {
      type: 'table',
      head: ['지표', 'v4 (1회)', 'v5 (3회)'],
      rows: [
        ['모의 FCM 최대 동시 요청', '128', '200 / 200 / 200'],
        ['발송 구간', '374.2초', '56.5 / 56.5 / 56.3초'],
        ['발송 구간 처리량', '267.8건/s', '약 1,771건/s'],
        ['웹훅 응답', '500', '200'],
        ['큐 거절', '1회', '0'],
        ['중복', '208명', '0 / 0 / 0'],
      ],
    },
    {
      type: 'p',
      text: '발송 구간은 1분 목표 안에 들어왔습니다. 다만 웹훅을 받은 순간부터 마지막 저장까지는 94~98초이고, 토큰 10만 행을 만드는 데 32~38초가 걸렸어요. 다음 병목은 발송이 아니라 대량 INSERT입니다.',
    },

    { type: 'h2', text: '[한계 - 아직 남은 것]' },
    {
      type: 'ul',
      items: [
        '**정확히 한 번이 아닙니다.** FCM이 받은 뒤 DB 저장 전에 서버가 죽으면 폴링이 다시 보냅니다. 보장 수준은 at-least-once이고, 208명 → 0명은 큐 거절 경로의 중복을 없앤 결과예요.',
        '**ABA가 가능합니다.** 상태값만 비교하므로 한 바퀴 돌아온 토큰은 오래된 릴레이도 선점할 수 있어요. 세대 번호 비교가 남았습니다.',
        '**웹훅이 몰리면 dispatch 큐가 넘칩니다.** 21초에 1,000건이 들어오면 약 500건이 거절되고 폴링이 복구해요. 중복은 0이지만 그만큼 늦어집니다.',
        '**모의 FCM은 평균 하나만 재현합니다.** 운영에서 지연 분포를 모아 풀 크기를 다시 계산해야 해요.',
      ],
    },

    { type: 'h2', text: '[결론]' },
    {
      type: 'p',
      text: '다섯 번 바꾸는 동안 한 일은 하나였습니다. **스레드가 어디서 기다리는지 찾아서, 기다릴 필요 없는 곳에서는 없애고, 기다려야 하는 곳에는 그만큼의 스레드를 주는 것.**',
    },
    {
      type: 'ul',
      items: [
        '요청 스레드는 FCM을 기다릴 이유가 없어서 콜백으로 풀어 줬습니다.',
        '전송 스레드는 DB를 기다릴 이유가 없어서 콜백 풀을 나눴습니다.',
        "전송 스레드는 FCM은 기다려야 해서 Little's Law로 필요한 만큼 늘렸습니다.",
        '넣는 쪽은 받는 쪽이 감당할 만큼만 넣도록 Semaphore로 기다리게 했습니다.',
      ],
    },
  ],
};

export default post;
