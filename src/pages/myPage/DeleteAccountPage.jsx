import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { resetTopicSubscriptions, resetKeywordSubscriptions } from '../../services/api/subscription';
import { deleteUser } from '../../services/api/user';
import { clearAuth } from '../../utils/auth';
import TabBar from '../../components/layout/TabBar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

export default function DeleteAccountPage() {
  const [isTopicReset, setIsTopicReset] = useState(false);
  const [isKeywordReset, setIsKeywordReset] = useState(false);
  const [isLoadingTopic, setIsLoadingTopic] = useState(false);
  const [isLoadingKeyword, setIsLoadingKeyword] = useState(false);
  const [reason, setReason] = useState('');
  const [nextStep, setNextStep] = useState(false);
  const navigate = useNavigate();

  const handleTopicReset = async () => {
    setIsLoadingTopic(true);
    try {
      await resetTopicSubscriptions();
      setIsTopicReset(true);
      toast.success('성공', { description: '구독한 게시판을 초기화했어요.' });
    } catch (error) {
      toast.error('실패', { description: '게시판을 초기화하지 못했어요. 잠시 뒤 다시 시도해 주세요.' });
    } finally {
      setIsLoadingTopic(false);
    }
  };

  const handleKeywordReset = async () => {
    setIsLoadingKeyword(true);
    try {
      await resetKeywordSubscriptions();
      setIsKeywordReset(true);
      toast.success('성공', { description: '구독한 키워드를 초기화했어요.' });
    } catch (error) {
      toast.error('실패', { description: '키워드를 초기화하지 못했어요. 잠시 뒤 다시 시도해 주세요.' });
    } finally {
      setIsLoadingKeyword(false);
    }
  };

  const handleAccountDeletion = async () => {
    if (isTopicReset && isKeywordReset && reason) {
      try {
        await deleteUser();
        clearAuth();
        toast.success('탈퇴 완료', { description: '그동안 아주이벤트를 써 주셔서 고마워요.' });
        navigate('/login');
      } catch (error) {
        toast.error('실패', { description: '탈퇴하지 못했어요. 잠시 뒤 다시 시도해 주세요.' });
      }
    } else {
      toast.warning('알림', { description: '게시판과 키워드를 초기화하고 탈퇴 사유를 골라야 탈퇴할 수 있어요.' });
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white">
      <TabBar Title="회원 탈퇴" />
      <div className="flex flex-col w-full px-5 pt-8 pb-10">
        {!nextStep ? (
          <div className="flex flex-col gap-5">
            <h2 className="text-ink text-xl font-bold tracking-tight m-0">정말 떠나시는 건가요?</h2>
            <p className="text-ink-sub text-sm leading-relaxed m-0">
              알림이 너무 많다면 탈퇴 대신 구독 화면에서 게시판 알림을 "알림 없음"으로 바꾸거나, 필요 없는 키워드 구독을 취소해 보세요.
            </p>
            <button
              type="button"
              onClick={() => setNextStep(true)}
              className="w-full h-14 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold text-base border-none cursor-pointer transition-colors mt-20"
            >
              다음
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <h2 className="text-ink text-xl font-bold tracking-tight m-0">탈퇴 절차</h2>
            <p className="text-ink-sub text-sm leading-relaxed m-0">
              탈퇴하기 전에 구독한 게시판과 키워드를 초기화하고, 탈퇴 사유를 골라 주세요.
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleTopicReset}
                disabled={isTopicReset || isLoadingTopic}
                className={`w-full h-12 rounded-xl font-semibold text-sm border-none cursor-pointer transition-colors ${
                  isTopicReset
                    ? 'bg-fill text-ink-faint cursor-not-allowed'
                    : isLoadingTopic
                    ? 'bg-fill-strong text-ink-sub cursor-not-allowed'
                    : 'bg-primary-soft text-primary hover:bg-primary-soft-hover'
                }`}
              >
                {isLoadingTopic ? '게시판 초기화 중...' : isTopicReset ? '게시판 초기화 완료' : '구독한 게시판 초기화'}
              </button>

              <button
                type="button"
                onClick={handleKeywordReset}
                disabled={isKeywordReset || isLoadingKeyword}
                className={`w-full h-12 rounded-xl font-semibold text-sm border-none cursor-pointer transition-colors ${
                  isKeywordReset
                    ? 'bg-fill text-ink-faint cursor-not-allowed'
                    : isLoadingKeyword
                    ? 'bg-fill-strong text-ink-sub cursor-not-allowed'
                    : 'bg-primary-soft text-primary hover:bg-primary-soft-hover'
                }`}
              >
                {isLoadingKeyword ? '키워드 초기화 중...' : isKeywordReset ? '키워드 초기화 완료' : '구독한 키워드 초기화'}
              </button>

              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="w-full h-12">
                  <SelectValue placeholder="탈퇴 사유를 골라 주세요" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="알림이 너무 많음">알림이 너무 많음</SelectItem>
                  <SelectItem value="사용 빈도가 낮음">사용 빈도가 낮음</SelectItem>
                  <SelectItem value="기타">기타</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <button
              type="button"
              onClick={handleAccountDeletion}
              disabled={!isTopicReset || !isKeywordReset || !reason}
              className={`w-full h-14 rounded-xl font-bold text-base border-none cursor-pointer transition-colors mt-10 ${
                !isTopicReset || !isKeywordReset || !reason
                  ? 'bg-fill-strong text-ink-faint cursor-not-allowed'
                  : 'bg-danger hover:bg-danger-hover text-white'
              }`}
            >
              탈퇴하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
