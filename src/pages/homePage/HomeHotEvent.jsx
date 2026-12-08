import { useState, useEffect, useCallback } from 'react';
import { CloudOff, Newspaper } from 'lucide-react';
import EventCard, { EventCardSkeleton, EVENT_GRID } from '../../components/EventCard';
import StateMessage from '../../components/StateMessage';
import { Button } from '../../components/ui/button';
import { getPopularEvents } from '../../services/api/event';

export default function HomeHotEvent() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await getPopularEvents();
      setEvents(Array.isArray(response.data) ? response.data : []);
      setStatus('ready');
    } catch (error) {
      console.error('Error fetching events:', error);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (status === 'loading') {
    return (
      <div className={EVENT_GRID} aria-busy="true">
        {[1, 2, 3, 4].map((i) => (
          <EventCardSkeleton key={i} grid />
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <StateMessage
        icon={CloudOff}
        title="인기 글을 불러오지 못했어요"
        description="네트워크 상태를 확인한 뒤 다시 시도해 주세요."
        action={
          <Button variant="secondary" size="sm" onClick={load}>
            다시 시도
          </Button>
        }
      />
    );
  }

  if (events.length === 0) {
    return (
      <StateMessage
        icon={Newspaper}
        title="이번 주 인기 글이 아직 없어요"
        description="검색 탭에서 최신 공지사항을 확인해 보세요."
      />
    );
  }

  return (
    <div className={EVENT_GRID}>
      {events.map((event) => (
        <EventCard
          key={event.eventId}
          id={event.eventId}
          title={event.title}
          subject={event.subject}
          content={event.content}
          imgUrl={event.imgUrl}
          likesCount={event.likesCount}
          viewCount={event.viewCount}
          star={event.star}
          grid
        />
      ))}
    </div>
  );
}
