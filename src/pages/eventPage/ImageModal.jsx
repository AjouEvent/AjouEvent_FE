import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LIMITS } from '../../constants/appConstants';

const CONTROL =
  'absolute w-11 h-11 flex items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 transition-colors';

function ImageModal({ images, currentIndex, onClose }) {
  const [index, setIndex] = useState(currentIndex);
  const [startX, setStartX] = useState(0);
  const count = images.length;

  const handlePrev = () => setIndex((i) => (i > 0 ? i - 1 : count - 1));
  const handleNext = () => setIndex((i) => (i < count - 1 ? i + 1 : 0));

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setIndex((i) => (i > 0 ? i - 1 : count - 1));
      if (e.key === 'ArrowRight') setIndex((i) => (i < count - 1 ? i + 1 : 0));
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [count, onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleTouchStart = (e) => setStartX(e.touches[0].clientX);

  const handleTouchEnd = (e) => {
    const diffX = startX - e.changedTouches[0].clientX;
    if (diffX > LIMITS.SWIPE_THRESHOLD) handleNext();
    else if (diffX < -LIMITS.SWIPE_THRESHOLD) handlePrev();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="이미지 크게 보기"
      onClick={handleOverlayClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 bg-black/90 flex justify-center items-center z-[1000]"
    >
      <img
        src={images[index]}
        alt={`첨부 이미지 ${index + 1}`}
        className="max-w-full max-h-full object-contain"
      />

      <button type="button" onClick={onClose} aria-label="닫기" autoFocus className={`${CONTROL} top-3 right-3`}>
        <X className="w-5 h-5" aria-hidden="true" />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="이전 이미지"
            className={`${CONTROL} top-1/2 left-3 -translate-y-1/2`}
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="다음 이미지"
            className={`${CONTROL} top-1/2 right-3 -translate-y-1/2`}
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/15 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold tabular-nums"
          >
            {index + 1} / {count}
          </div>
        </>
      )}
    </div>
  );
}

export default ImageModal;
