import React from 'react';
import { CloudOff, Inbox } from 'lucide-react';
import StateMessage from './StateMessage';
import { EventCardSkeleton, EVENT_GRID } from './EventCard';

/**
 * 무한 스크롤 목록의 아래쪽 상태: 불러오는 중, 오류, 빈 목록.
 * 목록 화면마다 같은 문구와 모양을 쓰도록 한 곳에 모았다.
 */
export default function ListStatus({
  loading,
  isError,
  isEmpty,
  emptyIcon = Inbox,
  emptyTitle = '표시할 글이 없어요',
  emptyDescription,
  errorTitle = '글을 불러오지 못했어요',
  grid = false,
}) {
  if (loading) {
    return (
      <div aria-busy="true" className={grid ? EVENT_GRID : undefined}>
        <EventCardSkeleton grid={grid} />
        <EventCardSkeleton grid={grid} />
        <EventCardSkeleton grid={grid} />
      </div>
    );
  }
  if (isError) {
    return (
      <StateMessage
        icon={CloudOff}
        title={errorTitle}
        description="네트워크 상태를 확인한 뒤 화면을 새로 고쳐 주세요."
      />
    );
  }
  if (isEmpty) {
    return <StateMessage icon={emptyIcon} title={emptyTitle} description={emptyDescription} />;
  }
  return null;
}
