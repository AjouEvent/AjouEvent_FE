import { Link } from 'react-router-dom';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, Eye, Heart, ImageOff } from 'lucide-react';
import { likeEvent, unlikeEvent } from '../services/api/event';
import { cn } from '../lib/utils';

const SITE_ORIGIN = 'https://www.ajouevent.com/';

const getSafeImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://')) {
    return `https://images.weserv.nl/?url=${encodeURIComponent(url)}`;
  }
  return url;
};

const getTimeAgo = (notifiedAt) => {
  const now = new Date();
  const notifiedTime = new Date(notifiedAt);
  const diffInMinutes = Math.floor((now - notifiedTime) / (1000 * 60));
  if (diffInMinutes < 1) return '방금 전';
  if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}시간 전`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}일 전`;
};

/** 이미지가 없거나 불러오지 못하면 같은 크기의 자리 표시를 보여 준다 */
function Thumbnail({ src, className }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = getSafeImageUrl(src);

  return (
    <div className={cn('shrink-0 overflow-hidden bg-fill flex items-center justify-center', className)}>
      {safeSrc && !failed ? (
        <img
          src={safeSrc}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover hover-zoom"
        />
      ) : (
        <ImageOff className="w-5 h-5 text-ink-faint" strokeWidth={1.75} aria-hidden="true" />
      )}
    </div>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <span className="flex items-center gap-1 text-xs text-ink-mute font-medium tabular-nums">
      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">{label}</span>
      {value}
    </span>
  );
}

// 카드 전체가 눌리도록 제목 링크의 클릭 영역을 카드 크기로 넓힌다.
// 카드 안의 다른 버튼은 relative z-10 으로 그 위에 올린다.
const STRETCHED_LINK =
  'no-underline after:absolute after:inset-0 after:content-[""] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary';

// 넓은 화면(lg)에서 홈의 글 목록을 3열 사진 카드로 보여 주는 격자. 카드에는 grid 속성을 함께 준다.
export const EVENT_GRID = 'w-full lg:grid lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10 lg:px-5 lg:py-6';

// grid 카드: 사진을 위에 크게, 글을 아래에 두고, 찜 버튼은 사진 위 오른쪽에 띄운다
const GRID_CARD = 'lg:flex-col lg:items-stretch lg:gap-3 lg:p-0 lg:border-b-0 lg:hover:bg-transparent lg:active:bg-transparent';

// wide 카드: 넓은 화면(lg)의 한 줄 목록. 사진을 키우고 요약을 두 줄까지 보여 준다
const WIDE_ROW = 'lg:gap-6 lg:py-6';

const ROW = 'group relative isolate flex w-full gap-3.5 px-5 py-4 border-b border-line-subtle transition-colors hover:bg-canvas active:bg-fill-subtle';

function NotificationCard({ id, title, imageUrl, isRead: initialIsRead, topicName, keywordName, notifiedAt, clickUrl }) {
  const [isRead, setIsRead] = useState(initialIsRead);
  const path = clickUrl.startsWith(SITE_ORIGIN) ? clickUrl.replace(SITE_ORIGIN, '') : clickUrl;

  return (
    <article className={cn(ROW, 'items-start', isRead ? 'bg-white' : 'bg-primary-soft hover:bg-primary-soft')}>
      <Thumbnail src={imageUrl} className="w-[54px] h-[54px] rounded-2xl" />
      <div className="flex flex-col flex-1 min-w-0 gap-1.5">
        <div className="flex w-fit max-w-full items-center gap-1 px-2 py-0.5 rounded-full bg-ajou-50 text-ajou text-xs font-bold">
          <Bell className="w-3 h-3 shrink-0 opacity-60" strokeWidth={2} aria-hidden="true" />
          <span className="truncate">{topicName}</span>
          {keywordName && <span className="text-primary truncate">· {keywordName}</span>}
        </div>
        <Link
          to={`/${path}`}
          state={{ notificationId: id }}
          onClick={() => setIsRead(true)}
          className={cn(
            STRETCHED_LINK,
            'text-[16px] font-semibold leading-snug line-clamp-2 break-keep',
            isRead ? 'text-ink-body' : 'text-ink',
          )}
        >
          {!isRead && <span className="sr-only">읽지 않음, </span>}
          {title}
        </Link>
        <time className="text-xs text-ink-mute font-medium" dateTime={notifiedAt}>
          {getTimeAgo(notifiedAt)}
        </time>
      </div>
    </article>
  );
}

