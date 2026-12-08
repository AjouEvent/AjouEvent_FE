import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useSubscriptionStore from '../../store/useSubscriptionStore';
import NavigationBar from '../../components/layout/NavigationBar';
import LocationBar from '../../components/layout/LocationBar';
import SubscribeTab from './SubscribeTab';
import KeywordTab from './KeywordTab';
import SegmentedTabs from '../../components/SegmentedTabs';
import LoginRequired from '../../components/LoginRequired';
import { STORAGE_KEYS } from '../../constants/appConstants';

export default function SubscribePage() {
  const location = useLocation();
  const { subscribeItems, subscribedKeywords, fetchSubscribedKeywords } = useSubscriptionStore();
  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || sessionStorage.getItem('subscribe_active_tab') || 'subscribe',
  );
  const [showGuide, setShowGuide] = useState(false);

  const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

  useEffect(() => {
    sessionStorage.setItem('subscribe_active_tab', activeTab);
    if (activeTab === 'subscribe') setShowGuide(subscribeItems.length === 0);
    else if (activeTab === 'keyword') setShowGuide(subscribedKeywords.length === 0);
  }, [subscribeItems, subscribedKeywords, activeTab]);

  useEffect(() => {
    fetchSubscribedKeywords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const guideMessage =
    activeTab === 'keyword'
      ? '아직 구독한 키워드가 없어요. 아래 키워드 설정에서 알림 받을 키워드를 추가해 보세요.'
      : '아직 구독한 게시판이 없어요. 아래 구독 설정에서 관심 있는 게시판을 골라 보세요.';

  return (
    <div className="layout-wide flex items-center flex-col bg-white min-h-[100dvh]">
      {accessToken ? (
        <div className="flex w-full overflow-x-hidden items-center flex-col pb-20">
          <LocationBar location="구독" />

          {showGuide && (
            <div className="mx-5 mb-1 px-4 py-3 rounded-xl bg-primary-soft text-sm text-primary font-medium leading-relaxed break-keep">
              {guideMessage}
            </div>
          )}

          <SegmentedTabs
            label="구독 종류"
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                key: 'subscribe',
                label: '구독 알림',
                hasUnread: subscribeItems.some((item) => !item.isRead),
              },
              {
                key: 'keyword',
                label: '키워드 알림',
                hasUnread: subscribedKeywords.some((item) => !item.isRead),
              },
            ]}
          />

          {activeTab === 'subscribe' && (
            <div className="w-full">
              <SubscribeTab showGuide={showGuide} />
            </div>
          )}
          {activeTab === 'keyword' && (
            <div className="w-full">
              <KeywordTab showGuide={showGuide} />
            </div>
          )}
        </div>
      ) : (
        <LoginRequired description="로그인하면 관심 있는 게시판과 키워드의 새 글 알림을 받을 수 있어요." />
      )}
      <NavigationBar />
    </div>
  );
}
