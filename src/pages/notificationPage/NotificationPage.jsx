import React, { useState } from 'react';
import TabBar from '../../components/layout/TabBar';
import NotificationList from './NotificationList';
import { readAllNotifications } from '../../services/api/notification';
import dialog from '../../utils/dialog';

const NotificationPage = () => {
  const [currentTab, setCurrentTab] = useState('topic');
  const [notifications, setNotifications] = useState(0);

  const handleReadAllNotifications = async () => {
    const confirmed = await dialog.confirm('알림 읽음 처리', '정말 모든 알림을 읽음 처리할까요?');
    if (!confirmed) return;
    try {
      await readAllNotifications();
      dialog.success('읽음 처리 완료', '모든 알림을 읽음 처리했습니다.');
      setNotifications((prev) => prev + 1);
    } catch (error) {
      console.error('Error reading all notifications:', error);
      dialog.error('오류', '알림 읽음 처리 중 오류가 발생했습니다.');
    }
  };

  const handleTabChange = (tab) => setCurrentTab(tab);

  return (
    <div className="flex flex-col items-center justify-start w-full min-h-screen bg-surface">
      <TabBar
        Title="알림"
        RightComponent={
          <button
            onClick={handleReadAllNotifications}
            className="border border-ajou-100 text-ajou bg-ajou-50 hover:bg-ajou-100 active:bg-ajou-200 px-3.5 py-1.5 text-xs font-bold rounded-xl cursor-pointer transition-colors"
          >
            모두 읽음
          </button>
        }
      />

      <div className="flex w-full bg-white px-4 py-2.5 border-b border-line-subtle">
        <div className="flex w-full bg-fill rounded-xl p-1 gap-1">
          {['topic', 'keyword'].map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`flex-1 py-2 text-center text-sm border-none cursor-pointer transition-all rounded-lg font-semibold ${
                currentTab === tab
                  ? 'bg-white text-ink shadow-sm'
                  : 'bg-transparent text-ink-faint hover:text-ink-sub'
              }`}
            >
              {tab === 'topic' ? '구독 알림' : '키워드 알림'}
            </button>
          ))}
        </div>
      </div>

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