function PostCard({ id, title, subject, content, imgUrl, likesCount, viewCount, star, grid = false, wide = false }) {
  const [liked, setLiked] = useState(star);
  const [likes, setLikes] = useState(likesCount);
  const [pending, setPending] = useState(false);

  const handleLikeClick = async () => {
    if (pending) return;
    const next = !liked;
    // 응답을 기다리지 않고 먼저 반영한 뒤, 실패하면 되돌린다
    setLiked(next);
    setLikes((count) => count + (next ? 1 : -1));
    setPending(true);
    try {
      await (next ? likeEvent(id) : unlikeEvent(id));
    } catch (error) {
      console.error('Error toggling like:', error);
      setLiked(!next);
      setLikes((count) => count + (next ? -1 : 1));
      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error('로그인이 필요해요', { description: '찜하려면 먼저 로그인해 주세요.' });
      } else {
        toast.error('찜하지 못했어요', { description: '잠시 후 다시 시도해 주세요.' });
      }
    } finally {
      setPending(false);
    }
  };

  const summary = content ? content.replace(/\\n/g, ' ') : '';

  return (
    <article className={cn(ROW, 'items-center', grid && GRID_CARD, wide && WIDE_ROW)}>
      <Thumbnail
        src={imgUrl}
        className={cn(
          'w-16 h-16 rounded-xl',
          grid && 'lg:w-full lg:h-auto lg:aspect-[16/10] lg:rounded-2xl',
          wide && 'lg:w-[200px] lg:h-[125px] lg:rounded-2xl',
        )}
      />

      <div className={cn('flex flex-col flex-1 min-w-0 gap-1', grid && 'lg:px-1 lg:gap-1.5', wide && 'lg:gap-2')}>
        <Link
          to={`/event/${id}`}
          className={cn(
            STRETCHED_LINK,
            'text-ink font-semibold text-[16px] leading-[1.4] line-clamp-2 break-keep',
            (grid || wide) && 'lg:text-[18px] lg:font-bold lg:tracking-tight',
          )}
        >
          {title}
        </Link>
        {summary && (
          <p
            className={cn(
              'm-0 text-ink-sub text-[14px] truncate leading-snug',
              (grid || wide) && 'lg:whitespace-normal lg:line-clamp-2 lg:leading-normal',
            )}
          >
            {summary}
          </p>
        )}
        <div className="flex items-center gap-2.5 mt-0.5 min-w-0">
          {subject && (
            <span className="inline-flex shrink min-w-0 px-1.5 py-0.5 rounded-md bg-fill text-[12px] text-ink-sub font-semibold">
              <span className="truncate">{subject}</span>
            </span>
          )}
          <Stat icon={Eye} value={viewCount} label="조회" />
          <Stat icon={Heart} value={likes} label="찜" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleLikeClick}
        aria-pressed={liked}
        aria-label={liked ? '찜 해제' : '찜하기'}
        className={cn(
          'relative z-10 shrink-0 -mr-2 w-11 h-11 flex items-center justify-center rounded-full hover:bg-fill active:bg-fill-strong transition-colors',
          grid && 'lg:absolute lg:top-2.5 lg:right-2.5 lg:mr-0 lg:bg-white/90 lg:backdrop-blur-sm lg:shadow-sm lg:hover:bg-white',
        )}
      >
        <Heart
          key={liked ? 'on' : 'off'}
          className={cn('w-[22px] h-[22px]', liked ? 'fill-like text-like animate-like-pop' : 'text-ink-faint')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}

const EventCard = (props) => {
  const isNotification = props.notifiedAt !== undefined;
  if (isNotification) return <NotificationCard {...props} />;
  return <PostCard {...props} imgUrl={props.imgUrl || props.imageUrl} />;
};

export function EventCardSkeleton({ grid = false }) {
  return (
    <>
      {grid && (
        <div className="hidden lg:flex flex-col gap-3" aria-hidden="true">
          <div className="w-full aspect-[16/10] rounded-2xl bg-fill animate-pulse" />
          <div className="h-5 bg-fill rounded-md animate-pulse w-4/5 mx-1" />
          <div className="h-4 bg-fill rounded-md animate-pulse w-3/5 mx-1" />
        </div>
      )}
      <EventRowSkeleton className={grid ? 'lg:hidden' : undefined} />
    </>
  );
}

function EventRowSkeleton({ className }) {
  return (
    <div className={cn('flex items-center gap-3.5 w-full py-4 border-b border-line-subtle px-5', className)} aria-hidden="true">
      <div className="w-16 h-16 shrink-0 rounded-xl bg-fill animate-pulse" />
      <div className="flex flex-col flex-1 min-w-0 gap-2">
        <div className="h-4 bg-fill rounded-md animate-pulse w-4/5" />
        <div className="h-3.5 bg-fill rounded-md animate-pulse w-3/5" />
        <div className="h-3 bg-fill rounded-md animate-pulse w-2/5" />
      </div>
      <div className="shrink-0 w-7 h-7 rounded-full bg-fill animate-pulse" />
    </div>
  );
}

export default EventCard;
