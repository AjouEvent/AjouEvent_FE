import React, { useEffect, useState, useRef } from 'react';
import KeywordBar from './KeywordBar';
import SearchBar from '../../components/layout/SearchBar';
import EventCard from '../../components/EventCard';
import ListStatus from '../../components/ListStatus';
import { getPostsByKeyword } from '../../services/api/event';
import { LIMITS } from '../../constants/appConstants';

export default function KeywordTab({ showGuide }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isError, setIsError] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState(null);
  const pageSize = LIMITS.PAGE_SIZE;
  const bottomRef = useRef(null);

  const handleKeywordSelect = (keyword) => {
    setSelectedKeyword(keyword);
    setHasMore(true);
    setEvents([]);
    setPage(0);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!hasMore || loading || page < 0) return;
      setLoading(true);
      setIsError(false);
      try {
        const response = await getPostsByKeyword(selectedKeyword?.encodedKeyword, page, pageSize);
        const newEvents = response.data.result;
        setEvents((prevEvents) => (page === 0 ? newEvents : [...prevEvents, ...newEvents]));
        if (newEvents.length < pageSize) setHasMore(false);
      } catch (error) {
        setIsError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedKeyword]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) setPage((prev) => prev + 1);
      },
      { threshold: 1 },
    );
    const currentRef = bottomRef.current;
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, [hasMore, loading]);

  return (
    <div className="flex items-center flex-col bg-white w-full">
      <KeywordBar onKeywordSelect={handleKeywordSelect} showGuide={showGuide} />
      <SearchBar setKeyword={setSelectedKeyword} />
      <div className="w-full">
        {events.map((event, index) => (
          <EventCard
            key={`${event.eventId}-${index}`}
            id={event.eventId}
            keyword={event.keyword}
            {...event}
            wide
          />
        ))}
      </div>
      <div className="w-full">
        <ListStatus
          loading={loading}
          isError={isError}
          isEmpty={!hasMore && events.length === 0}
          emptyTitle="키워드에 맞는 글이 아직 없어요"
          emptyDescription="키워드가 포함된 공지사항이 올라오면 여기에 모입니다."
        />
      </div>
      <div ref={bottomRef} style={{ height: '1px' }} />
    </div>
  );
}
