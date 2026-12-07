import React from 'react';
import EventCard, { EventCardSkeleton } from '../../components/EventCard';
import usePagination from '../../hooks/usePagination';
import ListStatus from '../../components/ListStatus';
import { BellOff } from 'lucide-react';

const NotificationList = ({ apiUrl }) => {
  const { data, loading, isError, observerRef, hasNext } = usePagination(apiUrl);

  if (loading && data.length === 0) {
    return (
      <div className="w-full">
        <EventCardSkeleton />
        <EventCardSkeleton />
        <EventCardSkeleton />
      </div>
    );
  }

  return (
    <div className="w-full">
      {data.map((notification) => (
        <EventCard key={notification.id} {...notification} />
      ))}
      <div ref={observerRef} style={{ height: 10 }} />
      <ListStatus
        loading={loading}
        isError={isError}
        isEmpty={!hasNext && data.length === 0}
        emptyIcon={BellOff}
        emptyTitle="받은 알림이 없어요"
        emptyDescription="게시판이나 키워드를 구독하면 새 글 알림이 여기에 쌓입니다."
        errorTitle="알림을 불러오지 못했어요"
      />
    </div>
  );
};

export default React.memo(NotificationList);
