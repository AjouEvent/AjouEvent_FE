import EventCard from '../../components/EventCard';
import ListStatus from '../../components/ListStatus';

const SubscribeEvent = ({ events, bottomRef, loading, hasMore, isError }) => {
  return (
    <div className="w-full">
      <div className="w-full">
        {events.map((event, index) => (
          <EventCard
            key={`${event.eventId}-${index}`}
            id={event.eventId}
            title={event.title}
            subject={event.subject}
            content={event.content}
            imgUrl={event.imgUrl}
            likesCount={event.likesCount}
            viewCount={event.viewCount}
            star={event.star}
            wide
          />
        ))}
      </div>
      <div ref={bottomRef} style={{ height: '1px' }} />
      <ListStatus
        loading={loading}
        isError={isError}
        isEmpty={!hasMore && events.length === 0}
        emptyTitle="구독한 게시판에 새 글이 없어요"
        emptyDescription="구독 설정에서 관심 있는 게시판을 추가해 보세요."
      />
    </div>
  );
};

export default SubscribeEvent;
