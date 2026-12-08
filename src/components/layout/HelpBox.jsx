import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Download } from 'lucide-react';
import useNotificationStore from '../../store/useNotificationStore';
import { LIMITS } from '../../constants/appConstants';

const INSTALL_GUIDE_URL = 'https://frill-cactus-d3c.notion.site/?pvs=74';
const ICON_BUTTON =
  'relative w-11 h-11 flex items-center justify-center rounded-full text-ink-body hover:bg-fill active:bg-fill-strong transition-colors';

/** 홈 화면 머리글: 서비스 이름과 알림·설치 안내 버튼 */
const HelpBox = () => {
  const { unreadNotificationCount, fetchUnreadNotificationCount } = useNotificationStore();

  useEffect(() => {
    fetchUnreadNotificationCount();
  }, [fetchUnreadNotificationCount]);

  const hasUnread = unreadNotificationCount > 0;
  const badgeText =
    unreadNotificationCount < LIMITS.NOTIFICATION_BADGE_MAX ? unreadNotificationCount : '99+';

  return (
    <header className="w-full h-14 shrink-0 flex items-center justify-between pl-5 pr-2 bg-white">
      <p className="m-0 text-[21px] font-extrabold tracking-[-0.04em] text-ajou leading-none">
        AjouEvent
      </p>
      <div className="flex items-center">
        <Link
          to="/notification"
          aria-label={hasUnread ? `알림, 읽지 않은 알림 ${badgeText}개` : '알림'}
          className={ICON_BUTTON}
        >
          <Bell className="w-[22px] h-[22px]" strokeWidth={1.9} aria-hidden="true" />
          {hasUnread && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1 min-w-[20px] h-[20px] px-1 flex items-center justify-center rounded-full bg-danger text-white text-[12px] font-bold leading-none ring-2 ring-white tabular-nums"
            >
              {badgeText}
            </span>
          )}
        </Link>
        <a href={INSTALL_GUIDE_URL} aria-label="앱 설치 안내" className={ICON_BUTTON}>
          <Download className="w-[22px] h-[22px]" strokeWidth={1.9} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
};

export default HelpBox;
