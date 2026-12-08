import React, { useState } from 'react';
import { toast } from 'sonner';
import { updateTopicNotification, unsubscribeTopic } from '../../services/api/subscription';
import { Bell, BellOff, BellMinus, ChevronDown, Check } from 'lucide-react';

export default function SubscribeStatusDropdown({ topic, fetchMenuItems, ringing }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const closeDropdown = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 120);
  };

  const toggleDropdown = () => {
    if (isOpen) closeDropdown();
    else setIsOpen(true);
  };

  const handleOptionChange = async (option) => {
    closeDropdown();
    if (option === 'unsubscribe') {
      await handleUnsubscribe();
    } else {
      await updateNotificationPreference(option === 'all');
    }
  };

  const updateNotificationPreference = async (receiveNotification) => {
    try {
      await updateTopicNotification(topic.englishTopic, receiveNotification);
      fetchMenuItems();
      toast.success('알림 설정을 바꿨어요');
    } catch (error) {
      toast.error('알림 설정을 바꾸지 못했어요', { description: '잠시 뒤 다시 시도해 주세요.' });
    }
  };

  const handleUnsubscribe = async () => {
    try {
      await unsubscribeTopic(topic.englishTopic);
      fetchMenuItems();
      toast.success(`'${topic.koreanTopic}' 구독을 취소했어요`);
    } catch (error) {
      toast.error('구독을 취소하지 못했어요', { description: '잠시 뒤 다시 시도해 주세요.' });
    }
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer font-semibold text-sm border-none transition-colors ${
          topic.receiveNotification
            ? 'bg-primary-soft text-primary'
            : 'bg-fill text-ink-sub'
        } ${ringing ? 'animate-[ring_1s_ease-in-out]' : ''}`}
      >
        {topic.receiveNotification ? (
          <Bell className="w-4 h-4" />
        ) : (
          <BellOff className="w-4 h-4" />
        )}
        구독중
        <ChevronDown className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <ul className={`absolute top-full right-0 bg-white list-none p-1.5 border border-line rounded-xl shadow-lg w-[148px] z-[100] mt-1 ${isClosing ? 'animate-dropdown-out' : 'animate-dropdown-in'}`}>
          <li>
            <button
              type="button"
              onClick={() => handleOptionChange('all')}
              disabled={topic.receiveNotification === true}
              aria-pressed={topic.receiveNotification === true}
              className={`w-full px-3 py-2 flex justify-between items-center rounded-lg border-none text-left ${
                topic.receiveNotification === true
                  ? 'cursor-default text-primary bg-primary-soft'
                  : 'cursor-pointer bg-transparent hover:bg-fill-subtle text-ink-body'
              }`}
            >
              <span className="flex items-center gap-2 text-sm">
                <Bell className="w-4 h-4 flex-shrink-0" />
                알림 받기
              </span>
              {topic.receiveNotification === true && (
                <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              )}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleOptionChange('none')}
              disabled={topic.receiveNotification === false}
              aria-pressed={topic.receiveNotification === false}
              className={`w-full px-3 py-2 flex justify-between items-center rounded-lg border-none text-left ${
                topic.receiveNotification === false
                  ? 'cursor-default text-primary bg-primary-soft'
                  : 'cursor-pointer bg-transparent hover:bg-fill-subtle text-ink-body'
              }`}
            >
              <span className="flex items-center gap-2 text-sm">
                <BellOff className="w-4 h-4 flex-shrink-0" />
                알림 없음
              </span>
              {topic.receiveNotification === false && (
                <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              )}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleOptionChange('unsubscribe')}
              className="w-full px-3 py-2 flex items-center gap-2 rounded-lg border-none bg-transparent text-left cursor-pointer hover:bg-danger-soft text-danger text-sm"
            >
              <BellMinus className="w-4 h-4 flex-shrink-0" />
              구독 취소
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
