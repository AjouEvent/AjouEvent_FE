import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogFooter,
} from '../../components/ui/dialog';

export default function PrivacyAgreementPage() {
  const [isChecked14, setIsChecked14] = useState(false);
  const [isCheckedTerms, setIsCheckedTerms] = useState(false);
  const [isCheckedPrivacy, setIsCheckedPrivacy] = useState(false);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const [currentSetter, setCurrentSetter] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setIsSelectAll(!!(isChecked14 && isCheckedTerms && isCheckedPrivacy));
  }, [isChecked14, isCheckedTerms, isCheckedPrivacy]);

  const handleSelectAll = (e) => {
    const isChecked = e.target.checked;
    setIsSelectAll(isChecked);
    setIsChecked14(isChecked);
    setIsCheckedTerms(isChecked);
    setIsCheckedPrivacy(isChecked);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isChecked14 && isCheckedTerms && isCheckedPrivacy) {
      navigate('/');
    } else {
      toast.warning('필수 항목에 모두 동의해 주세요');
    }
  };

  const openModal = async (e, filePath, setter) => {
    e.preventDefault();
    try {
      const response = await fetch(filePath);
      const content = await response.text();
      setModalContent(content);
      setCurrentSetter(() => setter);
      setIsModalOpen(true);
    } catch (error) {
      toast.error('약관을 불러오지 못했어요', { description: '잠시 뒤 다시 시도해 주세요.' });
    }
  };

  const closeModal = () => setIsModalOpen(false);

  const handleModalConfirm = () => {
    if (currentSetter) currentSetter(true);
    closeModal();
  };

  const isAllChecked = isChecked14 && isCheckedTerms && isCheckedPrivacy;

  const terms = [
    { id: 'age-agreement', checked: isChecked14, setter: setIsChecked14, label: '(필수) 만 14세 이상입니다.', filePath: null },
    { id: 'terms-agreement', checked: isCheckedTerms, setter: setIsCheckedTerms, label: '(필수) 서비스 이용약관에 동의', filePath: '/terms_of_service.html' },
    { id: 'privacy-agreement', checked: isCheckedPrivacy, setter: setIsCheckedPrivacy, label: '(필수) 개인정보 수집이용에 동의', filePath: '/privacy_consent_form.html' },
  ];

  return (
    <div className="flex flex-col items-center justify-center bg-white overflow-x-hidden">
      <div className="flex flex-col min-h-[100dvh] bg-white px-5 py-12">
        <h1 className="text-ink text-2xl font-bold tracking-tight mb-2">
          AjouEvent 서비스 이용 약관에<br />동의해주세요
        </h1>
        <p className="text-ink-faint text-xs mb-8 leading-relaxed">
          AjouEvent는 2024-1학기 아주대학교 파란학기제로 진행한 프로젝트로 아주대학교 공식 서비스가 아닙니다.<br />
          AjouEvent 계정은 아주대학교 포탈 계정과 무관합니다.
        </p>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 flex-1">
          <div className="flex items-center gap-3 py-3 border-b border-line">
            <input
              type="checkbox"
              id="select-all"
              checked={isSelectAll}
              onChange={handleSelectAll}
              className="w-5 h-5 accent-primary cursor-pointer"
            />
            <label htmlFor="select-all" className="text-ink text-sm font-bold cursor-pointer">
              약관 전체 동의하기
            </label>
          </div>

          {terms.map(({ id, checked, setter, label, filePath }) => (
            <div key={id} className="flex items-center gap-3 py-2">
              <input
                type="checkbox"
                id={id}
                checked={checked}
                onChange={(e) => setter(e.target.checked)}
                className="w-5 h-5 accent-primary cursor-pointer flex-shrink-0"
              />
              <label htmlFor={id} className="flex-1 text-sm text-ink-body cursor-pointer">
                {label}
              </label>
              {filePath && (
                <button
                  type="button"
                  onClick={(e) => openModal(e, filePath, setter)}
                  aria-label={`${label} 전문 보기`}
                  className="min-h-11 px-2 -mr-2 bg-transparent border-none text-primary-ink text-sm cursor-pointer font-medium"
                >
                  보기
                </button>
              )}
            </div>
          ))}

          <div className="mt-auto pt-6">
            <button
              type="submit"
              disabled={!isAllChecked}
              className={`w-full rounded-xl text-white font-bold border-none h-14 text-base transition-all ${
                !isAllChecked
                  ? 'bg-fill-strong text-ink-faint cursor-not-allowed'
                  : 'bg-primary hover:bg-primary-hover cursor-pointer'
              }`}
            >
              다음
            </button>
          </div>
        </form>

        <Dialog open={isModalOpen} onOpenChange={(open) => !open && closeModal()}>
          <DialogContent className="max-w-[500px] w-[90%] max-h-[80vh] flex flex-col" showCloseButton={false}>
            <div className="overflow-y-auto flex-1">
              <div dangerouslySetInnerHTML={{ __html: modalContent }} />
            </div>
            <DialogFooter>
              <button
                onClick={handleModalConfirm}
                className="w-full bg-primary hover:bg-primary-hover rounded-xl text-white font-bold border-none h-12 text-base cursor-pointer transition-colors"
              >
                확인
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
