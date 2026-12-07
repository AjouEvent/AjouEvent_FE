import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PWAPrompt from 'react-ios-pwa-prompt';
import useSubscriptionStore from '../../store/useSubscriptionStore';
import { STORAGE_KEYS } from '../../constants/appConstants';

const PUBLIC_PATHS = ['/login', '/loginSuccess', '/privacy-agreement', '/signUp'];

const items = [
  {
    srcFilled: `${process.env.PUBLIC_URL}/icons/home.svg`,
    srcEmpty: `${process.env.PUBLIC_URL}/icons/home_border.svg`,
    label: '홈',
    link: '/',
  },
  {
    srcFilled: `${process.env.PUBLIC_URL}/icons/search.svg`,
    srcEmpty: `${process.env.PUBLIC_URL}/icons/search_border.svg`,
    label: '검색',
    link: '/event',
  },
  {
    srcFilled: `${process.env.PUBLIC_URL}/icons/favorite.svg`,
    srcEmpty: `${process.env.PUBLIC_URL}/icons/favorite_border.svg`,
    label: '찜',
    link: '/liked',
  },
  {
    srcFilled: `${process.env.PUBLIC_URL}/icons/subscriptions.svg`,
    srcEmpty: `${process.env.PUBLIC_URL}/icons/subscriptions_border.svg`,
    label: '구독',
    link: '/subscribe',
  },
  {
    srcFilled: `${process.env.PUBLIC_URL}/icons/identity.svg`,
    srcEmpty: `${process.env.PUBLIC_URL}/icons/identity_border.svg`,
    label: '프로필',
    link: '/mypage',
  },
];

function NavigationBar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const { isSubscribedTabRead, fetchMemberStatus } = useSubscriptionStore();

  const [isIOS, setIsIOS] = useState(false);
  const [shouldShowPWAPrompt, setShouldShowPWAPrompt] = useState(false);

  useEffect(() => {
    const isPublicPath = PUBLIC_PATHS.some((path) => currentPath.startsWith(path));
    if (!isPublicPath && localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)) {
      fetchMemberStatus();
    }
  }, [currentPath, fetchMemberStatus]);

  useEffect(() => {
    const isDeviceIOS =
      /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !window.MSStream;
    setIsIOS(isDeviceIOS);
    if (isDeviceIOS) setShouldShowPWAPrompt(true);
  }, []);

  return (
    <>
      <nav
        aria-label="주요 메뉴"
        className="fixed bottom-0 left-0 z-[5] w-full bg-white/95 backdrop-blur-xl border-t border-line-subtle pt-1"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.25rem)' }}
      >
        <ul className="flex list-none p-0 m-0 px-2 max-w-[640px] mx-auto">
          {items.map((item) => {
            const isActive =
              item.link === '/' ? currentPath === '/' : currentPath.startsWith(item.link);
            const hasUnread = item.label === '구독' && isSubscribedTabRead === false;
            return (
              <li key={item.link} className="flex-1">
                <Link
                  to={item.link}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative flex flex-col items-center justify-center gap-0.5 w-full h-[52px] rounded-2xl no-underline pressable"
                >
                  <img
                    src={isActive ? item.srcFilled : item.srcEmpty}
                    alt=""
                    className={`w-6 h-6 object-contain transition-opacity duration-200 ${isActive ? '' : 'opacity-40'}`}
                  />
                  <span
                    className={`text-[11px] tracking-tight transition-colors duration-200 ${
                      isActive ? 'text-primary font-bold' : 'text-ink-mute font-semibold'
                    }`}
                  >
                    {item.label}
                  </span>
                  {hasUnread && (
                    <span className="absolute top-1.5 left-1/2 ml-2.5 w-1.5 h-1.5 bg-danger rounded-full ring-2 ring-white">
                      <span className="sr-only">새 글 있음</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {isIOS && (
        <PWAPrompt
          promptOnVisit={1}
          timesToShow={1}
          copyTitle="AjouEvent 앱 설치하기 - 아이폰"
          copySubtitle="홈 화면에 앱을 추가하고 각종 공지사항, 키워드 알림을 받아보세요."
          copyDescription="AjouEvent는 앱설치 없이 홈화면에 추가를 통해 사용할 수 있습니다."
          copyShareStep="하단 메뉴에서 '공유' 아이콘을 눌러주세요."
          copyAddToHomeScreenStep="아래의 '홈 화면에 추가' 버튼을 눌러주세요."
          appIconPath={`${process.env.PUBLIC_URL}/logo196.png`}
          isShown={shouldShowPWAPrompt}
        />
      )}
    </>
  );
}

export default NavigationBar;
