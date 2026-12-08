import { useEffect, useState, useRef, useCallback } from 'react';
import EventCard from '../../components/EventCard';
import ListStatus from '../../components/ListStatus';
import LoginRequired from '../../components/LoginRequired';
import { Heart } from 'lucide-react';
import NavigationBar from '../../components/layout/NavigationBar';
import SearchBar from '../../components/layout/SearchBar';
import LocationBar from '../../components/layout/LocationBar';
import useUIStore from '../../store/useUIStore';
import { LIMITS, STORAGE_KEYS } from '../../constants/appConstants';
import { getLikedEvents } from '../../services/api/event';

export default function LikedEventPage() {
  const { savedKeywordLiked, setSavedKeywordLiked } = useUIStore((state) => ({
    savedKeywordLiked: state.savedKeywordLiked,
    setSavedKeywordLiked: state.setSavedKeywordLiked,
  }));
  const [keyword, setKeyword] = useState(savedKeywordLiked);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const pageSize = LIMITS.PAGE_SIZE;
  const bottomRef = useRef(null);
  const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

  const fetchData = useCallback(async () => {
    if (loading || !hasMore || isError) return;
    setLoading(true);
    try {
      const response = await getLikedEvents(page, pageSize, keyword);
      const newEvents = response.data.result;
      setEvents((prevEvents) => {
        const eventIds = new Set(prevEvents.map((event) => event.eventId));
        const filteredEvents = newEvents.filter((event) => !eventIds.has(event.eventId));
        return [...prevEvents, ...filteredEvents];
      });
      if (response.data.hasNext) setPage((prevPage) => prevPage + 1);
      else setHasMore(false);
    } catch (error) {
      console.error('Error fetching events:', error);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, isError, page, pageSize, keyword]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && hasMore) fetchData();
      },
      { threshold: 1 },
    );
    const currentRef = bottomRef.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, [loading, hasMore, fetchData]);

  return (
    <div className="layout-wide flex items-center flex-col bg-white min-h-[100dvh]">
      {accessToken ? (
        <div className="flex w-full overflow-x-hidden items-center flex-col pb-20">
          <LocationBar location="찜한 글" />
          <div className="w-full bg-white">
            <SearchBar
              keyword={keyword}
              setKeyword={setKeyword}
              setPage={setPage}
              setEvents={setEvents}
              setSavedKeyword={setSavedKeywordLiked}
              setHasMore={setHasMore}
              fetchData={fetchData}
            />
          </div>
          <div className="w-full bg-white border-t border-line-subtle">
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
              emptyIcon={Heart}
              emptyTitle={keyword ? '검색 결과가 없어요' : '아직 찜한 글이 없어요'}
              emptyDescription={
                keyword ? '다른 검색어를 입력해 보세요.' : '마음에 드는 공지사항의 하트를 눌러 모아 보세요.'
              }
            />
          </div>
        </div>
      ) : (
        <LoginRequired description="로그인하면 찜한 공지사항을 한곳에서 모아 볼 수 있어요." />
      )}
      <NavigationBar />
    </div>
  );
}
