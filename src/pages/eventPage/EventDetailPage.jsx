import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, CloudOff, ExternalLink, Eye, Heart } from 'lucide-react';
import { useParams, useLocation } from 'react-router-dom';
import CalendarModal from '../../components/CalendarModal';
import TabBar from '../../components/layout/TabBar';
import { toast } from 'sonner';
import EventBanner from './EventBanner';
import ImageModal from './ImageModal';
import EventSummary, { DeadlineChip } from './EventSummary';
import { extractFields, findDeadline } from './noticeSummary';
import StateMessage from '../../components/StateMessage';
import { Button } from '../../components/ui/button';
import { cn } from '../../lib/utils';
import { STORAGE_KEYS } from '../../constants/appConstants';
import { getEventDetail, getAuthEventDetail, likeEvent, unlikeEvent } from '../../services/api/event';
import { clickNotification } from '../../services/api/notification';

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}년 ${month}월 ${day}일 ${hours}:${minutes}`;
};

const getCookie = (name) => {
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

const BOTTOM_BAR =
  'fixed bottom-0 left-0 w-full z-[5] bg-white/95 backdrop-blur-xl border-t border-line-subtle pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]';
const BOTTOM_BAR_INNER = 'max-w-app mx-auto px-4 flex items-center gap-2';

function EventDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="공지사항을 불러오는 중">
      <div className="w-full aspect-[4/5] max-h-[60dvh] bg-fill animate-pulse" />
      <div className="px-5 pt-5 space-y-3">
        <div className="h-5 w-16 bg-fill rounded-md animate-pulse" />
        <div className="space-y-2">
          <div className="h-7 w-full bg-fill rounded-md animate-pulse" />
          <div className="h-7 w-3/4 bg-fill rounded-md animate-pulse" />
        </div>
        <div className="h-4 w-40 bg-fill rounded-md animate-pulse" />
        <div className="space-y-2 pt-4">
          {[100, 92, 96, 78].map((w, i) => (
            <div key={i} className="h-4 bg-fill rounded-md animate-pulse" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function EventDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [event, setEvent] = useState(null);
  const [isError, setIsError] = useState(false);
  const [likePending, setLikePending] = useState(false);
  const [content, setContent] = useState([]);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const { notificationId } = location.state || {};
    if (notificationId) {
      clickNotification(notificationId).catch((err) =>
        console.error('Error marking notification as read:', err)
      );
    }
  }, [location.state]);

  const fetchEvent = useCallback(async () => {
    setIsError(false);
    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const alreadyViewClubEventNum = getCookie('AlreadyViewClubEventNum');
      let response;

      if (accessToken) {
        response = await getAuthEventDetail(id);
      } else {
        const config = alreadyViewClubEventNum
          ? { headers: { Cookie: `AlreadyViewClubEventNum=${alreadyViewClubEventNum}` }, withCredentials: true }
          : { withCredentials: true };
        response = await getEventDetail(id, config);
      }

      setContent(response.data.content ? response.data.content.split('\\n') : []);
      setEvent(response.data);
    } catch (error) {
      console.error('Error fetching event:', error);
      setIsError(true);
      if (error.response && error.response.status === 401) {
        toast.error('로그인이 만료됐어요', { description: '다시 로그인해 주세요.' });
      }
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleImageClick = (index) => {
    setCurrentImageIndex(index);
    setIsImageModalOpen(true);
  };

  const handleCalendarClick = () => setIsCalendarModalOpen(true);

  const handleLikeClick = async () => {
    if (likePending) return;
    const next = !event.star;
    const apply = (liked) =>
      setEvent((prev) => ({
        ...prev,
        star: liked,
        likesCount: prev.likesCount + (liked ? 1 : -1),
      }));

    // 응답을 기다리지 않고 먼저 반영한 뒤, 실패하면 되돌린다
    apply(next);
    setLikePending(true);
    try {
      await (next ? likeEvent(id) : unlikeEvent(id));
    } catch (error) {
      console.error('Error toggling like:', error);
      apply(!next);
      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error('로그인이 필요해요', { description: '찜하려면 먼저 로그인해 주세요.' });
      } else {
        toast.error('찜하지 못했어요', { description: '잠시 후 다시 시도해 주세요.' });
      }
    } finally {
      setLikePending(false);
    }
  };

  const hasImages = Array.isArray(event?.imgUrl) && event.imgUrl.length > 0;
  const fields = useMemo(() => extractFields(content), [content]);
  const deadline = useMemo(
    () => (event ? findDeadline(event.title, content, event.createdAt) : null),
    [event, content],
  );

  return (
    <div className="w-full min-h-[100dvh] bg-white flex flex-col">
      <TabBar Title="공지사항" />

      {!event && !isError && <EventDetailSkeleton />}

      {!event && isError && (
        <StateMessage
          className="flex-1"
          icon={CloudOff}
          title="공지사항을 불러오지 못했어요"
          description="네트워크 상태를 확인한 뒤 다시 시도해 주세요."
          action={
            <Button variant="secondary" size="sm" onClick={fetchEvent}>
              다시 시도
            </Button>
          }
        />
      )}

      {event && (
        <>
          {hasImages && (
            <div className="w-full aspect-[4/5] max-h-[60dvh] bg-fill">
              <EventBanner images={event.imgUrl} onImageClick={handleImageClick} />
            </div>
          )}

          <article className="px-5 pt-6 pb-32">
            {(event.subject || deadline) && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {event.subject && (
                  <span className="inline-flex px-2 py-0.5 rounded-md bg-fill text-xs text-ink-sub font-semibold">
                    {event.subject}
                  </span>
                )}
                <DeadlineChip deadline={deadline} />
              </div>
            )}
            <h2 className="m-0 text-ink text-[24px] font-bold leading-[1.4] tracking-tight break-keep">
              {event.title}
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-[14px] text-ink-sub">
              {event.writer && <span className="font-medium text-ink-body">{event.writer}</span>}
              <time dateTime={event.createdAt}>{formatDate(event.createdAt)}</time>
              <span className="flex items-center gap-1 tabular-nums">
                <Eye className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">조회</span>
                {event.viewCount}
              </span>
            </div>

            <EventSummary fields={fields} deadline={deadline} />

            <div className="h-px bg-line-subtle my-6" />

            <div className="text-ink-body text-[17px] leading-[1.75] break-keep [overflow-wrap:anywhere]">
              {content.map((line, index) => (
                <p key={index} className="m-0 min-h-[1.75em]">
                  {line}
                </p>
              ))}
            </div>
          </article>

          <div className={BOTTOM_BAR}>
            <div className={BOTTOM_BAR_INNER}>
              <button
                type="button"
                onClick={handleLikeClick}
                aria-pressed={event.star}
                aria-label={event.star ? '찜 해제' : '찜하기'}
                className="shrink-0 h-12 min-w-12 px-2 flex flex-col items-center justify-center gap-0.5 rounded-xl hover:bg-fill active:bg-fill-strong transition-colors"
              >
                <Heart
                  key={event.star ? 'on' : 'off'}
                  className={cn(
                    'w-[22px] h-[22px]',
                    event.star ? 'fill-like text-like animate-like-pop' : 'text-ink-mute',
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-[12px] font-semibold text-ink-sub tabular-nums leading-none">
                  {event.likesCount}
                </span>
              </button>
              <button
                type="button"
                onClick={handleCalendarClick}
                className="flex-1 h-12 gap-1.5 text-[16px] text-primary font-bold bg-primary-soft hover:bg-primary-soft-hover border-none rounded-xl cursor-pointer flex justify-center items-center pressable"
              >
                <CalendarPlus className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                캘린더에 추가
              </button>
              {event.url && (
                <a
                  href={event.url}
                  className="flex-1 h-12 gap-1.5 text-[16px] text-white font-bold bg-primary hover:bg-primary-hover active:bg-primary-pressed rounded-xl no-underline flex justify-center items-center pressable"
                >
                  사이트 바로가기
                  <ExternalLink className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {isImageModalOpen && (
            <ImageModal
              images={event.imgUrl}
              currentIndex={currentImageIndex}
              onClose={() => setIsImageModalOpen(false)}
            />
          )}
          {isCalendarModalOpen && (
            <CalendarModal
              setIsModalOpen={setIsCalendarModalOpen}
              title={event.title}
              content={content}
            />
          )}
        </>
      )}
    </div>
  );
}
