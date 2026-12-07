import React from 'react';
import { useNavigate } from 'react-router-dom';

const TabBar = ({ Title, RightComponent }) => {
  const navigate = useNavigate();

  const arrowBackClicked = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/event');
    }
  };

  return (
    <div className="w-full flex items-center justify-between px-4 py-1.5 bg-white border-b border-line-subtle">
      <div className="flex items-center gap-2">
        <button
          onClick={arrowBackClicked}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-fill active:bg-fill-strong transition-colors"
        >
          <img
            loading="lazy"
            src={`${process.env.PUBLIC_URL}/icons/arrow_back.svg`}
            alt="뒤로가기"
            className="w-5 h-5 object-contain opacity-70"
          />
        </button>
        <span className="text-ink text-[17px] font-bold tracking-tight">{Title}</span>
      </div>
      <div className="flex items-center">{RightComponent}</div>
    </div>
  );
};

export default TabBar;
