import React, { useState } from 'react';
import TabBar from '../../components/layout/TabBar';
import NotificationList from './NotificationList';
import { readAllNotifications } from '../../services/api/notification';
import dialog from '../../utils/dialog';
import SegmentedTabs from '../../components/SegmentedTabs';

const NotificationPage = () => {
  const [currentTab, setCurrentTab] = useState('topic');
  const [notifications, setNotifications] = useState(0);

  const handleReadAllNotifications = async () => {
    const confirmed = await dialog.confirm('모든 알림을 읽음으로 표시할까요?', '읽지 않은 알림 표시가 모두 사라집니다.');
    if (!confirmed) return;
    try {
      await readAllNotifications();
      dialog.success('모두 읽음으로 표시했어요');
      setNotifications((prev) => prev + 1);
    } catch (error) {
      console.error('Error reading all notifications:', error);
      dialog.error('읽음으로 표시하지 못했어요', '잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-start w-full min-h-[100dvh] bg-white">
      <TabBar
        Title="알림"
        RightComponent={
          <button
            onClick={handleReadAllNotifications}
            type="button"
            className="h-9 px-3 text-sm font-semibold text-primary bg-transparent hover:bg-primary-soft active:bg-primary-soft-hover border-none rounded-lg cursor-pointer transition-colors"
          >
            모두 읽음
          </button>
        }
      />

      <SegmentedTabs
        label="알림 종류"
        value={currentTab}
        onChange={setCurrentTab}
        tabs={[
          { key: 'topic', label: '구독 알림' },
          { key: 'keyword', label: '키워드 알림' },
        ]}
      />

      {currentTab === 'topic' ? (
        <NotificationList
          key={`topic-${notifications}`}
          apiUrl={`${process.env.REACT_APP_BE_URL}/api/notification/topic`}
        />
      ) : (
        <NotificationList
          key={`keyword-${notifications}`}
          apiUrl={`${process.env.REACT_APP_BE_URL}/api/notification/keyword`}
        />
      )}
    </div>
  );
};

export default NotificationPage;
