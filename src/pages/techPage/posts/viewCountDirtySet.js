const IMG = '/image/tech/view-count';

const post = {
  slug: 'view-count-dirty-set',
  tag: 'Server',
  title: '조회할 때마다 DB에 쓰고 있었습니다',
  subtitle: 'Redis Dirty Set으로 바뀐 것만 반영하기',
  description:
    '조회 1건마다 DB를 UPDATE 하던 조회수를 Redis에 모았다가 3분마다 바뀐 공지만 반영합니다. 반영 중 들어온 조회도, 커밋 뒤 실패도, Redis 장애도 놓치지 않게 만든 과정입니다.',
  date: '2026-08-06',
  keywords: ['Redis', 'Lua', 'Write-Behind', 'Dirty Set', '장애 격리'],
  blocks: [
    {
      type: 'stats',
      items: [
        { label: '반영 중 유실 (DEL → DECRBY)', before: '16.85%', after: '0%' },
        { label: 'Redis 10초 중단 중 상세 조회 실패', before: '200/200건', after: '0/199건' },
        { label: '응답 없는 Redis에서 최대 지연', before: '10,080ms', after: '2,014ms' },
        { label: 'Redis 복구 뒤 앱 재연결', before: '약 8초', after: '약 1초' },
      ],
    },

    { type: 'h2', text: '[배경 - 읽기가 쓰기가 되는 구조]' },
    {
      type: 'p',
      text: '아주이벤트의 조회수는 인기 공지 랭킹과 홈 노출 순서를 정하는 재료입니다. 처음에는 상세 조회 1건마다 DB의 `view_count`를 바로 UPDATE 했어요. 그러면 **모든 읽기가 DB 쓰기 부하로 바뀝니다.** 인기 공지에 조회가 몰리면 같은 행을 두고 락 경합까지 생겼어요.',
    },
    {
      type: 'p',
      text: '조회수는 몇 분 늦게 반영돼도 괜찮은 값입니다. 랭킹에 필요한 건 실시간 정확도가 아니라 상대적인 순위니까요. 그래서 Redis에 먼저 쓰고 3분마다 DB에 반영하는 **Write-Behind** 방식을 골랐습니다. 대신 일관성은 Eventual Consistency로 받아들였어요.',
    },

    { type: 'h2', text: '[해결 방법 1 - 조회는 Lua 한 번으로]' },
    {
      type: 'p',
      text: '회원 ID 또는 비회원의 IP와 User-Agent로 24시간짜리 키를 만들고, `SET NX`로 그 키를 처음 잡은 조회만 집계합니다. 집계는 두 가지예요. 조회수를 `INCR`로 올리고, 그 공지 ID를 **Dirty Set**에 `SADD`로 넣습니다.',
    },
    {
      type: 'img',
      src: `${IMG}/increment.png`,
      width: 545,
      height: 199,
      alt: '상세 조회 요청이 API 서버를 거쳐 Lua script 한 번으로 SET NX, INCR, SADD를 실행한다',
      caption: '중복 판별, 조회수 증가, Dirty Set 기록을 한 번에 처리합니다',
      natural: true,
    },
    {
      type: 'code',
      lang: 'lua',
      code: `local isNew = redis.call('SET', KEYS[1], '1', 'NX', 'EX', tonumber(ARGV[1]))
if isNew then
    redis.call('INCR', KEYS[2])          -- ClubEvent:views:{eventId}
    redis.call('SADD', KEYS[3], ARGV[2]) -- ClubEvent:dirty
    redis.call('EXPIRE', KEYS[2], tonumber(ARGV[3]))
    return 1
end
return 0`,
    },
    {
      type: 'p',
      text: '`MULTI/EXEC`로는 이걸 할 수 없습니다. 트랜잭션은 명령을 묶을 뿐, `SET NX`의 결과를 보고 다음 명령을 할지 말지 분기하지 못해요. Lua를 고른 이유가 여기 있습니다.',
    },
    {
      type: 'note',
      text: '**Dirty Set을 두는 이유:** 3분마다 모든 공지의 조회수 키를 훑으면 공지가 늘수록 배치가 길어집니다. Dirty Set에는 그 사이 조회가 있었던 공지만 들어 있어서, 배치는 **바뀐 공지만** 읽으면 돼요.',
    },

    { type: 'h2', text: '[문제 상황 - 지우는 순간 사라지는 조회]' },
    {
      type: 'p',
      text: '처음 짠 배치는 Dirty Set의 공지를 읽고, 각 키의 값을 DB에 더한 뒤, 키를 `DEL`로 지웠습니다. 돌려 보니 조회수가 조금씩 비었어요.',
    },
    {
      type: 'p',
      text: '값을 읽은 뒤 지우기까지 사이에 시간이 있습니다. 그 틈에 들어온 조회는 `DEL`과 함께 날아가요. 그리고 **가장 많이 조회되는 글에서 가장 많이 사라집니다.** 랭킹 상위가 가장 부정확해지는 셈이었어요.',
    },
    {
      type: 'img',
      src: `${IMG}/del-vs-decrby.png`,
      width: 1520,
      height: 880,
      alt: 'DEL은 읽은 뒤 들어온 증가분까지 지우고, DECRBY는 읽은 만큼만 차감해 남은 증가분을 다음 주기에 반영한다',
      caption: 'DEL은 읽은 뒤에 들어온 증가분까지 지웁니다',
    },

    { type: 'h2', text: '[해결 방법 2 - 읽은 만큼만 빼기]' },
    {
      type: 'p',
      text: '배치는 3분마다 Dirty Set을 `SSCAN`으로 나눠 읽고, 읽은 증가분만 DB에 더합니다. 그다음 Redis에서는 `DEL` 대신 **읽은 값만큼 `DECRBY`** 하고, 0 이하가 된 키만 지우고 Dirty Set에서 뺍니다. 이 차감을 Lua 하나로 묶었어요.',
    },
    {
      type: 'img',
      src: `${IMG}/flush.png`,
      width: 545,
      height: 268,
      alt: '스케줄러가 3분마다 Dirty Set을 SSCAN으로 읽어 증가분을 DB에 더하고 커밋한 뒤, Lua로 읽은 증가분만 DECRBY 한다',
      caption: '커밋 뒤 차감이 실패하면 차감만 다시 시도합니다',
      natural: true,
    },
    {
      type: 'code',
      lang: 'lua',
      code: `for i = 1, n do
    local remaining = redis.call('DECRBY', KEYS[i], tonumber(ARGV[(i - 1) * 2 + 1]))
    if remaining <= 0 then
        redis.call('DEL', KEYS[i])
        redis.call('SREM', dirtyKey, ARGV[(i - 1) * 2 + 2])
    end
end`,
    },
    {
      type: 'p',
      text: '읽은 뒤에 들어온 조회는 Redis에 남아 다음 주기에 반영됩니다. 차감은 청크 단위로 나눠 호출해요. Redis는 싱글 스레드라 긴 스크립트 하나가 곧 다른 요청의 대기 시간이 되니까요.',
    },
    { type: 'h3', text: '커밋 뒤 실패는 차감만 다시' },
    {
      type: 'p',
      text: 'DB 커밋은 끝났는데 Redis 차감이 실패하면 어떻게 될까요? 배치 전체를 다시 돌리면 같은 증가분이 DB에 **한 번 더** 더해집니다. 그래서 커밋 이전 실패와 이후 실패를 나눴어요. 커밋 이후의 실패는 DB를 다시 건드리지 않고 **차감만 재시도**합니다.',
    },

    { type: 'h2', text: '[해결 방법 3 - Redis가 멈춰도 조회는 된다]' },
    {
      type: 'p',
      text: '조회수 증가와 캐시 조회에는 Redis 예외 처리가 없었습니다. Redis를 10초 멈추자 상세 조회 200건이 모두 실패했어요. 응답 없는 Redis 앞에서는 Lettuce 기본 명령 타임아웃 60초 동안 그대로 기다렸고, 복구 뒤에도 재연결 백오프로 약 8초 더 실패했습니다.',
    },
    {
      type: 'ul',
      items: [
        '커넥션 팩토리에 명령 타임아웃 2초, 연결 타임아웃 1초, 재연결 지연 상한 1초를 명시했습니다.',
        '캐시 읽기가 실패하면 DB로 우회합니다.',
        '조회수 증가가 실패하면 그 조회 한 번만 건너뛰고, 상세 화면은 그대로 보여 줍니다.',
      ],
    },
    {
      type: 'p',
      text: '조회수 한 번을 놓치는 것보다 공지를 못 여는 것이 훨씬 큰 장애입니다. 부가 기능의 실패를 본 기능의 실패로 올리지 않는 것이 이 단계의 기준이었어요.',
    },

    { type: 'h2', text: '[성과]' },
    {
      type: 'table',
      head: ['항목', '개선 전', '개선 후'],
      rows: [
        ['반영 중 유실 (조회 스레드 8개, flush 20회)', '70,682건 중 11,910건 (16.85%)', '71,833건 중 0건'],
        ['Redis 10초 중단 중 상세 조회 실패', '200/200건', '0/199건'],
        ['Redis 10초 중단 중 목록 조회 실패', '200/200건', '0/175건'],
        ['응답 없는 Redis 10초 동안 상세 조회 최대 지연', '10,080ms', '2,014ms'],
        ['Redis 복구 직후 20초 실패', '139/401건', '0/400건'],
      ],
    },
    {
      type: 'p',
      text: '반영 실패 경로 단위 테스트 10건도 추가했습니다. 수정 전 코드에서는 10건 중 7건이 실패해요. 측정은 로컬 Docker Redis 7.4.9와 MySQL에서 k6로 상세·목록 각 20rps를 넣고 조건마다 1회씩 했습니다.',
    },

    { type: 'h2', text: '[결론]' },
    {
      type: 'ul',
      items: [
        '늦어도 되는 값은 캐시에 모아 배치로 반영하고, 배치는 Dirty Set으로 **바뀐 것만** 읽습니다.',
        '반영할 때는 통째로 지우지 않고 **읽은 만큼만** 뺍니다.',
        'DB 커밋 뒤의 실패는 DB를 다시 건드리지 않고 남은 일만 재시도합니다.',
        '캐시 장애는 타임아웃으로 짧게 끊고, 본 기능은 DB로 우회해 살립니다.',
      ],
    },
  ],
};

export default post;
