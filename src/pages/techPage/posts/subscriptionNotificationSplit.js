const post = {
  slug: 'subscription-notification-split',
  tag: 'Server',
  title: '알림을 끄려면 구독을 해지해야 했습니다',
  subtitle: '구독과 알림 수신 상태 나누기',
  description:
    '"알림이 너무 많아요"라는 피드백에 대한 첫 답이 "구독을 취소하세요"였습니다. 구독과 알림 수신은 애초에 다른 축이었어요.',
  date: '2026-08-09',
  keywords: ['도메인 모델링', 'UX', 'JPA', '푸시 알림'],
  blocks: [
    {
      type: 'stats',
      items: [
        { label: '구독을 유지한 채 알림만 끈 구독', after: '32건' },
        { label: '전체 구독 중 비율', after: '약 3.3%' },
      ],
    },

    { type: 'h2', text: '[배경 - 알림이 너무 많다는 말]' },
    {
      type: 'p',
      text: '아주이벤트에서 게시판을 구독하면 새 공지가 올라올 때마다 푸시가 갑니다. 그런데 시험 기간에 학사 공지가 몰려 알림이 계속 울려서 불편하다는 이야기를 들었습니다. 잠깐 알림만 안 받고 싶다는 말이었어요.',
    },
    {
      type: 'p',
      text: '그때 제가 안내한 방법은 **"구독을 취소하세요"**였습니다. 말해 놓고 이상하다고 느꼈어요. 이 사람은 공지를 안 보겠다는 게 아니라 소리가 울리는 게 싫다는 겁니다. 그런데 제가 준 선택지는 "다 받거나 아예 끊거나" 둘뿐이었어요.',
    },

    { type: 'h2', text: '[문제 상황 분석 - 상태 하나가 네 가지 일을 하고 있었다]' },
    {
      type: 'p',
      text: '당시에는 `topic_members` 행이 있느냐 없느냐가 전부를 결정했습니다.',
    },
    {
      type: 'table',
      head: ['행이 있으면', '행이 없으면'],
      rows: [
        ['푸시 알림이 간다', '안 간다'],
        ['구독 탭 목록에 뜬다', '안 뜬다'],
        ['안 읽은 공지 배지가 붙는다', '안 붙는다'],
        ['구독 게시판 모아 보기에 포함된다', '포함되지 않는다'],
      ],
    },
    {
      type: 'p',
      text: '불리언 하나가 네 가지 동작을 묶어서 켜고 끕니다. 사용자가 그중 하나만 끄고 싶어도 방법이 없어요. **행의 존재는 관계를 표현하기에는 좋지만, 상태를 표현하기에는 부족합니다.**',
    },
    { type: 'h3', text: '두 축은 서로 독립입니다' },
    {
      type: 'table',
      head: ['', '알림 받음', '알림 안 받음'],
      rows: [
        ['**구독 중**', '기본 상태', '**조용히 보기** (이 칸이 없었다)'],
        ['**구독 안 함**', '성립하지 않음', '미구독'],
      ],
    },
    {
      type: 'p',
      text: '실제로 필요한 상태는 세 가지인데 두 가지만 만들어 둔 상태였습니다. 사용자가 요청한 건 정확히 비어 있던 "조용히 보기" 칸이었어요.',
    },
    { type: 'h3', text: '구독을 취소하면 되돌리기가 비쌉니다' },
    {
      type: 'p',
      text: '구독 취소는 `topic_members` 행과 연결된 토큰 매핑을 함께 지웁니다. 그러면 `last_read_at`도 사라져요. 시험 기간이 끝나고 다시 구독하면 읽음 기록이 초기화돼서, 안 읽은 공지가 잔뜩 쌓인 것처럼 보입니다.',
    },

    { type: 'h2', text: '[해결 방법 - 수신 여부를 별도 컬럼으로]' },
    {
      type: 'code',
      lang: 'java',
      code: `@Entity
@Table(name = "topic_members")
public class TopicMember {
    @Column(name = "last_read_at", nullable = false)
    private LocalDateTime lastReadAt;

    @Column(name = "receive_notification", nullable = false, columnDefinition = "TINYINT(1)")
    private boolean receiveNotification;

    public void updateReceiveNotification(boolean receiveNotification) {
        this.receiveNotification = receiveNotification;
    }
}`,
    },
    {
      type: 'p',
      text: '컬럼 하나를 추가한 게 전부입니다. 다만 이 컬럼이 생기면서 **행의 존재는 관계만 뜻하게 됐고, 알림 여부는 별도 축이 됐어요.** 토글은 행을 지우지 않고 상태만 바꾸니 `last_read_at`이 살아 있습니다.',
    },
    {
      type: 'p',
      text: '구독하지 않은 게시판의 알림 설정을 바꾸는 요청에는 `SUBSCRIPTION_NOT_FOUND`를 던집니다. 앞의 표에서 "성립하지 않음" 칸이 코드에도 반영돼 있어야 한다고 봤어요.',
    },
    { type: 'h3', text: '발송 대상 조회 한 곳에서만 거릅니다' },
    {
      type: 'code',
      lang: 'java',
      code: `@Query("SELECT tm FROM TopicMember tm JOIN FETCH tm.member "
     + "WHERE tm.topic = :topic AND tm.receiveNotification = true")
List<TopicMember> findByTopicWithMemberAndReceiveNotificationTrue(@Param("topic") Topic topic);`,
    },
    {
      type: 'p',
      text: '조건이 여러 곳에 흩어지면 "왜 이 사람에게 안 갔지"를 추적할 때 전부 뒤져야 합니다. 그래서 필터를 발송 대상 조회에만 뒀어요. 목록 조회에는 이 조건이 없어서, **알림을 꺼도 구독 탭에는 계속 보이고 앱에 들어와 공지를 확인할 수 있습니다.** 원래 사용자가 원했던 게 이거였어요.',
    },
    {
      type: 'note',
      text: '앱에서는 구독 중인 게시판의 "구독중" 버튼을 누르면 **알림 받기 · 알림 없음 · 구독 취소** 세 가지를 고를 수 있게 했습니다. 버튼의 종 모양 아이콘도 알림 상태에 따라 바뀌어요.',
    },

    { type: 'h2', text: '[성과]' },
    {
      type: 'table',
      head: ['항목', '값'],
      rows: [
        ['전체 구독', '958건'],
        ['알림 비활성', '32건'],
        ['비율', '약 3.3%'],
      ],
    },
    {
      type: 'p',
      text: '숫자 자체는 작습니다. 그런데 이 기능이 없었다면 32건은 **구독 취소로 갔을 가능성이 커요.** 알림을 끄는 방법이 그것뿐이었으니까요. 이 기능이 만든 건 새로운 사용이 아니라 이탈하지 않은 상태입니다. 다만 이것은 추정이고, 도입 전후의 구독 취소율은 따로 모아 두지 않았어요.',
    },

    { type: 'h2', text: '[결론]' },
    {
      type: 'ul',
      items: [
        '행의 존재는 관계를 뜻하고, 상태는 컬럼으로 따로 표현합니다.',
        '불리언 하나가 여러 동작을 묶고 있으면 사용자는 일부만 제어할 수 없습니다.',
        '되돌리기 비싼 조작을 유일한 선택지로 두지 않습니다.',
      ],
    },
    {
      type: 'p',
      text: '남은 일도 있습니다. 키워드 구독에는 아직 이 토글이 없고, 끄는 단위가 게시판 하나라 "전체 일시 정지"가 안 되며, 토글 이력을 남기지 않아요. 피드백은 "알림이 많다"였는데 제가 처음 들은 건 "구독을 줄이고 싶다"였습니다. 사용자가 말한 문제와 제가 이해한 문제가 다르면 해법도 어긋납니다.',
    },
  ],
};

export default post;
