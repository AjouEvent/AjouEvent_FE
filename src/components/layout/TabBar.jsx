import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

const TabBar = ({ Title, RightComponent, onBack }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/event');
    }
  };

  return (
    <header className="sticky top-0 z-10 w-full h-14 shrink-0 flex items-center justify-between pl-2 pr-4 bg-white/95 backdrop-blur-xl border-b border-line-subtle">
      <div className="flex items-center gap-0.5 min-w-0">
        <button
          type="button"
          onClick={handleBack}
          aria-label="뒤로 가기"
          className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-ink-body hover:bg-fill active:bg-fill-strong transition-colors"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
        </button>
        <h1 className="m-0 text-ink text-[17px] font-bold tracking-tight truncate">{Title}</h1>
      </div>
      {RightComponent && <div className="flex items-center shrink-0">{RightComponent}</div>}
    </header>
  );
};

export default TabBar;
